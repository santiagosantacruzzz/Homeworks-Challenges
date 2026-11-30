# Las Tres SSS — Documento final

**Proyecto final · Estructuras de Datos y Algoritmos 2**
Universidad Autónoma de Occidente · Ingeniería Informática
Integrante: Santiago Santacruz Samboni (2240524)

---

## 1. Problema y alcance

Las Tres SSS es una quesera y salsamentaria del barrio Vallegrande (oriente de Cali). Hoy los pedidos de los vecinos y de los negocios del barrio (tiendas, panaderías) llegan por teléfono o en persona, se anotan a mano y los domicilios se cobran "a ojo". El sistema es una plataforma web para:

| Módulo | Qué hace |
|---|---|
| **Mostrador** (público) | Catálogo con buscador de autocompletado, categorías y ranking de lo más pedido. |
| **Tirilla** (público) | Carrito con cantidades por media libra o por unidad y botón de *deshacer*. |
| **Pedir** (cliente) | Escoge domicilio o recoger en tienda; marca su casa en el mapa y el sistema calcula la ruta más corta y el costo del domicilio. |
| **Mis pedidos** (cliente) | Estado del pedido en vivo (En cola → Alistando → En camino → Entregado) y cancelación mientras está en cola. |
| **Hablar con la tienda** (cliente) | Chat en tiempo real con la tienda. |
| **Trastienda** (admin) | Tablero de ventas, riel de comandas (cola FIFO), inventario (CRUD) y bandeja de mensajes. |

**Fuera del alcance:** pagos en línea, ventas a crédito/fiado y facturación electrónica (quedan como evolución del sistema).

### Reglas del negocio implementadas

- Domicilios de 7:00 a. m. a 8:00 p. m. (hora de Bogotá), pedido mínimo $8.000 y cobertura máxima de 2,5 km por ruta.
- Tarifa: $2.000 + $1.000 por cada 250 m de ruta. Gratis desde $60.000.
- Lo que se pesa (quesos, carnes frías) se vende de media libra en media libra.
- El precio y el stock se validan **en la base de datos** al confirmar; el navegador no decide el precio.

---

## 2. Tecnologías

| Capa | Tecnología | Por qué |
|---|---|---|
| Interfaz | React 19 + Vite | Componentes padres/hijos, rutas y build rápido. |
| Navegación | React Router 7 | Rutas públicas, de usuario y de administrador con guardas. |
| Estilos | Sass (CSS Modules, un `.module.scss` por componente) | Estilos aislados por componente; los tokens de color salen del logo de la tienda (amarillo `#FFCF00`, amarillo cinta `#FEC303`, rojo `#DF0100`, blanco). |
| Mapas | Leaflet + React-Leaflet + OpenStreetMap | Mapa libre, sin llave de API. |
| Backend | Supabase (PostgreSQL, Auth, Realtime, RLS) | Login real, base relacional, tiempo real y seguridad por fila sin servidor propio. |
| Despliegue | Netlify | Build automático desde `main`; `netlify.toml` redirige todo a `index.html` (SPA). |
| Pruebas | `node:test` | Pruebas unitarias de las estructuras (`npm test`). |

No hay backend propio que desplegar: la lógica de servidor vive en Supabase como funciones SQL (`crear_pedido`, `cancelar_pedido`, `avanzar_pedido`) y políticas RLS.

---

## 3. Estructuras de datos

Las cinco que pide la rúbrica, más una pila de apoyo. Todas están en `src/structures/`, implementadas a mano (sin librerías) y probadas en `tests/structures.test.js`.

| Grupo de la rúbrica | Estructura | Archivo | Dónde se usa |
|---|---|---|---|
| Listas, pilas o colas | **Lista doblemente enlazada** | `DoublyLinkedList.js` | Carrito (tirilla) |
| Listas, pilas o colas | **Cola** | `Queue.js` | Riel de comandas del admin |
| Listas, pilas o colas (extra) | Pila | `Stack.js` | Deshacer en el carrito |
| Árboles, tries o heaps | **Trie** | `Trie.js` | Buscador del mostrador y del inventario |
| Árboles, tries o heaps | **Heap binario** (max y min) | `Heap.js` | Lo más pedido, por agotarse, cola de prioridad de Dijkstra |
| Grafos | **Grafo ponderado no dirigido** | `Graph.js` | Calles del barrio y ruta del domicilio |

