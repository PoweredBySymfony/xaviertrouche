import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import ImageGallery from "react-image-gallery";
import "react-image-gallery/styles/css/image-gallery.css";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Info,
  ListChecks,
  PackageCheck,
  Target,
  UserRound,
  Wrench,
} from "lucide-react";
import { Header } from "@/components/Header";
import { ProfileLinks } from "@/components/ProfileLinks";
import { Footer } from "@/components/Footer";
import { RelatedArticles } from "@/components/RelatedArticles";
import { caseStudyBySlug } from "@/data/experiences";
import { realisationsForPeriod } from "@/data/realisations";
import { RealisationCard } from "@/components/RealisationCard";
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
  <section className="card-soft p-6 sm:p-8">
    <div className="flex items-center gap-3 mb-4">
      <span className={`w-10 h-10 rounded-2xl flex items-center justify-center ${families[family].soft} ${families[family].text}`}>
        <Icon className="w-5 h-5" aria-hidden="true" />
      </span>
      <h2 className="text-xl">{title}</h2>
    </div>
    {children}
  </section>
);

const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc pl-5 text-muted-foreground space-y-2">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

const ExperiencePage = () => {
  const { slug } = useParams();
  const cs = slug ? caseStudyBySlug[slug] : undefined;
  const galleryRef = useRef<ImageGallery | null>(null);
  if (!cs) {
    return <NotFound />;
  }

  const f = families[cs.family];
  const attached = realisationsForPeriod(cs.slug);
  const galleryItems = (cs.images ?? []).map((image) => ({
    original: image.src,
    thumbnail: image.src,
    originalAlt: image.alt,
    thumbnailAlt: image.alt,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main" tabIndex={-1} className="pt-32 pb-24 outline-none">
        <div className="section-container max-w-4xl">
          <Link
            to="/#realisations"
            className="inline-flex items-center gap-2 h-10 px-4 mb-8 rounded-full border border-border bg-card text-sm font-medium hover:border-primary hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour aux réalisations
          </Link>

          <header className={`mb-8 rounded-[2rem] p-7 sm:p-9 ${f.soft} animate-fade-up motion-reduce:animate-none`}>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-card border ${f.border} ${f.text}`}>{cs.label}</span>
            <h1 className="text-3xl sm:text-4xl mt-4">{cs.role}</h1>
            <p className="text-muted-foreground mt-2">{cs.organization}</p>
            <p className={`mt-3 inline-flex items-center gap-2 text-sm font-semibold ${f.text}`}>
              <CalendarDays className="w-4 h-4" aria-hidden="true" />
              {cs.period}
            </p>
            {cs.note && (
              <p className="mt-4 flex items-start gap-2 text-sm font-medium text-foreground bg-card rounded-2xl p-4">
                <Info className={`w-4 h-4 flex-shrink-0 mt-0.5 ${f.text}`} aria-hidden="true" />
                {cs.note}
              </p>
            )}
          </header>

          <ProfileLinks families={[cs.family]} className="mb-8" />

          {attached.length > 0 && (
            <section aria-labelledby="etudes-rattachees" className="mb-8">
              <h2 id="etudes-rattachees" className="text-xl mb-4">
                Études de cas rattachées à cette expérience
              </h2>
              <ul className="grid sm:grid-cols-2 gap-4">
                {attached.map((r) => (
                  <li key={r.slug}>
                    <RealisationCard r={r} headingLevel={3} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="space-y-6">
            <Block family={cs.family} icon={Target} title="Contexte">
              <p className="text-muted-foreground leading-relaxed">{cs.context}</p>
            </Block>
            <Block family={cs.family} icon={UserRound} title="Mon rôle">
              <p className="text-muted-foreground leading-relaxed">{cs.myRole}</p>
            </Block>
            <Block family={cs.family} icon={ListChecks} title="Actions">
              <List items={cs.actions} />
            </Block>
            <Block family={cs.family} icon={PackageCheck} title="Livrables">
              <List items={cs.deliverables} />
            </Block>
            {cs.results && cs.results.length > 0 && (
              <Block family={cs.family} icon={CheckCircle2} title="Résultats">
                <List items={cs.results} />
              </Block>
            )}
            {cs.tools && cs.tools.length > 0 && (
              <Block family={cs.family} icon={Wrench} title="Outils et technologies">
                <ul className="flex flex-wrap gap-2">
                  {cs.tools.map((tool) => (
                    <li key={tool} className={`px-3 py-1 rounded-full text-xs font-medium border ${f.border} ${f.soft}`}>{tool}</li>
                  ))}
                </ul>
              </Block>
            )}
            {galleryItems.length > 0 && (
              <section className="card-soft p-6 sm:p-8">
                <h2 className="text-xl mb-4">Photos</h2>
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

export default ExperiencePage;
