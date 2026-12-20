import { projects } from './projects';
import { realisations } from './realisations';
import { caseStudies } from './experiences';
import { profile } from './profile';
import { metiers } from './metiers';
import { blogPosts, type BlogPost } from './blog';
import { apps } from './apps';
import { blogCategory as blogCategoryOf } from '@/lib/blogFormat';

export const siteUrl = 'https://xaviertrouche.fr';
export type Page = { path: string; title: string; description: string; label: string; lastmod?: string; post?: BlogPost };
export const ogImage = siteUrl + '/img/og-image.png';
export const feedPath = '/blog/feed.xml';
export const blogTitle = 'Blog — Xavier Trouche, chef de projet IT en Provence';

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
  'ecir-apprentissage': "Apprentissage de Xavier Trouche, chef de projet IT à l'ECIR à Mallemort, près d'Aix-en-Provence : audit du SI, coordination, déploiements et outils internes.",
  nocika: "Alternance de Xavier Trouche, développeur full stack chez Nocika à Salon-de-Provence : référentiel produits diffusé par API et refonte de tableaux de bord.",
  ecir: "Stage DevOps de Xavier Trouche à l'ECIR à Mallemort, en Provence : contexte, rôle et participation à une application de gestion des prêts de matériel.",
  'simgame-g4': "Rôle de PMO de Xavier Trouche sur la simulation de projet SI SimGame à l'Institut G4 à Marseille : planning, comités, spécifications et indicateurs CPI et SPI.",
  'certificats-reseau': "Étude de cas de Xavier Trouche, chef de projet IT en Provence : application de gestion des certificats d'accès réseau à l'ECIR, du besoin au suivi d'échéances.",
  'portail-wifi-public': "Étude de cas de Xavier Trouche, chef de projet IT en Provence : portail Wi-Fi public de l'ECIR à Mallemort, gestion des accès, délégation et journaux conformes.",
  'outil-prets-materiel': "Étude de cas de Xavier Trouche, développeur full stack en Provence : outil de prêts de matériel de l'ECIR, du stage DevOps à la refonte en apprentissage.",
  'site-institutionnel': "Étude de cas de Xavier Trouche, chef de projet IT en Provence : contribution au site WordPress de l'ECIR, structure, parcours par public et catalogue.",
  'pim-produits': "Étude de cas de Xavier Trouche, développeur full stack à Salon-de-Provence : référentiel produits PIM chez Nocika, diffusé par API vers les sites et outils.",
  'tableaux-de-bord': "Étude de cas de Xavier Trouche, développeur full stack à Salon-de-Provence : refonte d'un outil de tableaux de bord chez Nocika, droits d'accès et requêtes SQL.",
  'simulation-pmo': "Étude de cas de Xavier Trouche, PMO en formation à Marseille : simulation de projet SI SimGame à l'Institut G4, planning, comités et suivi budgétaire CPI/SPI.",
};

// Titres des études de cas : poste visé et zone (Provence, Aix, Salon, Marseille).
const caseTitles: Record<string, string> = {
  "ecir-apprentissage": "Apprenti chef de projet IT à l'ECIR, Provence | Xavier Trouche",
  "nocika": "Développeur full stack en alternance, Salon-de-Provence | Xavier Trouche",
  "ecir": "Stage DevOps à l'ECIR, Mallemort (Provence) | Xavier Trouche",
  "simgame-g4": "PMO en simulation SimGame, Institut G4 Marseille | Xavier Trouche",
  "certificats-reseau": "Certificats réseau — Chef de projet IT en Provence | Xavier Trouche",
  "portail-wifi-public": "Portail Wi-Fi public — Chef de projet IT en Provence | Xavier Trouche",
  "outil-prets-materiel": "Prêts de matériel — Développeur full stack en Provence | Xavier Trouche",
  "site-institutionnel": "Site WordPress — Chef de projet IT en Provence | Xavier Trouche",
  "pim-produits": "PIM produits et API — Développeur full stack en Provence | Xavier Trouche",
  "tableaux-de-bord": "Tableaux de bord — Développeur full stack en Provence | Xavier Trouche",
  "simulation-pmo": "Simulation PMO SimGame — PMO à Marseille | Xavier Trouche",
};

