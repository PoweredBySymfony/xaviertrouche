import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Gère le défilement à chaque navigation :
 * - avec une ancre (/#contact), fait défiler jusqu'à la section, même si l'on clique
 *   deux fois sur le même lien (la clé de navigation change à chaque clic) ;
 * - sans ancre, remonte en haut de la nouvelle page.
 */
const ScrollToTop = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      // Attendre le rendu de la page cible avant de chercher la section.
      const frame = requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          if (id === "main") target.focus({ preventScroll: true });
        }
      });
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash, key]);

  return null;
};

export default ScrollToTop;
