import type { LineString } from "geojson";

export type LngLat = [number, number];

export interface Place {
  id: string;
  name: string;
  detail: string;
  kind: string;
  at: LngLat;
}

interface PhotonFeature {
  geometry: { coordinates: LngLat };
  properties: {
    osm_type?: string;
    osm_id?: number;
    osm_value?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    postcode?: string;
    district?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

export async function searchPlaces(query: string, near: LngLat, lang: "local" | "en", signal: AbortSignal): Promise<Place[]> {
  const url = new URL("https://photon.komoot.io/api/");
  url.searchParams.set("q", query);
  url.searchParams.set("lon", near[0].toFixed(4));
  url.searchParams.set("lat", near[1].toFixed(4));
  url.searchParams.set("limit", "6");
  if (lang === "en") url.searchParams.set("lang", "en");
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const body = (await res.json()) as { features: PhotonFeature[] };
  return body.features.map((f) => {
    const p = f.properties;
    const street = [p.street, p.housenumber].filter(Boolean).join(" ");
    const name = p.name ?? (street || p.city || "Unnamed place");
    const detail = [p.name ? street : "", p.postcode, p.district, p.city, p.country].filter(Boolean).join(", ");
    return {
      id: `${p.osm_type ?? "x"}${p.osm_id ?? Math.random()}`,
      name,
      detail,
      kind: p.osm_value && p.osm_value !== "yes" ? p.osm_value.replaceAll("_", " ") : "",
      at: f.geometry.coordinates,
    };
  });
}

export type TravelMode = "car" | "bike" | "foot";

export interface Route {
  line: LineString;
  meters: number;
  seconds: number;
}

export async function fetchRoute(from: LngLat, to: LngLat, mode: TravelMode, signal: AbortSignal): Promise<Route> {
  const coords = `${from[0]},${from[1]};${to[0]},${to[1]}`;
  const url = `https://routing.openstreetmap.de/routed-${mode}/route/v1/driving/${coords}?overview=full&geometries=geojson`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Routing failed (${res.status})`);
  const body = (await res.json()) as {
    code: string;
    routes?: { geometry: LineString; distance: number; duration: number }[];
  };
  const route = body.routes?.[0];
  if (body.code !== "Ok" || !route) throw new Error("No route between these points");
  return { line: route.geometry, meters: route.distance, seconds: route.duration };
}

export function formatDistance(meters: number): string {
  return meters < 1000 ? `${Math.round(meters / 10) * 10} m` : `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
}

export function formatDuration(seconds: number): string {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function bearing(a: LngLat, b: LngLat): number {
  const toRad = Math.PI / 180;
  const y = Math.sin((b[0] - a[0]) * toRad) * Math.cos(b[1] * toRad);
  const x =
    Math.cos(a[1] * toRad) * Math.sin(b[1] * toRad) -
    Math.sin(a[1] * toRad) * Math.cos(b[1] * toRad) * Math.cos((b[0] - a[0]) * toRad);
  return (Math.atan2(y, x) / toRad + 360) % 360;
}
