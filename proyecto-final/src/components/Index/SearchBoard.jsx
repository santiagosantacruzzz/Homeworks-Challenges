import styles from "./SearchBoard.module.scss";

/**
 * Tablero de tiza con el buscador. Debajo del campo se dibuja el camino
 * que el TRIE recorrió letra por letra: verde si la letra existe en el
 * árbol, tachada si ahí se cortó la búsqueda. Las sugerencias son las
 * palabras completas que cuelgan del nodo del prefijo (DFS).
 */
export default function SearchBoard({ query, onQuery, path, suggestions, resultCount, trieStats }) {
  const lastWord = query.split(" ").at(-1) ?? "";

  const complete = (word) => {
    const words = query.split(" ");
    words[words.length - 1] = word;
    onQuery(words.join(" ") + " ");
  };

  return (
    <section className={styles.board} aria-labelledby="buscar-titulo">
      <div className={styles.head}>
        <h1 id="buscar-titulo" className={styles.title}>
          ¿Qué le despacho, veci?
        </h1>
        <p className={styles.sub}>Pedidos al por menor y para negocios del barrio. Escriba y le encuentro.</p>
      </div>

      <label className={styles.field}>
        <span className={styles.srOnly}>Buscar producto</span>
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="queso, salchichón, huevos…"
          autoComplete="off"
          spellCheck="false"
        />
      </label>

      <div className={styles.trace} aria-live="polite">
        {path.length > 0 ? (
          <>
            <span className={styles.traceLabel}>Camino en el trie</span>
            <ol className={styles.letters}>
              <li className={styles.root}>raíz</li>
              {path.map((step, i) => (
                <li key={i} className={step.exists ? styles.ok : styles.miss} title={step.exists ? `${step.branches} ramas salen de aquí` : "aquí se corta"}>
                  {step.char}
                </li>
              ))}
            </ol>
            <span className={styles.count}>{resultCount} {resultCount === 1 ? "producto" : "productos"}</span>
          </>
        ) : (
          <span className={styles.traceLabel}>
            Índice: {trieStats.words} palabras en {trieStats.nodes} nodos
          </span>
        )}
      </div>

      {lastWord && suggestions.length > 0 && (
        <ul className={styles.suggestions}>
          {suggestions.map((s) => (
            <li key={s.word}>
              <button type="button" onClick={() => complete(s.word)}>
                {s.word}
                <small>{s.count}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
