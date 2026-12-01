# Las Tres SSS · Quesera y salsamentaria

Plataforma web de pedidos para Las Tres SSS (Vallegrande, Cali): catálogo con buscador, carrito, domicilios con ruta en el mapa, chat en tiempo real con la tienda y trastienda para el administrador.

**Proyecto final — Estructuras de Datos y Algoritmos 2 · Universidad Autónoma de Occidente**

## Integrantes

| Nombre | Código | Correo |
|---|---|---|
| Santiago Santacruz Samboni | 2240524 | santiago.santacruz@uao.edu.co |

## Enlaces

| | |
|---|---|
| Propuesta gráfica (Figma) | _pendiente: pegar enlace_ |
| Aplicación desplegada (Netlify) | _pendiente: pegar enlace_ |
| Backend | Supabase (base de datos, autenticación y tiempo real; no hay servidor propio) |
| Documento final | [docs/Documento_Final.md](docs/Documento_Final.md) |

## Estructuras de datos

| Estructura | Uso en la app | Archivo |
|---|---|---|
| Lista doblemente enlazada | Carrito (tirilla) | `src/structures/DoublyLinkedList.js` |
| Cola | Riel de comandas del administrador (FIFO) | `src/structures/Queue.js` |
| Pila (extra) | Deshacer en el carrito | `src/structures/Stack.js` |
| Trie | Buscador con autocompletado | `src/structures/Trie.js` |
| Heap (max / min) | Lo más pedido, por agotarse, Dijkstra | `src/structures/Heap.js` |
| Grafo ponderado | Calles del barrio y ruta del domicilio (Dijkstra, BFS) | `src/structures/Graph.js` |

La explicación de cada una y por qué se escogió está en el [documento final](docs/Documento_Final.md#3-estructuras-de-datos).

## Tecnologías

React 19 · Vite · React Router · Sass (CSS Modules) · Leaflet + OpenStreetMap · Supabase (PostgreSQL, Auth, Realtime, RLS) · Netlify

## Ejecutar en local

```bash
npm install
cp .env.example .env     # pegar URL y llave pública de Supabase
npm run dev
npm test                 # pruebas de las estructuras de datos
```

Base de datos: ejecutar `supabase/schema.sql` y luego `supabase/seed.sql` en el SQL Editor de Supabase. Para volverse administrador, ver la consulta al final de `seed.sql`.

## Despliegue en Netlify

1. *Add new site → Import from Git* y escoger este repositorio (rama `main`).
2. **Base directory: `proyecto-final`**. Build command `npm run build` y publish directory `dist` se leen solos de `netlify.toml`.
3. En *Site configuration → Environment variables* agregar `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY`.
4. En Supabase, *Authentication → URL Configuration*, poner la URL de Netlify como *Site URL*.

## Ramas

Cada módulo se trabajó en su rama y se mezcló en `main`:

| Rama | Contenido |
|---|---|
| `feature/estructuras` | Estructuras de datos y pruebas |
| `feature/base-datos` | Esquema, transacciones, RLS y semilla de Supabase |
| `feature/auth-rutas` | Contextos, hooks, login/registro y rutas públicas, de usuario y de admin |
| `feature/tienda` | Mostrador, tirilla, checkout con mapa, mis pedidos y chat |
| `feature/trastienda` | Panel del administrador |
| `docs/entrega` | Documento final y README |
| `feature/identidad-visual` | Paleta, tipografías y logo de la Tienda y Quesera Las 3 SSS |
