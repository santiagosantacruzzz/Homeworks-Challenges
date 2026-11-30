import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteProduct, fetchProducts, saveProduct } from "../../../services/products.js";
import { categoryLabel } from "../../../helpers/catalog.js";
import { money } from "../../../helpers/format.js";
import Trie from "../../../structures/Trie.js";
import ProductForm from "../../../components/Admin/ProductForm.jsx";
import Loader from "../../../components/Shared/Loader.jsx";
import Notice from "../../../components/Shared/Notice.jsx";
import styles from "./Products.module.scss";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | {} (nuevo) | producto
  const [filter, setFilter] = useState("");
  const [status, setStatus] = useState(null);

  const load = useCallback(async () => {
    try {
      setProducts(await fetchProducts({ includeInactive: true }));
    } catch (e) {
      setStatus({ tone: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // El mismo TRIE del mostrador, aquí incluyendo los productos ocultos
  const trie = useMemo(() => {
    const t = new Trie();
    products.forEach((p) => t.insert(`${p.nombre} ${categoryLabel(p.categoria)}`, p.id));
    return t;
  }, [products]);

  const visible = useMemo(() => {
    const ids = trie.searchIds(filter);
    return products.filter((p) => !ids || ids.has(p.id));
  }, [products, trie, filter]);

  const save = async (product) => {
    await saveProduct(product);
    setEditing(null);
    setStatus({ tone: "ok", text: `«${product.nombre}» guardado` });
    load();
  };

  const quickStock = async (p, delta) => {
    const stock = Math.max(0, Number(p.stock) + delta);
    setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock } : x)));
    try {
      await saveProduct({ id: p.id, stock });
    } catch (e) {
      setStatus({ tone: "error", text: e.message });
      load();
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`¿Quitar «${p.nombre}» del catálogo?`)) return;
    try {
      const result = await deleteProduct(p.id);
      setStatus({ tone: "ok", text: result === "desactivado" ? `«${p.nombre}» tiene ventas: quedó oculto en vez de borrarse` : `«${p.nombre}» eliminado` });
      load();
    } catch (e) {
      setStatus({ tone: "error", text: e.message });
    }
  };

  if (loading) return <Loader label="Contando la mercancía" />;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>Inventario</p>
          <h1 className={styles.title}>Mercancía</h1>
        </div>
        <button className={styles.add} onClick={() => setEditing({})}>
          + Producto nuevo
        </button>
      </header>

      {status && <Notice tone={status.tone} inline>{status.text}</Notice>}
      {editing && <ProductForm key={editing.id ?? "nuevo"} initial={editing} onSave={save} onCancel={() => setEditing(null)} />}

      <input className={styles.filter} value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrar por nombre o categoría…" type="search" />

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Categoría</th>
              <th className={styles.num}>Precio</th>
              <th className={styles.num}>Existencias</th>
              <th className={styles.num}>Vendidos</th>
              <th aria-label="Acciones" />
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id} className={!p.activo ? styles.hidden : Number(p.stock) <= 5 ? styles.low : ""}>
                <td>
                  <strong>{p.nombre}</strong>
                  {!p.activo && <span className={styles.tag}>oculto</span>}
                </td>
                <td>{categoryLabel(p.categoria)}</td>
                <td className={styles.num}>
                  {money(p.precio)} <small>/{p.unidad}</small>
                </td>
                <td className={styles.num}>
                  <span className={styles.stepper}>
                    <button onClick={() => quickStock(p, -Number(p.paso))} aria-label="Restar existencias">−</button>
                    <span>{Number(p.stock)}</span>
                    <button onClick={() => quickStock(p, Number(p.paso))} aria-label="Sumar existencias">+</button>
                  </span>
                </td>
                <td className={styles.num}>{Number(p.vendidos)}</td>
                <td className={styles.rowActions}>
                  <button onClick={() => setEditing(p)}>Editar</button>
                  <button className={styles.del} onClick={() => remove(p)}>
                    Quitar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
