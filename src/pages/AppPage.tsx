import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Download,
  EyeOff,
  Images,
  Layers,
  ListChecks,
  Mail,
  Maximize2,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { Header } from "@/components/Header";
import { ProfileLinks } from "@/components/ProfileLinks";
import { Footer } from "@/components/Footer";
import { RelatedArticles } from "@/components/RelatedArticles";
import { Reveal } from "@/components/Reveal";
import { PhoneFrame } from "@/components/apps/PhoneFrame";
import { AppVideo } from "@/components/apps/AppVideo";
import { AppLightbox } from "@/components/apps/AppLightbox";
import { AppCard } from "@/components/apps/AppCard";
import { apps, SHOT_HEIGHT, SHOT_WIDTH, shotSrc, type AppCaseStudy } from "@/data/apps";
import { profile } from "@/data/profile";

const SectionTitle = ({ icon: Icon, id, children }: { icon: typeof Target; id: string; children: React.ReactNode }) => (
  <div className="flex items-center gap-3 mb-6">
    <span className="w-11 h-11 rounded-2xl flex items-center justify-center bg-pilot-soft text-pilot flex-shrink-0">
      <Icon className="w-5 h-5" aria-hidden="true" />
    </span>
    <h2 id={id} className="text-2xl sm:text-3xl">{children}</h2>
  </div>
);

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="space-y-3">
    {items.map((item) => (
      <li key={item} className="flex gap-3 text-muted-foreground leading-relaxed">
        <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-cyan flex-shrink-0" aria-hidden="true" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

/** Étude de cas d'une application Android personnelle : vidéo, galerie complète, fonctionnalités, technique. */
export const AppPage = ({ app }: { app: AppCaseStudy }) => {
  const [open, setOpen] = useState<number | null>(null);
  const shots = useMemo(() => app.groups.flatMap((g) => g.shots.map((s) => ({ ...s, group: g.title }))), [app]);
  const indexOf = (id: string) => shots.findIndex((s) => s.id === id);
  const others = apps.filter((a) => a.slug !== app.slug);
  const hero = shots[indexOf(app.heroShot)];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-24 sm:pt-32 pb-24 outline-none">
        <div className="section-container">
          <Link
            to="/#applications"
            className="inline-flex items-center gap-2 h-10 px-4 mb-5 sm:mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Toutes les réalisations
          </Link>

          {/* 1. En-tête : le téléphone reste visible sans défiler, sur mobile comme sur desktop. */}
          <header className="relative overflow-hidden rounded-[2rem] bg-navy text-navy-foreground p-5 sm:p-10 lg:p-12 animate-fade-up motion-reduce:animate-none">
            <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-primary/40 blur-3xl" aria-hidden="true" />
            <div className="absolute -left-10 -bottom-24 w-64 h-64 rounded-full bg-cyan/25 blur-3xl" aria-hidden="true" />
            <div className="relative grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 sm:gap-x-8 lg:gap-x-14 gap-y-6 items-start lg:items-center">
              <div className="min-w-0 lg:self-end">
                <p className="inline-flex items-start gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-cyan leading-snug">
                  <Smartphone className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  Application Android — projet personnel
                </p>
                <h1 className="text-[2rem] leading-tight sm:text-6xl mt-2 sm:mt-3">{app.name}</h1>
                <p className="mt-3 sm:mt-5 text-[0.95rem] sm:text-xl text-navy-foreground/85 max-w-2xl leading-relaxed">{app.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(indexOf(app.heroShot))}
                className="group col-start-2 row-start-1 lg:row-span-2 self-start lg:self-center w-[min(118px,32vw)] sm:w-[180px] lg:w-[min(280px,calc((100svh-19rem)*0.5))] rounded-[1.4rem] focus-visible:ring-cyan focus-visible:ring-offset-navy"
                aria-label={`Agrandir : ${hero.caption}`}
              >
                <PhoneFrame className="bg-[hsl(216_60%_10%)] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-1deg] motion-reduce:transition-none">
                  <img
                    src={shotSrc(app, hero.id, 1080)}
                    srcSet={`${shotSrc(app, hero.id, 480)} 480w, ${shotSrc(app, hero.id, 1080)} 1080w`}
                    sizes="(min-width: 1024px) 280px, (min-width: 640px) 180px, 118px"
                    alt={hero.alt}
                    width={SHOT_WIDTH}
                    height={SHOT_HEIGHT}
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </PhoneFrame>
              </button>
              <div className="col-span-2 lg:col-span-1 min-w-0 lg:self-start">
                <ul className="flex flex-wrap gap-2" aria-label="Technologies utilisées">
                  {app.stack.map((t) => (
                    <li key={t} className="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium">
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 sm:mt-8 flex flex-wrap gap-3">
                  <a
                    href="#demo"
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white text-navy text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <PlayCircle className="w-5 h-5" aria-hidden="true" />
                    Voir la démo ({app.video.duration})
                  </a>
                  <a
                    href="#galerie"
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/30 text-sm font-semibold transition-colors hover:bg-white/10"
                  >
                    <Images className="w-5 h-5" aria-hidden="true" />
                    Parcourir les {shots.length} écrans
                  </a>
                </div>
                <p className="mt-5 sm:mt-6 text-xs text-navy-foreground/70">{app.version} · conception et développement : Xavier Trouche</p>
              </div>
            </div>
          </header>

          <ProfileLinks families={["dev"]} className="mt-8" />

          {/* 2. Vidéo de démonstration */}
          <Reveal as="section" className="mt-10 card-soft p-6 sm:p-10 scroll-mt-28">
            <div id="demo" className="scroll-mt-28" />
            <SectionTitle icon={PlayCircle} id="titre-demo">Démonstration vidéo</SectionTitle>
            <AppVideo key={app.slug} app={app} />
          </Reveal>

          {/* 3. Le besoin et la réponse */}
          <section aria-labelledby="titre-besoin" className="mt-10 grid lg:grid-cols-[minmax(0,1fr)_320px] gap-6">
            <Reveal className="card-soft p-6 sm:p-10">
              <SectionTitle icon={Target} id="titre-besoin">Le besoin et la réponse</SectionTitle>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[1.05rem]">
                {app.need.map((p) => <p key={p}>{p}</p>)}
              </div>
            </Reveal>
            <ul className="grid sm:grid-cols-3 lg:grid-cols-1 gap-4 content-start">
              {app.highlights.map((h, i) => (
                <Reveal as="li" key={h.title} delay={i * 80} className="rounded-[1.5rem] p-5 bg-pilot-soft">
                  <Sparkles className="w-5 h-5 text-pilot" aria-hidden="true" />
                  <p className="font-display font-bold mt-2">{h.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{h.text}</p>
                </Reveal>
              ))}
            </ul>
          </section>

          {/* 4. Galerie d'interfaces */}
          <section aria-labelledby="titre-galerie" className="mt-10 card-soft p-6 sm:p-10">
            <div id="galerie" className="scroll-mt-28" />
            <SectionTitle icon={Images} id="titre-galerie">Galerie d'interfaces</SectionTitle>
            <p className="text-muted-foreground max-w-3xl">
              Les {shots.length} écrans de l'application, capturés sur le téléphone et regroupés par fonctionnalité. Touchez une capture pour l'agrandir, puis naviguez avec les flèches.
            </p>
            {app.privacyNote && (
              <p className="mt-4 inline-flex items-start gap-2.5 text-sm font-medium bg-product-soft text-foreground rounded-2xl px-4 py-3">
                <EyeOff className="w-4 h-4 mt-0.5 flex-shrink-0 text-product" aria-hidden="true" />
                {app.privacyNote}
              </p>
            )}
            <div className="mt-8 space-y-12">
              {app.groups.map((group) => (
                <div key={group.title}>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-1">
                    <h3 className="text-xl">{group.title}</h3>
                    <span className="text-xs font-semibold text-pilot">
                      {group.shots.length} écran{group.shots.length > 1 ? "s" : ""}
                    </span>
                  </div>
                  {group.intro && <p className="text-sm text-muted-foreground">{group.intro}</p>}
                  <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-4 gap-y-7 sm:gap-x-6">
                    {group.shots.map((shot) => (
                      <li key={shot.id}>
                        <figure className="h-full flex flex-col">
                          <button
                            type="button"
                            onClick={() => setOpen(indexOf(shot.id))}
                            className="group relative block w-full max-w-[220px] mx-auto rounded-[1.4rem]"
                            aria-label={`Agrandir : ${shot.caption}`}
                          >
                            <PhoneFrame className="transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none">
                              <img
                                src={shotSrc(app, shot.id, 480)}
                                srcSet={`${shotSrc(app, shot.id, 480)} 480w, ${shotSrc(app, shot.id, 1080)} 1080w`}
                                sizes="(min-width: 1280px) 190px, (min-width: 1024px) 200px, (min-width: 640px) 28vw, 42vw"
                                alt={shot.alt}
                                width={SHOT_WIDTH}
                                height={SHOT_HEIGHT}
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 w-full h-full object-cover"
                              />
                              <span className="absolute right-2 top-2 w-8 h-8 rounded-full bg-navy/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity" aria-hidden="true">
                                <Maximize2 className="w-4 h-4" />
                              </span>
                            </PhoneFrame>
                          </button>
                          <figcaption className="mt-3 text-sm text-muted-foreground leading-snug text-center sm:text-left max-w-[220px] mx-auto">
                            {shot.caption}
                          </figcaption>
                        </figure>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Fonctionnalités */}
          <section aria-labelledby="titre-fonctions" className="mt-10 card-soft p-6 sm:p-10">
            <SectionTitle icon={ListChecks} id="titre-fonctions">Fonctionnalités</SectionTitle>
            <ul className="grid md:grid-cols-2 gap-4">
              {app.features.map((f) => {
                const i = f.shot ? indexOf(f.shot) : -1;
                return (
                  <li key={f.title} className="flex gap-4 rounded-[1.5rem] border border-border p-4 sm:p-5">
                    {i >= 0 && (
                      <button
                        type="button"
                        onClick={() => setOpen(i)}
                        className="group w-14 sm:w-16 flex-shrink-0 self-start rounded-xl"
                        aria-label={`Voir l'écran : ${shots[i].caption}`}
                      >
                        <PhoneFrame>
                          <img
                            src={shotSrc(app, shots[i].id, 480)}
                            alt=""
                            width={SHOT_WIDTH}
                            height={SHOT_HEIGHT}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                        </PhoneFrame>
                      </button>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-base">{f.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{f.text}</p>
                      {i >= 0 && (
                        <button type="button" onClick={() => setOpen(i)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-pilot hover:underline underline-offset-4 rounded">
                          Voir l'écran
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 6. Conception et technique */}
          <section aria-labelledby="titre-technique" className="mt-10 card-soft p-6 sm:p-10">
            <SectionTitle icon={Boxes} id="titre-technique">Conception et technique</SectionTitle>
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-10">
              <div>
                <h3 className="text-lg flex items-center gap-2">
                  <Layers className="w-5 h-5 text-pilot" aria-hidden="true" /> Stack
                </h3>
                <dl className="mt-4 divide-y divide-border rounded-[1.25rem] border border-border overflow-hidden">
                  {app.techStack.map((row) => (
                    <div key={row.layer} className="grid sm:grid-cols-[11rem_minmax(0,1fr)] gap-1 sm:gap-4 px-4 py-3 bg-card">
                      <dt className="text-sm font-semibold text-foreground">{row.layer}</dt>
                      <dd className="text-sm text-muted-foreground">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3 className="text-lg flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-pilot" aria-hidden="true" /> Choix d'architecture
                </h3>
                <div className="mt-4">
                  <Bullets items={app.architecture} />
                </div>
              </div>
            </div>
            <div className="mt-8 grid lg:grid-cols-2 gap-6">
              <div className="rounded-[1.5rem] bg-pilot-soft p-5 sm:p-6">
                <h3 className="text-lg flex items-center gap-2">
                  <UserRound className="w-5 h-5 text-pilot" aria-hidden="true" /> Mon rôle
                </h3>
                <div className="mt-3 space-y-3 text-muted-foreground leading-relaxed">
                  {app.role.map((p) => <p key={p}>{p}</p>)}
                </div>
              </div>
              <div className="rounded-[1.5rem] bg-secondary p-5 sm:p-6">
                <h3 className="text-lg flex items-center gap-2">
                  <EyeOff className="w-5 h-5 text-pilot" aria-hidden="true" /> Ce qui n'est pas montré
                </h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{app.notShown}</p>
              </div>
            </div>
          </section>

          {/* 7. Navigation */}
          <nav aria-labelledby="titre-autres" className="mt-10">
            <h2 id="titre-autres" className="text-2xl mb-5">
              {others.length > 1 ? "Mes autres applications" : "Mon autre application"}
            </h2>
            <ul className="grid md:grid-cols-2 gap-6">
              {others.map((a) => (
                <li key={a.slug}>
                  <AppCard app={a} headingLevel={3} />
                </li>
              ))}
              <li>
                <Link to="/#realisations" className="group card-soft card-hover h-full flex flex-col justify-center p-6 sm:p-8">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Portfolio</span>
                  <span className="font-display font-bold text-xl mt-2">Toutes les réalisations</span>
                  <span className="text-sm text-muted-foreground mt-2">Études de cas menées en entreprise et en formation, période par période.</span>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-pilot">
                    Retour aux réalisations
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            </ul>
          </nav>

          <section aria-labelledby="titre-contact" className="mt-10 relative overflow-hidden rounded-[2rem] bg-navy text-navy-foreground p-7 sm:p-10">
            <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-cyan/25 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-wrap items-center justify-between gap-6">
              <div className="max-w-xl">
                <h2 id="titre-contact" className="text-2xl sm:text-3xl">Un projet, une application, un poste ?</h2>
                <p className="mt-3 text-navy-foreground/85">
                  Je conçois et je livre des produits de bout en bout, du besoin à la mise en service. Parlons de votre projet.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/contact/"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-white text-navy text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" /> Me contacter
                </Link>
                <a
                  href={profile.cvUrl}
                  download
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/30 text-sm font-semibold transition-colors hover:bg-white/10"
                >
                  <Download className="w-4 h-4" aria-hidden="true" /> Télécharger mon CV
                </a>
              </div>
            </div>
          </section>
        </div>
        <RelatedArticles />
      </main>
      <Footer />
      <AppLightbox app={app} shots={shots} index={open} onIndexChange={setOpen} onClose={() => setOpen(null)} />
    </div>
  );
};
