import { Camera, Cloud, CloudOff, Languages, ListFilter, LocateFixed, Minus, Moon, Plus, Sun, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { LabelLang, Theme } from "../style";

interface Props {
  theme: Theme;
  onTheme: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onLocate: () => void;
  onPlayer: () => void;
  fogOn: boolean;
  onFog: () => void;
  tilted: boolean;
  onTilt: () => void;
  lang: LabelLang;
  onLang: () => void;
  onShare: () => void;
  onLegend: () => void;
}

function Btn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-10 w-10 place-items-center text-white/85 transition-colors hover:bg-white/92 hover:text-[#06070c] active:scale-95"
    >
      {children}
    </button>
  );
}

export function Controls({ theme, onTheme, onZoomIn, onZoomOut, onLocate, onPlayer, fogOn, onFog, tilted, onTilt, lang, onLang, onShare, onLegend }: Props) {
  return (
    <div className="absolute bottom-8 right-4 flex flex-col gap-2 max-sm:bottom-auto max-sm:right-2 max-sm:top-[136px] max-sm:gap-1.5">
      <div className="hud flex flex-col divide-y divide-white/10 overflow-hidden">
        <Btn label="Make a share card" onClick={onShare}>
          <Camera size={18} />
        </Btn>
        <span className="sm:hidden">
          <Btn label="Legend" onClick={onLegend}>
            <ListFilter size={18} />
          </Btn>
        </span>
      </div>
      <div className="hud flex flex-col divide-y divide-white/10 overflow-hidden">
        <Btn label={theme === "day" ? "Switch to night map" : "Switch to day map"} onClick={onTheme}>
          {theme === "day" ? <Moon size={18} /> : <Sun size={18} />}
        </Btn>
        <Btn label={tilted ? "Flat map" : "3D view"} onClick={onTilt}>
          <span className="cond text-[15px] font-bold">{tilted ? "2D" : "3D"}</span>
        </Btn>
        <Btn label={fogOn ? "Hide fog of war" : "Show fog of war"} onClick={onFog}>
          {fogOn ? <Cloud size={18} /> : <CloudOff size={18} />}
        </Btn>
        <Btn label={lang === "en" ? "Show local names" : "Show English names"} onClick={onLang}>
          <span className="flex items-center gap-0.5">
            <Languages size={15} />
            <span className="cond text-[11px] font-bold">{lang === "en" ? "EN" : "LOC"}</span>
          </span>
        </Btn>
      </div>
      <div className="hud flex flex-col divide-y divide-white/10 overflow-hidden">
        <Btn label="Go to player" onClick={onPlayer}>
          <UserRound size={18} />
        </Btn>
        <Btn label="Use my location" onClick={onLocate}>
          <LocateFixed size={18} />
        </Btn>
      </div>
      <div className="hud flex flex-col divide-y divide-white/10 overflow-hidden">
        <Btn label="Zoom in" onClick={onZoomIn}>
          <Plus size={18} />
        </Btn>
        <Btn label="Zoom out" onClick={onZoomOut}>
          <Minus size={18} />
        </Btn>
      </div>
    </div>
  );
}
