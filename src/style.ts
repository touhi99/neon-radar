import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";

export type Theme = "day" | "night";
export type LabelLang = "local" | "en";

interface Palette {
  land: string;
  urban: string;
  building: string;
  park: string;
  wood: string;
  sand: string;
  water: string;
  shallow: string;
  road: string;
  roadMajor: string;
  rail: string;
  boundary: string;
  label: string;
  halo: string;
  district: string;
  shadow: string;
  highlight: string;
}

export const PALETTES: Record<Theme, Palette> = {
  day: {
    land: "#5d947e",
    urban: "#98a9be",
    building: "#aab7ca",
    park: "#4f8a72",
    wood: "#4a8269",
    sand: "#cfbf8c",
    water: "#2a85a2",
    shallow: "#3a9ec0",
    road: "#dde2ea",
    roadMajor: "#f1f3f7",
    rail: "#7d8aa0",
    boundary: "#e8eef7",
    label: "#ffffff",
    halo: "#1e2a3a",
    district: "#f1f4fa",
    shadow: "rgba(18, 44, 44, 0.55)",
    highlight: "rgba(255, 255, 255, 0.16)",
  },
  night: {
    land: "#23403a",
    urban: "#3a4560",
    building: "#485473",
    park: "#1f3a33",
    wood: "#1c362f",
    sand: "#5c573e",
    water: "#123e54",
    shallow: "#1a5470",
    road: "#7d88a1",
    roadMajor: "#a8b2c6",
    rail: "#56627a",
    boundary: "#a8b2c6",
    label: "#e6ecf7",
    halo: "#0d1420",
    district: "#c9d2e6",
    shadow: "rgba(0, 0, 0, 0.6)",
    highlight: "rgba(180, 200, 255, 0.07)",
  },
};

const SOURCE = "openmaptiles";
const BOLD = ["Noto Sans Bold"];
const REGULAR = ["Noto Sans Regular"];

const width = (stops: [number, number][]): ExpressionSpecification => [
  "interpolate",
  ["exponential", 1.5],
  ["zoom"],
  ...stops.flat(),
];

const classIn = (classes: string[]): ExpressionSpecification => ["match", ["get", "class"], classes, true, false];

function roadLayers(p: Palette): LayerSpecification[] {
  const groups: { id: string; classes: string[]; color: string; widths: [number, number][]; minzoom: number }[] = [
    { id: "minor", classes: ["minor", "service"], color: p.road, widths: [[13, 0.5], [15, 1.5], [18, 8]], minzoom: 13 },
    { id: "main", classes: ["secondary", "tertiary"], color: p.road, widths: [[9, 0.5], [13, 1.5], [15, 3], [18, 14]], minzoom: 9 },
    { id: "major", classes: ["primary", "trunk"], color: p.roadMajor, widths: [[7, 0.6], [11, 1.5], [15, 4], [18, 18]], minzoom: 7 },
    { id: "motorway", classes: ["motorway"], color: p.roadMajor, widths: [[5, 0.7], [9, 1.6], [13, 3.5], [15, 5.5], [18, 22]], minzoom: 5 },
  ];
  return [
    {
      id: "rail",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      minzoom: 11,
      filter: classIn(["rail", "transit"]),
      paint: { "line-color": p.rail, "line-width": width([[11, 0.6], [15, 1.4], [18, 3]]) },
    },
    ...groups.map(
      (g): LayerSpecification => ({
        id: `road-${g.id}`,
        type: "line",
        source: SOURCE,
        "source-layer": "transportation",
        minzoom: g.minzoom,
        filter: classIn(g.classes),
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": g.color,
          "line-width": width(g.widths),
          "line-opacity": ["case", ["==", ["get", "brunnel"], "tunnel"], 0.35, 1],
        },
      }),
    ),
  ];
}

const nameField = (lang: LabelLang): ExpressionSpecification =>
  lang === "en" ? ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]] : ["get", "name"];

