import { supabase } from "../lib/supabase.js";

const ORDER_FIELDS = "*, pedido_items(*), profiles(nombre, negocio, telefono)";

// Llama a la función SQL transaccional: o se guarda todo o no se guarda nada
export async function placeOrder({ items, delivery, note }) {
  const { data, error } = await supabase.rpc("crear_pedido", {
    p_items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
    p_tipo_entrega: delivery.type,
    p_direccion: delivery.address ?? null,
    p_lat: delivery.point?.lat ?? null,
    p_lng: delivery.point?.lng ?? null,
    p_distancia_m: Math.round(delivery.distance ?? 0),
    p_ruta: delivery.route ?? null,
    p_nota: note || null,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function fetchMyOrders(userId) {
  const { data, error } = await supabase
    .from("pedidos")
    .select("*, pedido_items(*)")
    .eq("cliente_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function fetchOpenOrders() {
  const { data, error } = await supabase
    .from("pedidos")
    .select(ORDER_FIELDS)
    .in("estado", ["pendiente", "preparando", "en_camino"])
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

export async function fetchOrder(id) {
  const { data, error } = await supabase.from("pedidos").select(ORDER_FIELDS).eq("id", id).single();
  if (error) throw error;
  return data;
}

export async function fetchSalesSummary() {
  const { data, error } = await supabase
    .from("pedidos")
    .select("id, total, costo_envio, estado, tipo_entrega, created_at")
    .neq("estado", "cancelado")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw error;
  return data;
}

export async function advanceOrder(id) {
  const { data, error } = await supabase.rpc("avanzar_pedido", { p_pedido: id });
  if (error) throw new Error(error.message);
  return data;
}

export async function cancelOrder(id) {
  const { error } = await supabase.rpc("cancelar_pedido", { p_pedido: id });
  if (error) throw new Error(error.message);
}

// Cambios en vivo de la tabla pedidos (filtro opcional, p. ej. "cliente_id=eq.<uuid>")
export function subscribeOrders(onChange, filter) {
  const channel = supabase
    .channel(`pedidos-${filter ?? "todos"}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "pedidos", ...(filter && { filter }) }, onChange)
    .subscribe();
  return () => supabase.removeChannel(channel);
}
