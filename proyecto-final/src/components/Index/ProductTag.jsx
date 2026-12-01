import { money } from "../../helpers/format.js";
import { CATEGORIES } from "../../helpers/catalog.js";
import styles from "./ProductTag.module.scss";

const UNIT_LABEL = { lb: "la libra", und: "c/u", paquete: "el paquete", docena: "la docena", litro: "el litro" };
const fraction = (n) => (n === 0.5 ? "½" : n);

/**
 * Producto como etiqueta de precio colgada del mostrador.
 * El botón suma el "paso" del producto (½ lb para lo que se pesa, 1 und para lo demás).
 */
export default function ProductTag({ product, inCart, onAdd, rank }) {
  const mark = CATEGORIES.find((c) => c.id === product.categoria)?.mark ?? "•";
  const soldOut = Number(product.stock) <= 0;
  const low = !soldOut && Number(product.stock) <= 5;
  const step = Number(product.paso ?? 1);

  return (
    <article className={`${styles.tag} ${styles[product.categoria] ?? ""}`}>
      <span className={styles.hole} aria-hidden="true" />
      {rank && <span className={styles.rank}>#{rank} más pedido</span>}
      <span className={styles.mark} aria-hidden="true">
        {mark}
      </span>
      <h3 className={styles.name}>{product.nombre}</h3>
      {product.descripcion && <p className={styles.desc}>{product.descripcion}</p>}

      <p className={styles.price}>
        {money(product.precio)}
        <span>{UNIT_LABEL[product.unidad] ?? product.unidad}</span>
      </p>

      <div className={styles.foot}>
        <span className={`${styles.stock} ${low ? styles.low : ""}`}>
          {soldOut ? "Agotado" : low ? `Quedan ${product.stock}` : "Hay"}
        </span>
        <button className={styles.add} onClick={() => onAdd(product)} disabled={soldOut} aria-label={`Agregar ${product.nombre}`}>
          + {fraction(step)} {product.unidad === "lb" ? "lb" : ""}
          {inCart > 0 && <em className={styles.inCart}>{inCart}</em>}
        </button>
      </div>
    </article>
  );
}
