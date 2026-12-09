import { ArrowUpRight, Download, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { profile } from "@/data/profile";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const contactLinks = [
  { icon: Mail, label: "E-mail", value: profile.email, wide: true, href: `mailto:${profile.email}`, tone: "bg-pilot-soft text-pilot" },
  { icon: Linkedin, label: "LinkedIn", value: "Xavier Trouche", href: profile.linkedinUrl, tone: "bg-product-soft text-product" },
  { icon: Github, label: "GitHub", value: "Profil GitHub", href: profile.githubUrl, tone: "bg-dev-soft text-dev" },
];

export const ContactSection = () => {
  return (
    <section id="contact" aria-label="Contact" className="py-24 bg-secondary/50 scroll-mt-24">
      <div className="section-container">
        <SectionHeading
          eyebrow="Contact"
          title="Échangeons sur un poste"
          intro="CDI à partir de septembre 2027 : chef de projet IT en priorité, Product Owner, PMO ou développeur full stack."
        />

        <div className="max-w-4xl mx-auto">
          <ul className="grid sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] gap-4">
            {contactLinks.map((link, i) => {
              const external = link.href.startsWith("http");
              return (
                <Reveal as="li" key={link.label} delay={i * 80} className={"wide" in link ? "sm:col-span-2 lg:col-span-1" : undefined}>
                  <a
                    href={link.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="group card-soft card-hover p-5 flex items-center gap-4 h-full"
                  >
                    <span className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${link.tone}`}>
                      <link.icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs text-muted-foreground uppercase tracking-wider">{link.label}</span>
                      <span className="block text-sm font-semibold text-foreground">
                        {/* Coupure éventuelle uniquement avant « @ », jamais au milieu d'un mot */}
                        {link.value.includes("@") ? (
                          <>
                            {link.value.split("@")[0]}
                            <wbr />@{link.value.split("@")[1]}
                          </>
                        ) : (
                          link.value
                        )}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-muted-foreground transition-transform group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                    {external && <span className="sr-only">(nouvel onglet)</span>}
                  </a>
                </Reveal>
              );
            })}
          </ul>

          <Reveal className="card-soft p-6 mt-4 flex flex-col sm:flex-row sm:items-center gap-5">
            <span className="w-12 h-12 rounded-2xl bg-pilot-soft text-pilot flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="flex-1 text-sm">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Zones de recherche</p>
              <p className="text-foreground font-semibold mt-1">Priorité : {profile.searchAreas.join(", ")}</p>
              <p className="text-muted-foreground mt-1">Ouvert à : {profile.openTo.join(", ")}</p>
            </div>
            <a
              href={profile.cvUrl}
              download
              className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 active:scale-95"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Télécharger mon CV
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
