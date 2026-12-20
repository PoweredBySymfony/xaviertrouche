import { Link } from "react-router-dom";
import { ArrowRight, Download, Mail } from "lucide-react";
import { metiers } from "@/data/metiers";
import { profile } from "@/data/profile";
import type { Family } from "@/lib/families";

type Props = {
  /** Familles de la page (étude de cas, expérience…) : les pages profil correspondantes passent en premier. */
  families?: Family[];
  /** Slug d'étude de cas : les pages profil qui la citent passent aussi en premier. */
  caseSlug?: string;
  className?: string;
};

/** Maillage interne : pages profil, CV et contact accessibles en un clic, avec des cibles tactiles de 44 px. */
export const ProfileLinks = ({ families = [], caseSlug, className = "" }: Props) => {
  const relevant = (m: (typeof metiers)[number]) => families.includes(m.family) || (!!caseSlug && m.cases.includes(caseSlug));
  const ordered = [...metiers.filter(relevant), ...metiers.filter((m) => !relevant(m))];
  return (
    <nav aria-label="Profils, CV et contact" className={`card-soft p-5 sm:p-6 ${className}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Mon profil pour ce poste</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {ordered.map((m) => (
          <li key={m.path}>
            <Link
              to={m.path}
              className={`inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full border text-sm font-semibold transition-colors hover:border-primary hover:text-primary ${
                relevant(m) ? "border-primary/40 bg-primary/5 text-primary" : "border-border text-foreground"
              }`}
            >
              {m.label}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={profile.cvUrl} download className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full bg-navy text-navy-foreground text-sm font-semibold">
          <Download className="w-4 h-4" aria-hidden="true" /> Télécharger mon CV
        </a>
        <Link to="/contact/" className="inline-flex items-center gap-2 min-h-11 px-5 rounded-full border border-border text-sm font-semibold hover:border-primary hover:text-primary">
          <Mail className="w-4 h-4" aria-hidden="true" /> Me contacter
        </Link>
      </div>
    </nav>
  );
};
