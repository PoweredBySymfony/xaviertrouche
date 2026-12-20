import { ArrowRight, Briefcase, CalendarDays, GitMerge, GraduationCap, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { caseStudies } from "@/data/experiences";
import { realisationsForPeriod } from "@/data/realisations";
import { families } from "@/lib/families";
import { frenchSpacing } from "@/lib/utils";
import { apps } from "@/data/apps";
import { AppCard } from "./apps/AppCard";
import { RealisationCard } from "./RealisationCard";
import { Reveal } from "./Reveal";
import { ProfileLinks } from "./ProfileLinks";
import { SectionHeading } from "./SectionHeading";

/**
 * Réalisations : une frise des périodes, et sous chaque période les études de cas qui s'y rattachent,
 * comme des compétences rattachées à une expérience LinkedIn.
 */
export const CaseStudiesSection = () => {
  return (
    <section id="realisations" aria-label="Réalisations" className="py-24 scroll-mt-24">
      <div className="section-container">
        <SectionHeading
          eyebrow="Réalisations"
          title="Études de cas, période par période"
          intro="Chaque réalisation est rattachée à l'expérience où elle a été menée. Cliquez sur une carte pour voir le contexte, mon rôle et les écrans."
        />

        <ol className="frise space-y-8">
          {caseStudies.map((period) => {
            const f = families[period.family];
            const Icon = period.kind === "training" ? GraduationCap : Briefcase;
            const items = realisationsForPeriod(period.slug);
            return (
              <li key={period.slug} className="frise-item">
                <span className="frise-dot" aria-hidden="true" />
                <p className="frise-year">
                  <span className={f.text}>{period.years}</span>
                  {period.parallelTo && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-card border border-border text-[11px] font-semibold text-muted-foreground">
                      <GitMerge className="w-3 h-3" aria-hidden="true" />
                      {period.parallelTo}
                    </span>
                  )}
                </p>
                <Reveal className={`rounded-[1.75rem] ${f.soft} p-5 sm:p-7`}>
                  <div className="flex flex-wrap items-start gap-4">
                    <span className={`w-12 h-12 rounded-2xl ${f.bg} text-white dark:text-navy flex items-center justify-center shadow-md flex-shrink-0`}>
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <div className="flex-1 min-w-[220px]">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-card border ${f.border} ${f.text}`}>
                        {period.label}
                      </span>
                      <h3 className="text-xl sm:text-2xl mt-3 text-foreground">{period.role}</h3>
                      <p className="text-sm text-muted-foreground mt-0.5">{period.organization}</p>
                      <p className={`mt-2 inline-flex items-center gap-1.5 text-sm font-semibold ${f.text}`}>
                        <CalendarDays className="w-4 h-4" aria-hidden="true" />
                        {period.period}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2 max-w-2xl leading-relaxed">{frenchSpacing(period.summary)}</p>
                    </div>
                    <Link
                      to={`/experience/${period.slug}`}
                      className={`inline-flex items-center gap-2 h-10 px-4 rounded-full bg-card border ${f.border} text-sm font-semibold ${f.text} hover:shadow-md transition-shadow`}
                    >
                      Voir l'expérience
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>

                  {items.length > 0 && (
                    <>
                      <p className="mt-6 mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {items.length} étude{items.length > 1 ? "s" : ""} de cas rattachée{items.length > 1 ? "s" : ""}
                      </p>
                      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {items.map((r) => (
                          <li key={r.slug}>
                            <RealisationCard r={r} compact />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </Reveal>
              </li>
            );
          })}
          <li id="applications" className="frise-item scroll-mt-24">
            <span className="frise-dot" aria-hidden="true" />
            <p className="frise-year">
              <span className="inline-flex items-center gap-1.5 text-pilot">
                <GitMerge className="w-4 h-4" aria-hidden="true" />
                En parallèle
              </span>
            </p>
            <Reveal className="rounded-[1.75rem] bg-pilot-soft p-4 sm:p-7">
              <div className="flex flex-wrap items-start gap-4">
                <span className="w-12 h-12 rounded-2xl bg-pilot text-white dark:text-navy flex items-center justify-center shadow-md flex-shrink-0">
                  <Smartphone className="w-6 h-6" aria-hidden="true" />
                </span>
                <div className="flex-1 min-w-[220px]">
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-card border border-pilot/30 text-pilot">
                    Projets personnels
                  </span>
                  <h3 className="text-xl sm:text-2xl mt-3 text-foreground">Applications Android</h3>
                  <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                    Deux applications que j'ai conçues et développées de bout en bout, en dehors de toute entreprise, et que j'utilise sur mon téléphone. Vidéo de démonstration et écrans réels sur chaque page.
                  </p>
                </div>
              </div>
              <ul className="mt-6 grid lg:grid-cols-2 gap-4">
                {apps.map((app) => (
                  <li key={app.slug}>
                    <AppCard app={app} />
                  </li>
                ))}
              </ul>
            </Reveal>
          </li>
        </ol>
        <ProfileLinks className="mt-10" />
      </div>
    </section>
  );
};
