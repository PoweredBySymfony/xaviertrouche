import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import { profile } from "@/data/profile";
import { navItems, socialLinks } from "@/data/navigation";
import { metiers } from "@/data/metiers";
import { blogPosts } from "@/data/blog";

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="section-container py-12 grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center font-display font-bold">
              XT
            </span>
            <div>
              <p className="font-display font-semibold">{profile.name}</p>
              <p className="text-sm text-navy-foreground/75">{profile.title}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-navy-foreground/75">{profile.availability}</p>
        </div>

        <nav aria-label="Navigation de pied de page">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan">Navigation</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 text-sm">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="inline-flex items-center min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
          <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-cyan">Profils</h2>
          <ul className="mt-4 space-y-1 text-sm">
            {metiers.map(metier => <li key={metier.path}><Link to={metier.path} className="inline-flex items-center min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4">{metier.label}</Link></li>)}
          </ul>
          {blogPosts.length > 0 && <>
            <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-cyan">Articles</h2>
            <ul className="mt-4 space-y-1 text-sm"><li><Link to="/blog/" className="inline-flex items-center min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4">Tous les articles</Link></li>{blogPosts.map(post => <li key={post.path}><Link to={post.path} className="inline-flex items-center min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4">{post.title}</Link></li>)}</ul>
          </>}
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan">Me retrouver</h2>
          <ul className="mt-4 space-y-1 text-sm">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target={link.href.startsWith("http") ? "_blank" : undefined}
                  rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-2 min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4"
                >
                  <link.icon className="w-4 h-4" aria-hidden="true" />
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/contact/" className="inline-flex items-center min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4">
                Page contact
              </Link>
            </li>
            <li>
              <a
                href={profile.cvUrl}
                download
                className="inline-flex items-center gap-2 min-h-11 text-navy-foreground/85 hover:text-white hover:underline underline-offset-4"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                CV chef de projet IT (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="section-container py-5 text-xs text-navy-foreground/70">© {year} {profile.name}</p>
      </div>
    </footer>
  );
};
