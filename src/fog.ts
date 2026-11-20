import polygonClipping, { type Polygon } from "polygon-clipping";
import type { Feature, MultiPolygon } from "geojson";
import type { LngLat } from "./services";

const CELL_DEG = 0.003;
const REVEAL_METERS = 450;
const CIRCLE_METERS = 400;
const CIRCLE_STEPS = 28;
const METERS_PER_DEG = 111_320;

const WORLD: Polygon = [
  [
    [-180, -85.05],
    [180, -85.05],
    [180, 85.05],
    [-180, 85.05],
    [-180, -85.05],
  ],
];

function cellCenter(key: string): LngLat {
  const [i, j] = key.split(",").map(Number);
  const lat = j * CELL_DEG;
  return [(i * CELL_DEG) / Math.cos((lat * Math.PI) / 180), lat];
}

function cellKey(at: LngLat): string {
  const j = Math.round(at[1] / CELL_DEG);
  const lat = j * CELL_DEG;
  const i = Math.round((at[0] * Math.cos((lat * Math.PI) / 180)) / CELL_DEG);
  return `${i},${j}`;
}

export function cellsAround(at: LngLat, meters = REVEAL_METERS): string[] {
  const keys = new Set<string>();
  const step = (CELL_DEG * METERS_PER_DEG) / 2;
  const cos = Math.cos((at[1] * Math.PI) / 180);
  for (let dy = -meters; dy <= meters; dy += step) {
    for (let dx = -meters; dx <= meters; dx += step) {
      if (dx * dx + dy * dy > meters * meters) continue;
      keys.add(cellKey([at[0] + dx / (METERS_PER_DEG * cos), at[1] + dy / METERS_PER_DEG]));
    }
  }
  return [...keys];
}

function circle(center: LngLat): Polygon {
  const cos = Math.cos((center[1] * Math.PI) / 180);
  const ring: [number, number][] = [];
  for (let k = 0; k <= CIRCLE_STEPS; k++) {
    const a = (k / CIRCLE_STEPS) * Math.PI * 2;
    ring.push([
      center[0] + (Math.cos(a) * CIRCLE_METERS) / (METERS_PER_DEG * cos),
      center[1] + (Math.sin(a) * CIRCLE_METERS) / METERS_PER_DEG,
    ]);
  }
  return [ring];
}

export function fogGeometry(cells: Iterable<string>): Feature<MultiPolygon> {
  const circles = [...cells].map((k) => circle(cellCenter(k)));
  const coordinates = circles.length === 0 ? [WORLD] : polygonClipping.difference(WORLD, ...circles);
  return { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates } };
}

export function exploredKm2(cells: number): number {
  const side = (CELL_DEG * METERS_PER_DEG) / 1000;
  return cells * side * side;
}

export function metersBetween(a: LngLat, b: LngLat): number {
  const cos = Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180);
  return Math.hypot((a[0] - b[0]) * cos, a[1] - b[1]) * METERS_PER_DEG;
}
