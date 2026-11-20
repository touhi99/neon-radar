import { Bike, Car, Footprints, LoaderCircle, LocateFixed, Navigation, UserRound, X } from "lucide-react";
import { formatDistance, formatDuration, type LngLat, type Place, type Route, type TravelMode } from "../services";
import { BlipIcon } from "./BlipIcon";

interface Props {
  place: Place | null;
  waypoint: LngLat | null;
  route: Route | null;
  routeError: string | null;
  mode: TravelMode;
  needsStart: boolean;
  onLocate: () => void;
  onMode: (mode: TravelMode) => void;
  onSetWaypoint: (at: LngLat) => void;
  onStartHere: (at: LngLat) => void;
  onClear: () => void;
  onClose: () => void;
}

const MODES: { id: TravelMode; label: string; Icon: typeof Car }[] = [
  { id: "car", label: "Drive", Icon: Car },
  { id: "bike", label: "Ride", Icon: Bike },
  { id: "foot", label: "Walk", Icon: Footprints },
];

const same = (a: LngLat | null, b: LngLat) => !!a && a[0] === b[0] && a[1] === b[1];

export function PlaceCard({ place, waypoint, route, routeError, mode, needsStart, onLocate, onMode, onSetWaypoint, onStartHere, onClear, onClose }: Props) {
  if (!place && !waypoint) return null;
  const isWaypoint = place ? same(waypoint, place.at) : false;
  const loading = !!waypoint && !needsStart && !route && !routeError;

  return (
    <section className="hud absolute bottom-8 left-4 w-[min(380px,calc(100vw-2rem))] overflow-hidden max-sm:inset-x-2 max-sm:bottom-10 max-sm:w-auto">
      {place && (
        <div className="flex items-start gap-3 px-4 pb-3 pt-4">
          <BlipIcon id={place.kind} size={36} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h2 className="cond truncate text-[22px] font-bold uppercase leading-tight tracking-wide">{place.name}</h2>
            {(place.detail || place.kind) && (
              <p className="mt-0.5 line-clamp-2 text-[13px] text-white/60">{place.detail || place.kind}</p>
            )}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-sm p-1 text-white/50 hover:bg-white/92 hover:text-[#06070c]">
            <X size={16} />
          </button>
        </div>
      )}

      {place && (
        <div className="flex gap-2 px-4 pb-4">
          {!isWaypoint && (
            <button
              type="button"
              onClick={() => onSetWaypoint(place.at)}
              className="btn btn-primary"
            >
              <Navigation size={15} /> Set waypoint
            </button>
          )}
          <button
            type="button"
            onClick={() => onStartHere(place.at)}
            className="btn btn-ghost"
          >
            <UserRound size={15} /> Start here
          </button>
        </div>
      )}

      {waypoint && (
        <div className="border-t-2 border-[#ff3fa4] px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1" role="group" aria-label="Travel mode">
              {MODES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={mode === id}
                  title={label}
                  onClick={() => onMode(id)}
                  className={`btn !px-2.5 !py-1.5 !text-[14px] ${mode === id ? "bg-white/92 text-[#06070c]" : "text-white/60 hover:bg-white/10 hover:text-white"}`}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={onClear} className="cond text-[14px] font-bold uppercase tracking-wider text-white/55 hover:text-white">
              Clear
            </button>
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            {loading && (
              <span className="flex items-center gap-2 text-[14px] text-white/60">
                <LoaderCircle size={16} className="animate-spin text-[#ff3fa4]" /> Finding a route
              </span>
            )}
            {route && (
              <>
                <span className="cond text-[38px] font-bold tabular-nums leading-none text-[#ff3fa4]">{formatDuration(route.seconds)}</span>
                <span className="cond text-[19px] font-semibold tabular-nums tracking-wide text-white/75">{formatDistance(route.meters)}</span>
              </>
            )}
            {routeError && <span className="text-[13.5px] text-[#ff8a9a]">{routeError}</span>}
            {needsStart && (
              <span className="flex flex-wrap items-center gap-2 text-[13.5px] text-white/70">
                Set where you are to get a route.
                <button
                  type="button"
                  onClick={onLocate}
                  className="btn btn-ghost"
                >
                  <LocateFixed size={14} /> Use my location
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
