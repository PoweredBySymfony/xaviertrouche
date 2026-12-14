// Études de cas : réalisations en entreprise et en formation.
// Règles : aucun chiffre non confirmé, aucun nom d'outil interne.

export interface CaseStudyImage {
  src: string;
  alt: string;
}

import type { Family } from "@/lib/families";

export interface CaseStudy {
  slug: string;
  family: Family;
  kind: "work" | "training";
  label: string;
  organization: string;
  role: string;
  period: string;
  /** Repère d'années affiché sur la frise. */
  years: string;
  /** Période menée en même temps qu'une autre (affiché sur la frise). */
  parallelTo?: string;
  summary: string;
  context: string;
  myRole: string;
  actions: string[];
  deliverables: string[];
  results?: string[];
  tools?: string[];
  note?: string;
  images?: CaseStudyImage[];
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "ecir-apprentissage",
    family: "pilot",
    kind: "work",
    label: "Apprentissage",
    organization: "ECIR, Mallemort — service informatique",
    role: "Apprenti chef de projet IT",
    period: "Depuis septembre 2025",
    years: "2025 → aujourd'hui",
    summary:
      "Audit du SI, coordination multi-acteurs, déploiements et applications internes.",
    context:
      "Centre de formation aux métiers des travaux publics. Le service informatique fait évoluer le système d'information et les outils internes utilisés par les équipes.",
    myRole:
      "Apprenti chef de projet IT, en contrat du 1er septembre 2025 au 31 août 2027. Je recueille les besoins, je priorise et je suis l'avancement jusqu'à la livraison.",
    actions: [
      "Audit interne du SI : entretiens à tous les niveaux, synthèse et recommandations présentées à la présidence.",
      "Suivi du plan d'action issu de l'audit avec le responsable performance.",
      "Coordination du premier équipement informatique des apprentis avec un partenaire externe : besoins, commandes, livraisons, distribution et incidents.",
      "Recueil des besoins d'une direction pour ses indicateurs, traduits en périmètres fonctionnels priorisés.",
      "Conception et développement d'applications internes, pilotées par les retours terrain en tickets et jalons GitLab.",
      "Mise en place d'une chaîne de contrôle et de livraison automatisée, et accompagnement des collègues dans son adoption.",
    ],
    deliverables: [
      "Synthèse d'audit, recommandations et plan d'action.",
      "Premier équipement informatique des apprentis : commandes, livraisons et distribution coordonnées.",
      "Applications internes : certificats d'authentification réseau, gestion des prêts et du parc.",
      "Tableau de bord d'indicateurs pour une direction.",
      "Chaîne de contrôle et de livraison automatisée : tests, sécurité, recette.",
      "Portail Wi-Fi public.",
    ],
    tools: ["GitLab", "CI/CD"],
  },
  {
    slug: "nocika",
    family: "dev",
    kind: "work",
    label: "Alternance",
    organization: "Nocika, Salon-de-Provence",
    role: "Développeur en alternance",
    period: "Septembre 2024 — août 2025",
    years: "2024 → 2025",
    summary:
      "PIM produit comme source de vérité unique et refonte d'un outil de tableaux de bord.",
    context:
      "Entreprise de distribution d'articles de sports et loisirs nautiques, avec plusieurs canaux de vente en ligne. Les fiches produits étaient gérées par plusieurs services.",
    myRole:
      "Développeur en alternance au service informatique.",
    actions: [
      "Centralisation des fiches produits des services commercial et marketing dans un PIM.",
      "Propagation des données produits par API vers PrestaShop, WordPress et les outils commerciaux et marketing.",
      "Refonte interne d'un outil de tableaux de bord : gestion des droits et requêtes SQL personnalisées.",
    ],
    deliverables: [
      "PIM produit, source de vérité unique des fiches.",
      "Connecteurs API vers les canaux de vente et les outils métier.",
      "Outil de tableaux de bord avec gestion des droits.",
    ],
    tools: ["PHP", "API", "SQL", "PrestaShop", "WordPress"],
    images: [{ src: "/img/team/nocika.jpg", alt: "Nocika" }],
  },
  {
    slug: "ecir",
    family: "dev",
    kind: "work",
    label: "Stage",
    organization: "ECIR, Mallemort",
    role: "Stage DevOps",
    period: "Avril — juillet 2024",
    years: "2024",
    summary: "Application de gestion du matériel de prêt, de l'analyse du besoin à la livraison.",
    context:
      "Le service informatique manquait de visibilité sur le matériel prêté aux employés : inventaire, statuts et disponibilité.",
    myRole:
      "Stagiaire DevOps au sein du service informatique. J'ai participé à la conception et au développement de l'application avec l'équipe.",
    actions: [
      "Analyse des besoins avec les utilisateurs finaux.",
      "Conception d'une application full stack : inventaire, statuts de prêt, rôles.",
      "Itérations courtes pour ajuster l'interface avec les utilisateurs.",
      "Conteneurisation des services.",
    ],
    deliverables: [
      "Participation à l'application de gestion du matériel de prêt : inventaire, statut des équipements et visibilité des prêts sur l'intranet.",
    ],
    tools: ["Symfony", "PHP", "API Platform", "React", "Docker"],
    images: [
      { src: "/img/team/ecir.jpg", alt: "Stage à l'ECIR, photo 1" },
      { src: "/img/team/ecir2.jpg", alt: "Stage à l'ECIR, photo 2" },
      { src: "/img/team/ecir3.jpg", alt: "Stage à l'ECIR, photo 3" },
    ],
  },
  {
    slug: "simgame-g4",
    family: "product",
    kind: "training",
    label: "Simulation de formation",
    organization: "Institut G4, Marseille — projet SimGame Clean My Calanques",
    role: "Rôle de PMO (simulation)",
    period: "Depuis 2025 — en cours",
    years: "2025 → aujourd'hui",
    parallelTo: "En parallèle de l'apprentissage",
    summary:
      "Simulation pédagogique de projet SI : planning, comités, comptes rendus et suivi budgétaire CPI/SPI.",
    context:
      "Projet SimGame du cycle ingénierie : une simulation de projet SI menée en équipe, dans un cadre de formation.",
    myRole:
      "Dans cette simulation, je tiens le rôle de PMO. Ce n'est pas un poste en entreprise.",
    actions: [
      "Construction et suivi du planning sous Microsoft Project.",
      "Animation des comités.",
      "Rédaction des comptes rendus.",
      "Suivi budgétaire par les indicateurs CPI et SPI.",
      "Gestion de la charge.",
    ],
    deliverables: ["Planning.", "Comptes rendus de comités.", "Tableaux de suivi budgétaire CPI/SPI."],
    tools: ["Microsoft Project"],
    note: "Simulation réalisée dans le cadre de la formation, et non une expérience en entreprise.",
  },
];

export const caseStudyBySlug = Object.fromEntries(caseStudies.map((c) => [c.slug, c])) as Record<
  string,
  CaseStudy
>;
