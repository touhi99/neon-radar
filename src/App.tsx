import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LngLatBounds, Map as MapLibreMap, type MapGeoJSONFeature } from "maplibre-gl";
import { BLIPS, DEFAULT_BLIPS, type CategoryId } from "./blips";
import { buildStyle, type LabelLang, type Theme } from "./style";
import { cellsAround, exploredKm2, fogGeometry, metersBetween } from "./fog";
import { PATTERN_IDS, makePattern } from "./textures";
import {
  BLIP_LAYERS,
  applyLabels,
  applyTheme,
  blipForFeature,
  installLayers,
  setBlipFilter,
  setFog,
  setPlayer,
  setRoute,
  setWaypoint,
} from "./mapLayers";
import { bearing, fetchRoute, type LngLat, type Place, type Route, type TravelMode } from "./services";
import { load, save } from "./storage";
import { SearchBox } from "./components/SearchBox";
import { Legend } from "./components/Legend";
import { PlaceCard } from "./components/PlaceCard";
import { Controls } from "./components/Controls";
import { Clock } from "./components/Clock";
import { ShareModal, type Card } from "./components/ShareModal";
import { captureMap, drawCard, placeName } from "./shareCard";

const GERMANY: LngLat = [10.45, 51.16];
const hourTheme = (): Theme => {
  const h = new Date().getHours();
  return h >= 7 && h < 19 ? "day" : "night";
};

interface RouteResult {
  key: string;
  route: Route | null;
  error: string | null;
}

interface Hover {
  x: number;
  y: number;
  label: string;
}

function placeFromBlip(feature: MapGeoJSONFeature): Place | null {
  const blip = blipForFeature(feature.layer.id, feature.properties);
  if (!blip || feature.geometry.type !== "Point") return null;
  const [lng, lat] = feature.geometry.coordinates;
  const name = typeof feature.properties.name === "string" && feature.properties.name ? feature.properties.name : blip.name;
  return { id: `blip-${feature.id ?? `${lng},${lat}`}`, name, detail: name === blip.name ? "" : blip.name, kind: blip.id, at: [lng, lat] };
}

