import { ClipboardList, CodeXml, SquareKanban, type LucideIcon } from "lucide-react";

export type Family = "pilot" | "product" | "dev";

// Classes Tailwind écrites en entier pour qu'elles soient générées au build.
export const families: Record<
  Family,
  { label: string; icon: LucideIcon; text: string; bg: string; soft: string; border: string; ring: string }
> = {
  pilot: {
    label: "Pilotage de projet IT",
    icon: ClipboardList,
    text: "text-pilot",
    bg: "bg-pilot",
    soft: "bg-pilot-soft",
    border: "border-pilot/30",
    ring: "hover:border-pilot/60",
  },
  product: {
    label: "Produit et PMO",
    icon: SquareKanban,
    text: "text-product",
    bg: "bg-product",
    soft: "bg-product-soft",
    border: "border-product/30",
    ring: "hover:border-product/60",
  },
  dev: {
    label: "Développement full stack",
    icon: CodeXml,
    text: "text-dev",
    bg: "bg-dev",
    soft: "bg-dev-soft",
    border: "border-dev/30",
    ring: "hover:border-dev/60",
  },
};
