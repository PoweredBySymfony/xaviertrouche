// Pages profil : `family` relie chaque page aux études de cas de la même famille (maillage interne).
export const metiers = [
  {
    path: '/chef-de-projet-it-aix-en-provence/',
    family: 'pilot' as const,
    label: 'Chef de projet IT à Aix-en-Provence',
    title: 'Chef de projet IT à Aix-en-Provence | Xavier Trouche',
    description: 'Xavier Trouche, chef de projet IT au profil technique à Aix-en-Provence. Pilotage de projets SI, coordination, cadrage et déploiement. CDI dès septembre 2027.',
    sections: [
      { heading: 'Mon parcours', paragraphs: [
        "Je suis Xavier Trouche, apprenti chef de projet au service informatique de l'ECIR et en cycle ingénierie à l'Institut G4 à Marseille. Mon parcours a commencé par le développement et le DevOps, avant d'évoluer vers le pilotage de projets informatiques : cadrage, coordination des acteurs, suivi d'avancement, déploiement et accompagnement des utilisateurs.",
        "En Provence, où j'ai grandi et où je vis, je prépare un CDI à partir de septembre 2027, en priorité autour de Salon-de-Provence et d'Aix-en-Provence. Mon profil technique me permet de dialoguer avec les développeurs comme avec les métiers, de comprendre les contraintes réelles d'un système d'information et de transformer un besoin en livrable utilisable.",
      ] },
      { heading: 'Mes réalisations', paragraphs: [
        "Parmi mes réalisations : un audit interne du système d'information présenté à la présidence, la coordination d'un outil de suivi d'équipements, une application de gestion de certificats d'accès réseau, un portail Wi-Fi public et des tableaux de bord de pilotage. Avant cela, en alternance développement, j'ai refondu un outil de tableaux de bord et créé un référentiel produits centralisé propagé par API vers les sites et outils commerciaux.",
        'Vous recrutez un chef de projet IT en Provence pour septembre 2027 ? Consultez mes études de cas, téléchargez mon CV ou contactez-moi.',
      ] },
    ],
    cases: ['certificats-reseau', 'portail-wifi-public', 'tableaux-de-bord', 'pim-produits'],
  },
  {
    path: '/product-owner-pmo-aix-en-provence/',
    family: 'product' as const,
    label: 'Product Owner et PMO à Aix-en-Provence',
    title: 'Product Owner et PMO à Aix-en-Provence | Xavier Trouche',
    description: 'Product Owner et PMO au profil technique en Provence : cadrage, backlog, priorisation, indicateurs et coordination. Disponible en CDI en septembre 2027.',
    sections: [
      { heading: 'Entre produit et pilotage', paragraphs: [
        "Entre produit et pilotage, mon rôle est de clarifier le besoin, prioriser ce qui apporte le plus de valeur et suivre l'avancement avec des indicateurs lisibles. À l'Institut G4, j'ai assuré un rôle PMO sur une simulation de projet complète : planning, comités, comptes rendus, spécifications et suivi budgétaire avec indicateurs CPI et SPI.",
        "Côté terrain, mon alternance en développement m'a appris comment un produit se construit vraiment : référentiel de fiches produits comme source de vérité, propagation par API, tableaux de bord et requêtes SQL. À l'ECIR, je coordonne des outils internes utilisés au quotidien, du cadrage au déploiement.",
      ] },
      { heading: 'Mon projet professionnel', paragraphs: [
        "Je prépare un CDI Product Owner ou PMO à partir de septembre 2027, en priorité autour de Salon-de-Provence et d'Aix-en-Provence, là où j'ai grandi et où je vis. Découvrez mes études de cas et mon CV.",
      ] },
    ],
    cases: ['simulation-pmo', 'pim-produits', 'tableaux-de-bord', 'outil-prets-materiel'],
  },
  {
    path: '/developpeur-full-stack-provence/',
    family: 'dev' as const,
    label: 'Développeur full stack en Provence',
    title: 'Développeur full stack en Provence | Xavier Trouche',
    description: 'Développeur full stack en Provence : applications web, API, tableaux de bord et outils internes. Profil technique orienté produit et pilotage.',
    sections: [
      { heading: 'Mon expérience en développement', paragraphs: [
        "Formé au développement avant de me spécialiser dans le pilotage de projets, je construis des applications web complètes : interfaces, API, bases de données et déploiement. J'ai notamment refondu un outil de tableaux de bord avec droits d'accès et requêtes SQL personnalisées, créé un référentiel produits centralisé et développé plusieurs outils internes de gestion.",
      ] },
      { heading: 'Du développement au pilotage', paragraphs: [
        "Ce socle technique nourrit aujourd'hui mon positionnement de chef de projet IT : je sais estimer, challenger et livrer. Basé en Provence, je prépare un CDI à partir de septembre 2027 autour de Salon-de-Provence et d'Aix-en-Provence.",
      ] },
    ],
    cases: ['tableaux-de-bord', 'pim-produits', 'outil-prets-materiel'],
  },
];
