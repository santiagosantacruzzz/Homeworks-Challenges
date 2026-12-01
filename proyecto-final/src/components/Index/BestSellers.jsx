import { quantity } from "../../helpers/format.js";
import styles from "./BestSellers.module.scss";

/**
 * "Lo más pedido": los K productos con más unidades vendidas.
 * Se sacan del MAX HEAP con topK (pop K veces sobre una copia), así
 * no hace falta ordenar todo el catálogo: O(n + k log n).
 */
export default function BestSellers({ heap, k = 5, onPick }) {
  const top = heap.topK(k);
  const max = Number(top[0]?.vendidos ?? 1);

  return (
    <aside className={styles.card} aria-labelledby="top-titulo">
      <p className={styles.kicker}>Max heap · top {k}</p>
      <h2 id="top-titulo" className={styles.title}>
        Lo más pedido del barrio
      </h2>
      <ol className={styles.list}>
        {top.map((p, i) => (
          <li key={p.id}>
            <button className={styles.row} onClick={() => onPick(p)}>
              <span className={styles.pos}>{i + 1}</span>
              <span className={styles.name}>{p.nombre}</span>
              <span className={styles.bar} style={{ "--w": `${(Number(p.vendidos) / max) * 100}%` }} />
              <span className={styles.qty}>{quantity(Number(p.vendidos), p.unidad)}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className={styles.note}>La raíz del heap siempre es el más vendido: consultarlo cuesta O(1).</p>
    </aside>
  );
}
