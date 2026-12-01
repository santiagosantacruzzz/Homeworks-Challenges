import { useCallback, useEffect, useMemo, useState } from "react";
import Queue from "../structures/Queue.js";
import { advanceOrder, cancelOrder, fetchOpenOrders, fetchOrder, subscribeOrders } from "../services/orders.js";

/**
 * Riel de comandas del admin.
 * - COLA de pedidos "pendiente" en orden de llegada (FIFO).
 * - Los que ya se tomaron (preparando / en camino) van en listas aparte.
 * Realtime: un INSERT encola al final; un UPDATE mueve la comanda de
 * columna o, si se canceló, la saca de la cola con removeById.
 */
export function useOrderQueue() {
  const [queue, setQueue] = useState(() => new Queue());
  const [inProgress, setInProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [flash, setFlash] = useState(null); // id del pedido que acaba de llegar

  const load = useCallback(async () => {
    try {
      const open = await fetchOpenOrders(); // ya vienen ordenados por created_at
      setQueue(Queue.from(open.filter((o) => o.estado === "pendiente")));
      setInProgress(open.filter((o) => o.estado !== "pendiente"));
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    return subscribeOrders(async ({ eventType, new: row }) => {
      if (eventType === "INSERT") {
        const full = await fetchOrder(row.id);
        setQueue((prev) => {
          if (prev.has(full.id)) return prev;
          const next = Queue.from(prev.toArray());
          next.enqueue(full);
          return next;
        });
        setFlash(full.id);
        setTimeout(() => setFlash(null), 4000);
        return;
      }
      if (eventType === "UPDATE") {
        setQueue((prev) => {
          if (!prev.has(row.id) || row.estado === "pendiente") return prev;
          const next = Queue.from(prev.toArray());
          next.removeById(row.id);
          return next;
        });
        if (["preparando", "en_camino"].includes(row.estado)) {
          const full = await fetchOrder(row.id);
          setInProgress((prev) => [...prev.filter((o) => o.id !== row.id), full].sort(byDate));
        } else {
          setInProgress((prev) => prev.filter((o) => o.id !== row.id));
        }
      }
    });
  }, [load]);

  // Toma la comanda del frente de la cola (dequeue) y la pasa a "alistando"
  const takeNext = useCallback(async () => {
    const front = queue.peek();
    if (!front) return null;
    await advanceOrder(front.id);
    return front;
  }, [queue]);

  const advance = useCallback((id) => advanceOrder(id), []);
  const cancel = useCallback((id) => cancelOrder(id), []);

  const pending = useMemo(() => queue.toArray(), [queue]);

  return { pending, front: queue.peek(), size: queue.size, inProgress, loading, error, flash, takeNext, advance, cancel, reload: load };
}

const byDate = (a, b) => new Date(a.created_at) - new Date(b.created_at);
