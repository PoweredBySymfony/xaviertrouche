import { BriefcaseBusiness, Github, Linkedin, Mail } from "lucide-react";
import { profile } from "./profile";

// Même menu en haut et en bas de page : chaque entrée mène à une section de l'accueil.
export const navItems = [
  { name: "À propos", to: "/#about" },
  { name: "Expertises", to: "/#expertises" },
  { name: "Réalisations", to: "/#realisations" },
  { name: "Projets", to: "/#projets" },
  { name: "Parcours", to: "/#parcours" },
  { name: "Contact", to: "/#contact" },
];

export const socialLinks = [
  { icon: Linkedin, href: profile.linkedinUrl, label: "LinkedIn" },
  { icon: Github, href: profile.githubUrl, label: "Profil GitHub" },
  { icon: BriefcaseBusiness, href: profile.maltUrl, label: "Profil Malt" },
  { icon: Mail, href: `mailto:${profile.email}`, label: "E-mail" },
];
