import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { BLIPS, CATEGORIES, type CategoryId } from "../blips";
import { BlipIcon } from "./BlipIcon";

interface Props {
  enabled: Set<string>;
  onToggleBlip: (id: string) => void;
  onToggleCategory: (id: CategoryId) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function Check({ state }: { state: "on" | "some" | "off" }) {
  return (
    <span className="chk" data-state={state}>
      {state === "on" && (
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M1.5 5.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" />
        </svg>
      )}
    </span>
  );
}

export function Legend({ enabled, onToggleBlip, onToggleCategory, mobileOpen, onMobileClose }: Props) {
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState<CategoryId | null>(null);
  const shown = BLIPS.filter((b) => enabled.has(b.id)).length;

  return (
    <aside className={`hud absolute right-4 top-4 z-30 flex max-h-[calc(100vh-420px)] w-[284px] flex-col overflow-hidden ${mobileOpen ? "max-sm:inset-x-2 max-sm:bottom-10 max-sm:top-auto max-sm:max-h-[65vh] max-sm:w-auto max-sm:bg-[#06070c]" : "max-sm:hidden"}`}>
      <button
        type="button"
        className="hud-head flex w-full shrink-0 items-center justify-between px-4 py-2.5 text-left"
        onClick={() => (window.matchMedia("(max-width: 639px)").matches ? onMobileClose() : setOpen((o) => !o))}
        aria-expanded={open}
      >
        <span>Legend</span>
        <span className="flex items-center gap-2 text-[13px] font-semibold tabular-nums tracking-wide text-white/55">
          {shown} of {BLIPS.length} on
          <ChevronDown size={16} className={`transition-transform ${open ? "" : "-rotate-90"}`} />
        </span>
      </button>
      {open && (
        <ul className="min-h-0 overflow-y-auto py-1">
          {CATEGORIES.map((c) => {
            const blips = BLIPS.filter((b) => b.category === c.id);
            const on = blips.filter((b) => enabled.has(b.id)).length;
            const isOpen = expanded === c.id;
            return (
              <li key={c.id} className="py-1">
                <div className="row-hover group flex items-center gap-2 px-4">
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left focus-visible:outline-none"
                    aria-expanded={isOpen}
                    onClick={() => setExpanded(isOpen ? null : c.id)}
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-black/60" style={{ background: c.color }} />
                    <span className="cond truncate text-[16px] font-bold uppercase tracking-wide">{c.label}</span>
                    <ChevronDown size={14} className={`shrink-0 opacity-50 transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                  </button>
                  <button
                    type="button"
                    aria-label={`${on === blips.length ? "Hide" : "Show"} all ${c.label}`}
                    aria-pressed={on === blips.length}
                    onClick={() => onToggleCategory(c.id)}
                    className="p-1 active:scale-95 group-hover:[&_.chk]:border-[#06070c]"
                  >
                    <Check state={on === blips.length ? "on" : on > 0 ? "some" : "off"} />
                  </button>
                </div>
                {isOpen ? (
                  <div className="mt-0.5 grid grid-cols-2 gap-0.5 px-3 pb-1">
                    {blips.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        aria-pressed={enabled.has(b.id)}
                        onClick={() => onToggleBlip(b.id)}
                        className={`row-hover cond flex min-w-0 items-center gap-2 px-1.5 py-1 text-left text-[15px] font-semibold tracking-wide ${enabled.has(b.id) ? "" : "opacity-35"}`}
                      >
                        <BlipIcon id={b.id} size={20} className="shrink-0" />
                        <span className="truncate">{b.name}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="mt-0.5 flex flex-wrap gap-1 px-4 pb-1">
                    {blips.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        title={b.name}
                        aria-label={b.name}
                        aria-pressed={enabled.has(b.id)}
                        onClick={() => onToggleBlip(b.id)}
                        className={`rounded-full transition hover:scale-110 ${enabled.has(b.id) ? "" : "opacity-30 grayscale"}`}
                      >
                        <BlipIcon id={b.id} size={22} />
                      </button>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="shrink-0 border-t border-white/10 px-4 py-2.5 text-[12px] leading-snug text-white/50">
        Busy types like restaurants and cafés start hidden. Click a blip to set a waypoint; right-click or long-press drops a pin.
        <span className="mt-1 block text-white/40">Real streets from OpenStreetMap. Unofficial fan project, not affiliated with any game studio.</span>
      </p>
    </aside>
  );
}
