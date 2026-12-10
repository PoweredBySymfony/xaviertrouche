import { ArrowRight, Github } from "lucide-react";
import { Link } from "react-router-dom";
import { featuredProjectSlugs, projects } from "@/data/projects";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const featured = featuredProjectSlugs
  .map((slug) => projects.find((p) => p.slug === slug))
  .filter((p): p is (typeof projects)[number] => Boolean(p));

const methodTone = {
  GET: "bg-sky-600",
  POST: "bg-emerald-600",
  PATCH: "bg-teal-600",
  DELETE: "bg-rose-600",
} as const;

export const ProjectCard = ({ project, headingLevel = 3 }: { project: (typeof projects)[number]; headingLevel?: 2 | 3 }) => {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
  <article className="group card-soft card-hover h-full flex flex-col overflow-hidden">
    <Link
      to={`/project/${project.slug}`}
      tabIndex={-1}
      aria-hidden="true"
      className="block aspect-[2/1] overflow-hidden bg-secondary border-b border-border/70"
    >
      {"coverEndpoints" in project && project.coverEndpoints ? (
        <ul className="h-full flex flex-col justify-center gap-1.5 px-5 bg-card font-mono text-[11px]">
          {project.coverEndpoints.map((e) => (
            <li key={e.method + e.path} className="flex items-center gap-2 min-w-0">
              <span className={`w-14 flex-shrink-0 text-center py-0.5 rounded-md text-[10px] font-bold text-white ${methodTone[e.method]}`}>
                {e.method}
              </span>
              <span className="truncate text-foreground">{e.path}</span>
            </li>
          ))}
        </ul>
      ) : (
        <img
          src={project.images[0]?.src}
          alt={`${project.images[0]?.alt} — ${project.title}`}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
      )}
    </Link>
    <div className="p-6 flex-1 flex flex-col">
      <p className="text-xs font-semibold text-primary">{project.year}</p>
      <Heading className="text-lg mt-1 text-foreground">{project.title}</Heading>
      <p className="text-sm text-muted-foreground mt-2 flex-1">{project.description}</p>
      <ul className="flex flex-wrap gap-2 mt-4">
        {project.technologies.slice(0, 4).map((tech) => (
          <li key={tech} className="px-3 py-1 rounded-full text-xs font-medium bg-dev-soft text-foreground">
            {tech}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 mt-5">
        <Link
          to={`/project/${project.slug}`}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-primary text-primary-foreground text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95"
        >
          Détail
          <span className="sr-only"> du projet {project.title}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        {project.githubUrl && (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-border text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary active:scale-95"
          >
            <Github className="w-4 h-4" aria-hidden="true" />
            Code
            <span className="sr-only"> de {project.title} sur GitHub (nouvel onglet)</span>
          </a>
        )}
      </div>
    </div>
  </article>
  );
};

export const ProjectsSection = () => {
  return (
    <section id="projets" aria-label="Projets académiques" className="py-24 bg-secondary/50 scroll-mt-24">
      <div className="section-container">
        <SectionHeading
          eyebrow="Projets académiques"
          title="Une sélection"
          intro="Projets du BUT Informatique : organisation Scrum, API, optimisation de code."
        />

        <ul className="grid md:grid-cols-3 gap-6">
          {featured.map((project, i) => (
            <Reveal as="li" key={project.slug} delay={i * 100} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </ul>

        <div className="text-center mt-10">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-navy text-navy-foreground text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
          >
            Voir tous les projets académiques
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};