export const pages: Page[] = [
  { path: '/', label: 'Accueil', title: 'Xavier Trouche — Chef de projet IT à Aix-en-Provence | Product Owner, PMO', description: 'Xavier Trouche, chef de projet IT au profil technique à Aix-en-Provence : projets, expériences et compétences. Disponible en CDI dès septembre 2027.' },
  { path: '/portfolio', label: 'Projets académiques', title: 'Projets du BUT Informatique | Xavier Trouche', description: 'Découvrez les projets du BUT Informatique de Xavier Trouche : développement web et Java, organisation, API et travaux réalisés de 2022 à 2025.' },
  { path: '/contact/', label: 'Contact', title: "Contact — Xavier Trouche, chef de projet IT à Aix-en-Provence", description: "Contacter Xavier Trouche, chef de projet IT, Product Owner ou développeur full stack en Provence (Aix, Salon, Marseille) : e-mail, LinkedIn, GitHub et CV." },
  { path: '/apprentissage', label: 'Compétences du BUT', title: 'Compétences du BUT Informatique | Xavier Trouche', description: 'Découvrez les compétences du BUT Informatique de Xavier Trouche, illustrées par des projets de développement et des expériences professionnelles.' },
  // Blog : la liste n'existe qu'à partir du premier article publié ; brouillons exclus.
  ...(blogPosts.length ? [{ path: '/blog/', label: 'Blog', title: blogTitle, description: "Articles de Xavier Trouche, chef de projet IT en Provence, sur ses projets, ses expériences et sa formation : pilotage, produit et développement full stack." }] : []),
  ...blogPosts.map(post => ({ path: post.path, label: post.title, title: `${post.title} | Xavier Trouche`, description: post.description, lastmod: [post.date, post.validated ?? post.date].sort().pop(), post })),
  ...metiers.map(({ path, label, title, description }) => ({ path, label, title, description })),
  ...apps.map(app => ({ path: app.path, label: app.name, title: app.seoTitle, description: app.seoDescription })),
  ...projects.map(p => ({ path: `/project/${p.slug}`, label: p.title, title: `${p.title} | Xavier Trouche`, description: descriptions[p.slug] })),
  ...caseStudies.map(p => ({ path: `/experience/${p.slug}`, label: `${p.role} — ${p.organization}`, title: caseTitles[p.slug], description: descriptions[p.slug] })),
  ...realisations.map(p => ({ path: `/realisation/${p.slug}`, label: p.title, title: caseTitles[p.slug], description: descriptions[p.slug] })),
];

// Une seule entité Person, reliée à ses profils externes, reprise par toutes les pages (accueil, contact, articles).
export const personId = siteUrl + '/#person';
export const person = {
  '@type': 'Person',
  '@id': personId,
  name: profile.name,
  url: siteUrl + '/',
  image: siteUrl + profile.photoUrl,
  jobTitle: 'Chef de projet IT',
  description: 'Chef de projet IT au profil technique en Provence : pilotage de projets SI, Product Owner, PMO et développement full stack.',
  address: { '@type': 'PostalAddress', addressRegion: "Provence-Alpes-Côte d'Azur", addressCountry: 'FR' },
  sameAs: [profile.linkedinUrl, profile.githubUrl, profile.maltUrl],
};

const breadcrumb = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: siteUrl + item.path })),
});

export function structuredData(page: Page) {
  const url = siteUrl + page.path;
  const home = { name: 'Accueil', path: '/' };
  const graph: object[] = [];
  if (page.path === '/' || page.path === '/contact/') {
    graph.push({ '@type': 'ProfilePage', '@id': url + '#page', url, name: page.title, description: page.description, inLanguage: 'fr-FR', mainEntity: { '@id': personId } }, person);
  }
  if (page.post) {
    const post = page.post;
    graph.push({
      '@type': 'BlogPosting',
      '@id': url + '#article',
      headline: post.title,
      description: post.description,
      url,
      mainEntityOfPage: url,
      image: post.cover ? siteUrl + post.cover : ogImage,
      inLanguage: 'fr-FR',
      datePublished: post.date,
      dateModified: [post.date, post.validated ?? post.date].sort().pop(),
      wordCount: post.words,
      articleSection: blogCategoryOf(post),
      about: post.related.map(item => ({ '@type': 'WebPage', name: item.label, url: siteUrl + item.path })),
      author: { '@id': personId },
      publisher: { '@id': personId },
    }, person, breadcrumb([home, { name: 'Blog', path: '/blog/' }, { name: post.title, path: page.path }]));
  } else if (page.path !== '/') {
    graph.push(breadcrumb([home, { name: page.label, path: page.path }]));
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

const xml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc822 = (date: string) => new Date(`${date}T08:00:00Z`).toUTCString();

/** Flux RSS 2.0 des articles publiés (du plus récent au plus ancien). */
export function blogFeed(posts: BlogPost[]) {
  const items = posts.map(post => `    <item>
      <title>${xml(post.title)}</title>
      <link>${siteUrl}${post.path}</link>
      <guid isPermaLink="true">${siteUrl}${post.path}</guid>
      <pubDate>${rfc822(post.date)}</pubDate>
      <category>${xml(blogCategoryOf(post))}</category>
      <description>${xml(post.description)}</description>
    </item>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(blogTitle)}</title>
    <link>${siteUrl}/blog/</link>
    <atom:link href="${siteUrl}${feedPath}" rel="self" type="application/rss+xml" />
    <description>Articles de Xavier Trouche sur ses projets, ses expériences et sa formation.</description>
    <language>fr-FR</language>
${posts[0] ? `    <lastBuildDate>${rfc822([posts[0].date, posts[0].validated ?? posts[0].date].sort().pop()!)}</lastBuildDate>\n` : ''}${items}
  </channel>
</rss>
`;
}
