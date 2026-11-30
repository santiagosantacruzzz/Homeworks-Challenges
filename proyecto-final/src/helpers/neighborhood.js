import Graph from "../structures/Graph.js";

/**
 * Plano del barrio Vallegrande (oriente de Cali, comuna 21) como grafo.
 *
 * Es una cuadrícula de calles (80–88) por carreras (22–27). Las
 * coordenadas son APROXIMADAS: se generan desde un punto de origen con
 * el giro de la malla vial. Para ajustarlas a la realidad basta con
 * mover ORIGIN y STORE_CORNER.
 *
 * Se quitan algunos tramos (el parque, el canal, una cuadra cerrada) para
 * que la ruta más corta no sea siempre la línea recta y Dijkstra tenga
 * que rodear, como pasa en el barrio de verdad.
 */
export const ORIGIN = { lat: 3.4196, lng: -76.4752 };
const ANGLE = (35 * Math.PI) / 180; // giro de la malla respecto al norte
const STEP_CALLE = 0.00082; // ~90 m entre calles
const STEP_CARRERA = 0.00074; // ~82 m entre carreras

export const CALLES = [80, 81, 82, 83, 84, 85, 86, 87, 88];
export const CARRERAS = [22, 23, 24, 25, 26, 27];
export const STORE_CORNER = "C83-K24";

// Tramos que no se pueden recorrer en moto
const BLOCKED = [
  ["C84-K25", "C85-K25"], // parque del barrio
  ["C84-K25", "C84-K26"],
  ["C85-K25", "C85-K26"],
  ["C81-K22", "C81-K23"], // canal
  ["C82-K22", "C82-K23"],
  ["C83-K22", "C83-K23"],
  ["C86-K23", "C87-K23"], // calle cerrada
];

export const cornerId = (calle, carrera) => `C${calle}-K${carrera}`;

function position(i, j) {
  const x = j * STEP_CARRERA;
  const y = i * STEP_CALLE;
  return {
    lat: ORIGIN.lat + y * Math.cos(ANGLE) - x * Math.sin(ANGLE),
    lng: ORIGIN.lng + y * Math.sin(ANGLE) + x * Math.cos(ANGLE),
  };
}

export function buildNeighborhood() {
  const g = new Graph();
  CALLES.forEach((calle, i) =>
    CARRERAS.forEach((carrera, j) =>
      g.addNode(cornerId(calle, carrera), {
        ...position(i, j),
        label: `Calle ${calle} con Carrera ${carrera}`,
      })
    )
  );

  const blocked = new Set(BLOCKED.map(([a, b]) => [a, b].sort().join("|")));
  const link = (a, b) => {
    if (!blocked.has([a, b].sort().join("|"))) g.addEdge(a, b);
  };

  CALLES.forEach((calle, i) =>
    CARRERAS.forEach((carrera, j) => {
      const here = cornerId(calle, carrera);
      if (j + 1 < CARRERAS.length) link(here, cornerId(calle, CARRERAS[j + 1]));
      if (i + 1 < CALLES.length) link(here, cornerId(CALLES[i + 1], carrera));
    })
  );
  return g;
}

export const STORE = { name: "Las Tres SSS", corner: STORE_CORNER };
