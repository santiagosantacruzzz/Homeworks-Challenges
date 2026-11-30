import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { fetchProducts, subscribeProducts } from "../services/products.js";
import Trie from "../structures/Trie.js";
import Heap from "../structures/Heap.js";
import { categoryLabel } from "../helpers/catalog.js";

export const CatalogContext = createContext(null);

/**
 * Catálogo compartido por toda la app.
 * Al llegar los productos se construyen dos estructuras:
 *  - TRIE con las palabras del nombre y la categoría -> buscador.
 *  - MAX HEAP por unidades vendidas -> "Lo más pedido" (top K).
 * Cuando el admin cambia stock o precios, Realtime avisa y se recargan.
 */
export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    try {
      setProducts(await fetchProducts());
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
    return subscribeProducts(reload);
  }, [reload]);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const trie = useMemo(() => {
    const t = new Trie();
    products.forEach((p) => {
      t.insert(p.nombre, p.id);
      t.insert(categoryLabel(p.categoria), p.id);
    });
    return t;
  }, [products]);

  const bestSellers = useMemo(() => Heap.max((p) => Number(p.vendidos), products), [products]);

  const value = useMemo(
    () => ({ products, byId, trie, bestSellers, loading, error, reload }),
    [products, byId, trie, bestSellers, loading, error, reload]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
