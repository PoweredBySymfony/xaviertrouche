import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SHOT_HEIGHT, SHOT_WIDTH } from "@/data/apps";

/**
 * Cadre de téléphone sobre : bord bleu marine, coins proportionnels à la largeur.
 * Il prend toute la largeur de son conteneur et ne déborde jamais ; on limite sa taille
 * avec une classe max-w-* sur le parent ou via className.
 */
export const PhoneFrame = ({ children, className, ratio = SHOT_WIDTH / SHOT_HEIGHT }: { children: ReactNode; className?: string; ratio?: number }) => (
  <div
    className={cn("relative w-full bg-navy p-[3.2%] shadow-[0_18px_40px_-18px_hsl(216_65%_16%/0.45)] ring-1 ring-black/5 dark:ring-white/10", className)}
    style={{ borderRadius: "13% / 6.3%" }}
  >
    <div className="relative w-full overflow-hidden bg-black" style={{ aspectRatio: String(ratio), borderRadius: "10.5% / 5.1%" }}>
      {children}
    </div>
  </div>
);
