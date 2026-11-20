import type { ExpressionSpecification, GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import type { Feature, LineString, MultiPolygon, Point } from "geojson";
import { BLIPS, WAYPOINT_COLOR, WAYPOINT_GLYPH, blipSvg, categoryOf, rasterize, type Blip } from "./blips";
import { PLAYER_RING, buildStyle, type LabelLang, type Theme } from "./style";
import type { LngLat } from "./services";

type PaintKey = Parameters<MapLibreMap["setPaintProperty"]>[1];

const PIXEL_RATIO = 2;
const BLIP_PX = 24;

export const BLIP_LAYERS = ["blips-poi", "blips-airport"];

function playerSvg(ring: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="rgba(16,13,31,.28)" stroke="${ring}" stroke-width="1.6"/><path d="M20 7.5L29 29l-9-5-9 5z" fill="#ffffff" stroke="#100d1f" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

async function addImage(map: MapLibreMap, id: string, svg: string, size: number): Promise<void> {
  const data = await rasterize(svg, size * PIXEL_RATIO);
  if (map.hasImage(id)) map.updateImage(id, data);
  else map.addImage(id, data, { pixelRatio: PIXEL_RATIO });
}

function blipMatch(blip: Blip): ExpressionSpecification {
  const sub: ExpressionSpecification = ["match", ["get", "subclass"], blip.subclasses, true, false];
  if (!blip.classes) return sub;
  return ["all", sub, ["match", ["get", "class"], blip.classes, true, false]];
}

function poiFilter(enabled: Set<string>): ExpressionSpecification {
  const active = BLIPS.filter((b) => b.layer === "poi" && enabled.has(b.id));
  if (active.length === 0) return ["==", 1, 0];
  return ["any", ...active.map(blipMatch)];
}

function poiIcon(): ExpressionSpecification {
  const poi = BLIPS.filter((b) => b.layer === "poi");
  return ["case", ...poi.flatMap((b) => [blipMatch(b), `blip-${b.id}`]), ""] as ExpressionSpecification;
}

export function blipForFeature(layerId: string, props: Record<string, unknown>): Blip | undefined {
  if (layerId === "blips-airport") return BLIPS.find((b) => b.id === "airport");
  return BLIPS.find(
    (b) =>
      b.layer === "poi" &&
      b.subclasses.includes(String(props.subclass)) &&
      (!b.classes || b.classes.includes(String(props.class))),
  );
}

function fade(color: string, opaque: number): ExpressionSpecification {
  return [
    "interpolate",
    ["linear"],
    ["line-progress"],
    0,
    `rgba(${color},0)`,
    0.03,
    `rgba(${color},${opaque * 0.4})`,
    0.09,
    `rgba(${color},${opaque})`,
    1,
    `rgba(${color},${opaque})`,
  ];
}

const casingFade = (theme: Theme) => fade(theme === "day" ? "255,255,255" : "16,13,31", 0.9);

const emptyLine: Feature<LineString> = { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } };

function pointFeature(at: LngLat, props: Record<string, number> = {}): Feature<Point> {
  return { type: "Feature", properties: props, geometry: { type: "Point", coordinates: at } };
}

const FOG: Record<Theme, { fill: string; opacity: number }> = {
  day: { fill: "#1b2733", opacity: 0.74 },
  night: { fill: "#03050a", opacity: 0.82 },
};

export async function installLayers(map: MapLibreMap, theme: Theme, enabled: Set<string>, fog: Feature<MultiPolygon>, fogOn: boolean): Promise<void> {
  await Promise.all([
    ...BLIPS.map((b) => {
      const c = categoryOf(b);
      return addImage(map, `blip-${b.id}`, blipSvg(b.glyph, c.color, c.glyphColor), BLIP_PX);
    }),
    addImage(map, "waypoint", blipSvg(WAYPOINT_GLYPH, WAYPOINT_COLOR, "#ffffff"), 30),
    addImage(map, "player", playerSvg(PLAYER_RING[theme]), 40),
  ]);

  map.addSource("fog", { type: "geojson", data: fog });
  map.addLayer({
    id: "fog",
    type: "fill",
    source: "fog",
    layout: { visibility: fogOn ? "visible" : "none" },
    paint: { "fill-color": FOG[theme].fill, "fill-opacity": FOG[theme].opacity, "fill-antialias": false },
  });
  map.addLayer({
    id: "fog-edge",
    type: "line",
    source: "fog",
    layout: { visibility: fogOn ? "visible" : "none", "line-join": "round" },
    paint: {
      "line-color": FOG[theme].fill,
      "line-opacity": FOG[theme].opacity * 0.6,
      "line-width": ["interpolate", ["linear"], ["zoom"], 10, 8, 15, 40],
      "line-blur": ["interpolate", ["linear"], ["zoom"], 10, 6, 15, 30],
    },
  });

  map.addSource("route", { type: "geojson", lineMetrics: true, data: emptyLine });
  map.addSource("player", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  map.addSource("waypoint", { type: "geojson", data: { type: "FeatureCollection", features: [] } });

  map.addLayer({
    id: "route-casing",
    type: "line",
    source: "route",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-width": ["interpolate", ["linear"], ["zoom"], 8, 6, 16, 14],
      "line-gradient": casingFade(theme),
    },
  });
  map.addLayer({
    id: "route",
    type: "line",
    source: "route",
    layout: { "line-cap": "round", "line-join": "round" },
    paint: {
      "line-width": ["interpolate", ["linear"], ["zoom"], 8, 3.5, 16, 9],
      "line-gradient": fade("255,63,164", 1),
    },
  });

  map.addLayer({
    id: "blips-airport",
    type: "symbol",
    source: "openmaptiles",
    "source-layer": "aerodrome_label",
    minzoom: 6,
    filter: ["match", ["get", "class"], ["international", "public", "regional"], true, false],
    layout: { "icon-image": "blip-airport", "icon-size": ["interpolate", ["linear"], ["zoom"], 6, 0.75, 12, 1.1], visibility: enabled.has("airport") ? "visible" : "none" },
  });
  map.addLayer({
    id: "blips-poi",
    type: "symbol",
    source: "openmaptiles",
    "source-layer": "poi",
    minzoom: 14,
    filter: poiFilter(enabled),
    layout: {
      "icon-image": poiIcon(),
      "icon-size": ["interpolate", ["linear"], ["zoom"], 14, 0.8, 17, 1.05],
      "icon-padding": ["interpolate", ["linear"], ["zoom"], 14, 22, 16, 12, 18, 4],
      "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
    },
  });

  map.addLayer({
    id: "waypoint",
    type: "symbol",
    source: "waypoint",
    layout: { "icon-image": "waypoint", "icon-anchor": "bottom", "icon-offset": [0, 4], "icon-allow-overlap": true, "icon-ignore-placement": true },
  });
  map.addLayer({
    id: "player",
    type: "symbol",
    source: "player",
    layout: {
      "icon-image": "player",
      "icon-rotate": ["get", "heading"],
      "icon-rotation-alignment": "map",
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
    },
  });
}

export function setBlipFilter(map: MapLibreMap, enabled: Set<string>): void {
  map.setFilter("blips-poi", poiFilter(enabled));
  map.setLayoutProperty("blips-airport", "visibility", enabled.has("airport") ? "visible" : "none");
}

export function applyTheme(map: MapLibreMap, theme: Theme): void {
  for (const layer of buildStyle(theme, "local").layers) {
    if (!("paint" in layer) || !layer.paint) continue;
    for (const [key, value] of Object.entries(layer.paint)) map.setPaintProperty(layer.id, key as PaintKey, value);
  }
  map.setPaintProperty("route-casing", "line-gradient", casingFade(theme));
  map.setPaintProperty("fog", "fill-color", FOG[theme].fill);
  map.setPaintProperty("fog", "fill-opacity", FOG[theme].opacity);
  map.setPaintProperty("fog-edge", "line-color", FOG[theme].fill);
  map.setPaintProperty("fog-edge", "line-opacity", FOG[theme].opacity * 0.6);
  void addImage(map, "player", playerSvg(PLAYER_RING[theme]), 40);
}

export function setRoute(map: MapLibreMap, line: LineString | null): void {
  map.getSource<GeoJSONSource>("route")?.setData(line ? { type: "Feature", properties: {}, geometry: line } : emptyLine);
}

export function setPlayer(map: MapLibreMap, at: LngLat | null, heading: number): void {
  map.getSource<GeoJSONSource>("player")?.setData(at ? pointFeature(at, { heading }) : { type: "FeatureCollection", features: [] });
}

export function setWaypoint(map: MapLibreMap, at: LngLat | null): void {
  map.getSource<GeoJSONSource>("waypoint")?.setData(at ? pointFeature(at) : { type: "FeatureCollection", features: [] });
}

export function applyLabels(map: MapLibreMap, lang: LabelLang): void {
  for (const layer of buildStyle("day", lang).layers) {
    if (layer.type !== "symbol" || !layer.layout?.["text-field"]) continue;
    map.setLayoutProperty(layer.id, "text-field", layer.layout["text-field"]);
  }
}

export function setFog(map: MapLibreMap, fog: Feature<MultiPolygon>, visible: boolean): void {
  map.getSource<GeoJSONSource>("fog")?.setData(fog);
  for (const id of ["fog", "fog-edge"]) map.setLayoutProperty(id, "visibility", visible ? "visible" : "none");
}
