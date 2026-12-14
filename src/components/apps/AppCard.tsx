import { ArrowRight, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { SHOT_HEIGHT, SHOT_WIDTH, shotSrc, type AppCaseStudy } from "@/data/apps";
import { PhoneFrame } from "./PhoneFrame";

/**
 * Devanture d'une application : son écran d'accueil dans un téléphone entier (portrait, jamais tronqué),
 * accroche et stack. Toute la carte est un lien.
 */
export const AppCard = ({ app, headingLevel = 4 }: { app: AppCaseStudy; headingLevel?: 3 | 4 }) => {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  return (
    <Link
      to={app.path}
      className="group card-soft card-hover h-full flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6 p-5 sm:p-6"
      aria-label={`${app.name} : voir l'étude de cas de l'application`}
    >
      <div className="flex-shrink-0 w-[132px] sm:w-[124px] rounded-[1.5rem] bg-secondary p-3">
        <PhoneFrame className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-2deg] motion-reduce:transition-none">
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
      <div className="flex-1 min-w-0 w-full flex flex-col self-stretch justify-center">
        <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-pilot-soft text-pilot">
          <Smartphone className="w-3 h-3 flex-shrink-0" aria-hidden="true" /> Application Android · projet personnel
        </span>
        <Heading className="text-xl mt-2.5 text-foreground">{app.name}</Heading>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{app.cardText}</p>
        <ul className="flex flex-wrap gap-1.5 mt-3" aria-label="Technologies">
          {app.stack.slice(0, 4).map((t) => (
            <li key={t} className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-dev/30 bg-dev-soft">
              {t}
            </li>
          ))}
        </ul>
        <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-pilot">
          Visiter l'application
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
};
