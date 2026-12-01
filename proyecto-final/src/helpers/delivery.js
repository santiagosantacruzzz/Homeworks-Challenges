/**
 * Reglas del domicilio (las mismas que valida la función SQL crear_pedido).
 * Si cambian aquí, hay que cambiarlas en supabase/schema.sql.
 */
export const DELIVERY = {
  baseFee: 2000, // COP por salir de la tienda
  perBlockFee: 1000, // COP por cada 250 m de ruta
  blockMeters: 250,
  freeFrom: 60000, // pedidos desde este subtotal no pagan domicilio
  maxMeters: 2500, // cobertura máxima por ruta
  minOrder: 8000, // pedido mínimo para domicilio
  opens: 7, // 7:00 a. m.
  closes: 20, // 8:00 p. m.
};

export function deliveryFee(distanceMeters, subtotal) {
  if (subtotal >= DELIVERY.freeFrom) return 0;
  const tramos = Math.ceil(distanceMeters / DELIVERY.blockMeters);
  return DELIVERY.baseFee + tramos * DELIVERY.perBlockFee;
}

// Hora actual en Cali, sin depender de la zona horaria del navegador
export function bogotaHour(date = new Date()) {
  return Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: "America/Bogota" }).format(date)
  );
}

export function isDeliveryOpen(date = new Date()) {
  const h = bogotaHour(date);
  return h >= DELIVERY.opens && h < DELIVERY.closes;
}

/**
 * Valida el domicilio y devuelve { ok, motivo }.
 * El cliente igual puede escoger "recoger en tienda" si no aplica.
 */
export function checkDelivery({ distance, subtotal, date = new Date() }) {
  if (!isDeliveryOpen(date)) return { ok: false, motivo: "Domicilios de 7:00 a. m. a 8:00 p. m." };
  if (subtotal < DELIVERY.minOrder) return { ok: false, motivo: "El domicilio pide un mínimo de $8.000" };
  if (distance == null) return { ok: false, motivo: "Marca en el mapa dónde te lo llevamos" };
  if (distance > DELIVERY.maxMeters) return { ok: false, motivo: "Esa dirección está fuera de la zona de reparto" };
  return { ok: true, motivo: null };
}
