import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, MousePointerClick } from "lucide-react";
import type { Screen } from "./registry";

/** Galerie d'écrans recréés : onglets accessibles, boutons précédent/suivant, flèches du clavier. */
export const ScreenGallery = ({ screens }: { screens: Screen[] }) => {
  const [index, setIndex] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number, focus = false) => {
    const next = (i + screens.length) % screens.length;
    setIndex(next);
    if (focus) tabRefs.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
    if (e.key === "Home") { e.preventDefault(); go(0, true); }
    if (e.key === "End") { e.preventDefault(); go(screens.length - 1, true); }
  };
  const current = screens[index];
  const Current = current.Component;

  return (
    <div>
      <div role="tablist" aria-label="Écrans" onKeyDown={onKey} className="flex flex-wrap gap-2 mb-4">
        {screens.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => (tabRefs.current[i] = el)}
            id={`${baseId}-tab-${s.id}`}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-controls={`${baseId}-panel`}
            tabIndex={i === index ? 0 : -1}
            onClick={() => go(i)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
              i === index
                ? "bg-navy text-navy-foreground border-navy shadow-md"
                : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-primary/50"
            }`}
          >
            <span className="font-mono opacity-70">{String(i + 1).padStart(2, "0")}</span>
            {s.title}
            {s.interactive && <MousePointerClick className="w-3.5 h-3.5 text-cyan" aria-label="interactif" />}
          </button>
        ))}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${current.id}`}
        key={current.id}
        className="animate-fade-up motion-reduce:animate-none"
      >
        <Current />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p className="text-sm text-muted-foreground flex-1 min-w-[200px]">
          <span className="font-semibold text-foreground">{current.title}.</span> {current.caption}
          {current.interactive && <span className="text-primary font-medium"> Essayez : cet écran réagit.</span>}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(index - 1)}
            className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary"
            aria-label="Écran précédent"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="text-xs font-mono text-muted-foreground w-12 text-center" aria-live="polite">
            {index + 1} / {screens.length}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary"
            aria-label="Écran suivant"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