### 3.1 Lista doblemente enlazada — el carrito

Cada renglón de la tirilla es un nodo con `prev` y `next`, con `head` y `tail`. Además se guarda un `Map` de *id → nodo*.

**Por qué:** el cliente quita y cambia renglones en cualquier posición. Con el nodo a la mano (gracias al Map), quitar es **O(1)**: solo se reenganchan `prev.next` y `next.prev`, sin correr el resto como haría `Array.splice`. Agregar al final es O(1) por `tail`. El doble enlace también permite reinsertar un producto en la posición exacta donde estaba cuando se deshace una eliminación (`insertAt`).

| Operación | Costo |
|---|---|
| `append`, `prepend` | O(1) |
| `remove(id)`, `find(id)`, `update(id)` | O(1) |
| `insertAt(pos)`, `positionOf(id)` | O(n) |

### 3.2 Pila — deshacer

Cada cambio en el carrito apila su acción contraria (si se quitó, "insertar en la posición p"; si se cambió la cantidad, "volver a la cantidad anterior"). *Deshacer* hace `pop` del tope.

**Por qué:** lo último que se hizo es lo primero que se deshace (LIFO). Implementada con nodos enlazados: `push`/`pop` en O(1), con límite de 15 acciones.

### 3.3 Cola — riel de comandas

Los pedidos en estado `pendiente` se cargan en orden de llegada a una cola enlazada (`front`/`rear`). Cuando entra un pedido nuevo (evento INSERT de Supabase Realtime) se hace `enqueue`; el botón **Tomar la del frente** atiende el `peek()` de la cola y lo pasa a "Alistando".

**Por qué:** en la tienda se despacha en orden de llegada (FIFO); es la regla justa con los clientes. Con nodos enlazados, `dequeue` es O(1) (un arreglo con `shift()` sería O(n)). `removeById` (O(n)) cubre el caso real de un cliente que cancela antes de ser atendido.

### 3.4 Trie — buscador con autocompletado

Se indexa cada palabra del nombre de cada producto y de su categoría ("queso costeño" → `queso`, `costeno`), normalizada sin tildes. Cada nodo final guarda el conjunto de ids de productos.

**Por qué:** buscar un prefijo cuesta **O(L)** (L = letras escritas), sin importar cuántos productos haya. Indexar por palabra permite que "cos" encuentre *Queso costeño* aunque la palabra no esté al inicio del nombre. Si se escriben varias palabras ("queso cos"), se intersectan los conjuntos de cada prefijo. La pantalla muestra el camino recorrido en el trie (letra que existe en verde, letra donde se corta tachada) y sugiere las palabras completas que cuelgan del nodo (recorrido DFS).

### 3.5 Heap binario — ranking, inventario y Dijkstra

Una sola clase `Heap` guardada en arreglo (hijos en `2i+1` y `2i+2`), con un comparador. Se usa de tres formas:

1. **Max heap por unidades vendidas** → "Lo más pedido del barrio" y las etiquetas *#1 más pedido*. `topK(k)` hace `pop` k veces sobre una copia: **O(n + k log n)**, sin ordenar todo el catálogo. La raíz (el más vendido) se consulta en O(1).
2. **Min heap por existencias** → panel "Por agotarse" en la trastienda: la raíz es lo próximo a acabarse.
3. **Min heap por distancia** → cola de prioridad de Dijkstra.

El tablero del admin dibuja ambos heaps por niveles para mostrar la propiedad de orden (cada padre ≥ sus hijos en el max heap).

### 3.6 Grafo ponderado — calles y ruta del domicilio

El barrio se modela como un grafo con **lista de adyacencia** (`Map` id → [{to, weight}]):

- **Vértices:** 54 esquinas (calles 80–88 × carreras 22–27) con latitud y longitud.
- **Aristas:** tramos de cuadra; el peso son los metros, calculados con la fórmula de haversine.
- Se quitan tramos que no se pueden recorrer (el parque, el canal, una calle cerrada) para que la ruta más corta no sea siempre la recta.