export function buildStyle(theme: Theme, lang: LabelLang): StyleSpecification {
  const p = PALETTES[theme];
  const name = nameField(lang);
  const layers: LayerSpecification[] = [
    { id: "background", type: "background", paint: { "background-pattern": `grain-${theme}` } },
    {
      id: "landcover-wood",
      type: "fill",
      source: SOURCE,
      "source-layer": "landcover",
      filter: classIn(["wood", "forest"]),
      paint: { "fill-color": p.wood },
    },
    {
      id: "landcover-sand",
      type: "fill",
      source: SOURCE,
      "source-layer": "landcover",
      filter: classIn(["sand", "beach"]),
      paint: { "fill-color": p.sand },
    },
    {
      id: "landuse-urban",
      type: "fill",
      source: SOURCE,
      "source-layer": "landuse",
      filter: classIn(["residential", "suburb", "neighbourhood", "industrial", "commercial", "retail", "railway", "quarry"]),
      paint: { "fill-color": p.urban },
    },
    { id: "park", type: "fill", source: SOURCE, "source-layer": "park", paint: { "fill-color": p.park } },
    {
      id: "hillshade",
      type: "hillshade",
      source: "terrain",
      paint: {
        "hillshade-shadow-color": p.shadow,
        "hillshade-highlight-color": p.highlight,
        "hillshade-accent-color": p.shadow,
        "hillshade-exaggeration": 0.45,
      },
    },
    { id: "water", type: "fill", source: SOURCE, "source-layer": "water", paint: { "fill-pattern": `water-${theme}` } },
    {
      id: "water-shallow",
      type: "line",
      source: SOURCE,
      "source-layer": "water",
      minzoom: 8,
      paint: {
        "line-color": p.shallow,
        "line-width": ["interpolate", ["linear"], ["zoom"], 8, 2, 12, 5, 16, 10],
        "line-offset": ["interpolate", ["linear"], ["zoom"], 8, 1, 12, 2.5, 16, 5],
        "line-blur": ["interpolate", ["linear"], ["zoom"], 8, 1, 16, 5],
      },
    },
    {
      id: "waterway",
      type: "line",
      source: SOURCE,
      "source-layer": "waterway",
      paint: { "line-color": p.water, "line-width": width([[8, 0.5], [14, 2], [18, 6]]) },
    },
    {
      id: "aeroway",
      type: "line",
      source: SOURCE,
      "source-layer": "aeroway",
      minzoom: 10,
      filter: classIn(["runway", "taxiway"]),
      paint: { "line-color": p.urban, "line-width": width([[10, 1], [14, 12], [18, 60]]) },
    },
    ...roadLayers(p),
    {
      id: "building",
      type: "fill-extrusion",
      source: SOURCE,
      "source-layer": "building",
      minzoom: 14,
      filter: ["!=", ["get", "hide_3d"], true],
      paint: {
        "fill-extrusion-color": p.building,
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 15, 0.95],
      },
    },
    {
      id: "boundary-country",
      type: "line",
      source: SOURCE,
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: { "line-color": p.boundary, "line-opacity": 0.6, "line-width": width([[3, 0.8], [10, 2]]), "line-dasharray": [3, 2] },
    },
    {
      id: "road-name",
      type: "symbol",
      source: SOURCE,
      "source-layer": "transportation_name",
      minzoom: 17,
      layout: { "symbol-placement": "line", "text-field": name, "text-font": REGULAR, "text-size": 11 },
      paint: { "text-color": p.label, "text-opacity": 0.75, "text-halo-color": p.halo, "text-halo-width": 1.2 },
    },
    {
      id: "place-district",
      type: "symbol",
      source: SOURCE,
      "source-layer": "place",
      minzoom: 12,
      filter: classIn(["suburb", "quarter"]),
      layout: {
        "text-field": ["upcase", name],
        "text-font": BOLD,
        "text-size": ["interpolate", ["linear"], ["zoom"], 12, 10, 16, 13],
        "text-letter-spacing": 0.2,
        "text-max-width": 8,
      },
      paint: { "text-color": p.district, "text-opacity": 0.85, "text-halo-color": p.halo, "text-halo-width": 1.4 },
    },
    {
      id: "place-town",
      type: "symbol",
      source: SOURCE,
      "source-layer": "place",
      minzoom: 8,
      maxzoom: 14,
      filter: classIn(["town"]),
      layout: {
        "text-field": ["upcase", name],
        "text-font": BOLD,
        "text-size": ["interpolate", ["linear"], ["zoom"], 8, 10, 13, 14],
        "text-letter-spacing": 0.12,
      },
      paint: { "text-color": p.label, "text-halo-color": p.halo, "text-halo-width": 1.6 },
    },
    {
      id: "place-city",
      type: "symbol",
      source: SOURCE,
      "source-layer": "place",
      maxzoom: 12,
      filter: classIn(["city"]),
      layout: {
        "text-field": ["upcase", name],
        "text-font": BOLD,
        "text-size": ["interpolate", ["linear"], ["zoom"], 4, 11, 10, 20],
        "text-letter-spacing": 0.14,
      },
      paint: { "text-color": p.label, "text-halo-color": p.halo, "text-halo-width": 2 },
    },
    {
      id: "place-country",
      type: "symbol",
      source: SOURCE,
      "source-layer": "place",
      maxzoom: 7,
      filter: classIn(["country"]),
      layout: {
        "text-field": ["upcase", name],
        "text-font": BOLD,
        "text-size": ["interpolate", ["linear"], ["zoom"], 2, 11, 6, 17],
        "text-letter-spacing": 0.3,
      },
      paint: { "text-color": p.district, "text-halo-color": p.halo, "text-halo-width": 2 },
    },
  ];

  return {
    version: 8,
    name: `neon-radar-${theme}`,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      terrain: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 14,
        attribution: '<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank">Terrain: Mapzen, AWS</a>',
      },
      [SOURCE]: {
        type: "vector",
        url: "https://tiles.openfreemap.org/planet",
        attribution:
          '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
      },
    },
    layers,
  };
}

export const PLAYER_RING: Record<Theme, string> = { day: "#ffffff", night: "#ff5fa2" };
