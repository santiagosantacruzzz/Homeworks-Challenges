import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useOrderQueue } from "../../../hooks/useOrderQueue.js";
import { neighborhoodGraph } from "../../../hooks/useDeliveryRoute.js";
import { meters, money, ORDER_STATES, quantity, dateTime } from "../../../helpers/format.js";
import CommandTicket from "../../../components/Admin/CommandTicket.jsx";
import DeliveryMap from "../../../components/Cart/DeliveryMap.jsx";
import Loader from "../../../components/Shared/Loader.jsx";
import Notice from "../../../components/Shared/Notice.jsx";
import styles from "./Commands.module.scss";

export default function Commands() {
  const q = useOrderQueue();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

  const run = async (fn) => {
    setError(null);
    try {
      await fn();
      q.reload(); // por si Realtime no está activo, se re-sincroniza igual
    } catch (e) {
      setError(e.message);
    }
  };

  if (q.loading) return <Loader label="Colgando comandas" />;

  const current = selected && [...q.pending, ...q.inProgress].find((o) => o.id === selected.id);
  const preparing = q.inProgress.filter((o) => o.estado === "preparando");
  const onTheWay = q.inProgress.filter((o) => o.estado === "en_camino");

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Cola FIFO · primero en llegar, primero en salir</p>
          <h1 className={styles.title}>Riel de comandas</h1>
        </div>
        <button className={styles.take} disabled={!q.front} onClick={() => run(q.takeNext)}>
          Tomar la del frente {q.front && `(N.º ${q.front.id})`}
        </button>
      </header>

      {(error || q.error) && <Notice tone="error" inline>{error || q.error}</Notice>}

      <section className={styles.railBox} aria-label="Pedidos en cola">
        <div className={styles.railHead}>
          <span>← sale por aquí</span>
          <span>{q.size} en cola</span>
          <span>entran por aquí →</span>
        </div>
        <div className={styles.rail}>
          {q.pending.length === 0 ? (
            <p className={styles.idle}>Riel vacío. Los pedidos nuevos aparecen aquí solos.</p>
          ) : (
            q.pending.map((o, i) => (
              <CommandTicket
                key={o.id}
                order={o}
                position={i}
                isFront={i === 0}
                fresh={q.flash === o.id}
                selected={current?.id === o.id}
                onSelect={setSelected}
              />
            ))
          )}
        </div>
      </section>

      <div className={styles.columns}>
        {[
          ["Alistando", preparing],
          ["En camino / por recoger", onTheWay],
        ].map(([label, list]) => (
          <section key={label} className={styles.column}>
            <h2 className={styles.colTitle}>
              {label} <span>{list.length}</span>
            </h2>
            <div className={styles.colList}>
              {list.length === 0 && <p className={styles.idle}>Nada por ahora.</p>}
              {list.map((o) => (
                <CommandTicket key={o.id} order={o} selected={current?.id === o.id} onSelect={setSelected} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {current && (
        <section className={styles.detail} aria-label={`Detalle del pedido ${current.id}`}>
          <div className={styles.detailInfo}>
            <p className={styles.kicker}>{ORDER_STATES[current.estado].label}</p>
            <h2 className={styles.detailTitle}>Pedido N.º {current.id}</h2>
            <p>
              <strong>{current.profiles?.negocio || current.profiles?.nombre}</strong>
              {current.profiles?.telefono && <> · {current.profiles.telefono}</>}
            </p>
            <p className={styles.muted}>{dateTime(current.created_at)}</p>
            {current.direccion && <p>{current.direccion}</p>}
            {current.nota && <p className={styles.noteBox}>“{current.nota}”</p>}
            <ul className={styles.detailItems}>
              {current.pedido_items.map((i) => (
                <li key={i.id}>
                  <span>{quantity(Number(i.cantidad), i.unidad)}</span>
                  <span>{i.nombre}</span>
                  <span>{money(i.subtotal)}</span>
                </li>
              ))}
            </ul>
            <p className={styles.total}>
              Total {money(current.total)}
              {current.tipo_entrega === "domicilio" && <small> · envío {money(current.costo_envio)} · {meters(current.distancia_m)}</small>}
            </p>
            <div className={styles.detailActions}>
              {current.estado !== "entregado" && (
                <button className={styles.advance} onClick={() => run(() => q.advance(current.id))}>
                  {{ pendiente: "Empezar a alistar", preparando: current.tipo_entrega === "domicilio" ? "Despachar moto" : "Listo para recoger", en_camino: "Marcar entregado" }[current.estado]}
                </button>
              )}
              <button className={styles.secondary} onClick={() => navigate("/admin/mensajes", { state: { cliente: current.cliente_id } })}>
                Escribirle
              </button>
              <button
                className={styles.danger}
                onClick={() => window.confirm(`¿Cancelar el pedido N.º ${current.id}? Se devuelve el stock.`) && run(() => q.cancel(current.id))}
              >
                Cancelar
              </button>
            </div>
          </div>
          {current.tipo_entrega === "domicilio" && current.lat && (
            <DeliveryMap
              height={360}
              point={{ lat: current.lat, lng: current.lng }}
              route={routeFor(current)}
            />
          )}
        </section>
      )}
    </div>
  );
}

// Reconstruye la ruta guardada (ids de esquinas) en coordenadas para dibujarla
function routeFor(order) {
  if (!Array.isArray(order.ruta)) return null;
  const coords = order.ruta.map((id) => neighborhoodGraph.nodes.get(id)).filter(Boolean).map((n) => [n.lat, n.lng]);
  return { coords: [...coords, [order.lat, order.lng]] };
}
