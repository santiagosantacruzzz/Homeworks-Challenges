import styles from "./HeapTree.module.scss";

/**
 * Dibuja un heap por niveles (el arreglo interno visto como árbol binario).
 * Muestra hasta `maxLevels` niveles para que quepa en pantalla.
 */
export default function HeapTree({ heap, label, value, maxLevels = 4, tone = "max" }) {
  const levels = heap.levels().slice(0, maxLevels);
  let index = 0;

  return (
    <div className={`${styles.tree} ${styles[tone]}`}>
      {levels.map((row, depth) => (
        <div key={depth} className={styles.level} style={{ "--slots": 2 ** depth }}>
          {row.map((item) => {
            const i = index++;
            return (
              <div key={i} className={styles.node} title={`posición ${i} en el arreglo`}>
                <span className={styles.value}>{value(item)}</span>
                <span className={styles.label}>{label(item)}</span>
              </div>
            );
          })}
        </div>
      ))}
      {heap.size() > index && <p className={styles.more}>+ {heap.size() - index} nodos más abajo</p>}
    </div>
  );
}
