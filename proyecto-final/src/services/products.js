import { supabase, isConnected } from "../lib/supabase.js";
import { DEMO_PRODUCTS } from "../helpers/catalog.js";

export async function fetchProducts({ includeInactive = false } = {}) {
  if (!isConnected) return DEMO_PRODUCTS;
  let query = supabase.from("productos").select("*").order("nombre");
  if (!includeInactive) query = query.eq("activo", true);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function saveProduct(product) {
  const { id, created_at, ...fields } = product;
  const query = id
    ? supabase.from("productos").update(fields).eq("id", id)
    : supabase.from("productos").insert(fields);
  const { data, error } = await query.select().single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id) {
  // Si el producto ya tiene ventas no se puede borrar (llave foránea): se desactiva
  const { error } = await supabase.from("productos").delete().eq("id", id);
  if (error?.code === "23503") {
    const { error: e2 } = await supabase.from("productos").update({ activo: false }).eq("id", id);
    if (e2) throw e2;
    return "desactivado";
  }
  if (error) throw error;
  return "eliminado";
}

export function subscribeProducts(onChange) {
  if (!isConnected) return () => {};
  const channel = supabase
    .channel("productos-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "productos" }, onChange)
    .subscribe();
  return () => supabase.removeChannel(channel);
}
