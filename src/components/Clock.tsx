import { useEffect, useState } from "react";

const format = (d: Date) => ({
  day: d.toLocaleDateString("en-US", { weekday: "long" }),
  time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
});

export function Clock({ explored }: { explored: number | null }) {
  const [now, setNow] = useState(() => format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setNow(format(new Date())), 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="cond select-none pb-1 text-right uppercase leading-none drop-shadow-[0_1px_0_rgba(0,0,0,.6)]">
      <div className="text-[13px] font-semibold tracking-[0.14em] text-white/75">{now.day}</div>
      <div className="text-[22px] font-bold tabular-nums tracking-wide">{now.time}</div>
      {explored !== null && (
        <div className="mt-1 text-[12px] font-semibold tracking-[0.12em] text-white/70">
          Explored <span className="text-[#ff3fa4] tabular-nums">{explored < 10 ? explored.toFixed(1) : Math.round(explored)} km²</span>
        </div>
      )}
    </div>
  );
}
