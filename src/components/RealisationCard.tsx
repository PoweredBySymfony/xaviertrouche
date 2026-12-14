import { ArrowRight, FlaskConical, Images, Workflow } from "lucide-react";
import { Link } from "react-router-dom";
import type { Realisation } from "@/data/realisations";
import { families } from "@/lib/families";
import { frenchSpacing } from "@/lib/utils";

/** Carte cliquable d'une étude de cas : toute la carte est un lien. */
export const RealisationCard = ({ r, compact = false, headingLevel = 4 }: { r: Realisation; compact?: boolean; headingLevel?: 3 | 4 }) => {
  const f = families[r.family];
  const Icon = f.icon;
  const Heading = headingLevel === 3 ? "h3" : "h4";
  return (
    <Link
      to={`/realisation/${r.slug}`}
      className={`group card-soft card-hover ${f.ring} h-full flex flex-col p-5 sm:p-6`}
      aria-label={`${r.title} : lire l'étude de cas`}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className={`w-11 h-11 rounded-2xl ${f.bg} text-white dark:text-navy flex items-center justify-center shadow-md flex-shrink-0 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105`}
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </span>
        <span className="flex flex-wrap justify-end gap-1.5">
          {r.simulation && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-product-soft text-product">
              <FlaskConical className="w-3 h-3" aria-hidden="true" /> Simulation
            </span>
          )}
          {r.gallery && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-secondary text-muted-foreground">
              <Images className="w-3 h-3" aria-hidden="true" /> Écrans
            </span>
          )}
          {r.schema && !r.simulation && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-secondary text-muted-foreground">
              <Workflow className="w-3 h-3" aria-hidden="true" /> Schéma
            </span>
          )}
        </span>
      </div>
      <Heading className="text-lg mt-4 text-foreground leading-snug">{frenchSpacing(r.title)}</Heading>
      {!compact && <p className="text-sm text-muted-foreground mt-2">{frenchSpacing(r.tagline)}</p>}
      <ul className="flex flex-wrap gap-1.5 mt-4" aria-label="Compétences">
        {r.skills.slice(0, compact ? 3 : 4).map((s) => (
          <li key={s} className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${f.border} ${f.soft}`}>
            {s}
          </li>
        ))}
      </ul>
      <span className={`mt-auto pt-5 inline-flex items-center gap-2 text-sm font-semibold ${f.text}`}>
        Lire l'étude de cas
        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
};
