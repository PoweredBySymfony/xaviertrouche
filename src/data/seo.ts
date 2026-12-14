import { projects } from './projects';
import { realisations } from './realisations';
import { caseStudies } from './experiences';
import { profile } from './profile';
import { metiers } from './metiers';
import { blogPosts } from './blog';
import { apps } from './apps';

export const siteUrl = 'https://xaviertrouche.fr';
type Page = { path: string; title: string; description: string; label: string };

// Résumés rédigés à partir des contenus publiés sur chaque page.
const descriptions: Record<string, string> = {
  railsPt1: "Développement d'une version du jeu Les Aventuriers du Rail : contexte, méthodes de travail, résultats et compétences mobilisées par Xavier Trouche.",
  railsPt2: "Modélisation du plateau des Aventuriers du Rail sous forme de graphe : algorithmes, méthodes et résultats du projet académique de Xavier Trouche.",
  railsPt3: "Création d'une interface graphique JavaFX pour Les Aventuriers du Rail : contexte, technologies et compétences mobilisées par Xavier Trouche en informatique.",
  'sae-web': "Plateforme de recherche de stage et d'alternance : découvrez le contexte, les méthodes, les technologies et les résultats du projet de Xavier Trouche.",
  'music-promo': "Site web personnel dédié à la promotion d'artistes et d'événements musicaux : contexte, technologies et résultats du projet de Xavier Trouche.",
  'annuaire-pt1': "Application Symfony de gestion d'annuaire : découvrez le contexte, les méthodes, les technologies et les compétences mobilisées par Xavier Trouche.",
  'api-rest-pt2': "API REST de gestion d'événements musicaux avec authentification JWT : contexte, technologies et compétences mobilisées par Xavier Trouche en informatique.",
  'front-vue-pt3': "Interface Vue.js reliée à une API de gestion d'événements musicaux : contexte, technologies et compétences mobilisées par Xavier Trouche en informatique.",
  'trello-trolle': "Amélioration d'une application de gestion de tâches de type Trello : méthodes de travail, technologies et compétences de Xavier Trouche en développement.",
  'ecir-apprentissage': "Apprentissage de Xavier Trouche comme chef de projet IT à l'ECIR, à Mallemort : contexte, rôle, actions et réalisations en projets informatiques.",
  nocika: "Alternance de Xavier Trouche comme développeur chez Nocika à Salon-de-Provence : contexte, rôle, actions et réalisations en projets informatiques.",
  ecir: "Stage DevOps de Xavier Trouche à l'ECIR à Mallemort : contexte, rôle, actions et réalisation d'une application de gestion des prêts de matériel.",
  'simgame-g4': "Simulation de projet SI SimGame à l'Institut G4 à Marseille : rôle de PMO, actions et livrables de Xavier Trouche dans le cadre de sa formation.",
  'certificats-reseau': "Gestion des certificats d'authentification réseau : contexte, rôle, actions et suivi des échéances dans cette réalisation de Xavier Trouche.",
  'portail-wifi-public': "Portail Wi-Fi public : contexte, rôle, gestion des accès et des journaux dans cette étude de cas informatique de Xavier Trouche à l'ECIR, à Mallemort.",
  'outil-prets-materiel': "Gestion des prêts de matériel : découvrez le contexte, le rôle et les étapes de conception de cette réalisation de Xavier Trouche à l'ECIR, à Mallemort.",
  'site-institutionnel': "Site institutionnel WordPress : contexte, rôle et organisation des contenus pour les différents publics dans cette réalisation de Xavier Trouche.",
  'pim-produits': "Gestion des données produits dans un PIM et diffusion par API : contexte, rôle et actions de Xavier Trouche pendant son alternance chez Nocika.",
  'tableaux-de-bord': "Refonte d'un outil de tableaux de bord : contexte, rôle, droits d'accès et indicateurs dans cette réalisation de Xavier Trouche chez Nocika.",
  'simulation-pmo': "Simulation de projet SI SimGame en formation : planning, comités et suivi budgétaire dans cette étude de cas PMO de Xavier Trouche à l'Institut G4.",
};

export const pages: Page[] = [
  { path: '/', label: 'Accueil', title: 'Xavier Trouche — Chef de projet IT à Aix-en-Provence | Product Owner, PMO', description: 'Xavier Trouche, chef de projet IT au profil technique à Aix-en-Provence : projets, expériences et compétences. Disponible en CDI dès septembre 2027.' },
  { path: '/portfolio', label: 'Projets académiques', title: 'Projets du BUT Informatique | Xavier Trouche', description: 'Découvrez les projets du BUT Informatique de Xavier Trouche : développement web et Java, organisation, API et travaux réalisés de 2022 à 2025.' },
  { path: '/apprentissage', label: 'Compétences du BUT', title: 'Compétences du BUT Informatique | Xavier Trouche', description: 'Découvrez les compétences du BUT Informatique de Xavier Trouche, illustrées par des projets de développement et des expériences professionnelles.' },
  ...blogPosts.map(post => ({ path: post.path, label: post.title, title: `${post.title} | Xavier Trouche`, description: post.description })),
  ...metiers.map(({ path, label, title, description }) => ({ path, label, title, description })),
  ...apps.map(app => ({ path: app.path, label: app.name, title: app.seoTitle, description: app.seoDescription })),
  ...projects.map(p => ({ path: `/project/${p.slug}`, label: p.title, title: `${p.title} | Xavier Trouche`, description: descriptions[p.slug] })),
  ...caseStudies.map(p => ({ path: `/experience/${p.slug}`, label: `${p.role} — ${p.organization}`, title: `${p.role} — ${p.organization} | Xavier Trouche`, description: descriptions[p.slug] })),
  ...realisations.map(p => ({ path: `/realisation/${p.slug}`, label: p.title, title: `${p.title} | Xavier Trouche`, description: descriptions[p.slug] })),
];

export function structuredData(page: Page) {
  if (page.path === '/') return { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: { '@type': 'Person', name: profile.name, jobTitle: profile.title, url: siteUrl + '/', sameAs: [profile.linkedinUrl, profile.githubUrl] } };
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: siteUrl + '/' },
    { '@type': 'ListItem', position: 2, name: page.label, item: siteUrl + page.path },
  ] };
}
