import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import type { AppCaseStudy } from "@/data/apps";
import { PhoneFrame } from "./PhoneFrame";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Vidéo de démonstration dans un cadre de téléphone : contrôles natifs, aucune lecture automatique,
 * chapitres cliquables qui positionnent la lecture et suivent l'avancement.
 */
export const AppVideo = ({ app }: { app: AppCaseStudy }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const { video } = app;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onTime = () => {
      if (el.paused && el.currentTime === 0) return setActive(null);
      let i = 0;
      video.chapters.forEach((c, k) => { if (el.currentTime >= c.time) i = k; });
      setActive(i);
    };
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("seeked", onTime);
    return () => { el.removeEventListener("timeupdate", onTime); el.removeEventListener("seeked", onTime); };
  }, [video.chapters]);

  const seek = (time: number) => {
    const el = ref.current;
    if (!el) return;
    el.currentTime = time;
    void el.play().catch(() => undefined);
  };

  return (
    <div className="grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-8 lg:gap-12 items-start">
      <div className="w-full max-w-[300px] lg:max-w-[320px] mx-auto">
        <PhoneFrame ratio={video.width / video.height}>
          <video
            ref={ref}
            className="absolute inset-0 w-full h-full object-cover"
            controls
            preload="metadata"
            playsInline
            muted
            poster={video.poster}
            width={video.width}
            height={video.height}
            aria-label={`Démonstration de ${app.name} sur un téléphone Android (${video.duration}, sans son)`}
          >
            <source src={video.src} type="video/mp4" />
            <p>
              Votre navigateur ne lit pas cette vidéo. <a href={video.src}>Télécharger la démonstration de {app.name}</a>.
            </p>
          </video>
        </PhoneFrame>
      </div>
      <div>
        <p className="text-muted-foreground">
          Parcours filmé sur le téléphone, en conditions réelles. Vidéo de {video.duration}, sans son. Cliquez sur une étape pour y aller directement.
        </p>
        <ol className="mt-5 space-y-2">
          {video.chapters.map((c, i) => (
            <li key={c.time}>
              <button
                type="button"
                onClick={() => seek(c.time)}
                aria-current={active === i ? "step" : undefined}
                className={`group w-full flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                  active === i
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <span
                  className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${
                    active === i ? "bg-primary text-primary-foreground" : "bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                  }`}
                >
                  <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs text-muted-foreground w-9 flex-shrink-0">{clock(c.time)}</span>
                <span className="text-sm font-medium">{c.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};
