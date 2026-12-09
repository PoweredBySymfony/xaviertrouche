import { useState } from "react";
import { ArrowUpRight, Briefcase, CalendarDays, GraduationCap, Handshake, Newspaper } from "lucide-react";
import { Frame, Status } from "./primitives";

const APP = "site-institutionnel";

const formations = [
  { title: "Conducteur d'engins", level: "CAP", domain: "Engins" },
  { title: "Canalisateur", level: "CAP", domain: "Réseaux" },
  { title: "Constructeur de routes", level: "Bac pro", domain: "Route" },
  { title: "Travaux publics", level: "BTS", domain: "Encadrement" },
  { title: "Chef de chantier", level: "Bac+3", domain: "Encadrement" },
  { title: "Constructeur en ouvrages d'art", level: "Bac pro", domain: "Ouvrages" },
];
const levels = ["Tous", "CAP", "Bac pro", "BTS", "Bac+3"] as const;

/** Catalogue : le filtre par niveau fonctionne dans la démo. */
export const SiteCatalogue = () => {
  const [level, setLevel] = useState<(typeof levels)[number]>("Tous");
  const shown = formations.filter((f) => level === "Tous" || f.level === level);
  return (
    <Frame app={APP} page="catalogue">
      <div className="rounded-[1.25rem] bg-navy text-navy-foreground p-5 mb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan">Catalogue</p>
        <p className="font-display text-lg font-bold mt-1">Nos formations aux métiers des travaux publics</p>
        <div className="flex flex-wrap gap-1.5 mt-3" role="group" aria-label="Filtrer par niveau">
          {levels.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${level === l ? "bg-cyan text-navy" : "bg-white/10 hover:bg-white/20"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground mb-2" aria-live="polite">{shown.length} formation(s)</p>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {shown.map((f) => (
          <li key={f.title} className="p-3 rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between">
              <Status tone="info">{f.level}</Status>
              <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
            </div>
            <p className="font-semibold text-xs mt-2">{f.title}</p>
            <p className="text-[11px] text-muted-foreground">{f.domain}</p>
          </li>
        ))}
      </ul>
    </Frame>
  );
};

const rubriques = [
  ["Objectifs", "Les compétences visées par la formation."],
  ["Prérequis et public", "Le niveau d'entrée et le public concerné."],
  ["Programme", "Les grands blocs d'enseignement, en centre et en entreprise."],
  ["Modalités d'évaluation", "Les épreuves et le mode de certification."],
  ["Débouchés et poursuite d'études", "Les métiers visés et les suites de parcours possibles."],
  ["Indicateurs de résultats", "Les taux publiés pour la formation."],
];

/** Accordéon fonctionnel : une rubrique ouverte à la fois. */
const FicheAccordion = () => {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mt-4 space-y-2">
      {rubriques.map(([title, text], i) => {
        const isOpen = open === i;
        return (
          <div key={title} className="rounded-xl border border-border bg-card text-xs">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`fiche-rubrique-${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
              className="w-full flex items-center justify-between px-3 py-2.5 font-semibold text-left hover:text-primary"
            >
              {title}
              <span className="text-muted-foreground text-sm leading-none" aria-hidden="true">{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && (
              <p id={`fiche-rubrique-${i}`} className="px-3 pb-3 text-muted-foreground">
                {text} <span className="italic">Texte d'exemple.</span>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const SiteFiche = () => (
  <Frame app={APP} page="fiche-formation">
    <div className="grid md:grid-cols-[1fr_200px] gap-4">
      <div>
        <Status tone="info">Bac pro · en alternance</Status>
        <p className="font-display text-lg font-bold mt-2">Constructeur de routes</p>
        <p className="text-xs text-muted-foreground mt-1">Fiche structurée : mêmes rubriques pour chaque formation.</p>
        <FicheAccordion />
      </div>
      <aside className="rounded-2xl bg-secondary/60 p-4 text-xs space-y-3 h-fit">
        <p className="flex items-center gap-2"><GraduationCap className="w-4 h-4 text-primary" aria-hidden="true" />Niveau 4</p>
        <p className="flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary" aria-hidden="true" />Rentrée en septembre</p>
        <p className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary" aria-hidden="true" />Contrat d'apprentissage</p>
        <span className="block text-center h-8 leading-8 rounded-full bg-primary text-primary-foreground font-semibold">Candidater</span>
      </aside>
    </div>
  </Frame>
);

export const SiteEntreprises = () => (
  <Frame app={APP} page="espace-entreprises">
    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-strong">Publics</p>
    <p className="font-display text-lg font-bold">Un chemin par public</p>
    <div className="grid sm:grid-cols-3 gap-3 mt-4">
      {[
        [GraduationCap, "Futurs apprentis", "Métiers, formations, alternance"],
        [Handshake, "Entreprises", "Recruter un alternant, former ses équipes"],
        [Newspaper, "Actualités", "Vie du centre et événements"],
      ].map(([Icon, title, text]) => {
        const I = Icon as typeof Handshake;
        return (
          <div key={title as string} className="p-4 rounded-2xl border border-border bg-card">
            <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <I className="w-4 h-4" aria-hidden="true" />
            </span>
            <p className="font-semibold text-xs mt-3">{title as string}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{text as string}</p>
          </div>
        );
      })}
    </div>
    <div className="mt-4 p-4 rounded-2xl bg-navy text-navy-foreground text-xs flex flex-wrap items-center gap-3">
      <Handshake className="w-5 h-5 text-cyan" aria-hidden="true" />
      <span className="font-semibold">Espace entreprises : déposer une offre d'alternance</span>
      <ArrowUpRight className="w-4 h-4 ml-auto" aria-hidden="true" />
    </div>
  </Frame>
);
