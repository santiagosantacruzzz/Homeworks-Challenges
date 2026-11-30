import { money, quantity } from "../../helpers/format.js";
import styles from "./Receipt.module.scss";

/**
 * La "tirilla" de caja: cada renglón es un nodo de la LISTA DOBLE.
 * `readOnly` se usa en el resumen del checkout.
 */
export default function Receipt({ items, subtotal, extra = [], onSet, onRemove, readOnly = false, footer, title = "TIRILLA" }) {
  const total = subtotal + extra.reduce((s, e) => s + e.value, 0);

  return (
    <div className={styles.receipt}>
      <header className={styles.head}>
        <p className={styles.shop}>LAS TRES SSS</p>
        <p>Quesera y salsamentaria</p>
        <p>Vallegrande · Cali</p>
        <p className={styles.rule}>{title}</p>
      </header>

      <ul className={styles.lines}>
        {items.map((item) => (
          <li key={item.id} className={styles.line}>
            <div className={styles.desc}>
              <span className={styles.name}>{item.nombre}</span>
              <span className={styles.unit}>
                {quantity(item.cantidad, item.unidad)} × {money(item.precio)}
              </span>
            </div>
            <span className={styles.amount}>{money(item.precio * item.cantidad)}</span>
            {!readOnly && (
              <div className={styles.controls}>
                <button onClick={() => onSet(item.id, item.cantidad - item.paso)} aria-label={`Menos ${item.nombre}`}>
                  −
                </button>
                <span>{item.cantidad}</span>
                <button onClick={() => onSet(item.id, item.cantidad + item.paso)} aria-label={`Más ${item.nombre}`}>
                  +
                </button>
                <button className={styles.remove} onClick={() => onRemove(item.id)}>
                  quitar
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <dl className={styles.totals}>
        <div>
          <dt>Subtotal</dt>
          <dd>{money(subtotal)}</dd>
        </div>
        {extra.map((e) => (
          <div key={e.label}>
            <dt>{e.label}</dt>
            <dd>{e.value === 0 ? "GRATIS" : money(e.value)}</dd>
          </div>
        ))}
        <div className={styles.total}>
          <dt>TOTAL</dt>
          <dd>{money(total)}</dd>
        </div>
      </dl>

      {footer && <div className={styles.footer}>{footer}</div>}
      <p className={styles.thanks}>*** GRACIAS POR SU COMPRA ***</p>
    </div>
  );
}
