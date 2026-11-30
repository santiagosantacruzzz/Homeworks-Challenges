import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
import { cancelOrder, fetchMyOrders, subscribeOrders } from "../../services/orders.js";
import OrderTicket from "../../components/Orders/OrderTicket.jsx";
import Loader from "../../components/Shared/Loader.jsx";
import Notice from "../../components/Shared/Notice.jsx";
import styles from "./Orders.module.scss";

export default function Orders() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const justPlaced = location.state?.justPlaced;
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setOrders(await fetchMyOrders(user.id));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user.id]);

  // Cuando la tienda avanza el estado, la barra del pedido se mueve sola
  useEffect(() => {
    load();
    return subscribeOrders(({ new: row }) => {
      setOrders((prev) => prev.map((o) => (o.id === row.id ? { ...o, ...row } : o)));
    }, `cliente_id=eq.${user.id}`);
  }, [load, user.id]);

  const cancel = async (order) => {
    if (!window.confirm(`¿Cancelar el pedido N.º ${order.id}?`)) return;
    try {
      await cancelOrder(order.id);
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const chat = (order) => navigate("/cuenta/chat", { state: { pedido: order.id } });

  if (loading) return <Loader label="Buscando sus pedidos" />;

  const open = orders.filter((o) => !["entregado", "cancelado"].includes(o.estado));
  const closed = orders.filter((o) => ["entregado", "cancelado"].includes(o.estado));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Mis pedidos</h1>
        <p className={styles.live}>
          <span className={styles.liveDot} /> En vivo: el estado cambia apenas la tienda lo mueve
        </p>
      </header>

      {justPlaced && <Notice tone="ok" inline>¡Listo! Su pedido N.º {justPlaced} quedó en la cola de la tienda.</Notice>}
      {error && <Notice tone="error" inline>{error}</Notice>}

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <p>Todavía no ha pedido nada.</p>
          <Link to="/">Ir al mostrador</Link>
        </div>
      ) : (
        <>
          {open.length > 0 && (
            <section>
              <h2 className={styles.section}>En curso</h2>
              <div className={styles.list}>
                {open.map((o) => (
                  <OrderTicket key={o.id} order={o} highlight={o.id === justPlaced} onCancel={cancel} onChat={chat} />
                ))}
              </div>
            </section>
          )}
          {closed.length > 0 && (
            <section>
              <h2 className={styles.section}>Anteriores</h2>
              <div className={styles.list}>
                {closed.map((o) => (
                  <OrderTicket key={o.id} order={o} onCancel={cancel} onChat={chat} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
