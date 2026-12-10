import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProjectCard } from "@/components/ProjectsSection";
import { projects } from "@/data/projects";

const categories = ["Tous", "Java", "Web"];

const Portfolio = () => {
  const [activeFilter, setActiveFilter] = useState("Tous");
  const filtered = projects.filter((p) => activeFilter === "Tous" || p.categories.includes(activeFilter));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
        <div className="section-container">
          <Link
            to="/#projets"
            className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à l'accueil
          </Link>

          <header className="text-center mb-10 max-w-2xl mx-auto animate-fade-up motion-reduce:animate-none">
            <span className="inline-flex px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
              Projets académiques
            </span>
            <h1 className="text-4xl sm:text-5xl mt-4">Projets du BUT Informatique</h1>
            <p className="text-muted-foreground mt-4 text-lg">
              Projets réalisés de 2022 à 2025. Les réalisations en entreprise sont présentées dans les{" "}
              <Link to="/#realisations" className="text-primary font-semibold hover:underline underline-offset-4">
                études de cas
              </Link>
              .
            </p>
          </header>

          <div role="group" aria-label="Filtrer les projets" className="flex justify-center gap-2 mb-10 flex-wrap">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={activeFilter === category}
                onClick={() => setActiveFilter(category)}
                className={`h-10 px-5 rounded-full text-sm font-semibold transition-all active:scale-95 ${
                  activeFilter === category
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <ul className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((project) => (
              <li key={project.slug} className="h-full">
                <ProjectCard project={project} headingLevel={2} />
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Portfolio;
