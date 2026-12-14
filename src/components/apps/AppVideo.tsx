import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from "lucide-react";
import type { AppCaseStudy } from "@/data/apps";
import { PhoneFrame } from "./PhoneFrame";

const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

// Le cadre ajoute 3,2 % de largeur de bord de chaque côté : rapport largeur / hauteur du cadre complet.
const frameRatio = (r: number) => 1 / (0.936 / r + 0.064);

/**
 * Démonstration vidéo dans un cadre de téléphone, avec un lecteur maison :
 * - les contrôles sont sous la vidéo, jamais par-dessus (la barre de navigation et le bouton
 *   « Passer l'intro » de l'application restent visibles) ;
 * - plein écran personnalisé : vidéo portrait centrée, entière, non recadrée ;
 * - chapitres cliquables, chapitre actif dès 0:00, progression, pas de boucle, bouton Revoir.
 * Le composant est remonté pour chaque application (key = slug) et la vidéo est rechargée.
 */
export const AppVideo = ({ app }: { app: AppCaseStudy }) => {
  const { video } = app;
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(video.seconds);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [full, setFull] = useState<"native" | "css" | null>(null);

  // Changement d'application : on repart d'une vidéo neuve, arrêtée, au début.
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    el.load();
    setTime(0);
    setDuration(video.seconds);
    setPlaying(false);
    setEnded(false);
    return () => el.pause();
  }, [video.src, video.seconds]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const sync = () => setTime(el.currentTime);
    const meta = () => Number.isFinite(el.duration) && el.duration > 0 && setDuration(el.duration);
    const play = () => { setPlaying(true); setEnded(false); };
    const pause = () => setPlaying(false);
    const end = () => { setPlaying(false); setEnded(true); setTime(el.duration || video.seconds); };
    const events: [string, () => void][] = [["timeupdate", sync], ["seeked", sync], ["loadedmetadata", meta], ["play", play], ["pause", pause], ["ended", end]];
    events.forEach(([e, f]) => el.addEventListener(e, f));
    return () => events.forEach(([e, f]) => el.removeEventListener(e, f));
  }, [video.seconds]);

  const play = useCallback(() => { void videoRef.current?.play().catch(() => undefined); }, []);
  const toggle = () => {
    const el = videoRef.current;
    if (!el) return;
    if (ended) { el.currentTime = 0; play(); } else if (el.paused) play(); else el.pause();
  };
  const seek = (t: number, autoplay = true) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = Math.min(Math.max(t, 0), duration - 0.05);
    setTime(el.currentTime);
    setEnded(false);
    if (autoplay) play();
  };

  // Plein écran : API native sur le conteneur (vidéo + contrôles), sinon superposition CSS (iPhone).
  const exitFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    setFull(null);
  }, []);
  const enterFull = () => {
    const el = wrapRef.current;
    if (el?.requestFullscreen) {
      el.requestFullscreen().then(() => setFull("native"), () => setFull("css"));
    } else setFull("css");
  };
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement) setFull((f) => (f === "native" ? null : f)); };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  useEffect(() => {
    if (full !== "css") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(null);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
  }, [full]);
  useEffect(() => () => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); }, []);

  const chapters = video.chapters;
  let active = 0;
  chapters.forEach((c, k) => { if (time >= c.time) active = k; });
  const chapterEnd = (k: number) => (k + 1 < chapters.length ? chapters[k + 1].time : duration);
  const chapterProgress = (k: number) => Math.min(1, Math.max(0, (time - chapters[k].time) / (chapterEnd(k) - chapters[k].time)));
  const progress = duration ? Math.min(1, time / duration) : 0;
  const ratio = frameRatio(video.width / video.height);
  const isFull = full !== null;

  const iconButton =
    "w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center transition-colors focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2";

  return (
    <div className="grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
      <div
        ref={wrapRef}
        className={
          isFull
            ? "fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-[hsl(216_65%_6%)] p-4 sm:p-6"
            : "w-full max-w-[300px] lg:max-w-[320px] mx-auto"
        }
        role={isFull ? "dialog" : undefined}
        aria-modal={isFull ? true : undefined}
        aria-label={isFull ? `Démonstration de ${app.name} en plein écran` : undefined}
      >
        <div
          className="mx-auto w-full"
          style={isFull ? { width: `min(100%, calc((100dvh - 9.5rem) * ${ratio.toFixed(4)}))` } : undefined}
        >
          <PhoneFrame ratio={video.width / video.height}>
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-contain bg-black cursor-pointer"
              preload="metadata"
              playsInline
              muted
              poster={video.poster}
              width={video.width}
              height={video.height}
              onClick={toggle}
              aria-label={`Démonstration de ${app.name} sur un téléphone Android (${video.duration}, sans son)`}
            >
              <source src={video.src} type="video/mp4" />
              <p>
                Votre navigateur ne lit pas cette vidéo. <a href={video.src}>Télécharger la démonstration de {app.name}</a>.
              </p>
            </video>
          </PhoneFrame>
        </div>

        {/* Contrôles : sous la vidéo, jamais en surimpression. */}
        <div className={isFull ? "w-full max-w-md text-white" : "mt-4 w-full"}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              className={`${iconButton} ${isFull ? "bg-white text-navy hover:bg-white/90" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
              aria-label={ended ? "Revoir la démonstration" : playing ? "Mettre en pause" : "Lire la démonstration"}
            >
              {ended ? <RotateCcw className="w-5 h-5" aria-hidden="true" /> : playing ? <Pause className="w-5 h-5" aria-hidden="true" /> : <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />}
            </button>
            <div className="relative flex-1 min-w-0 h-11 flex items-center">
              <input
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={Math.min(time, duration)}
                onChange={(e) => seek(Number(e.target.value), playing)}
                className="video-range w-full"
                style={{ ["--progress" as string]: `${progress * 100}%` }}
                aria-label="Position dans la vidéo"
                aria-valuetext={`${clock(time)} sur ${clock(duration)}, ${chapters[active].label}`}
              />
              {chapters.slice(1).map((c) => (
                <span
                  key={c.time}
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-0.5 h-2.5 rounded-full bg-background/90"
                  style={{ left: `${(c.time / duration) * 100}%` }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={isFull ? exitFull : enterFull}
              className={`${iconButton} ${isFull ? "bg-white/10 text-white hover:bg-white/20" : "border border-border bg-card hover:border-primary hover:text-primary"}`}
              aria-label={isFull ? "Quitter le plein écran" : "Voir en plein écran"}
            >
              {isFull ? <Minimize2 className="w-5 h-5" aria-hidden="true" /> : <Maximize2 className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
          <div className={`mt-1 flex items-center justify-between gap-3 text-xs ${isFull ? "text-white/75" : "text-muted-foreground"}`}>
            <span className="font-mono tabular-nums" aria-hidden="true">
              {clock(time)} / {clock(duration)}
            </span>
            <span className="truncate text-right">{ended ? "Fin de la démonstration" : chapters[active].label}</span>
          </div>
        </div>
      </div>

      <div className="min-w-0">
        <p className="text-muted-foreground leading-relaxed">
          Parcours filmé sur le téléphone, en conditions réelles. Vidéo de {video.duration}, sans son. Cliquez sur une étape pour y aller directement.
        </p>
        <ol className="mt-5 space-y-2">
          {chapters.map((c, i) => {
            const isActive = !ended && active === i;
            const done = ended || i < active;
            return (
              <li key={c.time}>
                <button
                  type="button"
                  onClick={() => seek(c.time)}
                  aria-current={isActive ? "step" : undefined}
                  className={`group relative w-full overflow-hidden flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                    isActive ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card hover:border-primary/50"
                  }`}
                >
                  <span
                    className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : done
                          ? "bg-primary/15 text-primary"
                          : "bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground w-9 flex-shrink-0">{clock(c.time)}</span>
                  <span className="text-sm font-medium">{c.label}</span>
                  {isActive && (
                    <span className="absolute left-0 bottom-0 h-0.5 bg-primary transition-[width] duration-200" style={{ width: `${chapterProgress(i) * 100}%` }} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        {ended && (
          <button
            type="button"
            onClick={() => seek(0)}
            className="mt-4 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" /> Revoir la démonstration
          </button>
        )}
      </div>
    </div>
  );
};
