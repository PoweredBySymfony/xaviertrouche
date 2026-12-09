import { Briefcase, CalendarDays, Car, Drum, GraduationCap, Languages, PersonStanding } from "lucide-react";
import { Link } from "react-router-dom";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

interface Step {
  kind: "Expérience" | "Formation";
  period: string;
  title: string;
  place: string;
  text: string;
  link?: { to: string; label: string };
}

// Frise antichronologique, comme sur le CV.
const steps: Step[] = [
  {
    kind: "Expérience",
    period: "Depuis septembre 2025",
    title: "Apprenti chef de projet IT",
    place: "ECIR, Mallemort — service informatique",
    text: "Audit du SI, coordination multi-acteurs, déploiements et applications internes.",
    link: { to: "/experience/ecir-apprentissage", label: "Voir l'étude de cas" },
  },
  {
    kind: "Formation",
    period: "Depuis 2025 — en cours",
    title: "Cycle ingénierie Bac+5",
    place: "Institut G4, Marseille",
    text: "Informatique et management de projet SI. Prépare au titre RNCP niveau 7 Chef de Projet Système d'Information.",
    link: { to: "/experience/simgame-g4", label: "Voir la simulation SimGame" },
  },
  {
    kind: "Expérience",
    period: "Septembre 2024 — août 2025",
    title: "Développeur en alternance",
    place: "Nocika, Salon-de-Provence",
    text: "PIM produit propagé par API, refonte d'un outil de tableaux de bord.",
    link: { to: "/experience/nocika", label: "Voir l'étude de cas" },
  },
  {
    kind: "Expérience",
    period: "Avril — juillet 2024",
    title: "Stage DevOps",
    place: "ECIR, Mallemort",
    text: "Participation à une application de gestion du matériel de prêt.",
    link: { to: "/experience/ecir", label: "Voir l'étude de cas" },
  },
  {
    kind: "Formation",
    period: "2022 — 2025",
    title: "BUT Informatique",
    place: "IUT de Montpellier, antenne de Sète",
    text: "Conception d'applications, systèmes et gestion de projets. Formation terminée.",
    link: { to: "/apprentissage", label: "Portfolio de compétences du BUT" },
  },
  {
    kind: "Formation",
    period: "2022",
    title: "Baccalauréat",
    place: "Lycée L'Empéri, Salon-de-Provence",
    text: "Spécialités Mathématiques et NSI.",
  },
];

const languages = [
  { name: "Anglais", level: "B2" },
  { name: "Italien", level: "B1" },
];

const interests = [
  { icon: Drum, name: "Batterie", since: "depuis 2013" },
  { icon: PersonStanding, name: "Karaté", since: "depuis 2009" },
  { icon: Car, name: "Rallye", since: "depuis 2019" },
];

export const EducationSection = () => {
  return (
    <section id="parcours" aria-label="Parcours" className="py-24 scroll-mt-24">
      <div className="section-container">
        <SectionHeading eyebrow="Parcours" title="Expériences et formation" />

        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-10">
          <ol className="frise space-y-6">
            {steps.map((step, i) => {
              const isWork = step.kind === "Expérience";
              const Icon = isWork ? Briefcase : GraduationCap;
              return (
                <Reveal as="li" key={step.title} delay={i * 60} className="frise-item">
                  <span className="frise-dot" aria-hidden="true" />
                  <div className="card-soft card-hover p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          isWork ? "bg-pilot-soft text-pilot" : "bg-product-soft text-product"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        {step.kind}
                      </span>
                      <span className="text-xs font-semibold text-muted-foreground">{step.period}</span>
                    </div>
                    <h3 className="text-lg mt-3 text-foreground">{step.title}</h3>
                    <p className="text-sm font-medium text-muted-foreground">{step.place}</p>
                    <p className="text-sm text-muted-foreground mt-2">{step.text}</p>
                    {step.link && (
                      <Link
                        to={step.link.to}
                        className="inline-flex mt-3 text-sm font-semibold text-primary hover:underline underline-offset-4"
                      >
                        {step.link.label}
                        <span className="sr-only"> : {step.title}</span>
                      </Link>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </ol>

          <div className="space-y-6">
            <Reveal className="card-soft p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-10 h-10 rounded-2xl bg-pilot-soft text-pilot flex items-center justify-center">
                  <Languages className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg">Langues</h3>
              </div>
              <ul className="space-y-2">
                {languages.map((lang) => (
                  <li key={lang.name} className="flex items-center justify-between text-sm">
                    <span className="text-foreground font-medium">{lang.name}</span>
                    <span className="px-3 py-1 rounded-full bg-secondary text-xs font-semibold">{lang.level}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="card-soft p-6" delay={80}>
              <h3 className="text-lg mb-4">Centres d'intérêt</h3>
              <ul className="grid grid-cols-3 gap-3">
                {interests.map((it) => (
                  <li
                    key={it.name}
                    className="flex flex-col items-center text-center gap-2 p-3 rounded-3xl bg-secondary/70 transition-transform duration-200 hover:-translate-y-1"
                  >
                    <span className="w-11 h-11 rounded-full bg-navy text-navy-foreground flex items-center justify-center">
                      <it.icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-foreground">{it.name}</span>
                    <span className="text-xs text-muted-foreground">{it.since}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="card-soft p-6" delay={160}>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-10 h-10 rounded-2xl bg-product-soft text-product flex items-center justify-center">
                  <CalendarDays className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-lg">Événement</h3>
              </div>
              <p className="text-sm font-semibold text-foreground">La Nuit de l'Info</p>
              <p className="text-sm text-muted-foreground">Compétition nationale de développement</p>
              <p className="text-xs font-semibold text-primary mt-1">Décembre 2022</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