Cuando el cliente toca el mapa: se busca la esquina más cercana (`nearestNode`, O(V)), se corre **Dijkstra** desde la esquina de la tienda con un min heap (**O((V + E) log V)**) y se reconstruye la ruta con el arreglo `prev`. La distancia define el costo del domicilio y la ruta (lista de esquinas) se guarda en el pedido, para que el admin la vea dibujada. En el tablero, un **BFS** cuenta cuántas esquinas quedan a 5 y 10 cuadras de la tienda (cobertura).

> Las coordenadas del barrio son aproximadas. Para ajustarlas a la ubicación real basta con cambiar `ORIGIN` y `STORE_CORNER` en `src/helpers/neighborhood.js`.

---

## 4. Base de datos (Supabase)

Script completo en `supabase/schema.sql`; catálogo inicial en `supabase/seed.sql`.

```
profiles (id → auth.users, nombre, negocio, telefono, rol)
productos (id, nombre, categoria, precio, unidad, paso, stock, vendidos, activo)
pedidos (id, cliente_id → profiles, estado, tipo_entrega, direccion, lat, lng, ruta, distancia_m, subtotal, costo_envio, total, nota)
pedido_items (id, pedido_id → pedidos, producto_id → productos, nombre, precio, unidad, cantidad, subtotal)
mensajes (id, cliente_id → profiles, autor_id → profiles, pedido_id → pedidos, texto, leido)
```

- **Login y registro reales** con Supabase Auth; un trigger crea el perfil con nombre, negocio y celular.
- **Transacción de datos:** `crear_pedido` inserta el pedido y sus renglones, bloquea cada producto con `FOR UPDATE`, valida stock, horario, mínimo y cobertura, descuenta existencias y calcula el total con los precios de la base. Si cualquier paso falla, PostgreSQL hace *rollback* y no queda nada a medias. `cancelar_pedido` devuelve el stock en la misma transacción.
- **Seguridad (RLS):** el cliente solo ve sus pedidos y su conversación; solo el admin modifica productos y avanza pedidos. Los pedidos no se pueden insertar ni editar directo desde el navegador, solo con las funciones.
- **Tiempo real:** `mensajes`, `pedidos` y `productos` están en la publicación `supabase_realtime` (chat, riel de comandas, estado del pedido y catálogo se actualizan solos).

---

## 5. Organización del código

```
src/
├── helpers/        funciones generales (formato, texto, reglas del domicilio, grafo del barrio, catálogo)
├── context/        AuthContext, CartContext, CatalogContext
├── hooks/          useAuth, useCart, useCatalog, useChat, useOrderQueue, useDeliveryRoute, useDebounce
├── structures/     las estructuras de datos
├── services/       llamadas a Supabase (products, orders, messages)
├── lib/            cliente único de Supabase
├── routes/         AppRoutes, UserRoutes, AdminRoutes
├── pages/          una carpeta por página: Index/Index.jsx + Index.module.scss, …
│   └── Admin/      Dashboard, Commands, Products, Inbox
├── components/     por página (Index, Cart, Orders, Chat, Admin) y Shared (Menu, Layout, Footer, …)
└── styles/         tokens, mixins y estilos globales
```

**Menús:** el menú público (Mostrador, Tirilla, Ingresar, Abrir cuenta) cambia según la sesión: el cliente ve *Mis pedidos* y *Hablar con la tienda*; el admin ve el acceso a la *Trastienda*, que tiene su propio menú lateral.

**Rutas protegidas:** `RequireAuth` envía a `/ingresar` si no hay sesión (y recuerda a dónde iba); con `admin` exige además el rol. La misma regla se repite en la base con RLS, así que saltarse la interfaz no da acceso a los datos.

---

## 6. Cómo ejecutarlo

1. Crear un proyecto en Supabase y ejecutar `supabase/schema.sql` y luego `supabase/seed.sql` en el SQL Editor.
2. Copiar `.env.example` a `.env` con la URL y la llave pública del proyecto.
3. `npm install` y `npm run dev`.
4. Registrarse en la app y volverse admin con la consulta que está al final de `seed.sql`.
5. `npm test` corre las pruebas de las estructuras.

Sin `.env`, la app abre en **modo vitrina**: se ve el catálogo y el diseño, pero ingresar, pedir y chatear necesitan conexión.
