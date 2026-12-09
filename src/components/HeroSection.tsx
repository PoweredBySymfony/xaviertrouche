import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, BadgeCheck, ClipboardList, CodeXml, Download, FolderKanban, Mail, SquareKanban } from "lucide-react";
import { profile } from "@/data/profile";

const ProfilePhoto = () => {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative mx-auto w-64 h-64 sm:w-80 sm:h-80">
      {/* Fond coloré doux, formes arrondies */}
      <div className="absolute inset-0 rounded-[3rem] rotate-6 bg-gradient-to-br from-cyan/40 to-primary/30" aria-hidden="true" />
      <div className="absolute -inset-3 rounded-[3.5rem] -rotate-3 bg-primary/10" aria-hidden="true" />
      <div className="relative w-full h-full rounded-[3rem] overflow-hidden border-[6px] border-card shadow-xl bg-pilot-soft">
        {failed ? (
          <div className="w-full h-full bg-navy flex items-center justify-center text-navy-foreground text-6xl font-display font-bold">
            XT
          </div>
        ) : (
          <img
            src={profile.photoUrl}
            alt="Portrait souriant de Xavier Trouche"
            width={400}
            height={400}
            className="w-full h-full object-cover"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      {/* Pastilles des trois familles d'expertise */}
      <span className="absolute -left-4 top-8 w-12 h-12 rounded-2xl bg-pilot text-white flex items-center justify-center shadow-lg animate-float" aria-hidden="true">
        <ClipboardList className="w-6 h-6" />
      </span>
      <span className="absolute -right-3 top-1/2 w-12 h-12 rounded-2xl bg-product text-white flex items-center justify-center shadow-lg animate-float [animation-delay:1.2s]" aria-hidden="true">
        <SquareKanban className="w-6 h-6" />
      </span>
      <span className="absolute left-10 -bottom-4 w-12 h-12 rounded-2xl bg-dev text-white dark:text-navy flex items-center justify-center shadow-lg animate-float [animation-delay:2.4s]" aria-hidden="true">
        <CodeXml className="w-6 h-6" />
      </span>
    </div>
  );
};

const btn =
  "inline-flex items-center justify-center gap-2 h-12 px-5 rounded-full text-sm font-semibold transition-all duration-200 active:scale-[0.97]";

export const HeroSection = () => {
  return (
    <section id="accueil" aria-label="Accueil" className="relative overflow-hidden pt-28 pb-12 lg:pt-40 lg:pb-24">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-cyan/15 blur-3xl" />
        <div className="absolute top-1/2 -left-32 w-[26rem] h-[26rem] rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="section-container grid lg:grid-cols-[1.5fr_1fr] gap-12 items-center">
        <div className="text-center lg:text-left order-2 lg:order-1 animate-fade-up motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border shadow-sm text-sm font-semibold text-foreground">
            <BadgeCheck className="w-4 h-4 text-primary" aria-hidden="true" />
            {profile.availability}
          </p>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl text-foreground leading-[1.05]">
            {profile.name}
          </h1>
          <p className="mt-4 text-xl sm:text-2xl font-display font-semibold">
            <span className="text-primary">{profile.title}</span>
          </p>

          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
            Je pilote des projets informatiques en comprenant les enjeux techniques, les équipes et
            les utilisateurs. Issu du développement et du DevOps, je relie le besoin métier à sa
            réalisation.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row flex-wrap gap-2.5 justify-center lg:justify-start">
            <Link
              to="/#realisations"
              className={`${btn} bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:-translate-y-0.5 hover:shadow-xl`}
            >
              <FolderKanban className="w-4 h-4" aria-hidden="true" />
              Voir mes réalisations
            </Link>
            <a
              href={profile.cvUrl}
              download
              className={`${btn} bg-navy text-navy-foreground hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Télécharger mon CV
            </a>
            <Link
              to="/#contact"
              className={`${btn} bg-card border border-border text-foreground hover:border-primary hover:text-primary`}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              Me contacter
            </Link>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <ProfilePhoto />
        </div>
      </div>

      <div className="hidden lg:flex justify-center mt-16">
        <Link
          to="/#about"
          aria-label="Descendre vers la section À propos"
          className="p-3 rounded-full text-muted-foreground hover:text-primary hover:bg-secondary"
        >
          <ArrowDown className="w-5 h-5 motion-safe:animate-bounce" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
};
