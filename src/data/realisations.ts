// Études de cas rattachées à une période (comme des compétences rattachées à une expérience LinkedIn).
// Règles de publication : aucun nom d'outil interne, aucune donnée personnelle, aucun code d'accès,
// aucune adresse MAC/IP, aucun nom de collègue, aucun chiffre non confirmé.
// Les galeries sont des écrans recréés avec des données fictives (voir components/mockups).

import type { Family } from "@/lib/families";

export type GalleryKey = "prets" | "wifi" | "certificats" | "site";
export type SchemaKey = "pim" | "dashboards" | "pmo";

export interface RealisationPhase {
  label: string;
  period: string;
  periodSlug: string;
  text: string;
}

export interface Realisation {
  slug: string;
  title: string;
  tagline: string;
  family: Family;
  /** Slugs des expériences (data/experiences.ts) auxquelles l'étude de cas est rattachée. */
  periodSlugs: string[];
  periodLabel: string;
  context: string;
  problem: string;
  myRole: string;
  actions: string[];
  deliverables: string[];
  skills: string[];
  tools: string[];
  highlights: { title: string; text: string }[];
  phases?: RealisationPhase[];
  gallery?: GalleryKey;
  schema?: SchemaKey;
  /** Mention affichée en tête de page (simulation, périmètre à confirmer…). */
  note?: string;
  simulation?: boolean;
}

