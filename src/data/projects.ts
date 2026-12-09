export interface ProjectCollaborator {
  name: string;
  url?: string;
}

export interface ProjectImage {
  src: string;
  alt: string;
}

export interface ProjectDetail {
  slug: string;
  title: string;
  description: string;
  technologies: string[];
  categories: string[];
  year: string;
  /** Absent si le dépôt n'est pas public ou plus accessible. */
  githubUrl?: string;
  collaborators?: ProjectCollaborator[];
  context: string;
  methods: string[];
  results: string[];
  skills: Record<string, string[]>;
  images: ProjectImage[];
  /** Vignette de carte lisible quand la capture est trop large (routes d'API). */
  coverEndpoints?: { method: "GET" | "POST" | "PATCH" | "DELETE"; path: string }[];
}

export const projectDetails = {
  railsPt1: {
    slug: "railsPt1",
    title: "Les Aventuriers du Rail - Partie 1",
    description:
      "Développement d'une version en ligne du jeu Les Aventuriers du Rail avec une méthode incrémentale en trois phases.",
    technologies: ["Java", "HTML", "JUnit", "GitLab"],
    categories: ["Java", "Web"],
    year: "2023",
    githubUrl: "https://github.com/BakaAsta/RailsIhmPart1",
    context:
      "Projet réalisé dans le cadre des SAE S2.01 et S2.02 du BUT Informatique pour construire un moteur de jeu fidèle aux règles officielles.",
    methods: [
      "Méthodologie incrémentale en trois phases : mécanique de jeu, algorithmes de graphes, interface JavaFX.",
      "GitLab pour la gestion de version et la collaboration.",
      "JUnit pour les tests unitaires.",
      "JavaFX pour l'interface graphique."
    ],
    results: [
      "Un moteur de jeu respectant les règles officielles.",
      "Une interface graphique intuitive pour visualiser les actions des joueurs.",
      "Un système de tests unitaires validant la robustesse du code."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Développement orienté objet avec Java.",
        "Implémentation d'algorithmes de graphes pour optimiser le jeu."
      ],
      "C2 : Optimiser des applications": [
        "Analyse et amélioration des performances de l'application."
      ],
      "C5 : Conduire un projet": [
        "Organisation des tâches et respect des échéances.",
        "Suivi et validation des fonctionnalités via des tests unitaires."
      ],
      "C6 : Collaborer au sein d'une équipe informatique": [
        "Utilisation de Git pour le travail collaboratif.",
        "Participation active aux phases de conception et de développement."
      ]
    },
    images: [
      { src: "/img/portfolio/aventuriersRailsPt1.png", alt: "Interface du jeu" },
      { src: "/img/railPt1Test.png", alt: "Résultats des tests" },
      { src: "/img/railPt1Test2.png", alt: "Suite des tests" }
    ]
  },
  railsPt2: {
    slug: "railsPt2",
    title: "Les Aventuriers du Graphe - Partie 2",
    description:
      "Modélisation du plateau sous forme de graphe et implémentation d'algorithmes pour optimiser les trajets.",
    technologies: ["Java", "JavaScript", "Python", "SCSS", "HTML"],
    categories: ["Java", "Web"],
    year: "2023",
    githubUrl: "https://github.com/BakaAsta/RailsIhmPart2",
    context:
      "Suite de la phase 1, cette étape visait à représenter le plateau en graphe et à implémenter des algorithmes de parcours pour déterminer les chemins optimaux.",
    methods: [
      "Itérations hebdomadaires pour valider chaque fonctionnalité.",
      "GitHub pour la gestion de version.",
      "JUnit pour les tests unitaires.",
      "IntelliJ IDEA comme IDE principal."
    ],
    results: [
      "Modélisation du plateau en tant que graphe.",
      "Algorithmes de parcours opérationnels pour les chemins optimaux.",
      "Interface mise à jour pour afficher les routes en surbrillance."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Implémentation d'algorithmes de graphes.",
        "Tests et validation des fonctionnalités."
      ],
      "C4 : Gérer des données de l'information": [
        "Manipulation et structuration des graphes.",
        "Analyse des performances des algorithmes."
      ],
      "C5 : Conduire un projet": [
        "Gestion des tâches et respect des échéances.",
        "Suivi des objectifs avec des tests réguliers."
      ],
      "C6 : Collaborer au sein d'une équipe informatique": [
        "Utilisation de Git pour la collaboration.",
        "Travail en binôme sur les algorithmes et tests."
      ]
    },
    images: [
      { src: "/img/portfolio/graphe.png", alt: "Modèle de graphe" },
      { src: "/img/portfolio/graphePt3.png", alt: "Exemple d'algorithme de Dijkstra" },
      { src: "/img/portfolio/graphePt2.png", alt: "Simulation de trajet" },
      { src: "/img/portfolio/graphePt1.png", alt: "Représentation du plateau" }
    ]
  },
  railsPt3: {
    slug: "railsPt3",
    title: "Les Aventuriers du Rail - Partie 3 : Interface Graphique",
    description: "Interface graphique JavaFX pour le jeu Les Aventuriers du Rail.",
    technologies: ["JavaFX", "CSS"],
    categories: ["Java"],
    year: "2023",
    githubUrl: "https://github.com/BakaAsta/RailsIhmPart3",
    context:
      "Phase finale du projet visant à proposer une expérience utilisateur fluide grâce à une interface JavaFX connectée au moteur de jeu.",
    methods: [
      "Implémentation progressive des composants graphiques.",
      "GitLab pour la gestion de version.",
      "Scene Builder pour la conception des vues.",
      "IntelliJ IDEA comme environnement principal."
    ],
    results: [
      "Interface utilisateur ergonomique et intuitive.",
      "Vues intégrées pour le plateau, les cartes et la gestion des joueurs.",
      "Interactions dynamiques pour la sélection des routes et l'affichage des scores."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Création et gestion des composants graphiques JavaFX.",
        "Développement de fonctionnalités interactives."
      ],
      "C2 : Concevoir des interfaces utilisateur": [
        "Mise en place d'une IHM responsive et intuitive.",
        "Utilisation des bindings et des événements pour synchroniser l'interface."
      ],
      "C5 : Conduire un projet": [
        "Planification des tâches et respect des échéances.",
        "Intégration des fonctionnalités en équipe."
      ],
      "C6 : Collaborer au sein d'une équipe informatique": [
        "Utilisation de GitLab pour la gestion collaborative.",
        "Participation aux revues de code et aux tests."
      ]
    },
    images: [
      { src: "/img/portfolio/img.png", alt: "Vue d'ensemble" },
      { src: "/img/portfolio/IHMinfoJoueur.png", alt: "Vue joueur" },
      { src: "/img/portfolio/IHMchoixCarte.png", alt: "Vue choix carte" }
    ]
  },
  saeWeb: {
    slug: "sae-web",
    title: "Projet SAE - Plateforme Stage/Alternance",
    description:
      "Plateforme qui facilite la recherche de stages et d'alternances pour les étudiants.",
    technologies: ["PHP", "JavaScript", "HTML", "CSS", "Trello"],
    categories: ["Web"],
    year: "2023",
    githubUrl: "https://github.com/BakaAsta/sae-stage-alternance",
    collaborators: [
      { name: "Hugo", url: "https://gitlabinfo.iutmontp.univ-montp2.fr/crepinh" },
      { name: "Lisa", url: "https://github.com/lisaachr" },
      { name: "Lucas", url: "https://gitlabinfo.iutmontp.univ-montp2.fr/vrignaudl" },
      { name: "Alexandre", url: "https://gitlabinfo.iutmontp.univ-montp2.fr/chateauvieuxa" }
    ],
    context:
      "Projet réalisé au semestre 3 pour centraliser les offres de stage et d'alternance et faciliter les échanges avec les entreprises.",
    methods: [
      "Organisation Scrum avec PO et Scrum Master.",
      "Suivi des tâches sur Trello avec estimation des priorités.",
      "Développement en itérations avec validations régulières."
    ],
    results: [
      "Interface claire pour consulter et postuler aux offres.",
      "Espace entreprise pour publier et gérer les candidatures.",
      "Tableau de bord administrateur pour la modération."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Conception et développement des fonctionnalités clés.",
        "Tests unitaires et validation des parcours."
      ],
      "C2 : Concevoir des interfaces utilisateur": [
        "Création d'une interface ergonomique et responsive.",
        "Intégration des retours utilisateurs pour améliorer l'expérience."
      ],
      "C3 : Gérer un projet": [
        "Organisation des sprints hebdomadaires.",
        "Respect des délais et des priorités."
      ],
      "C4 : Gérer des données de l'information": [
        "Conception d'une base MySQL.",
        "Optimisation des requêtes pour les performances."
      ],
      "C5 : Collaborer au sein d'une équipe informatique": [
        "Participation aux réunions et revues de code.",
        "Utilisation de Git pour la gestion collaborative."
      ],
      "C6 : Assurer la qualité et la sécurité des services informatiques": [
        "Mise en place de validations et de bonnes pratiques de sécurité."
      ]
    },
    images: [
      { src: "/img/portfolio/saeWeb.png", alt: "Page d'accueil" },
      { src: "/img/portfolio/saeWeb2.png", alt: "Liste et gestion des offres" },
      { src: "/img/portfolio/saeWeb3.png", alt: "Tableau de bord admin" },
      { src: "/img/portfolio/saeWeb4.png", alt: "Gestion des étudiants" }
    ]
  },
  musicPromo: {
    slug: "music-promo",
    title: "Promotion Musicale",
    description: "Site web personnel pour la promotion d'artistes et d'événements musicaux.",
    technologies: ["HTML", "CSS", "JavaScript"],
    categories: ["Web"],
    year: "2022",
    githubUrl: "https://github.com/BakaAsta/Personal_MusicProject",
    context:
      "Projet personnel pour expérimenter les bases du web et mettre en avant des événements musicaux.",
    methods: [
      "Intégration statique responsive.",
      "Mise en valeur des contenus multimédia.",
      "Optimisation basique des temps de chargement."
    ],
    results: [
      "Site vitrine clair et accessible.",
      "Structure réutilisable pour d'autres événements."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Intégration HTML/CSS/JS.",
        "Mise en page responsive."
      ]
    },
    images: [{ src: "/img/portfolio/music.png", alt: "Page d'accueil Promotion Musicale" }]
  },
  annuairePt1: {
    slug: "annuaire-pt1",
    title: "Annuaire (Projet pt-1)",
    description: "Application Symfony de gestion d'annuaire.",
    technologies: ["Symfony", "PHP", "MySQL"],
    categories: ["Web"],
    year: "2024",
    collaborators: [
      { name: "Ilan", url: "https://github.com/ivelter" },
      { name: "Lisa", url: "https://github.com/lisaachr" }
    ],
    context:
      "Projet de groupe pour construire un annuaire complet avec gestion des droits et sécurisation des accès.",
    methods: [
      "Architecture Symfony et séparation des rôles.",
      "Mise en place d'API internes pour les fonctions critiques.",
      "Revue de code pour harmoniser les pratiques."
    ],
    results: [
      "CRUD complet et gestion des permissions.",
      "Interface simple pour l'administration."
    ],
    skills: {
      "C4 : Gérer des données": ["Optimisation des requêtes et index."],
      "C1 : Développement d'application": ["Structure MVC Symfony."]
    },
    images: [
      { src: "/img/portfolio/annuaire.png", alt: "Écran annuaire" },
      { src: "/img/portfolio/annuaire2.png", alt: "Liste des contacts" },
      { src: "/img/portfolio/annuaire3.png", alt: "Fiche profil" }
    ]
  },
  apiRestPt2: {
    slug: "api-rest-pt2",
    title: "API REST (Projet pt-2)",
    description: "API REST pour la gestion d'événements musicaux avec sécurisation JWT.",
    technologies: ["Symfony", "API Platform", "JWT", "Doctrine ORM"],
    categories: ["Web"],
    year: "2024",
    githubUrl: "https://github.com/PoweredBySymfony/Projet-API-REST",
    coverEndpoints: [
      { method: "GET", path: "/api/evenement_musicals" },
      { method: "POST", path: "/api/evenement_musicals" },
      { method: "PATCH", path: "/api/evenement_musicals/{id}" },
      { method: "DELETE", path: "/api/evenement_musicals/{id}" },
      { method: "POST", path: "/api/auth" },
    ],
    collaborators: [
      { name: "Maxime", url: "https://github.com/MaxChelseaFC" },
      { name: "Lisa", url: "https://github.com/lisaachr" }
    ],
    context:
      "Projet réalisé dans le cadre du TD4 Symfony pour créer une API REST de gestion d'événements musicaux.",
    methods: [
      "Développement avec Symfony et API Platform.",
      "Authentification JWT pour sécuriser les accès.",
      "Versionnage et collaboration via GitHub."
    ],
    results: [
      "Gestion complète des événements et des scènes.",
      "Routes pour consulter les événements publics et les détails.",
      "Fixtures pour peupler la base de données."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Conception et implémentation d'une API REST.",
        "Gestion des routes, sérialisation et validation."
      ],
      "C4 : Gérer des données de l'information": [
        "Modélisation des relations entre entités.",
        "Optimisation des requêtes."
      ],
      "C5 : Conduire un projet": [
        "Organisation des tâches et suivi des échéances.",
        "Documentation et tests unitaires."
      ],
      "C6 : Collaborer au sein d'une équipe informatique": [
        "Utilisation d'outils collaboratifs et partage des avancements."
      ]
    },
    images: [
      { src: "/img/listeEventApi.png", alt: "Liste des événements" },
      { src: "/img/jwtApi.png", alt: "Authentification JWT" },
      { src: "/img/fixtures.png", alt: "Fixtures" }
    ]
  },
  frontVuePt3: {
    slug: "front-vue-pt3",
    title: "Front VueJS (Projet pt-3)",
    description:
      "Interface Vue.js pour consommer l'API REST des événements musicaux.",
    technologies: ["Vue.js", "Tailwind CSS", "PrimeVue", "Axios", "TypeScript"],
    categories: ["Web"],
    year: "2024",
    githubUrl: "https://github.com/lisaachr/api_front",
    collaborators: [
      { name: "Maxime", url: "https://github.com/MaxChelseaFC" },
      { name: "Lisa", url: "https://github.com/lisaachr" }
    ],
    context:
      "Projet front-end permettant aux utilisateurs de consulter et gérer leur participation aux événements musicaux.",
    methods: [
      "Vue Router pour la gestion des routes.",
      "Composants réutilisables avec PrimeVue.",
      "Intégration API avec Axios et design responsive Tailwind CSS."
    ],
    results: [
      "Interface intuitive pour consulter les événements.",
      "Inscription, authentification et gestion de profil.",
      "Gestion des inscriptions et notifications."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Conception et développement de l'interface front-end.",
        "Intégration avec l'API REST."
      ],
      "C3 : Concevoir une interface utilisateur": [
        "Création de composants dynamiques.",
        "Navigation fluide et UX soignée."
      ],
      "C4 : Gérer des données de l'information": [
        "Affichage et validation des données utilisateurs."
      ],
      "C5 : Conduire un projet": [
        "Planification des étapes et collaboration via GitHub."
      ]
    },
    images: [
      { src: "/img/portfolio/frontVueJs.png", alt: "Interface d'accueil" },
      { src: "/img/portfolio/frontVueJs2.png", alt: "Liste des événements" },
      { src: "/img/portfolio/frontVueJs3.png", alt: "Liste des scènes" },
      { src: "/img/portfolio/frontVueJs4.png", alt: "Formulaire d'inscription" },
      { src: "/img/portfolio/frontVueJs5.png", alt: "Formulaire de connexion" }
    ]
  },
  trelloTrolle: {
    slug: "trello-trolle",
    title: "Trello Trolle",
    description:
      "Amélioration d'une application type Trello avec refactorisation et ajouts JS natif.",
    technologies: ["PHP", "CSS", "JavaScript", "Docker"],
    categories: ["Web"],
    year: "2023",
    githubUrl: "https://github.com/BakaAsta/trellotrolle-code-de-base",
    collaborators: [{ name: "Théo" }, { name: "Lisa", url: "https://github.com/lisaachr" }],
    context:
      "Projet du semestre 4 pour corriger un code volontairement imparfait et renforcer les bonnes pratiques.",
    methods: [
      "Refactorisation PHP et nettoyage CSS.",
      "Ajout d'interactions dynamiques en JavaScript natif.",
      "Communication asynchrone entre frontend et backend."
    ],
    results: [
      "Interface fluide et interactive.",
      "Amélioration des performances et de la maintenabilité.",
      "Backend plus robuste et conforme aux standards."
    ],
    skills: {
      "C1 : Réaliser un développement d'application": [
        "Refactorisation et correction des bugs PHP.",
        "Ajout de nouvelles fonctionnalités serveur et client."
      ],
      "C2 : Concevoir des interfaces utilisateur": [
        "Création d'une interface intuitive avec CSS et JS natif.",
        "Amélioration de l'ergonomie et de la fluidité."
      ],
      "C3 : Gérer un projet": [
        "Gestion des tâches en équipe et respect des délais.",
        "Suivi de l'avancement sur Trello."
      ],
      "C4 : Gérer des données de l'information": [
        "Optimisation des requêtes SQL.",
        "Architecture de base de données efficace."
      ],
      "C5 : Collaborer au sein d'une équipe informatique": [
        "Utilisation de Git pour le versionnage.",
        "Revues de code régulières."
      ],
      "C6 : Assurer la qualité et la sécurité des services informatiques": [
        "Validation des entrées utilisateur et prévention XSS/SQLi.",
        "Amélioration de la maintenabilité du code."
      ]
    },
    images: [
      { src: "/img/portfolio/trello.png", alt: "Interface Trello Trolle" }
    ]
  }
} satisfies Record<string, ProjectDetail>;

export const projects: ProjectDetail[] = Object.values(projectDetails);

// Sélection courte affichée sur l'accueil : projets académiques utiles au positionnement.
export const featuredProjectSlugs = ["sae-web", "api-rest-pt2", "trello-trolle"];
