import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ContactSection } from '@/components/ContactSection';
import { metiers } from '@/data/metiers';
import { profile } from '@/data/profile';

// Page contact autonome : une URL propre, avec son titre et sa description, pour les moteurs de recherche.
export const ContactPage = () => (
  <div className="min-h-screen bg-background">
    <Header />
    <main id="main" tabIndex={-1} className="pt-32 outline-none">
      <div className="section-container max-w-4xl">
        <Link to="/" className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour à l'accueil
        </Link>
        <header className="rounded-[2rem] p-7 sm:p-9 bg-pilot-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-pilot">{profile.availability}</span>
          <h1 className="text-3xl sm:text-4xl mt-4">Contacter Xavier Trouche, chef de projet IT en Provence</h1>
          <p className="mt-4 text-muted-foreground">
            Basé en Provence, je recherche un CDI à partir de septembre 2027, en priorité autour de {profile.searchAreas.join(', ')}.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {metiers.map(metier => (
              <li key={metier.path}>
                <Link to={metier.path} className="inline-flex items-center gap-1 text-primary font-semibold hover:underline underline-offset-4">
                  {metier.label}<ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </header>
      </div>
      <ContactSection />
    </main>
    <Footer />
  </div>
);
