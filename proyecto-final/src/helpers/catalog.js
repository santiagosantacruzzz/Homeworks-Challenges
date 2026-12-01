/**
 * Catálogo inicial de la salsamentaria. Sirve para dos cosas:
 *  1. Generar supabase/seed.sql (npm run seed).
 *  2. Modo vitrina: si no hay .env de Supabase, la página pública
 *     muestra estos productos para poder navegar el diseño.
 * Precios de referencia en COP.
 */
export const CATEGORIES = [
  { id: "quesos", label: "Quesos y lácteos", mark: "Q" },
  { id: "carnes-frias", label: "Carnes frías", mark: "C" },
  { id: "embutidos", label: "Embutidos", mark: "E" },
  { id: "huevos", label: "Huevos", mark: "H" },
  { id: "despensa", label: "Despensa", mark: "D" },
];

export const SEED_PRODUCTS = [
  { nombre: "Queso costeño", categoria: "quesos", precio: 11000, unidad: "lb", paso: 0.5, stock: 40, vendidos: 128, descripcion: "Salado, para arepa y patacón." },
  { nombre: "Queso doble crema", categoria: "quesos", precio: 13500, unidad: "lb", paso: 0.5, stock: 30, vendidos: 96, descripcion: "Se derrite parejo. El de las arepas rellenas." },
  { nombre: "Quesito fresco", categoria: "quesos", precio: 4500, unidad: "und", paso: 1, stock: 50, vendidos: 210, descripcion: "Bloque de 250 g, del día." },
  { nombre: "Cuajada", categoria: "quesos", precio: 6000, unidad: "und", paso: 1, stock: 25, vendidos: 74, descripcion: "Con melao o sola." },
  { nombre: "Mantequilla en bloque", categoria: "quesos", precio: 9000, unidad: "lb", paso: 0.5, stock: 20, vendidos: 41, descripcion: "Se corta al peso." },
  { nombre: "Kumis casero", categoria: "quesos", precio: 7500, unidad: "litro", paso: 1, stock: 18, vendidos: 55, descripcion: "Litro en bolsa." },
  { nombre: "Jamón de cerdo", categoria: "carnes-frias", precio: 14000, unidad: "lb", paso: 0.5, stock: 22, vendidos: 88, descripcion: "Tajado en la máquina, fino o grueso." },
  { nombre: "Mortadela", categoria: "carnes-frias", precio: 8500, unidad: "lb", paso: 0.5, stock: 35, vendidos: 160, descripcion: "La de los sánduches de la tienda." },
  { nombre: "Salami tajado", categoria: "carnes-frias", precio: 22000, unidad: "lb", paso: 0.5, stock: 10, vendidos: 23, descripcion: "Curado, para picadas." },
  { nombre: "Tocineta ahumada", categoria: "carnes-frias", precio: 19000, unidad: "lb", paso: 0.5, stock: 14, vendidos: 37, descripcion: "Tajada delgada." },
  { nombre: "Salchichón cervecero", categoria: "embutidos", precio: 9500, unidad: "und", paso: 1, stock: 30, vendidos: 142, descripcion: "Barra de 450 g." },
  { nombre: "Salchicha ranchera", categoria: "embutidos", precio: 12500, unidad: "paquete", paso: 1, stock: 26, vendidos: 101, descripcion: "Paquete de 10 unidades." },
  { nombre: "Chorizo santarrosano", categoria: "embutidos", precio: 15000, unidad: "paquete", paso: 1, stock: 16, vendidos: 64, descripcion: "Seis chorizos, para asar." },
  { nombre: "Butifarra", categoria: "embutidos", precio: 10000, unidad: "paquete", paso: 1, stock: 12, vendidos: 19, descripcion: "Sarta de 12." },
  { nombre: "Huevos AA rojos", categoria: "huevos", precio: 7800, unidad: "docena", paso: 1, stock: 60, vendidos: 230, descripcion: "Docena, del galpón de siempre." },
  { nombre: "Huevos de codorniz", categoria: "huevos", precio: 6500, unidad: "paquete", paso: 1, stock: 15, vendidos: 28, descripcion: "Bandeja de 24." },
  { nombre: "Arepas de maíz blanco", categoria: "despensa", precio: 3500, unidad: "paquete", paso: 1, stock: 45, vendidos: 175, descripcion: "Paquete de 5." },
  { nombre: "Pan tajado", categoria: "despensa", precio: 6200, unidad: "und", paso: 1, stock: 20, vendidos: 58, descripcion: "Bolsa grande." },
  { nombre: "Aceite de girasol", categoria: "despensa", precio: 12900, unidad: "litro", paso: 1, stock: 24, vendidos: 33, descripcion: "Botella de 1 litro." },
  { nombre: "Panela redonda", categoria: "despensa", precio: 3800, unidad: "und", paso: 1, stock: 30, vendidos: 47, descripcion: "De trapiche, 500 g." },
];

export const DEMO_PRODUCTS = SEED_PRODUCTS.map((p, i) => ({ id: i + 1, activo: true, ...p }));

export const categoryLabel = (id) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