export default function App() {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => load<Theme>("theme") ?? hourTheme());
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(load<string[]>("blips") ?? DEFAULT_BLIPS));
  const [player, setPlayerAt] = useState<LngLat | null>(() => load<LngLat>("you"));
  const [waypoint, setWaypointAt] = useState<LngLat | null>(null);
  const [mode, setMode] = useState<TravelMode>(() => load<TravelMode>("mode") ?? "car");
  const [result, setResult] = useState<RouteResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<Place | null>(null);
  const [hover, setHover] = useState<Hover | null>(null);
  const [lang, setLang] = useState<LabelLang>(() => load<LabelLang>("lang") ?? "local");
  const [fogOn, setFogOn] = useState<boolean>(() => load<boolean>("fog") ?? false);
  const [tilted, setTilted] = useState(false);
  const [card, setCard] = useState<Card | null>(null);
  const [legendOpen, setLegendOpen] = useState(false);
  const [explored, setExplored] = useState<Set<string>>(() => {
    const saved = load<string[]>("explored");
    if (saved) return new Set(saved);
    const you = load<LngLat>("you");
    return new Set(you ? cellsAround(you) : []);
  });
  const fog = useMemo(() => fogGeometry(explored), [explored]);
  const watchRef = useRef<number | null>(null);
  const lastRevealRef = useRef<LngLat | null>(null);

  const reveal = useCallback((at: LngLat) => {
    setExplored((prev) => {
      const fresh = cellsAround(at).filter((k) => !prev.has(k));
      if (fresh.length === 0) return prev;
      const next = new Set(prev);
      for (const k of fresh) next.add(k);
      return next;
    });
  }, []);

  const track = useCallback(() => {
    if (watchRef.current !== null) return;
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const at: LngLat = [pos.coords.longitude, pos.coords.latitude];
        if (lastRevealRef.current && metersBetween(lastRevealRef.current, at) < 120) return;
        lastRevealRef.current = at;
        reveal(at);
      },
      () => undefined,
      { maximumAge: 30000 },
    );
  }, [reveal]);

  const initial = useRef({ theme, enabled, player, lang, fog, fogOn });
  const routeKey = JSON.stringify([player, waypoint, mode]);
  const current = result?.key === routeKey ? result : null;
  const route = current?.route ?? null;
  const routeError = current?.error ?? null;

  useEffect(() => {
    if (!container.current) return;
    const view = load<{ center: LngLat; zoom: number }>("view");
    const map = new MapLibreMap({
      container: container.current,
      style: buildStyle(initial.current.theme, initial.current.lang),
      center: view?.center ?? initial.current.player ?? GERMANY,
      zoom: view?.zoom ?? (initial.current.player ? 15 : 5.5),
      attributionControl: {
        compact: true,
        customAttribution:
          'Routes: <a href="https://routing.openstreetmap.de/about.html" target="_blank">FOSSGIS OSRM</a> · Search: <a href="https://photon.komoot.io" target="_blank">Photon</a> · <a href="https://www.openstreetmap.org/fixthemap" target="_blank">Fix the map</a>',
      },
      maxPitch: 70,
    });
    mapRef.current = map;
    const addPattern = (id: string) => {
      const image = makePattern(id);
      if (image && !map.hasImage(id)) map.addImage(id, image, { pixelRatio: 2 });
    };
    map.setMissingStyleImageResolver(addPattern);
    map.on("load", () => {
      const credits = map.getContainer().querySelector(".maplibregl-ctrl-attrib");
      credits?.removeAttribute("open");
      credits?.classList.remove("maplibregl-compact-show");
      for (const id of PATTERN_IDS) addPattern(id);
      const i = initial.current;
      void installLayers(map, i.theme, i.enabled, i.fog, i.fogOn).then(() => setReady(true));
    });
    map.on("pitchend", () => setTilted(map.getPitch() > 5));
    void navigator.permissions
      ?.query({ name: "geolocation" })
      .then((status) => {
        if (status.state === "granted") track();
      })
      .catch(() => undefined);
    if (!initial.current.player) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const at: LngLat = [pos.coords.longitude, pos.coords.latitude];
          setPlayerAt(at);
          reveal(at);
          track();
          map.jumpTo({ center: at, zoom: 15 });
        },
        () => setNotice("Allow location to start from where you are, or right-click a spot and choose Start here."),
      );
    }
    map.on("click", (e) => {
      const hit = map.queryRenderedFeatures(e.point, { layers: BLIP_LAYERS.filter((l) => map.getLayer(l)) })[0];
      if (!hit) return;
      const place = placeFromBlip(hit);
      if (!place) return;
      setSelected(place);
      setWaypointAt(place.at);
    });
    const dropPin = (at: LngLat) => {
      setSelected({ id: `pin-${at.join(",")}`, name: "Dropped pin", detail: `${at[1].toFixed(5)}, ${at[0].toFixed(5)}`, kind: "pin", at });
      setWaypointAt(at);
    };
    map.on("contextmenu", (e) => dropPin([e.lngLat.lng, e.lngLat.lat]));
    let pressTimer: number | undefined;
    const cancelPress = () => window.clearTimeout(pressTimer);
    map.on("touchstart", (e) => {
      cancelPress();
      if (e.originalEvent.touches.length !== 1) return;
      const at: LngLat = [e.lngLat.lng, e.lngLat.lat];
      pressTimer = window.setTimeout(() => dropPin(at), 550);
    });
    map.on("touchmove", cancelPress);
    map.on("touchend", cancelPress);
    map.on("touchcancel", cancelPress);
    map.on("mousemove", (e) => {
      if (!map.getLayer("blips-poi")) return;
      const hit = map.queryRenderedFeatures(e.point, { layers: BLIP_LAYERS })[0];
      map.getCanvas().style.cursor = hit ? "pointer" : "";
      const place = hit ? placeFromBlip(hit) : null;
      setHover(place ? { x: e.point.x, y: e.point.y, label: place.name } : null);
    });
    map.getCanvas().addEventListener("mouseleave", () => setHover(null));
    map.on("moveend", () => {
      const c = map.getCenter();
      save("view", { center: [c.lng, c.lat], zoom: map.getZoom() });
    });
    return () => {
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [reveal, track]);

  useEffect(() => {
    save("explored", [...explored]);
    save("fog", fogOn);
    if (ready && mapRef.current) setFog(mapRef.current, fog, fogOn);
  }, [explored, fog, fogOn, ready]);

  useEffect(() => {
    save("lang", lang);
    if (ready && mapRef.current) applyLabels(mapRef.current, lang);
  }, [lang, ready]);

  useEffect(() => {
    save("theme", theme);
    if (ready && mapRef.current) applyTheme(mapRef.current, theme);
  }, [theme, ready]);

  useEffect(() => {
    save("blips", [...enabled]);
    if (ready && mapRef.current) setBlipFilter(mapRef.current, enabled);
  }, [enabled, ready]);

  useEffect(() => {
    if (player) save("you", player);
    if (!ready || !mapRef.current) return;
    const coords = route?.line.coordinates;
    const heading = coords && coords.length > 1 ? bearing(coords[0] as LngLat, coords[1] as LngLat) : 0;
    setPlayer(mapRef.current, player, heading);
  }, [player, route, ready]);

  useEffect(() => {
    save("mode", mode);
    const map = mapRef.current;
    if (!ready || !map) return;
    setWaypoint(map, waypoint);
    if (!waypoint || !player) {
      setRoute(map, null);
      return;
    }
    const key = JSON.stringify([player, waypoint, mode]);
    const abort = new AbortController();
    fetchRoute(player, waypoint, mode, abort.signal)
      .then((r) => {
        setResult({ key, route: r, error: null });
        setRoute(map, r.line);
        const bounds = new LngLatBounds(player, player);
        for (const c of r.line.coordinates) bounds.extend(c as LngLat);
        map.fitBounds(bounds, { padding: { top: 120, bottom: 220, left: 80, right: 320 }, maxZoom: 16, duration: 900 });
      })
      .catch((err: unknown) => {
        if (abort.signal.aborted) return;
        setRoute(map, null);
        setResult({ key, route: null, error: err instanceof Error ? err.message : "Routing failed" });
      });
    return () => abort.abort();
  }, [waypoint, mode, player, ready]);

  const mapCenter = useCallback((): LngLat => {
    const c = mapRef.current?.getCenter();
    return c ? [c.lng, c.lat] : GERMANY;
  }, []);

  const makeCard = async () => {
    const map = mapRef.current;
    if (!map) return;
    setCard({ status: "loading" });
    try {
      const c = map.getCenter();
      const [image, name] = await Promise.all([captureMap(map), placeName([c.lng, c.lat], lang)]);
      const canvas = await drawCard(image, { ...name, explored: fogOn ? exploredKm2(explored.size) : null });
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("The image could not be created");
      const file = new File([blob], `neon-radar-${name.place.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, { type: "image/png" });
      setCard({ status: "ready", url: URL.createObjectURL(blob), file });
    } catch (err) {
      setCard({ status: "error", message: err instanceof Error ? err.message : "The card could not be created" });
    }
  };

  const flyTo = (at: LngLat, zoom = 16) => mapRef.current?.flyTo({ center: at, zoom, duration: 1200 });

  const toggleBlip = (id: string) =>
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleCategory = (id: CategoryId) =>
    setEnabled((prev) => {
      const ids = BLIPS.filter((b) => b.category === id).map((b) => b.id);
      const allOn = ids.every((b) => prev.has(b));
      const next = new Set(prev);
      for (const b of ids) {
        if (allOn) next.delete(b);
        else next.add(b);
      }
      return next;
    });

  const locate = () =>
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const at: LngLat = [pos.coords.longitude, pos.coords.latitude];
        setPlayerAt(at);
        reveal(at);
        track();
        flyTo(at, 15);
      },
      () => setNotice("Location is blocked in this browser. Right-click a spot and choose Start here."),
    );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#06070c] text-[#f4f5f8]">
      <div className="absolute inset-0">
        <div ref={container} className="h-full w-full" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/55 to-transparent" />

      <div className="absolute left-4 top-4 flex w-[min(380px,calc(100vw-2rem))] flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <h1 className="brand select-none text-[44px]">Neon Radar</h1>
          <Clock explored={fogOn ? exploredKm2(explored.size) : null} />
        </div>
        <SearchBox
          near={mapCenter}
          lang={lang}
          onPick={(place) => {
            setSelected(place);
            flyTo(place.at);
          }}
        />
      </div>

      <Legend
        enabled={enabled}
        onToggleBlip={toggleBlip}
        onToggleCategory={toggleCategory}
        mobileOpen={legendOpen}
        onMobileClose={() => setLegendOpen(false)}
      />

      <PlaceCard
        place={selected}
        waypoint={waypoint}
        route={route}
        routeError={routeError}
        mode={mode}
        onMode={setMode}
        needsStart={!player}
        onLocate={locate}
        onSetWaypoint={(at) => setWaypointAt(at)}
        onStartHere={(at) => {
          setPlayerAt(at);
          reveal(at);
        }}
        onClear={() => {
          setWaypointAt(null);
          setSelected(null);
        }}
        onClose={() => setSelected(null)}
      />

      <Controls
        theme={theme}
        onTheme={() => setTheme((t) => (t === "day" ? "night" : "day"))}
        onZoomIn={() => mapRef.current?.zoomIn()}
        onZoomOut={() => mapRef.current?.zoomOut()}
        onLocate={locate}
        onPlayer={() => (player ? flyTo(player, 15.5) : locate())}
        fogOn={fogOn}
        onFog={() => setFogOn((f) => !f)}
        tilted={tilted}
        onTilt={() => {
          const map = mapRef.current;
          if (!map) return;
          map.easeTo(tilted ? { pitch: 0, bearing: 0, duration: 800 } : { pitch: 60, zoom: Math.max(map.getZoom(), 15.5), duration: 800 });
        }}
        lang={lang}
        onLang={() => setLang((l) => (l === "local" ? "en" : "local"))}
        onShare={() => void makeCard()}
        onLegend={() => setLegendOpen((o) => !o)}
      />

      {card && (
        <ShareModal
          card={card}
          onClose={() => {
            if (card.status === "ready") URL.revokeObjectURL(card.url);
            setCard(null);
          }}
        />
      )}

      {notice && (
        <button
          type="button"
          onClick={() => setNotice(null)}
          className="hud cond absolute left-1/2 top-4 z-30 -translate-x-1/2 border-l-4 border-[#ff3fa4] px-4 py-2.5 text-[16px] font-semibold tracking-wide"
        >
          {notice}
        </button>
      )}

      {hover && (
        <div
          className="hud cond pointer-events-none absolute z-20 -translate-x-1/2 px-2.5 py-1 text-[15px] font-semibold uppercase tracking-wide"
          style={{ left: hover.x, top: hover.y - 40 }}
        >
          {hover.label}
        </div>
      )}
    </div>
  );
}