export const realisations: Realisation[] = [
  {
    slug: "certificats-reseau",
    title: "Gestion des certificats d'authentification réseau",
    tagline: "Émettre, suivre et renouveler les certificats qui ouvrent l'accès au réseau, sans rien laisser expirer en silence.",
    family: "dev",
    periodSlugs: ["ecir-apprentissage"],
    periodLabel: "Apprentissage ECIR · depuis septembre 2025",
    context:
      "L'accès au réseau interne repose sur des certificats d'authentification (RADIUS), chacun rattaché à une ressource et à un VLAN. Ils sont émis pour les équipes internes et pour des ressources externes bénéficiaires.",
    problem:
      "Sans outil dédié, il est difficile de savoir quel certificat appartient à quelle ressource, sur quel VLAN, et lesquels arrivent à échéance. Un certificat expiré coupe l'accès au réseau.",
    myRole:
      "Conception et développement de l'application interne, du recueil du besoin à la livraison, avec un suivi par tickets et jalons GitLab.",
    actions: [
      "Modélisation des référentiels : types de certificats, VLAN, ressources internes et externes.",
      "Parcours d'émission reliant une ressource à un VLAN et à un type de certificat.",
      "Suivi des statuts et des dates d'expiration, avec un tableau de bord qui fait remonter les échéances proches.",
      "Actions sur chaque certificat : consulter, envoyer, télécharger, révoquer, renouveler.",
      "Gestion des utilisateurs de l'application et de leurs rôles.",
    ],
    deliverables: [
      "Application de gestion des certificats en service.",
      "Tableau de bord de supervision des expirations.",
      "Référentiels VLAN, types de certificats et ressources externes.",
    ],
    skills: [
      "Authentification réseau",
      "Cycle de vie des certificats",
      "Modélisation métier",
      "Supervision des échéances",
      "Gestion des rôles",
    ],
    tools: ["RADIUS", "VLAN", "GitLab"],
    highlights: [
      { title: "Supervision", text: "Certificats actifs, ressources et échéances proches visibles d'un coup d'œil." },
      { title: "Émission guidée", text: "Chaque certificat relie une ressource, un VLAN et un type." },
      { title: "Renouvellement", text: "Les statuts et dates d'expiration déclenchent le renouvellement." },
    ],
    gallery: "certificats",
  },
  {
    slug: "portail-wifi-public",
    title: "Portail Wi-Fi public",
    tagline: "Ouvrir le Wi-Fi à tous les publics du centre, garder la main sur les accès et tenir des journaux conformes.",
    family: "pilot",
    periodSlugs: ["ecir-apprentissage"],
    periodLabel: "Apprentissage ECIR · depuis septembre 2025",
    context:
      "Le centre accueille des apprentis, des stagiaires, des visiteurs et des entreprises. Chacun doit pouvoir se connecter au Wi-Fi, par le canal qui lui convient.",
    problem:
      "Il fallait proposer plusieurs façons de se connecter, déléguer une partie de la gestion des accès à l'intendance, et conserver des journaux de connexion exploitables sans exposer de données nominatives au quotidien.",
    myRole:
      "Conception et développement du portail et de son interface d'administration, mise en production et suivi de l'exploitation.",
    actions: [
      "Portail captif avec authentification multi-canaux : SMS, voucher, liste blanche d'appareils, demande d'accès.",
      "Vouchers temporaires avec durée, expiration et révocation ; suppression groupée des vouchers non attribués.",
      "Liste blanche d'adresses MAC pour les équipements qui ne peuvent pas passer par le portail.",
      "File de demandes d'accès à approuver ou refuser.",
      "Espace délégué à l'intendance : recherche d'une personne et prolongation de son accès SMS selon des durées prédéfinies, avec statistiques d'envoi.",
      "Journalisation Wi-Fi : collecte supervisée avec seuils d'alerte, statistiques agrégées sans nom, registre et réquisition motivée pour l'accès nominatif.",
    ],
    deliverables: [
      "Portail Wi-Fi public en production.",
      "Interface d'administration : dashboard, utilisateurs, vouchers, liste blanche, demandes.",
      "Espace intendance pour les accès SMS.",
      "Journaux Wi-Fi exportables et supervision de la collecte.",
    ],
    skills: [
      "Portail captif en production",
      "Authentification multi-canaux",
      "Rôles délégués",
      "Contrôle d'accès réseau",
      "Journalisation et conformité",
    ],
    tools: ["Portail captif", "SMS", "Syslog", "TLS"],
    highlights: [
      { title: "Multi-canaux", text: "SMS, voucher, appareil autorisé ou demande validée." },
      { title: "Délégation", text: "L'intendance prolonge les accès SMS sans passer par l'informatique." },
      { title: "Conformité", text: "Statistiques sans nom au quotidien, accès nominatif sur réquisition motivée." },
    ],
    gallery: "wifi",
  },
  {
    slug: "outil-prets-materiel",
    title: "Outil de prêts de matériel",
    tagline: "Un scan pour ouvrir, modifier ou clôturer un prêt : le parc de matériel suivi de bout en bout.",
    family: "dev",
    periodSlugs: ["ecir", "ecir-apprentissage"],
    periodLabel: "Stage ECIR 2024, puis refonte en apprentissage",
    context:
      "Le service informatique prête du matériel aux équipes : ordinateurs, adaptateurs, bornes, accessoires. Le projet a démarré pendant mon stage en 2024 et a été repris en refonte pendant l'apprentissage.",
    problem:
      "Le service manquait de visibilité sur le matériel prêté : qui a quoi, depuis quand, ce qui est en retard, et ce qui reste en stock. Les opérations devaient aussi être rapides au guichet.",
    myRole:
      "En stage, participation à la conception et au développement avec l'équipe. En apprentissage, refonte de l'application : parcours par scan, inventaire structuré et traçabilité.",
    actions: [
      "Scan direct unique : une carte RFID ou une référence produit suffit pour ouvrir, modifier ou clôturer un prêt, ou retrouver un produit.",
      "Tableau de bord : produits, prêts en retard et prêts en cours.",
      "Cycle de vie complet des prêts : ouverture, fin prévue, fin réelle, prêt avec ou sans carte.",
      "Inventaire structuré en produits, marques, catégories et types, avec exports CSV et PDF.",
      "Gestion des cartes RFID, des utilisateurs et des rôles.",
      "Journal d'audit avec versioning et restauration ; recherche, filtres, tri et pagination sur toutes les listes.",
    ],
    deliverables: [
      "Application métier Symfony en service au service informatique.",
      "Parcours de scan au guichet.",
      "Inventaire exportable et journal d'audit restaurable.",
    ],
    skills: [
      "Application métier Symfony complète",
      "Parcours terrain par scan",
      "Modélisation métier",
      "Traçabilité",
      "Analyse du besoin",
    ],
    tools: ["Symfony", "PHP", "API Platform", "React", "Docker", "RFID"],
    highlights: [
      { title: "Un seul geste", text: "Le scan reconnaît la carte ou le produit et propose la bonne action." },
      { title: "Inventaire", text: "Produits, marques, catégories et types, exportables en CSV et PDF." },
      { title: "Audit", text: "Chaque modification est versionnée et peut être restaurée." },
    ],
    phases: [
      {
        label: "Stage",
        period: "Avril — juillet 2024",
        periodSlug: "ecir",
        text: "Analyse des besoins avec les utilisateurs, première application full stack : inventaire, statuts de prêt, rôles. Conteneurisation des services.",
      },
      {
        label: "Refonte en apprentissage",
        period: "Depuis septembre 2025",
        periodSlug: "ecir-apprentissage",
        text: "Scan direct unique, inventaire structuré, cartes RFID, exports, journal d'audit avec versioning et restauration.",
      },
    ],
    gallery: "prets",
  },
  {
    slug: "site-institutionnel",
    title: "Site institutionnel WordPress",
    tagline: "Un site multi-publics : futurs apprentis, familles et entreprises trouvent chacun leur chemin.",
    family: "product",
    periodSlugs: ["ecir-apprentissage"],
    periodLabel: "Apprentissage ECIR · depuis septembre 2025",
    context:
      "Le site public du centre de formation, sous WordPress, s'adresse à plusieurs publics : jeunes en recherche d'orientation, alternants, familles et entreprises partenaires.",
    problem:
      "Présenter une offre de formation riche, avec des informations réglementées, de façon claire pour chaque public, et la tenir à jour.",
    myRole:
      "Contribution à de nombreuses pages du site, à sa structure et aux parcours des différents publics, au sein de l'équipe qui fait vivre le site.",
    actions: [
      "Travail sur de nombreuses pages du site sous WordPress.",
      "Contribution à la structure du site et à l'organisation des contenus.",
      "Contribution aux parcours par public : futurs apprentis, familles, entreprises.",
      "Mise en forme de contenus structurés : catalogue de formations, fiches formations, pages métiers, actualités.",
    ],
    deliverables: [
      "Pages du site institutionnel créées ou retravaillées.",
      "Contenus structurés et parcours plus lisibles pour chaque public.",
    ],
    skills: ["WordPress", "Architecture de contenu", "Parcours multi-publics", "Données réglementées"],
    tools: ["WordPress"],
    highlights: [
      { title: "Catalogue filtrable", text: "Les formations se trient par niveau en un clic." },
      { title: "Fiches structurées", text: "Mêmes rubriques pour chaque formation, données réglementées comprises." },
      { title: "Multi-publics", text: "Pages métiers, espace entreprises, actualités." },
    ],
    gallery: "site",
  },
  {
    slug: "pim-produits",
    title: "PIM produits et diffusion par API",
    tagline: "Une seule fiche produit, propagée partout : boutique, site et outils commerciaux.",
    family: "dev",
    periodSlugs: ["nocika"],
    periodLabel: "Nocika · septembre 2024 — août 2025",
    context:
      "Distributeur d'articles de sports et loisirs nautiques avec plusieurs canaux de vente en ligne. Les fiches produits étaient gérées par plusieurs services.",
    problem:
      "Les services commercial et marketing tenaient chacun leurs fiches produits, ce qui créait des écarts entre les canaux de vente.",
    myRole: "Développeur en alternance au service informatique.",
    actions: [
      "Centralisation des fiches produits des services commercial et marketing dans un PIM.",
      "Propagation des données par API vers PrestaShop, WordPress et les outils commerciaux et marketing.",
    ],
    deliverables: ["PIM produit, source de vérité unique des fiches.", "Connecteurs API vers les canaux de vente et les outils métier."],
    skills: ["Source de vérité unique", "Intégration par API", "Modélisation produit"],
    tools: ["PHP", "API", "PrestaShop", "WordPress"],
    highlights: [
      { title: "Une source", text: "Le PIM devient la référence pour toutes les fiches." },
      { title: "Diffusion", text: "Les données partent par API vers chaque canal." },
      { title: "Cohérence", text: "Les mêmes informations partout, sans ressaisie." },
    ],
    schema: "pim",
    note: "Pas de capture disponible : le schéma ci-dessous illustre le flux de données.",
  },
  {
    slug: "tableaux-de-bord",
    title: "Refonte d'un outil de tableaux de bord",
    tagline: "Des indicateurs à la demande, avec des droits fins sur qui voit quoi.",
    family: "dev",
    periodSlugs: ["nocika"],
    periodLabel: "Nocika · septembre 2024 — août 2025",
    context: "Outil interne de tableaux de bord utilisé par les équipes pour suivre leur activité.",
    problem: "L'outil devait permettre des requêtes personnalisées tout en contrôlant l'accès de chacun aux données.",
    myRole: "Développeur en alternance au service informatique.",
    actions: ["Refonte interne de l'outil.", "Gestion des droits par utilisateur et par tableau.", "Requêtes SQL personnalisées."],
    deliverables: ["Outil de tableaux de bord avec gestion des droits."],
    skills: ["SQL", "Gestion des droits", "Refonte applicative"],
    tools: ["PHP", "SQL"],
    highlights: [
      { title: "Droits", text: "Chaque tableau n'est visible que par les bons profils." },
      { title: "Requêtes", text: "Des requêtes SQL personnalisées alimentent les indicateurs." },
      { title: "Refonte", text: "Un outil existant repris et remis à niveau." },
    ],
    schema: "dashboards",
    note: "Pas de capture disponible : le schéma ci-dessous illustre le fonctionnement.",
  },
  {
    slug: "simulation-pmo",
    title: "Simulation PMO : projet SimGame",
    tagline: "Planning, comités, comptes rendus et suivi CPI/SPI dans une simulation de projet SI.",
    family: "product",
    periodSlugs: ["simgame-g4"],
    periodLabel: "Institut G4 · formation en cours, depuis 2025",
    context: "Projet SimGame du cycle ingénierie : une simulation de projet SI menée en équipe, dans un cadre de formation.",
    problem: "Faire avancer un projet simulé dans les délais et le budget, en tenant informées toutes les parties prenantes.",
    myRole: "Dans cette simulation, je tiens le rôle de PMO. Ce n'est pas un poste en entreprise.",
    actions: [
      "Construction et suivi du planning sous Microsoft Project.",
      "Animation des comités.",
      "Rédaction des comptes rendus.",
      "Suivi budgétaire par les indicateurs CPI et SPI.",
      "Gestion de la charge.",
    ],
    deliverables: ["Planning.", "Comptes rendus de comités.", "Tableaux de suivi budgétaire CPI/SPI."],
    skills: ["PMO", "Planification", "Gouvernance de projet", "Suivi CPI/SPI"],
    tools: ["Microsoft Project"],
    highlights: [
      { title: "Planning", text: "Construit et tenu à jour sous Microsoft Project." },
      { title: "Comités", text: "Animés et suivis de comptes rendus." },
      { title: "Budget", text: "Suivi par les indicateurs CPI et SPI." },
    ],
    schema: "pmo",
    simulation: true,
    note: "Simulation réalisée dans le cadre de la formation, et non une expérience en entreprise.",
  },
];

export const realisationBySlug = Object.fromEntries(realisations.map((r) => [r.slug, r])) as Record<
  string,
  Realisation
>;

export const realisationsForPeriod = (periodSlug: string) =>
  realisations.filter((r) => r.periodSlugs.includes(periodSlug));
