import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Images,
  Info,
  ListChecks,
  PackageCheck,
  Sparkles,
  Target,
  UserRound,
  Workflow,
  Wrench,
} from "lucide-react";
import { Header } from "@/components/Header";
import { ProfileLinks } from "@/components/ProfileLinks";
import { Footer } from "@/components/Footer";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Reveal } from "@/components/Reveal";
import { ScreenGallery } from "@/components/mockups/ScreenGallery";
import { galleries } from "@/components/mockups/registry";
import { Schema } from "@/components/mockups/Schemas";
import { realisationBySlug, realisations } from "@/data/realisations";
import { caseStudyBySlug } from "@/data/experiences";
import { families, type Family } from "@/lib/families";
import NotFound from "./NotFound";

const Block = ({
  icon: Icon,
  title,
  family,
  children,
}: {
  icon: typeof Target;
  title: string;
  family: Family;
  children: React.ReactNode;
}) => (
  <Reveal as="section" className="card-soft p-6 sm:p-8">
    <div className="flex items-center gap-3 mb-4">
      <span className={`w-10 h-10 rounded-2xl flex items-center justify-center ${families[family].soft} ${families[family].text}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </span>
      <h2 className="text-xl">{title}</h2>
    </div>
    {children}
  </Reveal>
);

const List = ({ items }: { items: string[] }) => (
  <ul className="space-y-2.5">
    {items.map((item) => (
      <li key={item} className="flex gap-3 text-muted-foreground">
        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-cyan flex-shrink-0" aria-hidden="true" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

const RealisationPage = () => {
  const { slug } = useParams();
  const r = slug ? realisationBySlug[slug] : undefined;
  if (!r) return <NotFound />;

  const f = families[r.family];
  const idx = realisations.findIndex((x) => x.slug === r.slug);
  const prev = realisations[(idx - 1 + realisations.length) % realisations.length];
  const next = realisations[(idx + 1) % realisations.length];
  const periods = r.periodSlugs.map((s) => caseStudyBySlug[s]).filter(Boolean);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
        <div className="section-container max-w-5xl">
          <Link
            to="/#realisations"
            className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Toutes les réalisations
          </Link>

          <header className="relative overflow-hidden mb-8 rounded-[2rem] bg-navy text-navy-foreground p-7 sm:p-10 animate-fade-up motion-reduce:animate-none">
            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-primary/40 blur-3xl" aria-hidden="true" />
            <div className="absolute -left-10 -bottom-20 w-56 h-56 rounded-full bg-cyan/25 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan">
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                {r.periodLabel}
              </p>
              <h1 className="text-3xl sm:text-5xl mt-3 max-w-3xl">{r.title}</h1>
              <p className="mt-4 text-lg text-navy-foreground/85 max-w-2xl">{r.tagline}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="text-xs text-navy-foreground/70 self-center mr-1">Rattachée à :</span>
                {periods.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/experience/${p.slug}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
                  >
                    {p.role} · {p.organization.split(",")[0]}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </header>

          <ProfileLinks families={[r.family]} caseSlug={r.slug} className="mb-8" />

          {r.note && (
            <p className="mb-6 flex items-start gap-3 text-sm font-medium text-foreground bg-product-soft rounded-2xl p-4">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-product" aria-hidden="true" />
              {r.note}
            </p>
          )}

          <ul className="grid sm:grid-cols-3 gap-4 mb-6">
            {r.highlights.map((h, i) => (
              <Reveal as="li" key={h.title} delay={i * 80} className={`rounded-[1.5rem] p-5 ${f.soft}`}>
                <Sparkles className={`w-5 h-5 ${f.text}`} aria-hidden="true" />
                <p className="font-display font-bold mt-2">{h.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{h.text}</p>
              </Reveal>
            ))}
          </ul>

          <div className="grid lg:grid-cols-2 gap-6">
            <Block family={r.family} icon={Target} title="Contexte">
              <p className="text-muted-foreground leading-relaxed">{r.context}</p>
            </Block>
            <Block family={r.family} icon={AlertCircle} title="Problème">
              <p className="text-muted-foreground leading-relaxed">{r.problem}</p>
            </Block>
          </div>

          <div className="mt-6 space-y-6">
            <Block family={r.family} icon={UserRound} title="Mon rôle">
              <p className="text-muted-foreground leading-relaxed">{r.myRole}</p>
              {r.phases && (
                <ol className="mt-5 grid sm:grid-cols-2 gap-3">
                  {r.phases.map((p, i) => (
                    <li key={p.label} className="relative rounded-2xl border border-border p-4 pl-12">
                      <span className={`absolute left-4 top-4 w-6 h-6 rounded-full ${f.bg} text-white dark:text-navy text-xs font-bold flex items-center justify-center`}>
                        {i + 1}
                      </span>
                      <p className="font-semibold">{p.label}</p>
                      <Link to={`/experience/${p.periodSlug}`} className={`text-xs font-semibold ${f.text} hover:underline`}>
                        {p.period}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1.5">{p.text}</p>
                    </li>
                  ))}
                </ol>
              )}
            </Block>
            <div className="grid lg:grid-cols-2 gap-6">
              <Block family={r.family} icon={ListChecks} title="Actions">
                <List items={r.actions} />
              </Block>
              <Block family={r.family} icon={PackageCheck} title="Livrables">
                <List items={r.deliverables} />
              </Block>
            </div>
            <Block family={r.family} icon={Wrench} title="Compétences et outils">
              <ul className="flex flex-wrap gap-2" aria-label="Compétences">
                {r.skills.map((s) => (
                  <li key={s} className={`px-3 py-1.5 rounded-full text-sm font-semibold border ${f.border} ${f.soft} ${f.text}`}>
                    {s}
                  </li>
                ))}
              </ul>
              <ul className="flex flex-wrap gap-2 mt-3" aria-label="Outils">
                {r.tools.map((t) => (
                  <li key={t} className="chip">{t}</li>
                ))}
              </ul>
            </Block>

            {r.gallery && (
              <Block family={r.family} icon={Images} title="Galerie d'écrans anonymisés">
                <p className="text-sm text-muted-foreground mb-5">
                  Écrans recréés à partir de l'application réelle : mêmes fonctions, données fictives, aucun nom, code ou adresse réels.
                </p>
                <ScreenGallery screens={galleries[r.gallery]} />
              </Block>
            )}
            {r.schema && (
              <Block family={r.family} icon={Workflow} title="Schéma">
                <Schema kind={r.schema} />
              </Block>
            )}
          </div>

          <nav aria-label="Autres études de cas" className="mt-10 grid sm:grid-cols-2 gap-4">
            <Link to={`/realisation/${prev.slug}`} className="group card-soft card-hover p-5 flex items-center gap-3">
              <ArrowLeft className="w-5 h-5 text-primary transition-transform group-hover:-translate-x-1" aria-hidden="true" />
              <span>
                <span className="block text-xs text-muted-foreground">Étude de cas précédente</span>
                <span className="font-semibold">{prev.title}</span>
              </span>
            </Link>
            <Link to={`/realisation/${next.slug}`} className="group card-soft card-hover p-5 flex items-center justify-end gap-3 text-right">
              <span>
                <span className="block text-xs text-muted-foreground">Étude de cas suivante</span>
                <span className="font-semibold">{next.title}</span>
              </span>
              <ArrowRight className="w-5 h-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </nav>
        </div>
        <RelatedArticles />
      </main>
      <Footer />
    </div>
  );
};

export default RealisationPage;
