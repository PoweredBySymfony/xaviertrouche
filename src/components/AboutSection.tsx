import { ClipboardList, CodeXml, GraduationCap, Server } from "lucide-react";
import { Reveal } from "./Reveal";

const steps = [
  {
    icon: CodeXml,
    period: "2022 — 2025",
    title: "Développement",
    text: "BUT Informatique et alternance développeur : applications web, API, bases de données.",
    tone: "bg-dev-soft text-dev",
  },
  {
    icon: Server,
    period: "Avril — juillet 2024",
    title: "DevOps",
    text: "Stage DevOps : application de gestion du matériel de prêt, services conteneurisés.",
    tone: "bg-dev-soft text-dev",
  },
  {
    icon: ClipboardList,
    period: "Depuis septembre 2025",
    title: "Pilotage de projet",
    text: "Apprenti chef de projet IT : audit du SI, coordination multi-acteurs, déploiements.",
    tone: "bg-pilot-soft text-pilot",
  },
  {
    icon: GraduationCap,
    period: "Depuis 2025 — en cours",
    title: "Cycle ingénierie",
    text: "Institut G4 : management de projet SI, titre RNCP niveau 7 en préparation.",
    tone: "bg-product-soft text-product",
  },
];

export const AboutSection = () => {
  return (
    <section id="about" aria-labelledby="about-title" className="py-24 scroll-mt-24">
      <div className="section-container grid lg:grid-cols-2 gap-12 items-start">
        <Reveal>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan" aria-hidden="true" />
            À propos
          </span>
          <h2 id="about-title" className="text-3xl sm:text-4xl mt-4 mb-6">
            Du code au pilotage de projet
          </h2>
          <div className="space-y-4 text-muted-foreground text-lg leading-relaxed">
            <p>
              J'ai commencé par le développement : applications web, API, tableaux de bord, en
              entreprise comme en formation.
            </p>
            <p>
              Sur ces projets, j'ai vu ce qui fait la différence : un besoin bien compris, des
              priorités claires, des parties prenantes alignées. J'ai donc choisi le management de
              projet SI.
            </p>
            <p>
              Depuis septembre 2025, je suis apprenti chef de projet IT au service informatique de
              l'ECIR, à Mallemort, et je suis le cycle ingénierie de l'Institut G4 à Marseille.
            </p>
            <p className="text-foreground font-medium">
              Je recherche un CDI à partir de septembre 2027 : chef de projet IT en priorité,
              Product Owner, PMO ou développeur full stack.
            </p>
          </div>
        </Reveal>

        <ol className="grid sm:grid-cols-2 gap-4" aria-label="Étapes du parcours">
          {steps.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 80} className="card-soft card-hover p-6">
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center ${step.tone}`}>
                <step.icon className="w-6 h-6" aria-hidden="true" />
              </span>
              <p className="mt-4 text-xs font-semibold text-primary">{step.period}</p>
              <h3 className="text-lg mt-1">{step.title}</h3>
              <p className="text-sm text-muted-foreground mt-2">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
};
