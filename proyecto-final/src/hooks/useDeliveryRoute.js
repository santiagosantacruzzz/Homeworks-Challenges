import { useMemo, useState } from "react";
import { buildNeighborhood, STORE_CORNER } from "../helpers/neighborhood.js";

// El grafo del barrio se arma una sola vez para toda la app
const graph = buildNeighborhood();

/**
 * Ruta del domicilio:
 * 1. El cliente toca el mapa -> `point`.
 * 2. Se busca la esquina más cercana del grafo (nearestNode).
 * 3. Dijkstra desde la esquina de la tienda hasta esa esquina.
 * 4. La distancia total = ruta por calles + el tramo de la esquina a la puerta.
 */
export function useDeliveryRoute() {
  const [point, setPoint] = useState(null);

  const route = useMemo(() => {
    if (!point) return null;
    const near = graph.nearestNode(point);
    const result = graph.shortestPath(STORE_CORNER, near.node.id);
    if (!result) return null;
    return {
      corner: near.node,
      path: result.path,
      coords: [...result.nodes.map((n) => [n.lat, n.lng]), [point.lat, point.lng]],
      distance: result.distance + near.distance,
      blocks: result.path.length - 1,
    };
  }, [point]);

  return { graph, store: graph.nodes.get(STORE_CORNER), point, setPoint, route };
}

export { graph as neighborhoodGraph };
