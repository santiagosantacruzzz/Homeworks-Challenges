import { money, quantity, timeAgo } from "../../helpers/format.js";
import styles from "./CommandTicket.module.scss";

/** Comanda colgada en el riel (cada una es un elemento de la COLA). */
export default function CommandTicket({ order, position, isFront, fresh, selected, onSelect }) {
  const who = order.profiles?.negocio || order.profiles?.nombre || "Cliente";
  return (
    <button
      className={`${styles.ticket} ${isFront ? styles.front : ""} ${fresh ? styles.fresh : ""} ${selected ? styles.selected : ""}`}
      onClick={() => onSelect(order)}
      aria-pressed={selected}
    >
      <span className={styles.clip} aria-hidden="true" />
      {position != null && <span className={styles.position}>{isFront ? "FRENTE" : `#${position + 1}`}</span>}
      <span className={styles.number}>N.º {String(order.id).padStart(4, "0")}</span>
      <span className={styles.who}>{who}</span>
      <span className={styles.type}>{order.tipo_entrega === "domicilio" ? "Domicilio" : "Recoge"}</span>
      <ul className={styles.items}>
        {order.pedido_items?.slice(0, 4).map((i) => (
          <li key={i.id}>
            {quantity(Number(i.cantidad), i.unidad)} {i.nombre}
          </li>
        ))}
        {order.pedido_items?.length > 4 && <li>+ {order.pedido_items.length - 4} más</li>}
      </ul>
      <span className={styles.foot}>
        <span>{timeAgo(order.created_at)}</span>
        <strong>{money(order.total)}</strong>
      </span>
    </button>
  );
}
