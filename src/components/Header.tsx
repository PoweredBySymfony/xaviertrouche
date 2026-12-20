import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "./ui/ThemeToggle";
import { navItems, socialLinks } from "@/data/navigation";
import { profile } from "@/data/profile";

export const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ferme le menu mobile à chaque navigation et avec la touche Échap.
  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (to: string) => location.pathname === "/" && location.hash === to.slice(1);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled || open
          ? "bg-background/90 backdrop-blur-xl border-b border-border/70 py-3 shadow-sm"
          : "bg-transparent py-5"
      }`}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-primary focus:text-primary-foreground"
      >
        Aller au contenu
      </a>
      <div className="section-container flex items-center justify-between gap-4">
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2 group rounded-2xl"
          aria-label="Xavier Trouche, retour à l'accueil"
        >
          <span className="w-10 h-10 rounded-2xl bg-navy text-navy-foreground flex items-center justify-center font-display font-bold transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[-4deg]">
            XT
          </span>
          <span className="font-display font-semibold text-foreground hidden sm:block">Xavier Trouche</span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-1 p-1 rounded-full bg-card/70 border border-border/70">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  aria-current={isActive(item.to) ? "location" : undefined}
                  className={`block px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    isActive(item.to)
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ul className="hidden xl:flex items-center gap-1 mr-1">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex p-2 rounded-full text-muted-foreground hover:text-primary hover:bg-secondary transition-colors"
                  aria-label={link.label}
                  title={link.label}
                >
                  <link.icon className="w-4 h-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <ThemeToggle />
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full hover:bg-secondary"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigation mobile" className="lg:hidden section-container mt-3">
          <ul className="card-soft p-3 flex flex-col gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="block px-4 py-3 rounded-2xl text-base font-medium text-foreground hover:bg-secondary"
                >
                  {item.name}
                </Link>
              </li>
            ))}
            <li>
              <a href={profile.cvUrl} download className="flex items-center gap-2 px-4 py-3 rounded-2xl text-base font-semibold text-primary hover:bg-secondary">
                <Download className="w-4 h-4" aria-hidden="true" /> Télécharger mon CV
              </a>
            </li>
            <li className="flex flex-wrap items-center gap-2 pt-3 mt-2 border-t border-border">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-2 px-3 min-h-11 rounded-full text-sm text-muted-foreground hover:text-primary hover:bg-secondary"
                >
                  <link.icon className="w-4 h-4" aria-hidden="true" />
                  {link.label}
                </a>
              ))}
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
};
