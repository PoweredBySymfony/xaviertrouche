import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Download, Mail } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { metiers } from '@/data/metiers';
import { realisationBySlug } from '@/data/realisations';
import { profile } from '@/data/profile';

type Metier = (typeof metiers)[number];

export const MetierPage = ({ metier }: { metier: Metier }) => (
  <div className="min-h-screen bg-background">
    <Header />
    <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
      <div className="section-container max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour à l'accueil
        </Link>
        <header className="mb-8 rounded-[2rem] p-7 sm:p-9 bg-pilot-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-pilot">Xavier Trouche · {profile.availability}</span>
          <h1 className="text-3xl sm:text-4xl mt-4">{metier.label}</h1>
        </header>
        <div className="space-y-6">
          {metier.sections.map(section => (
            <section key={section.heading} className="card-soft p-6 sm:p-8">
              <h2 className="text-xl mb-4">{section.heading}</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </section>
          ))}
          <section className="card-soft p-6 sm:p-8">
            <h2 className="text-xl mb-4">Études de cas</h2>
            <ul className="space-y-3">
              {metier.cases.map(slug => (
                <li key={slug}><Link to={`/realisation/${slug}`} className="inline-flex items-center gap-2 text-primary font-semibold hover:underline underline-offset-4">{realisationBySlug[slug].title}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link></li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 mt-6">
              <a href={profile.cvUrl} download className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-navy text-navy-foreground text-sm font-semibold"><Download className="w-4 h-4" aria-hidden="true" /> Télécharger mon CV</a>
              <Link to="/contact/" className="inline-flex items-center gap-2 h-11 px-5 rounded-full border border-border text-sm font-semibold hover:border-primary hover:text-primary"><Mail className="w-4 h-4" aria-hidden="true" /> Me contacter</Link>
            </div>
          </section>
          <nav aria-label="Autres profils" className="card-soft p-6 sm:p-8">
            <h2 className="text-xl mb-4">Découvrir mes autres profils</h2>
            <ul className="space-y-3">
              {metiers.filter(other => other.path !== metier.path).map(other => <li key={other.path}><Link to={other.path} className="inline-flex items-center gap-2 text-primary font-semibold hover:underline underline-offset-4">{other.label}<ArrowRight className="w-4 h-4" aria-hidden="true" /></Link></li>)}
            </ul>
          </nav>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);
