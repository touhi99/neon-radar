import { useEffect } from "react";
import { Download, LoaderCircle, Share2, X } from "lucide-react";

export type Card = { status: "loading" } | { status: "ready"; url: string; file: File } | { status: "error"; message: string };

interface Props {
  card: Card;
  onClose: () => void;
}

export function ShareModal({ card, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const canShare = card.status === "ready" && typeof navigator.canShare === "function" && navigator.canShare({ files: [card.file] });

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/70 p-4" onClick={onClose}>
      <section
        className="hud flex max-h-full w-[min(440px,100%)] flex-col overflow-hidden"
        role="dialog"
        aria-label="Share card"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="hud-head flex items-center justify-between px-4 py-2.5">
          <span>Share card</span>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-sm p-1 text-white/60 hover:bg-white/92 hover:text-[#06070c]">
            <X size={16} />
          </button>
        </header>
        <div className="grid min-h-0 flex-1 place-items-center p-4">
          {card.status === "loading" && (
            <div className="cond flex aspect-[4/5] w-full items-center justify-center gap-2 text-[17px] font-semibold uppercase tracking-wide text-white/70">
              <LoaderCircle size={18} className="animate-spin text-[#ff3fa4]" /> Making your card
            </div>
          )}
          {card.status === "error" && <p className="py-10 text-center text-[14px] text-[#ff8a9a]">{card.message}</p>}
          {card.status === "ready" && <img src={card.url} alt="Share card of the current map view" className="max-h-[62vh] w-auto max-w-full" />}
        </div>
        {card.status === "ready" && (
          <footer className="flex gap-2 px-4 pb-4">
            <a href={card.url} download={card.file.name} className="btn btn-primary">
              <Download size={15} /> Save image
            </a>
            {canShare && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void navigator.share({ files: [card.file], title: "My city on Neon Radar" }).catch(() => undefined)}
              >
                <Share2 size={15} /> Share
              </button>
            )}
          </footer>
        )}
      </section>
    </div>
  );
}
