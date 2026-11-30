const pesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export const money = (value = 0) => pesos.format(Math.round(value));

export const meters = (m = 0) => (m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`);

export function dateTime(iso) {
  return new Date(iso).toLocaleString("es-CO", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeOnly(iso) {
  return new Date(iso).toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
}

// "hace 4 min" — para las comandas del riel
export function timeAgo(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "ahora";
  if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
  if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
  return `hace ${Math.floor(s / 86400)} d`;
}

// Cantidad según la unidad: 1.5 lb, 3 und
export function quantity(q, unit) {
  const n = Number.isInteger(q) ? q : q.toFixed(1);
  return `${n} ${unit}`;
}

export const ORDER_STATES = {
  pendiente: { label: "En cola", step: 0 },
  preparando: { label: "Alistando", step: 1 },
  en_camino: { label: "En camino", step: 2 },
  entregado: { label: "Entregado", step: 3 },
  cancelado: { label: "Cancelado", step: -1 },
};
