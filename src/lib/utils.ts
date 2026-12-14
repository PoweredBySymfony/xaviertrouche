import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Espace insécable avant « : ; ? ! » pour éviter qu'une ponctuation double commence une ligne. */
export const frenchSpacing = (text: string) => text.replace(/ ([:;?!])/g, "\u00a0$1");
