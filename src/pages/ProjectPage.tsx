import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import ImageGallery from "react-image-gallery";
import "react-image-gallery/styles/css/image-gallery.css";
import { ArrowLeft, CheckCircle2, Github, ListChecks, Target, Wrench } from "lucide-react";
import { Header } from "@/components/Header";
import { ProfileLinks } from "@/components/ProfileLinks";
import { Footer } from "@/components/Footer";
import { RelatedArticles } from "@/components/RelatedArticles";
import { projects } from "@/data/projects";
import NotFound from "./NotFound";

const Block = ({ icon: Icon, title, children }: { icon: typeof Target; title: string; children: React.ReactNode }) => (
  <section className="card-soft p-6 sm:p-8">
    <div className="flex items-center gap-3 mb-4">
      <span className="w-10 h-10 rounded-2xl bg-dev-soft text-dev flex items-center justify-center">
        <Icon className="w-5 h-5" aria-hidden="true" />
      </span>
      <h2 className="text-xl">{title}</h2>
    </div>
    {children}
  </section>
);

const ProjectPage = () => {
  const { slug } = useParams();
  const project = slug ? projects.find((item) => item.slug === slug) : undefined;
  const galleryRef = useRef<ImageGallery | null>(null);

  if (!project) {
    return <NotFound />;
  }

  const galleryItems = project.images.map((image) => ({
    original: image.src,
    thumbnail: image.src,
    originalAlt: `${image.alt} — ${project.title}`,
    thumbnailAlt: `${image.alt} — ${project.title}`,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
        <div className="section-container max-w-5xl">
          <div className="flex flex-wrap gap-3 mb-8">
            <Link
              to="/#projets"
              className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Retour aux projets
            </Link>
            <Link
              to="/portfolio"
              className="inline-flex items-center h-10 px-4 rounded-full text-sm font-medium text-muted-foreground hover:text-primary"
            >
              Tous les projets académiques
            </Link>
          </div>

          <header className="mb-10 animate-fade-up motion-reduce:animate-none">
            <span className="px-3 py-1 rounded-full bg-dev-soft text-dev text-xs font-semibold">
              Projet académique · {project.year}
            </span>
            <h1 className="text-3xl sm:text-4xl mt-4">{project.title}</h1>
            <p className="text-muted-foreground mt-3 max-w-2xl text-lg">{project.description}</p>
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 h-11 px-5 rounded-full bg-navy text-navy-foreground text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <Github className="w-4 h-4" aria-hidden="true" />
                Voir le code
                <span className="sr-only">(GitHub, nouvel onglet)</span>
              </a>
            )}
          </header>

          <ProfileLinks families={["dev"]} className="mb-10" />

          <div className="space-y-6">
            <Block icon={Target} title="Contexte">
              <p className="text-muted-foreground leading-relaxed">{project.context}</p>
            </Block>
            <div className="grid gap-6 lg:grid-cols-2">
              <Block icon={ListChecks} title="Méthodes de travail">
                <ul className="list-disc pl-5 text-muted-foreground space-y-2">
                  {project.methods.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Block>
              <Block icon={CheckCircle2} title="Résultats">
                <ul className="list-disc pl-5 text-muted-foreground space-y-2">
                  {project.results.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Block>
            </div>
            <Block icon={Wrench} title="Technologies">
              <ul className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <li key={tech} className="px-3 py-1 rounded-full text-xs font-medium bg-dev-soft text-foreground">
                    {tech}
                  </li>
                ))}
              </ul>
            </Block>
            <Block icon={ListChecks} title="Compétences mobilisées">
              <div className="space-y-4">
                {Object.entries(project.skills).map(([skillTitle, skillItems]) => (
                  <div key={skillTitle}>
                    <h3 className="text-base text-foreground mb-2">{skillTitle}</h3>
                    <ul className="list-disc pl-5 text-muted-foreground space-y-1">
                      {skillItems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Block>
            {galleryItems.length > 0 && (
              <section className="card-soft p-6 sm:p-8">
                <h2 className="text-xl mb-4">Captures</h2>
                <ImageGallery
                  ref={galleryRef}
                  items={galleryItems}
                  showThumbnails={galleryItems.length > 1}
                  showFullscreenButton
                  showPlayButton={false}
                  onClick={() => galleryRef.current?.fullScreen()}
                />
              </section>
            )}
          </div>
        </div>
        <RelatedArticles />
      </main>
      <Footer />
    </div>
  );
};

export default ProjectPage;
