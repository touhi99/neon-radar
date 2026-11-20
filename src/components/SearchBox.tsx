import { useEffect, useState } from "react";
import { LoaderCircle, MapPin, Search, X } from "lucide-react";
import { searchPlaces, type LngLat, type Place } from "../services";
import type { LabelLang } from "../style";

interface Props {
  near: () => LngLat;
  lang: LabelLang;
  onPick: (place: Place) => void;
}

export function SearchBox({ near, lang, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const abort = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      searchPlaces(q, near(), lang, abort.signal)
        .then((r) => {
          setResults(r);
          setActive(0);
          setError(r.length ? null : "No places match that name");
        })
        .catch((err: unknown) => {
          if (!abort.signal.aborted) setError(err instanceof Error ? err.message : "Search failed");
        })
        .finally(() => {
          if (!abort.signal.aborted) setLoading(false);
        });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      abort.abort();
    };
  }, [query, near, lang]);

  const pick = (place: Place) => {
    onPick(place);
    setOpen(false);
    setQuery(place.name);
  };

  const searching = query.trim().length >= 2;
  const shown = searching ? results : [];
  const shownError = searching ? error : null;
  const showList = open && (shown.length > 0 || shownError);

  return (
    <div className="hud overflow-hidden">
      <label className="flex items-center gap-2.5 px-3.5 py-3">
        {loading ? <LoaderCircle size={18} className="animate-spin text-[#ff3fa4]" /> : <Search size={18} className="text-white/60" />}
        <input
          id="search"
          value={query}
          placeholder="Search places, streets, cities"
          autoComplete="off"
          className="cond min-w-0 flex-1 bg-transparent text-[18px] font-semibold tracking-wide text-white placeholder:font-medium placeholder:text-white/40 focus:outline-none"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, shown.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && shown[active]) {
              pick(shown[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            className="rounded-sm p-1 text-white/50 hover:bg-white/90 hover:text-black"
            onClick={() => {
              setQuery("");
            }}
          >
            <X size={16} />
          </button>
        )}
      </label>
      {showList && (
        <ul className="border-t-2 border-[#ff3fa4] py-1">
          {shownError && <li className="px-4 py-2.5 text-[13px] text-white/60">{shownError}</li>}
          {shown.map((r, i) => (
            <li key={r.id}>
              <button
                type="button"
                className={`flex w-full items-start gap-3 px-3.5 py-2 text-left ${i === active ? "bg-white/92 text-[#06070c]" : ""}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(r)}
              >
                <MapPin size={16} className={`mt-0.5 shrink-0 ${i === active ? "text-[#ff3fa4]" : "text-white/45"}`} />
                <span className="min-w-0">
                  <span className="cond block truncate text-[17px] font-bold uppercase tracking-wide">{r.name}</span>
                  <span className={`block truncate text-[12.5px] ${i === active ? "text-black/60" : "text-white/55"}`}>
                    {[r.kind, r.detail].filter(Boolean).join(" · ")}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
