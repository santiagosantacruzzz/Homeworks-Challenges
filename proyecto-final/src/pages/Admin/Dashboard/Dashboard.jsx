import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCatalog } from "../../../hooks/useCatalog.js";
import { fetchSalesSummary } from "../../../services/orders.js";
import { neighborhoodGraph } from "../../../hooks/useDeliveryRoute.js";
import { STORE_CORNER } from "../../../helpers/neighborhood.js";
import { money } from "../../../helpers/format.js";
import Heap from "../../../structures/Heap.js";
import HeapTree from "../../../components/Admin/HeapTree.jsx";
import Notice from "../../../components/Shared/Notice.jsx";
import styles from "./Dashboard.module.scss";

const short = (name) => (name.length > 16 ? name.slice(0, 15) + "…" : name);

export default function Dashboard() {
  const { products, bestSellers } = useCatalog();
  const [sales, setSales] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSalesSummary().then(setSales).catch((e) => setError(e.message));
  }, []);

  // MIN HEAP por existencias: la raíz es lo que primero se va a agotar
  const lowStock = useMemo(() => Heap.min((p) => Number(p.stock), products), [products]);

  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const todays = sales.filter((s) => new Date(s.created_at).toDateString() === today);
    const delivered = sales.filter((s) => s.estado === "entregado");
    const open = sales.filter((s) => ["pendiente", "preparando", "en_camino"].includes(s.estado));
    return {
      today: todays.reduce((a, s) => a + s.total, 0),
      todayCount: todays.length,
      open: open.length,
      avg: delivered.length ? delivered.reduce((a, s) => a + s.total, 0) / delivered.length : 0,
      deliveries: sales.filter((s) => s.tipo_entrega === "domicilio").length,
    };
  }, [sales]);

  // Cobertura del grafo: cuántas esquinas hay a 5, 10 y 15 cuadras (BFS)
  const coverage = useMemo(() => {
    const hops = neighborhoodGraph.bfsHops(STORE_CORNER);
    const within = (n) => [...hops.values()].filter((h) => h <= n).length;
    return { total: neighborhoodGraph.nodes.size, edges: neighborhoodGraph.edgeCount(), r5: within(5), r10: within(10) };
  }, []);

  return (
    <div className={styles.page}>
      <header>
        <p className={styles.kicker}>Trastienda</p>
        <h1 className={styles.title}>Así va el día</h1>
      </header>

      {error && <Notice tone="error" inline>{error}</Notice>}

      <section className={styles.kpis}>
        <article>
          <span>Vendido hoy</span>
          <strong>{money(stats.today)}</strong>
          <small>{stats.todayCount} pedidos</small>
        </article>
        <article className={styles.alert}>
          <span>Comandas abiertas</span>
          <strong>{stats.open}</strong>
          <Link to="/admin/comandas">Ir al riel →</Link>
        </article>
        <article>
          <span>Ticket promedio</span>
          <strong>{money(stats.avg)}</strong>
          <small>pedidos entregados</small>
        </article>
        <article>
          <span>Domicilios</span>
          <strong>{stats.deliveries}</strong>
          <small>últimos 300 pedidos</small>
        </article>
      </section>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <h2>Max heap · más vendidos</h2>
          <p className={styles.explain}>Cada padre vendió más o igual que sus hijos. La raíz es el producto estrella.</p>
          <HeapTree heap={bestSellers} label={(p) => short(p.nombre)} value={(p) => Number(p.vendidos)} />
        </section>

        <section className={styles.panel}>
          <h2>Min heap · por agotarse</h2>
          <p className={styles.explain}>Al revés: la raíz es lo que tiene menos existencias. Hay que pedirle al proveedor.</p>
          <HeapTree heap={lowStock} tone="min" label={(p) => short(p.nombre)} value={(p) => Number(p.stock)} />
          <ol className={styles.restock}>
            {lowStock.topK(4).map((p) => (
              <li key={p.id}>
                {p.nombre} <b>{Number(p.stock)} {p.unidad}</b>
              </li>
            ))}
          </ol>
        </section>

        <section className={`${styles.panel} ${styles.wide}`}>
          <h2>Grafo de reparto</h2>
          <p className={styles.explain}>
            {coverage.total} esquinas y {coverage.edges} tramos de calle. Con BFS desde la tienda: {coverage.r5} esquinas a 5
            cuadras o menos, {coverage.r10} a 10 o menos. Las rutas de cada domicilio salen de Dijkstra.
          </p>
        </section>
      </div>
    </div>
  );
}
