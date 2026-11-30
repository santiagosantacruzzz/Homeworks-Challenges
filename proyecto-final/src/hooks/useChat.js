import { useCallback, useEffect, useRef, useState } from "react";
import { fetchConversation, markRead, sendMessage, subscribeMessages } from "../services/messages.js";
import { useAuth } from "./useAuth.js";

/**
 * Conversación en tiempo real entre un cliente y la tienda.
 * Carga el historial y luego escucha los INSERT de la tabla `mensajes`
 * filtrados por cliente_id (Supabase Realtime). El admin usa el mismo
 * hook pasando el id del cliente que abrió en la bandeja.
 */
export function useChat(clienteId) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const seen = useRef(new Set());

  useEffect(() => {
    if (!clienteId || !user) return;
    let alive = true;
    seen.current = new Set();
    setLoading(true);

    fetchConversation(clienteId).then((data) => {
      if (!alive) return;
      data.forEach((m) => seen.current.add(m.id));
      setMessages(data);
      setLoading(false);
      markRead(clienteId, user.id);
    });

    const stop = subscribeMessages((m) => {
      if (seen.current.has(m.id)) return;
      seen.current.add(m.id);
      setMessages((prev) => [...prev, m]);
      if (m.autor_id !== user.id) markRead(clienteId, user.id);
    }, clienteId);

    return () => {
      alive = false;
      stop();
    };
  }, [clienteId, user]);

  const send = useCallback(
    (texto, pedidoId) => sendMessage({ clienteId, autorId: user.id, texto, pedidoId }),
    [clienteId, user]
  );

  return { messages, loading, send, me: user?.id };
}
