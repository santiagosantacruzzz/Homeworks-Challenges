import { dateTime, meters, money, ORDER_STATES, quantity } from "../../helpers/format.js";
import styles from "./OrderTicket.module.scss";

const STEPS = ["pendiente", "preparando", "en_camino", "entregado"];

/** Pedido del cliente con la barra de avance (se mueve sola con Realtime). */
export default function OrderTicket({ order, highlight, onCancel, onChat }) {
  const state = ORDER_STATES[order.estado];
  const cancelled = order.estado === "cancelado";
  const steps = order.tipo_entrega === "recoger" ? STEPS.filter((s) => s !== "en_camino") : STEPS;
  const current = steps.indexOf(order.estado);

  return (
    <article className={`${styles.ticket} ${highlight ? styles.highlight : ""} ${cancelled ? styles.cancelled : ""}`}>
      <header className={styles.head}>
        <div>
          <p className={styles.number}>Pedido N.º {String(order.id).padStart(4, "0")}</p>
          <p className={styles.date}>{dateTime(order.created_at)}</p>
        </div>
        <span className={`${styles.badge} ${styles[order.estado]}`}>{state.label}</span>
      </header>

      {!cancelled && (
        <ol className={styles.rail} aria-label="Avance del pedido">
          {steps.map((s, i) => (
            <li key={s} className={i <= current ? styles.done : ""} aria-current={i === current ? "step" : undefined}>
              <span className={styles.dot} />
              {s === "entregado" && order.tipo_entrega === "recoger" ? "Recogido" : ORDER_STATES[s].label}
            </li>
          ))}
        </ol>
      )}

      <ul className={styles.items}>
        {order.pedido_items?.map((i) => (
          <li key={i.id}>
            <span>{quantity(Number(i.cantidad), i.unidad)}</span>
            <span className={styles.itemName}>{i.nombre}</span>
            <span>{money(i.subtotal)}</span>
          </li>
        ))}
      </ul>

      <footer className={styles.foot}>
        <div className={styles.meta}>
          {order.tipo_entrega === "domicilio" ? (
            <span>
              Domicilio · {meters(order.distancia_m)} · {order.costo_envio ? money(order.costo_envio) : "gratis"}
            </span>
          ) : (
            <span>Recoge en tienda</span>
          )}
          {order.direccion && <span className={styles.address}>{order.direccion}</span>}
        </div>
        <strong className={styles.total}>{money(order.total)}</strong>
      </footer>

      <div className={styles.actions}>
        <button className={styles.chat} onClick={() => onChat(order)}>
          Preguntar por este pedido
        </button>
        {order.estado === "pendiente" && (
          <button className={styles.cancel} onClick={() => onCancel(order)}>
            Cancelar
          </button>
        )}
      </div>
    </article>
  );
}
