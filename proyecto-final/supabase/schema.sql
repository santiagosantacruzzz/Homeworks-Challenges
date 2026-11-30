-- =====================================================================
--  LAS TRES SSS — Esquema de base de datos (Supabase / PostgreSQL)
--  Ejecutar completo en: Supabase > SQL Editor > New query > Run
-- =====================================================================

-- ---------- 1. PERFILES (extiende auth.users) ------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  nombre     text not null default '',
  negocio    text,                       -- nombre del negocio cliente (tienda, panadería…)
  telefono   text,
  rol        text not null default 'cliente' check (rol in ('cliente', 'admin')),
  created_at timestamptz not null default now()
);

-- Cada registro en auth.users crea su perfil con los datos del formulario
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nombre, negocio, telefono)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nombre', ''),
    new.raw_user_meta_data ->> 'negocio',
    new.raw_user_meta_data ->> 'telefono'
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ¿El usuario actual es administrador? (security definer evita recursión en RLS)
create or replace function public.es_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and rol = 'admin');
$$;

-- ---------- 2. PRODUCTOS ---------------------------------------------
create table if not exists public.productos (
  id          bigint generated always as identity primary key,
  nombre      text not null,
  categoria   text not null,
  descripcion text,
  precio      integer not null check (precio > 0),       -- COP por unidad de venta
  unidad      text not null default 'und' check (unidad in ('und', 'lb', 'paquete', 'docena', 'litro')),
  paso        numeric not null default 1 check (paso > 0), -- incremento permitido (0.5 lb, 1 und)
  stock       numeric not null default 0 check (stock >= 0),
  vendidos    numeric not null default 0,
  activo      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- 3. PEDIDOS -------------------------------------------------
create table if not exists public.pedidos (
  id            bigint generated always as identity primary key,
  cliente_id    uuid not null references public.profiles (id) on delete cascade,
  estado        text not null default 'pendiente'
                check (estado in ('pendiente', 'preparando', 'en_camino', 'entregado', 'cancelado')),
  tipo_entrega  text not null check (tipo_entrega in ('domicilio', 'recoger')),
  direccion     text,
  lat           double precision,
  lng           double precision,
  ruta          jsonb,                 -- esquinas de la ruta calculada con Dijkstra
  distancia_m   integer not null default 0,
  subtotal      integer not null,
  costo_envio   integer not null default 0,
  total         integer not null,
  nota          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.pedido_items (
  id          bigint generated always as identity primary key,
  pedido_id   bigint not null references public.pedidos (id) on delete cascade,
  producto_id bigint not null references public.productos (id),
  nombre      text not null,           -- copia del nombre y precio al momento de la compra
  precio      integer not null,
  unidad      text not null,
  cantidad    numeric not null check (cantidad > 0),
  subtotal    integer not null
);

create index if not exists pedidos_cliente_idx on public.pedidos (cliente_id, created_at desc);
create index if not exists pedidos_estado_idx  on public.pedidos (estado, created_at);
create index if not exists items_pedido_idx    on public.pedido_items (pedido_id);

-- ---------- 4. MENSAJES (chat cliente <-> tienda) ----------------------
-- Cada cliente tiene UNA conversación con la tienda: se identifica por cliente_id.
create table if not exists public.mensajes (
  id         bigint generated always as identity primary key,
  cliente_id uuid not null references public.profiles (id) on delete cascade,
  autor_id   uuid not null references public.profiles (id) on delete cascade,
  pedido_id  bigint references public.pedidos (id) on delete set null,
  texto      text not null check (char_length(texto) between 1 and 600),
  leido      boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists mensajes_cliente_idx on public.mensajes (cliente_id, created_at);

-- ---------- 5. TRANSACCIÓN: crear pedido ------------------------------
-- Todo pasa dentro de UNA transacción: si algo falla (sin stock, fuera de
-- horario, fuera de cobertura) se hace ROLLBACK y no queda nada a medias.
-- Los precios se toman de la base de datos, nunca del navegador.
create or replace function public.crear_pedido(
  p_items        jsonb,          -- [{ "producto_id": 1, "cantidad": 1.5 }, …]
  p_tipo_entrega text,
  p_direccion    text default null,
  p_lat          double precision default null,
  p_lng          double precision default null,
  p_distancia_m  integer default 0,
  p_ruta         jsonb default null,
  p_nota         text default null
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_cliente  uuid := auth.uid();
  v_pedido   bigint;
  v_item     jsonb;
  v_prod     public.productos%rowtype;
  v_cant     numeric;
  v_subtotal integer := 0;
  v_envio    integer := 0;
  v_hora     integer := extract(hour from now() at time zone 'America/Bogota');
begin
  if v_cliente is null then
    raise exception 'Debes iniciar sesión para pedir';
  end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'El carrito está vacío';
  end if;

  insert into public.pedidos (cliente_id, tipo_entrega, direccion, lat, lng, ruta, distancia_m, subtotal, total, nota)
  values (v_cliente, p_tipo_entrega, p_direccion, p_lat, p_lng, p_ruta, coalesce(p_distancia_m, 0), 0, 0, p_nota)
  returning id into v_pedido;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_cant := (v_item ->> 'cantidad')::numeric;

    -- FOR UPDATE bloquea la fila: dos clientes no pueden llevarse el mismo último queso
    select * into v_prod from public.productos
     where id = (v_item ->> 'producto_id')::bigint and activo
     for update;

    if not found then
      raise exception 'Un producto del carrito ya no está disponible';
    end if;
    if v_cant <= 0 then
      raise exception 'Cantidad inválida para %', v_prod.nombre;
    end if;
    if v_prod.stock < v_cant then
      raise exception 'Solo quedan % % de %', v_prod.stock, v_prod.unidad, v_prod.nombre;
    end if;

    update public.productos
       set stock = stock - v_cant, vendidos = vendidos + v_cant
     where id = v_prod.id;

    insert into public.pedido_items (pedido_id, producto_id, nombre, precio, unidad, cantidad, subtotal)
    values (v_pedido, v_prod.id, v_prod.nombre, v_prod.precio, v_prod.unidad, v_cant, round(v_prod.precio * v_cant));

    v_subtotal := v_subtotal + round(v_prod.precio * v_cant);
  end loop;

  -- Mismas reglas que src/helpers/delivery.js
  if p_tipo_entrega = 'domicilio' then
    if v_hora < 7 or v_hora >= 20 then
      raise exception 'Los domicilios son de 7:00 a. m. a 8:00 p. m.';
    end if;
    if v_subtotal < 8000 then
      raise exception 'El domicilio pide un mínimo de $8.000';
    end if;
    if p_distancia_m is null or p_distancia_m > 2500 then
      raise exception 'La dirección está fuera de la zona de reparto';
    end if;
    if v_subtotal < 60000 then
      v_envio := 2000 + ceil(p_distancia_m / 250.0)::integer * 1000;
    end if;
  end if;

  update public.pedidos
     set subtotal = v_subtotal, costo_envio = v_envio, total = v_subtotal + v_envio
   where id = v_pedido;

  return v_pedido;
end $$;

-- ---------- 6. TRANSACCIÓN: cancelar pedido (devuelve el stock) -------
create or replace function public.cancelar_pedido(p_pedido bigint)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_pedido public.pedidos%rowtype;
begin
  select * into v_pedido from public.pedidos where id = p_pedido for update;
  if not found then raise exception 'El pedido no existe'; end if;

  if not (public.es_admin() or (v_pedido.cliente_id = auth.uid() and v_pedido.estado = 'pendiente')) then
    raise exception 'Solo se puede cancelar un pedido que todavía está en cola';
  end if;
  if v_pedido.estado in ('entregado', 'cancelado') then
    raise exception 'Ese pedido ya está cerrado';
  end if;

  update public.productos p
     set stock = p.stock + i.cantidad, vendidos = greatest(p.vendidos - i.cantidad, 0)
    from public.pedido_items i
   where i.pedido_id = p_pedido and p.id = i.producto_id;

  update public.pedidos set estado = 'cancelado', updated_at = now() where id = p_pedido;
end $$;

-- El admin avanza el estado (pendiente -> preparando -> en_camino -> entregado)
create or replace function public.avanzar_pedido(p_pedido bigint)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_estado text;
  v_nuevo  text;
begin
  if not public.es_admin() then raise exception 'Solo la tienda puede despachar'; end if;
  select estado into v_estado from public.pedidos where id = p_pedido for update;
  v_nuevo := case v_estado
               when 'pendiente'  then 'preparando'
               when 'preparando' then 'en_camino'
               when 'en_camino'  then 'entregado'
               else null end;
  if v_nuevo is null then raise exception 'El pedido ya está cerrado'; end if;
  update public.pedidos set estado = v_nuevo, updated_at = now() where id = p_pedido;
  return v_nuevo;
end $$;

-- ---------- 7. SEGURIDAD (RLS) -------------------------------------------
alter table public.profiles     enable row level security;
alter table public.productos    enable row level security;
alter table public.pedidos      enable row level security;
alter table public.pedido_items enable row level security;
alter table public.mensajes     enable row level security;

drop policy if exists "perfil propio o admin" on public.profiles;
create policy "perfil propio o admin" on public.profiles
  for select using (id = auth.uid() or public.es_admin());

drop policy if exists "editar perfil propio" on public.profiles;
create policy "editar perfil propio" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and rol = (select rol from public.profiles where id = auth.uid()));

drop policy if exists "catalogo publico" on public.productos;
create policy "catalogo publico" on public.productos
  for select using (activo or public.es_admin());

drop policy if exists "admin gestiona productos" on public.productos;
create policy "admin gestiona productos" on public.productos
  for all using (public.es_admin()) with check (public.es_admin());

-- Los pedidos se crean/cancelan/avanzan solo con las funciones de arriba
drop policy if exists "ver pedidos propios o admin" on public.pedidos;
create policy "ver pedidos propios o admin" on public.pedidos
  for select using (cliente_id = auth.uid() or public.es_admin());

drop policy if exists "ver items propios o admin" on public.pedido_items;
create policy "ver items propios o admin" on public.pedido_items
  for select using (
    public.es_admin() or exists (
      select 1 from public.pedidos p where p.id = pedido_id and p.cliente_id = auth.uid()
    )
  );

drop policy if exists "leer conversacion" on public.mensajes;
create policy "leer conversacion" on public.mensajes
  for select using (cliente_id = auth.uid() or public.es_admin());

drop policy if exists "escribir en conversacion" on public.mensajes;
create policy "escribir en conversacion" on public.mensajes
  for insert with check (autor_id = auth.uid() and (cliente_id = auth.uid() or public.es_admin()));

drop policy if exists "marcar leido" on public.mensajes;
create policy "marcar leido" on public.mensajes
  for update using (cliente_id = auth.uid() or public.es_admin());

-- ---------- 8. PERMISOS DEL DATA API ------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.productos to anon, authenticated;
grant insert, update, delete on public.productos to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.pedidos, public.pedido_items to authenticated;
grant select, insert, update on public.mensajes to authenticated;
grant execute on function public.crear_pedido, public.cancelar_pedido, public.avanzar_pedido, public.es_admin to authenticated;

-- ---------- 9. TIEMPO REAL ----------------------------------------------
-- Chat, riel de comandas y estado del pedido se actualizan en vivo
do $$ begin
  alter publication supabase_realtime add table public.mensajes;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.pedidos;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.productos;
exception when duplicate_object then null; end $$;
