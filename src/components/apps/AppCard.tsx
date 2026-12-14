import { ArrowRight, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { SHOT_HEIGHT, SHOT_WIDTH, shotSrc, type AppCaseStudy } from "@/data/apps";
import { PhoneFrame } from "./PhoneFrame";

/** Carte d'une application personnelle : visuel dans un cadre de téléphone, accroche et stack. Toute la carte est un lien. */
export const AppCard = ({ app, headingLevel = 4 }: { app: AppCaseStudy; headingLevel?: 3 | 4 }) => {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  return (
    <Link
      to={app.path}
      className="group card-soft card-hover h-full flex flex-col sm:flex-row items-stretch gap-5 p-5 sm:p-6 overflow-hidden"
      aria-label={`${app.name} : voir l'étude de cas de l'application`}
    >
      <div className="relative flex-shrink-0 self-center sm:self-stretch w-[150px] sm:w-[140px] rounded-[1.5rem] bg-secondary flex items-end justify-center pt-5 px-4 overflow-hidden">
        <div className="w-full max-w-[112px] translate-y-6 transition-transform duration-500 group-hover:translate-y-3 motion-reduce:transition-none">
          <PhoneFrame>
            <img
              src={shotSrc(app, app.cardShot, 480)}
              alt=""
              width={SHOT_WIDTH}
              height={SHOT_HEIGHT}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
          </PhoneFrame>
        </div>
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-pilot-soft text-pilot">
          <Smartphone className="w-3 h-3" aria-hidden="true" /> Application Android · projet personnel
        </span>
        <Heading className="text-xl mt-3 text-foreground">{app.name}</Heading>
        <p className="text-sm text-muted-foreground mt-2">{app.cardText}</p>
        <ul className="flex flex-wrap gap-1.5 mt-4" aria-label="Technologies">
          {app.stack.slice(0, 5).map((t) => (
            <li key={t} className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-dev/30 bg-dev-soft">
              {t}
            </li>
          ))}
        </ul>
        <span className="mt-auto pt-5 inline-flex items-center gap-2 text-sm font-semibold text-pilot">
          Visiter l'application
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
};
