import { supabase } from "../lib/supabase.js";

export async function fetchConversation(clienteId) {
  const { data, error } = await supabase
    .from("mensajes")
    .select("*")
    .eq("cliente_id", clienteId)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return data;
}

export async function sendMessage({ clienteId, autorId, texto, pedidoId = null }) {
  const { error } = await supabase
    .from("mensajes")
    .insert({ cliente_id: clienteId, autor_id: autorId, texto: texto.trim(), pedido_id: pedidoId });
  if (error) throw error;
}

export async function markRead(clienteId, readerId) {
  await supabase
    .from("mensajes")
    .update({ leido: true })
    .eq("cliente_id", clienteId)
    .neq("autor_id", readerId)
    .eq("leido", false);
}

// Bandeja del admin: último mensaje y no leídos por cliente
export async function fetchInbox() {
  const { data, error } = await supabase
    .from("mensajes")
    .select("*, profiles!mensajes_cliente_id_fkey(nombre, negocio)")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;
  const byClient = new Map();
  for (const m of data) {
    const entry = byClient.get(m.cliente_id) ?? { clienteId: m.cliente_id, profile: m.profiles, last: m, unread: 0 };
    if (!m.leido && m.autor_id === m.cliente_id) entry.unread++;
    byClient.set(m.cliente_id, entry);
  }
  return [...byClient.values()];
}

export function subscribeMessages(onInsert, clienteId) {
  const channel = supabase
    .channel(`mensajes-${clienteId ?? "bandeja"}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "mensajes",
        ...(clienteId && { filter: `cliente_id=eq.${clienteId}` }),
      },
      (payload) => onInsert(payload.new)
    )
    .subscribe();
  return () => supabase.removeChannel(channel);
}
