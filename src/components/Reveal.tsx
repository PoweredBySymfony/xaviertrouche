import { createElement, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  as?: "div" | "section" | "article" | "li" | "header";
  className?: string;
  delay?: number;
  children: ReactNode;
}

/**
 * Apparition douce au défilement. Le contenu devient visible dès qu'il entre
 * dans l'écran, ou immédiatement si le navigateur ne gère pas
 * IntersectionObserver ou si l'utilisateur réduit les animations.
 */
export const Reveal = ({ as = "div", className, delay = 0, children }: RevealProps) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!el || reduce || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    // Déjà au-dessus de la zone visible (arrivée par une ancre) : afficher tout de suite.
    if (el.getBoundingClientRect().top < window.innerHeight) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return createElement(
    as,
    {
      ref,
      className: cn("reveal", visible && "is-visible", className),
      style: delay ? { transitionDelay: `${delay}ms` } : undefined,
    },
    children,
  );
};
