import { useEffect, useRef, type KeyboardEvent, type TouchEvent } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SHOT_HEIGHT, SHOT_WIDTH, shotSrc, type AppCaseStudy, type AppShot } from "@/data/apps";

/**
 * Agrandissement plein écran d'une capture. S'appuie sur le Dialog Radix déjà utilisé par le site :
 * focus piégé, Échap pour fermer, retour du focus sur la vignette. Flèches gauche/droite et
 * balayage tactile pour naviguer.
 */
export const AppLightbox = ({
  app,
  shots,
  index,
  onIndexChange,
  onClose,
}: {
  app: AppCaseStudy;
  shots: (AppShot & { group: string })[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) => {
  const touchX = useRef<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = index !== null;
  // Mémorise l'élément qui a ouvert l'agrandissement pour lui rendre le focus à la fermeture.
  if (open && !opener.current && typeof document !== "undefined") opener.current = document.activeElement as HTMLElement | null;
  const current = open ? shots[index] : undefined;
  const go = (delta: number) => index !== null && onIndexChange((index + delta + shots.length) % shots.length);

  // Précharge les captures voisines pour une navigation sans attente.
  useEffect(() => {
    if (index === null) return;
    for (const delta of [-1, 1]) {
      const img = new Image();
      img.src = shotSrc(app, shots[(index + delta + shots.length) % shots.length].id, 1080);
    }
  }, [app, shots, index]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  };
  const onTouchStart = (e: TouchEvent) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    touchX.current = null;
  };

  const navButton =
    "w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-0 transition-colors";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[hsl(216_65%_8%/0.94)] backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            opener.current?.focus();
            opener.current = null;
          }}
          onKeyDown={onKeyDown}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-3 sm:p-6 outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          {current && index !== null && (
            <>
              <div className="w-full max-w-5xl flex items-center justify-between gap-3 text-white">
                <p className="text-xs sm:text-sm font-semibold text-cyan truncate">
                  {app.name} · {current.group}
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-white/75" aria-live="polite">
                    {index + 1} / {shots.length}
                  </span>
                  <DialogPrimitive.Close className={navButton} aria-label="Fermer l'agrandissement">
                    <X className="w-5 h-5" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 sm:gap-6 min-h-0 w-full max-w-5xl">
                <button type="button" onClick={() => go(-1)} className={`${navButton} hidden sm:flex`} aria-label="Capture précédente">
                  <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                </button>
                <img
                  key={current.id}
                  src={shotSrc(app, current.id, 1080)}
                  alt={current.alt}
                  width={SHOT_WIDTH}
                  height={SHOT_HEIGHT}
                  className="block w-auto max-w-full rounded-[1.4rem] shadow-2xl ring-1 ring-white/10 animate-fade-in motion-reduce:animate-none"
                  style={{ height: "min(calc(100dvh - 11rem), calc((100vw - 1.5rem) * 2.07))", aspectRatio: `${SHOT_WIDTH} / ${SHOT_HEIGHT}` }}
                />
                <button type="button" onClick={() => go(1)} className={`${navButton} hidden sm:flex`} aria-label="Capture suivante">
                  <ChevronRight className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>

              <div className="w-full max-w-xl flex items-center gap-3">
                <button type="button" onClick={() => go(-1)} className={`${navButton} sm:hidden`} aria-label="Capture précédente">
                  <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                </button>
                <div className="flex-1 text-center text-white">
                  <DialogPrimitive.Title className="text-sm sm:text-base font-semibold">{current.caption}</DialogPrimitive.Title>
                  <DialogPrimitive.Description className="sr-only">
                    Capture {index + 1} sur {shots.length}. Flèches gauche et droite pour naviguer, Échap pour fermer.
                  </DialogPrimitive.Description>
                </div>
                <button type="button" onClick={() => go(1)} className={`${navButton} sm:hidden`} aria-label="Capture suivante">
                  <ChevronRight className="w-6 h-6" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
