import {
  Atom,
  ChartGantt,
  Check,
  Database,
  FileCode2,
  GitBranch,
  Handshake,
  Layers,
  ListOrdered,
  ListTodo,
  MessageCircle,
  Plug,
  Scale,
  Shuffle,
  SquareKanban,
  Terminal,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { families, type Family } from "@/lib/families";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

interface Expertise {
  family: Family;
  pitch: string;
  can: string[];
  tools: { name: string; icon: LucideIcon }[];
}

const expertises: Expertise[] = [
  {
    family: "pilot",
    pitch: "Faire avancer un projet SI, du besoin à la mise en service.",
    can: [
      "Cadrer et analyser les besoins",
      "Coordonner direction, équipes et prestataires",
      "Planifier, suivre les risques et rendre compte",
      "Conduire le changement et organiser la recette",
      "Restituer aux décideurs",
    ],
    tools: [
      { name: "Jira", icon: SquareKanban },
      { name: "Redmine", icon: ListTodo },
      { name: "GitLab", icon: GitBranch },
      { name: "Microsoft Project", icon: ChartGantt },
    ],
  },
  {
    family: "product",
    pitch: "Donner une direction claire et mesurer l'avancement.",
    can: [
      "Construire et prioriser un backlog",
      "Découper en périmètres fonctionnels",
      "Définir des indicateurs et KPI",
      "Suivre le budget avec CPI et SPI",
      "Animer les comités et rédiger les comptes rendus",
    ],
    tools: [
      { name: "Jira", icon: SquareKanban },
      { name: "Microsoft Project", icon: ChartGantt },
    ],
  },
  {
    family: "dev",
    pitch: "Comprendre et construire la technique que je pilote.",
    can: [
      "Développer des applications web Symfony / PHP",
      "Créer des interfaces React",
      "Intégrer des API entre outils",
      "Écrire des requêtes SQL",
      "Mettre en place une chaîne CI/CD",
    ],
    tools: [
      { name: "Symfony", icon: Layers },
      { name: "PHP", icon: FileCode2 },
      { name: "API", icon: Plug },
      { name: "SQL", icon: Database },
      { name: "React", icon: Atom },
      { name: "Python", icon: Terminal },
      { name: "CI/CD", icon: Workflow },
    ],
  },
];

const softSkills: { name: string; icon: LucideIcon }[] = [
  { name: "Communication", icon: MessageCircle },
  { name: "Leadership transversal", icon: Users },
  { name: "Gestion des conflits", icon: Scale },
  { name: "Négociation", icon: Handshake },
  { name: "Organisation et priorisation", icon: ListOrdered },
  { name: "Adaptabilité", icon: Shuffle },
];

export const SkillsSection = () => {
  return (
    <section id="expertises" aria-label="Expertises" className="py-24 bg-secondary/50 scroll-mt-24">
      <div className="section-container">
        <SectionHeading
          eyebrow="Expertises"
          title="Trois familles, un même fil"
          intro="Le pilotage de projet, appuyé sur une vraie pratique du développement."
        />

        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Hard skills
        </h3>
        <div className="grid lg:grid-cols-3 gap-6">
          {expertises.map((exp, i) => {
            const f = families[exp.family];
            return (
              <Reveal
                as="article"
                key={exp.family}
                delay={i * 100}
                className={`card-soft card-hover overflow-hidden flex flex-col ${f.ring}`}
              >
                <div className={`${f.soft} px-7 pt-7 pb-6`}>
                  <span
                    className={`w-14 h-14 rounded-2xl ${f.bg} text-white dark:text-navy flex items-center justify-center shadow-md`}
                  >
                    <f.icon className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <h4 className="text-xl mt-5 text-foreground">{f.label}</h4>
                  <p className="text-sm text-muted-foreground mt-2">{exp.pitch}</p>
                </div>
                <div className="px-7 py-6 flex-1 flex flex-col">
                  <p className={`text-xs font-semibold uppercase tracking-wider ${f.text}`}>
                    Ce que je sais faire
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {exp.can.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-full ${f.soft} ${f.text} flex items-center justify-center flex-shrink-0`}
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className={`mt-6 text-xs font-semibold uppercase tracking-wider ${f.text}`}>Outils</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {exp.tools.map((tool) => (
                      <li
                        key={tool.name}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${f.border} ${f.soft} text-foreground`}
                      >
                        <tool.icon className={`w-3.5 h-3.5 ${f.text}`} aria-hidden="true" />
                        {tool.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="card-soft mt-6 p-7">
          <h3 className="text-lg">Soft skills</h3>
          <ul className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {softSkills.map((s) => (
              <li
                key={s.name}
                className="flex flex-col items-center text-center gap-2 p-4 rounded-3xl bg-secondary/70 text-sm font-medium text-foreground transition-transform duration-200 hover:-translate-y-1"
              >
                <span className="w-10 h-10 rounded-2xl bg-card text-primary flex items-center justify-center shadow-sm">
                  <s.icon className="w-5 h-5" aria-hidden="true" />
                </span>
                {s.name}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
};
