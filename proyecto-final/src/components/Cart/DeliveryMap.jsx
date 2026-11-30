import { useMemo } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMapEvents } from "react-leaflet";
import { neighborhoodGraph } from "../../hooks/useDeliveryRoute.js";
import { STORE_CORNER } from "../../helpers/neighborhood.js";
import styles from "./DeliveryMap.module.scss";

const storeIcon = L.divIcon({
  className: "",
  html: `<div class="${styles.storePin}">SSS</div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

const homeIcon = L.divIcon({
  className: "",
  html: `<div class="${styles.homePin}"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

function ClickCatcher({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

/**
 * Mapa del barrio con el GRAFO dibujado encima:
 *  - líneas tenues = aristas (tramos de calle que se pueden recorrer)
 *  - línea roja    = ruta más corta (Dijkstra) de la tienda a la casa
 * Si `onPick` viene, el cliente toca el mapa para marcar su casa.
 */
export default function DeliveryMap({ point, route, onPick, height = 420, showGraph = true }) {
  const graph = neighborhoodGraph;
  const store = graph.nodes.get(STORE_CORNER);

  const streets = useMemo(
    () =>
      graph.edges().map(({ from, to }) => {
        const a = graph.nodes.get(from);
        const b = graph.nodes.get(to);
        return { key: `${from}|${to}`, coords: [[a.lat, a.lng], [b.lat, b.lng]] };
      }),
    [graph]
  );

  const center = point ? [(store.lat + point.lat) / 2, (store.lng + point.lng) / 2] : [store.lat, store.lng];

  return (
    <div className={styles.wrap} style={{ height }}>
      <MapContainer center={center} zoom={16} scrollWheelZoom={false} className={styles.map}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {showGraph &&
          streets.map((s) => (
            <Polyline key={s.key} positions={s.coords} pathOptions={{ color: "#1e4a37", weight: 3, opacity: 0.28 }} />
          ))}
        {showGraph &&
          [...graph.nodes.values()].map((n) => (
            <CircleMarker key={n.id} center={[n.lat, n.lng]} radius={2.5} pathOptions={{ color: "#1e4a37", opacity: 0.5, fillOpacity: 0.5 }}>
              <Tooltip direction="top">{n.label}</Tooltip>
            </CircleMarker>
          ))}
        {route && (
          <Polyline positions={route.coords} pathOptions={{ color: "#b1261d", weight: 6, opacity: 0.9, lineCap: "round" }} />
        )}
        <Marker position={[store.lat, store.lng]} icon={storeIcon}>
          <Tooltip direction="right" offset={[18, 0]}>Las Tres SSS · {store.label}</Tooltip>
        </Marker>
        {point && <Marker position={[point.lat, point.lng]} icon={homeIcon} />}
        {onPick && <ClickCatcher onPick={onPick} />}
      </MapContainer>
      {onPick && !point && <p className={styles.hint}>Toque el mapa donde le entregamos</p>}
    </div>
  );
}
