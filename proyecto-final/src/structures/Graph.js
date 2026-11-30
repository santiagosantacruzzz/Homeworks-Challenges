import Heap from "./Heap.js";

/**
 * GRAFO PONDERADO NO DIRIGIDO — mapa de calles del barrio.
 *
 * - Vértices: esquinas (cruce de una calle con una carrera), con lat/lng.
 * - Aristas: tramos de cuadra entre dos esquinas; el peso son los metros.
 * - Lista de adyacencia: Map(id -> [{ to, weight }]).
 *
 * Con Dijkstra se calcula la ruta más corta desde la tienda hasta la
 * esquina más cercana a la dirección del cliente. Esa distancia define
 * el costo del domicilio. Se usa un MIN HEAP como cola de prioridad:
 * O((V + E) log V).
 */
export default class Graph {
  constructor() {
    this.nodes = new Map(); // id -> { id, lat, lng, label }
    this.adj = new Map(); // id -> [{ to, weight }]
  }

  addNode(id, data = {}) {
    if (this.nodes.has(id)) return false;
    this.nodes.set(id, { id, ...data });
    this.adj.set(id, []);
    return true;
  }

  addEdge(a, b, weight) {
    if (a === b || !this.nodes.has(a) || !this.nodes.has(b)) return false;
    if (this.adj.get(a).some((e) => e.to === b)) return false;
    const w = weight ?? haversine(this.nodes.get(a), this.nodes.get(b));
    this.adj.get(a).push({ to: b, weight: w });
    this.adj.get(b).push({ to: a, weight: w });
    return true;
  }

  removeEdge(a, b) {
    if (!this.adj.has(a) || !this.adj.has(b)) return false;
    this.adj.set(a, this.adj.get(a).filter((e) => e.to !== b));
    this.adj.set(b, this.adj.get(b).filter((e) => e.to !== a));
    return true;
  }

  neighbors(id) {
    return this.adj.get(id) ?? [];
  }

  edgeCount() {
    let total = 0;
    this.adj.forEach((list) => (total += list.length));
    return total / 2;
  }

  // Lista de aristas únicas (para dibujar las calles en el mapa)
  edges() {
    const out = [];
    this.adj.forEach((list, from) =>
      list.forEach(({ to, weight }) => {
        if (from < to) out.push({ from, to, weight });
      })
    );
    return out;
  }

  // Esquina más cercana a un punto cualquiera del mapa. O(V)
  nearestNode(point) {
    let best = null;
    let bestDist = Infinity;
    this.nodes.forEach((node) => {
      const d = haversine(node, point);
      if (d < bestDist) {
        best = node;
        bestDist = d;
      }
    });
    return best ? { node: best, distance: bestDist } : null;
  }

  /**
   * DIJKSTRA desde `source`.
   * 1. dist[source] = 0, el resto ∞. Se mete (source, 0) al min-heap.
   * 2. Se saca la esquina con menor distancia; si ya estaba cerrada se ignora.
   * 3. Se "relaja" cada vecino: si pasar por aquí acorta su distancia,
   *    se actualiza dist y prev y se mete al heap.
   * Devuelve dist y prev para reconstruir cualquier ruta.
   */
  dijkstra(source) {
    const dist = new Map();
    const prev = new Map();
    const visited = new Set();
    this.nodes.forEach((_, id) => dist.set(id, Infinity));
    dist.set(source, 0);

    const pq = Heap.min((x) => x.d);
    pq.push({ id: source, d: 0 });

    while (!pq.isEmpty()) {
      const { id, d } = pq.pop();
      if (visited.has(id)) continue;
      visited.add(id);
      for (const { to, weight } of this.neighbors(id)) {
        const nd = d + weight;
        if (nd < dist.get(to)) {
          dist.set(to, nd);
          prev.set(to, id);
          pq.push({ id: to, d: nd });
        }
      }
    }
    return { dist, prev, visited: visited.size };
  }

  shortestPath(source, target) {
    if (!this.nodes.has(source) || !this.nodes.has(target)) return null;
    const { dist, prev } = this.dijkstra(source);
    if (dist.get(target) === Infinity) return null;
    const path = [];
    for (let at = target; at !== undefined; at = prev.get(at)) path.unshift(at);
    return { path, distance: dist.get(target), nodes: path.map((id) => this.nodes.get(id)) };
  }

  // BFS: cuántas cuadras (saltos) hay hasta cada esquina. Se usa para la zona de cobertura
  bfsHops(source, maxHops = Infinity) {
    const hops = new Map([[source, 0]]);
    const queue = [source];
    while (queue.length) {
      const cur = queue.shift();
      if (hops.get(cur) >= maxHops) continue;
      for (const { to } of this.neighbors(cur)) {
        if (!hops.has(to)) {
          hops.set(to, hops.get(cur) + 1);
          queue.push(to);
        }
      }
    }
    return hops;
  }
}

// Distancia en metros entre dos coordenadas (fórmula de haversine)
export function haversine(a, b) {
  const R = 6371000;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
