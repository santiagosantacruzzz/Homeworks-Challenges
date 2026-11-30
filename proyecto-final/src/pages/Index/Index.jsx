import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog } from "../../hooks/useCatalog.js";
import { useCart } from "../../hooks/useCart.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { CATEGORIES } from "../../helpers/catalog.js";
import { money } from "../../helpers/format.js";
import SearchBoard from "../../components/Index/SearchBoard.jsx";
import ProductTag from "../../components/Index/ProductTag.jsx";
import BestSellers from "../../components/Index/BestSellers.jsx";
import Loader from "../../components/Shared/Loader.jsx";
import Notice from "../../components/Shared/Notice.jsx";
import styles from "./Index.module.scss";

export default function Index() {
  const { products, trie, bestSellers, loading, error } = useCatalog();
  const cart = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("todo");
  const search = useDebounce(query);

  // Puesto en el top del heap, para marcar las etiquetas
  const ranks = useMemo(() => new Map(bestSellers.topK(3).map((p, i) => [p.id, i + 1])), [bestSellers]);

  // El TRIE devuelve los ids que coinciden (o null si no hay búsqueda)
  const visible = useMemo(() => {
    const ids = trie.searchIds(search);
    return products.filter((p) => (!ids || ids.has(p.id)) && (category === "todo" || p.categoria === category));
  }, [products, trie, search, category]);

  const lastWord = query.trim() ? query.split(" ").at(-1) : "";

  if (loading) return <Loader label="Bajando la mercancía" />;

  return (
    <div className={styles.page}>
      <div className={styles.top}>
        <SearchBoard
          query={query}
          onQuery={setQuery}
          path={trie.path(query.trim().split(" ").at(-1) ?? "")}
          suggestions={lastWord ? trie.suggestions(lastWord, 6) : []}
          resultCount={visible.length}
          trieStats={{ words: trie.wordCount, nodes: trie.nodeCount }}
        />
        <BestSellers heap={bestSellers} onPick={(p) => setQuery(p.nombre)} />
      </div>

      {error && <Notice tone="error" inline>No se pudo cargar el catálogo: {error}</Notice>}

      <nav className={styles.dividers} aria-label="Categorías">
        {[{ id: "todo", label: "Todo" }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            className={`${styles.divider} ${category === c.id ? styles.current : ""}`}
            onClick={() => setCategory(c.id)}
            aria-pressed={category === c.id}
          >
            {c.label}
          </button>
        ))}
      </nav>

      {visible.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>De eso no tenemos, veci.</p>
          <p>Pruebe con otra palabra o escríbanos por el chat y se lo conseguimos.</p>
          <button className={styles.reset} onClick={() => { setQuery(""); setCategory("todo"); }}>
            Ver todo el mostrador
          </button>
        </div>
      ) : (
        <section className={styles.grid} aria-label="Productos">
          {visible.map((p) => (
            <ProductTag key={p.id} product={p} inCart={cart.quantityOf(p.id)} onAdd={cart.add} rank={ranks.get(p.id)} />
          ))}
        </section>
      )}

      {cart.count > 0 && (
        <Link to="/carrito" className={styles.receiptPeek}>
          <span>{cart.count} en la tirilla</span>
          <strong>{money(cart.subtotal)}</strong>
          <span className={styles.peekGo}>Ver tirilla →</span>
        </Link>
      )}
    </div>
  );
}
