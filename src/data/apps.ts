// Applications Android personnelles de Xavier Trouche (hors entreprise).
// Source de vérité : les README des dossiers de captures fournis par Xavier.
// Règles : aucune fonctionnalité, aucun chiffre ni aucun résultat qui n'y figure pas ;
// le statut de diffusion publique (Play Store) n'est pas confirmé et n'est donc pas mentionné.
// Captures : barre d'état Android retirée ; sur Vitiparcelles, les noms des autres membres,
// leurs identifiants et l'adresse e-mail du compte sont floutés, l'écran « Mon compte » est écarté.

export interface AppShot {
  /** Nom de base du fichier dans /img/<slug>/ (déclinaisons -480.webp et -1080.webp). */
  id: string;
  alt: string;
  caption: string;
}

export interface AppShotGroup {
  title: string;
  intro?: string;
  shots: AppShot[];
}

export interface AppChapter {
  time: number;
  label: string;
}

export interface AppFeature {
  title: string;
  text: string;
  /** Capture qui montre la fonctionnalité. */
  shot?: string;
}

export interface AppCaseStudy {
  slug: string;
  path: string;
  name: string;
  /** Titre et description uniques pour le référencement (description de 140 à 160 caractères). */
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  /** Accroche courte des cartes de l'accueil. */
  cardText: string;
  stack: string[];
  version: string;
  heroShot: string;
  cardShot: string;
  video: { src: string; poster: string; duration: string; seconds: number; width: number; height: number; chapters: AppChapter[] };
  highlights: { title: string; text: string }[];
  need: string[];
  groups: AppShotGroup[];
  privacyNote?: string;
  features: AppFeature[];
  techStack: { layer: string; value: string }[];
  architecture: string[];
  role: string[];
  notShown: string;
}

/** Dimensions des captures publiées (1080 × 2340 d'origine, barre d'état retirée). */
export const SHOT_WIDTH = 1080;
export const SHOT_HEIGHT = 2236;
export const shotSrc = (app: AppCaseStudy, id: string, width: 480 | 1080) => `/img/${app.slug}/${id}-${width}.webp`;

export const apps: AppCaseStudy[] = [
  {
    slug: "vitiscan",
    path: "/vitiscan/",
    name: "VitiScan",
    seoTitle: "VitiScan, app Android — Développeur full stack en Provence | Xavier Trouche",
    seoDescription:
      "VitiScan, application Android de cave à vin conçue par Xavier Trouche, développeur full stack en Provence : cave en 3D, plan 2D, apogée calculée, écrans réels.",
    tagline:
      "Savoir où se trouve chaque bouteille de sa cave, et quand l'ouvrir : VitiScan modélise l'armoire à vin en 2D comme en 3D et calcule la fenêtre de garde de chaque cuvée.",
    cardText: "Gestion de cave à vin personnelle : cave en 3D, plan des emplacements, apogée calculée sur le téléphone.",
    stack: ["Kotlin", "Jetpack Compose", "Material 3", "SceneView 3D", "CameraX + ML Kit", "Firebase", "Hilt"],
    version: "Version capturée : 1.1.0-dev",
    heroShot: "04-cave-3d-clayette",
    cardShot: "01-accueil-ma-cave",
    video: {
      src: "/video/vitiscan-demo.mp4",
      poster: "/img/vitiscan/poster-720.webp",
      duration: "49 s",
      seconds: 49.5,
      width: 720,
      height: 1490,
      chapters: [
        { time: 0, label: "Accueil « Ma cave » : remplissage et zones de température" },
        { time: 3, label: "Ouverture de la cave en 3D" },
        { time: 12, label: "Clayette des blancs coulissée en 3D" },
        { time: 14, label: "Fiche rapide d'une bouteille et barre d'apogée" },
        { time: 22, label: "Plan 2D des emplacements" },
        { time: 24, label: "Catalogue « Mes vins », recherche et filtres" },
        { time: 27, label: "Fiche du vin : garde, températures, profil" },
        { time: 38, label: "Statistiques par phase de garde et par couleur" },
      ],
    },
    highlights: [
      { title: "Cave en 3D", text: "L'armoire modélisée avec SceneView : clayettes coulissantes, bouteilles étiquetées, zones de température." },
      { title: "Apogée calculée localement", text: "Jeunesse, Maturité, Apogée, Déclin : un calcul déterministe à partir de référentiels ouverts embarqués." },
      { title: "IA sur consentement", text: "Les accords mets-vins passent par Gemini, uniquement après un accord explicite, sans donnée personnelle." },
    ],
    need: [
      "Une armoire à vin se remplit vite. Au bout de quelques dizaines de bouteilles, deux questions reviennent : où est rangé ce vin, et est-ce le bon moment pour l'ouvrir ? VitiScan répond aux deux.",
      "L'application reproduit la cave telle qu'elle est : clayettes, rangs devant et fond, zones de température. Chaque bouteille y a un emplacement précis, que l'on retrouve sur un plan 2D très simple ou dans une vue 3D où l'on fait coulisser les clayettes.",
      "Chaque cuvée a sa fiche : fenêtre de garde et d'apogée, températures de conservation et de service, profil du vin (cépages, corps, acidité, tanins). Ces calculs sont faits sur le téléphone, de façon déterministe, à partir de référentiels ouverts (INAO, Open Food Facts) et du profil du vin. L'IA n'intervient que pour les accords mets-vins, et seulement si l'utilisateur l'autorise.",
      "Au quotidien, elle sert à ranger une nouvelle bouteille, choisir quoi ouvrir avec un plat, voir ce qui arrive à maturité et garder l'historique de ce qui a été dégusté.",
    ],
    groups: [
      {
        title: "Ma cave : le tableau de bord",
        intro: "L'écran d'accueil résume la cave et donne accès à tout en un geste.",
        shots: [
          {
            id: "01-accueil-ma-cave",
            alt: "Écran d'accueil de VitiScan : carte de l'armoire La Sommelière LS51.2Z remplie à 16 %, 8 bouteilles placées, 40 emplacements libres, deux zones à 8 °C et 16 °C.",
            caption: "Vue d'ensemble de la cave : taux de remplissage, zones de température et accès directs à la 3D et aux accords.",
          },
          {
            id: "01-accueil-ma-cave-bas",
            alt: "Bas de l'écran d'accueil : raccourcis Emplacements 2D, Mes vins, Ajouter un vin, Statistiques et bouton de configuration des clayettes.",
            caption: "Raccourcis vers le plan 2D, le catalogue, le scan d'étiquette et les statistiques.",
          },
          {
            id: "02-menu-cave",
            alt: "Menu d'options de la cave ouvert : Vue 3D, Personnaliser les clayettes, Modifier, Supprimer.",
            caption: "Menu de la cave pour basculer en 3D ou personnaliser les clayettes.",
          },
        ],
      },
      {
        title: "La cave en 3D",
        intro: "Une armoire à vin rendue en 3D : on touche une clayette, elle coulisse ; on touche une bouteille, sa fiche s'ouvre.",
        shots: [
          {
            id: "03-cave-3d",
            alt: "Armoire à vin en 3D, porte ouverte, clayettes en bois chargées de bouteilles, badges de zones 5–12 °C et 12–20 °C.",
            caption: "Exploration 3D de l'armoire avec repères des zones de température.",
          },
          {
            id: "04-cave-3d-clayette",
            alt: "Clayette 2 de la zone haute des blancs coulissée en vue de dessus, trois bouteilles étiquetées et emplacements libres en pointillés.",
            caption: "Clayette coulissée en 3D : bouteilles positionnées et emplacements libres.",
          },
          {
            id: "05-cave-3d-bouteille",
            alt: "Fiche rapide de la bouteille Egiategia Dena Dela blanc 2025 superposée à la vue 3D, barre d'apogée 2027–2028 et actions rapides.",
            caption: "Fiche rapide d'une bouteille en 3D, avec indicateur d'apogée et actions (sortir, déplacer, fiche, accords).",
          },
        ],
      },
      {
        title: "Plan 2D des emplacements",
        intro: "La même cave, en version plan : clayette par clayette, rang par rang.",
        shots: [
          {
            id: "07-plan-emplacements",
            alt: "Plan 2D de la clayette 1 : bascule 2D/3D, sélecteur de clayette et grille de deux rangs (devant, fond) de six emplacements vides.",
            caption: "Plan 2D par rang (devant / fond), avec bascule 2D / 3D.",
          },
          {
            id: "07-plan-selecteur-clayettes",
            alt: "Liste déroulante des quatre clayettes avec leur zone de température et leur taux d'occupation.",
            caption: "Sélecteur de clayettes : zone de température et remplissage de chacune.",
          },
          {
            id: "08-plan-clayette-3",
            alt: "Plan 2D de la clayette 3, zone basse des rouges, cinq emplacements occupés marqués d'une pastille bordeaux.",
            caption: "Clayette des rouges : les emplacements occupés se repèrent immédiatement.",
          },
          {
            id: "08-plan-clayette-3-bas",
            alt: "Légende Occupé (5) et Libre (7), boutons Personnaliser et Voir les vins de cette clayette.",
            caption: "Compteurs d'occupation et accès aux vins de la clayette.",
          },
          {
            id: "09-plan-detail-emplacement",
            alt: "Feuille ouverte sur l'emplacement 1 de la clayette 3 : Cave Saint-Désirat Syrah Viognier 2023 avec les actions Voir la fiche, Déplacer, Retirer, Déguster.",
            caption: "Une bouteille consultée directement depuis son emplacement.",
          },
        ],
      },
      {
        title: "Le catalogue : mes vins",
        shots: [
          {
            id: "10-mes-vins",
            alt: "Écran Mes vins, onglet En cave : barre de recherche, filtres Couleur, Style et Maturité, premières cartes de vins.",
            caption: "Catalogue des vins en cave : recherche instantanée et filtres par couleur, style et maturité.",
          },
          {
            id: "10-mes-vins-bas",
            alt: "Suite de la liste des vins : couleur, quantité en cave, phase de garde et emplacement de chaque cuvée.",
            caption: "Pour chaque cuvée : stock, phase de maturité et emplacement en cave.",
          },
          {
            id: "11-mes-vins-degustees",
            alt: "Onglet Dégustées : historique des bouteilles bues avec leur date de dégustation.",
            caption: "Historique des bouteilles dégustées, classées par date.",
          },
        ],
      },
      {
        title: "La fiche du vin",
        intro: "Garde, températures, profil et emplacements : tout ce qu'il faut savoir sur une cuvée.",
        shots: [
          {
            id: "12-detail-vin",
            alt: "Fiche du vin Bonfils Grand Terroir 2023 : stock, boutons de placement et fenêtre de garde (début 2026, apogée 2030–2036, limite 2042).",
            caption: "Fenêtre de garde et d'apogée calculée localement, avec sa base de calcul.",
          },
          {
            id: "12-detail-vin-bas",
            alt: "Carte Températures : conservation 12–14 °C, service 16–18 °C, badge Règle VitiScan · Précise, bouton Découvrir les accords IA.",
            caption: "Températures de conservation et de service selon le profil du vin.",
          },
          {
            id: "12-detail-vin-profil",
            alt: "Carte Profil du vin : appellation La Clape, cépages, corps, acidité, tanins et sucrosité, avec la source de chaque information.",
            caption: "Profil du vin, avec la provenance de chaque attribut : lu sur l'étiquette ou proposé par l'IA, non vérifié.",
          },
          {
            id: "13-detail-vin-place",
            alt: "Fiche de la Cave Saint-Désirat Syrah Viognier : 5 bouteilles placées, bouton Localiser en cave, badge Apogée 2025–2027.",
            caption: "Une cuvée à son apogée, avec accès direct à sa localisation en cave.",
          },
          {
            id: "13-detail-vin-place-bas",
            alt: "Liste des cinq emplacements de la cuvée sur la clayette 3, avec un bouton Déguster par bouteille.",
            caption: "Suivi bouteille par bouteille, emplacement par emplacement.",
          },
        ],
      },
      {
        title: "Accords mets-vins",
        shots: [
          {
            id: "06-accords-mets-vins",
            alt: "Écran Quel vin pour ce plat ? : champ de description du plat, boutons Prendre une photo et Galerie, encart Autoriser l'envoi à Gemini ?",
            caption: "Chercher le bon vin de sa cave pour un plat, avec un consentement explicite avant tout envoi à l'IA.",
          },
        ],
      },
      {
        title: "Statistiques",
        shots: [
          {
            id: "14-stats",
            alt: "Statistiques : 29 bouteilles en cave, 6 cuvées, bouton À boire maintenant et répartition par phase de garde.",
            caption: "Répartition des bouteilles par phase de garde : Jeunesse, Maturité, Apogée, Déclin.",
          },
          {
            id: "14-stats-bas",
            alt: "Répartition par couleur : rouge 59 %, blanc 41 %, et mention du calcul local des phases.",
            caption: "Répartition par couleur et rappel du calcul local.",
          },
        ],
      },
      {
        title: "Réglages, sources et aide",
        intro: "Sécurité locale, transparence sur les données ouvertes et aide intégrée.",
        shots: [
          {
            id: "15-reglages",
            alt: "Réglages : verrouillage de l'app par empreinte ou code (désactivé par défaut), Mes IA, Assistance et retours.",
            caption: "Verrouillage biométrique optionnel, configuration de l'IA et accès au guide.",
          },
          {
            id: "15-reglages-bas",
            alt: "Bas des réglages : Assistance et retours, À propos avec Sources de données et licences, Compte.",
            caption: "Sources de données, licences et gestion du compte.",
          },
          {
            id: "16-sources-donnees",
            alt: "Sources de données et licences : référentiel INAO SIQO sous Licence Ouverte 2.0 et Open Food Facts catégorie wines sous ODbL.",
            caption: "Référentiels ouverts embarqués (INAO, Open Food Facts) et leurs licences.",
          },
          {
            id: "16-sources-donnees-bas",
            alt: "Services et ressources : EPREL de la Commission européenne, Unsplash pour les photos, polices Fraunces et Source Sans 3 sous licence OFL.",
            caption: "Attributions des ressources externes : EPREL, Unsplash, polices open source.",
          },
          {
            id: "17-guide-chapitres",
            alt: "Guide interactif VitiScan en cinq chapitres : configurer sa cave, scanner un vin, ranger en 2D/3D, suivre les apogées, accords mets et vins.",
            caption: "Guide interactif intégré en cinq chapitres.",
          },
          {
            id: "18-aide-hub",
            alt: "Feuille Aide et retours ouverte depuis l'en-tête : revoir le guide interactif, signaler un problème ou proposer une idée.",
            caption: "Aide accessible en un geste depuis l'en-tête de chaque écran.",
          },
        ],
      },
    ],
    features: [
      { title: "Modéliser sa cave", text: "Armoire ou cave, clayettes, rangs devant et fond, zones de température : la structure réelle, avec son taux de remplissage.", shot: "01-accueil-ma-cave" },
      { title: "Explorer la cave en 3D", text: "Clayettes qui coulissent, bouteilles rendues avec leur étiquette, emplacements libres visibles.", shot: "04-cave-3d-clayette" },
      { title: "Retrouver une bouteille en 2D", text: "Plan par clayette et par rang ; un appui sur un emplacement ouvre la bouteille et ses actions.", shot: "09-plan-detail-emplacement" },
      { title: "Ajouter un vin par la caméra", text: "Reconnaissance d'étiquettes et de codes-barres embarquée (CameraX + ML Kit), ou saisie rapide.", shot: "01-accueil-ma-cave-bas" },
      { title: "Chercher et filtrer", text: "Recherche instantanée et filtres par couleur, style et maturité ; stock et emplacement sur chaque carte.", shot: "10-mes-vins" },
      { title: "Suivre garde et apogée", text: "Début, apogée et limite calculés sur le téléphone, avec la base et les critères utilisés.", shot: "12-detail-vin" },
      { title: "Températures conseillées", text: "Conservation et service, déterminées par une règle selon le profil du vin.", shot: "12-detail-vin-bas" },
      { title: "Profil du vin traçable", text: "Appellation, cépages, corps, acidité, tanins, sucrosité, avec l'origine de chaque information.", shot: "12-detail-vin-profil" },
      { title: "Historique de dégustation", text: "Les bouteilles bues restent consultables, classées par date.", shot: "11-mes-vins-degustees" },
      { title: "Accords mets-vins", text: "Décrire ou photographier un plat pour trouver la bonne bouteille de sa cave, après consentement.", shot: "06-accords-mets-vins" },
      { title: "Statistiques de cave", text: "Répartition par phase de garde et par couleur, accès direct aux vins à boire maintenant.", shot: "14-stats" },
      { title: "Sécurité et transparence", text: "Verrouillage biométrique optionnel, sources de données et licences consultables dans l'application.", shot: "16-sources-donnees" },
      { title: "Guide intégré", text: "Visite guidée en cinq chapitres, relançable à tout moment depuis l'en-tête ou les réglages.", shot: "17-guide-chapitres" },
    ],
    techStack: [
      { layer: "Langage et SDK", value: "Kotlin, Java 21, Android Gradle Plugin ; minSdk 26, targetSdk 37" },
      { layer: "Architecture", value: "Multi-modules (:app, :domain, :data), MVVM, état d'interface immuable, Coroutines et Flow, kotlinx-serialization" },
      { layer: "Interface", value: "Jetpack Compose, Material 3, Navigation Compose à routes typées, Coil 3, polices Fraunces et Source Sans 3" },
      { layer: "Rendu 3D", value: "SceneView : cave, clayettes et bouteilles interactives" },
      { layer: "Injection de dépendances", value: "Dagger Hilt avec KSP" },
      { layer: "Caméra et vision embarquée", value: "CameraX, ML Kit (reconnaissance de texte, codes-barres, étiquetage d'images)" },
      { layer: "Backend", value: "Firebase : Cloud Firestore, Auth (Google via Credential Manager, Microsoft), App Check (Play Integrity), AI Logic, App Distribution" },
      { layer: "Stockage local et sécurité", value: "DataStore, Biometric, Android Keystore pour les clés API de l'IA" },
      { layer: "Référentiels", value: "INAO SIQO (Licence Ouverte 2.0), Open Food Facts (ODbL), EPREL, Unsplash" },
      { layer: "Qualité et tests", value: "JUnit 5, MockK, Turbine, tests d'interface Compose et Espresso, ktlint, Detekt, Kover" },
    ],
    architecture: [
      "Code découpé en trois modules (:app, :domain, :data) et en MVVM : les règles métier, comme le calcul des phases de garde, restent séparées de l'interface.",
      "Calcul des fenêtres de garde et des températures entièrement sur le téléphone, déterministe, à partir de référentiels viticoles embarqués et du profil du vin : le même vin donne toujours le même résultat, sans appel réseau.",
      "Chaque attribut du profil indique sa source (lu sur l'étiquette, ou proposé par l'IA et non vérifié), pour que l'utilisateur sache ce qu'il peut croire.",
      "Rendu 3D avec SceneView : armoire, porte vitrée, clayettes qui coulissent et bouteilles avec étiquette, aux mêmes emplacements que le plan 2D.",
      "L'IA (Firebase AI Logic) est utilisée seulement pour les accords mets-vins, après un consentement explicite ; seules la description du plat et la liste des vins sont envoyées.",
      "Les clés API de l'IA sont chiffrées avec l'Android Keystore, et l'écran qui les gère bloque volontairement les captures d'écran (FLAG_SECURE).",
      "Firebase App Check (Play Integrity) protège le backend ; connexion Google ou Microsoft ; verrouillage local par empreinte ou code, désactivé par défaut.",
      "Qualité outillée : tests unitaires (JUnit 5, MockK, Turbine), tests d'interface Compose, analyse statique (ktlint, Detekt) et couverture (Kover).",
    ],
    role: [
      "Projet personnel, que j'ai conçu et développé de bout en bout : définition du besoin, parcours et interface, modélisation de la cave, rendu 3D, règles de calcul, backend Firebase et tests.",
      "Je la distribue par Firebase App Distribution et je l'utilise sur mon téléphone, avec mes propres données : ce sont elles qui apparaissent sur les captures.",
    ],
    notShown:
      "Le scan d'étiquette, l'ajout et la modification de vin, l'éditeur de clayettes et l'écran des clés IA n'apparaissent pas : les captures ont été faites en lecture seule sur les données réelles, et l'écran des clés bloque les captures par conception.",
  },
  {
    slug: "vitiparcelles",
    path: "/vitiparcelles/",
    name: "Vitiparcelles",
    seoTitle: "Vitiparcelles, app Android — Développeur full stack | Xavier Trouche",
    seoDescription:
      "Vitiparcelles, application Android de suivi de parcelles par Xavier Trouche, développeur full stack en Provence : carte satellite, travaux et historique.",
    tagline:
      "Les parcelles d'une exploitation sur une carte satellite, les travaux faits et à faire, et toute l'équipe synchronisée en temps réel.",
    cardText: "Suivi collaboratif de parcelles agricoles et viticoles : carte satellite, travaux, historique et annonces d'équipe.",
    stack: ["Kotlin", "Material Components", "MapLibre", "Firebase", "Cloud Firestore", "Cloudflare Workers", "WorkManager"],
    version: "Version capturée : 1.6.2",
    heroShot: "05-carte-dezoomee",
    cardShot: "01-accueil",
    video: {
      src: "/video/vitiparcelles-demo.mp4",
      poster: "/img/vitiparcelles/poster-720.webp",
      duration: "39 s",
      seconds: 39.77,
      width: 720,
      height: 1490,
      chapters: [
        { time: 0, label: "Accueil : tableau de bord de l'équipe" },
        { time: 3, label: "Travaux à prévoir et activité récente" },
        { time: 7, label: "Carte satellite des parcelles" },
        { time: 10, label: "Aller à une zone" },
        { time: 14, label: "Parcelles rangées en dossiers" },
        { time: 17, label: "Dossier Olivier et surfaces en hectares" },
        { time: 20, label: "Fiche d'une parcelle" },
        { time: 27, label: "Annonces de l'équipe" },
        { time: 30, label: "Historique des travaux" },
        { time: 33, label: "Réglages et types de travaux" },
      ],
    },
    highlights: [
      { title: "Carte satellite", text: "Parcelles tracées en polygones sur MapLibre, surface calculée automatiquement en hectares." },
      { title: "Travaux suivis", text: "À faire, réalisés, historique filtrable par type, année et parcelle." },
      { title: "Équipe en temps réel", text: "Synchronisation Firestore, fil d'annonces, invitations par QR code et notifications push." },
    ],
    need: [
      "Sur une exploitation agricole ou viticole, plusieurs personnes interviennent sur de nombreuses parcelles. Il faut savoir ce qui a été fait, où et quand, et ce qui reste à faire, sans dépendre de la mémoire de chacun.",
      "Vitiparcelles donne à l'équipe un espace commun : les parcelles tracées sur une carte satellite et rangées en dossiers, avec leur surface calculée ; les travaux enregistrés ou programmés, standard ou propres à l'équipe ; un historique filtrable ; un fil d'annonces.",
      "Tout est synchronisé en temps réel entre les membres. Un message posté dans les annonces déclenche une notification push pour l'équipe. Une personne crée l'équipe, les autres la rejoignent en scannant un QR code d'invitation, et chacun peut appartenir à plusieurs équipes.",
      "Au quotidien, on y regarde les tâches à faire, on retrouve une parcelle sur la carte, on note un travail réalisé et on consulte ce qui s'est passé sur une parcelle.",
    ],
    privacyNote: "Les noms des autres membres de l'équipe, leurs identifiants et l'adresse e-mail du compte sont floutés sur les captures et dans la vidéo.",
    groups: [
      {
        title: "Tableau de bord et tâches",
        intro: "La synthèse de l'exploitation, puis la liste unifiée de ce qui reste à faire.",
        shots: [
          {
            id: "01-accueil",
            alt: "Accueil de Vitiparcelles : accès aux annonces, bannière de bienvenue, compteurs 45 parcelles, 5 travaux en 2026, 5 travaux à prévoir, 5 travaux enregistrés.",
            caption: "Tableau de bord : parcelles, travaux réalisés et tâches planifiées en un coup d'œil.",
          },
          {
            id: "01-accueil-bas",
            alt: "Bas de l'accueil : section Activité récente avec les cinq derniers travaux enregistrés, leur parcelle et leur date.",
            caption: "Fil d'activité récente des derniers travaux de l'équipe.",
          },
          {
            id: "02-taches-a-faire",
            alt: "Écran Tâches à faire : bouton Ajouter une tâche, filtres par type, année et parcelle, liste de cinq tâches planifiées.",
            caption: "Liste unifiée des tâches à faire, filtrable par type, année et parcelle.",
          },
          {
            id: "03-taches-filtre-type",
            alt: "Fenêtre Filtrer par type de tâche : Tout afficher, Disque, Émoteur.",
            caption: "Filtre rapide par type de travail.",
          },
        ],
      },
      {
        title: "Carte satellite des parcelles",
        intro: "Chaque parcelle est un polygone tracé sur l'imagerie satellite.",
        shots: [
          {
            id: "04-carte-vue-ensemble",
            alt: "Carte satellite MapLibre centrée sur la parcelle 43 entourée de son contour noir, boutons outils, zones et zoom.",
            caption: "Carte satellite interactive avec le contour précis d'une parcelle.",
          },
          {
            id: "05-carte-dezoomee",
            alt: "Vue satellite dézoomée montrant plusieurs parcelles adjacentes numérotées avec leurs contours.",
            caption: "Plusieurs parcelles du domaine, avec leurs contours et leurs numéros.",
          },
          {
            id: "06-carte-voyage-rapide",
            alt: "Fenêtre Aller à une zone listant cinq dossiers et leur nombre de parcelles.",
            caption: "Navigation rapide vers une zone qui regroupe plusieurs parcelles.",
          },
          {
            id: "07-carte-outils-ouverts",
            alt: "Panneau Outils déplié sur la carte : compteur de 45 parcelles et bouton Dessiner une parcelle.",
            caption: "Outils repliables pour garder la carte lisible, dont le tracé d'une nouvelle parcelle.",
          },
        ],
      },
      {
        title: "Parcelles et dossiers",
        intro: "Les parcelles se classent en dossiers ; chacune a sa fiche avec ses travaux.",
        shots: [
          {
            id: "08-parcelles-dossiers",
            alt: "Écran Parcelles : bouton Nouveau dossier et cinq dossiers avec leur nombre de parcelles.",
            caption: "Parcelles classées par dossiers thématiques ou géographiques.",
          },
          {
            id: "09-dossier-olivier",
            alt: "Dossier Olivier : quatre parcelles avec leur surface en hectares et leur dernier travail, une récolte datée.",
            caption: "Parcelles d'un dossier, avec surface en hectares et dernier travail réalisé.",
          },
          {
            id: "10-detail-parcelle-olivier",
            alt: "Fiche de la parcelle olivier hangar, 2,007 ha : récolte du 18/11/2026, aucune tâche restante, boutons Fermer, Actions, Ajouter.",
            caption: "Fiche parcelle : surface, travaux réalisés et actions rapides.",
          },
          {
            id: "11-dossier-parcelles-badassets",
            alt: "Dossier de 18 parcelles numérotées, chacune avec sa surface en hectares et son nombre de travaux.",
            caption: "Un dossier de 18 parcelles, surfaces calculées automatiquement.",
          },
          {
            id: "11-dossier-parcelles-badassets-bas",
            alt: "Suite de la liste des parcelles du dossier après défilement, jusqu'à la parcelle 81.",
            caption: "Suite de la liste après défilement.",
          },
          {
            id: "12-detail-parcelle-taches",
            alt: "Fiche de la parcelle 61, 2,773 ha : deux tâches restantes, Disque et Émoteur, avec boutons valider, modifier et supprimer.",
            caption: "Tâches restantes d'une parcelle et leurs raccourcis : valider, modifier, supprimer.",
          },
        ],
      },
      {
        title: "Le travail d'équipe",
        intro: "Un canal d'annonces partagé et un historique complet des interventions.",
        shots: [
          {
            id: "13-annonces-equipe",
            alt: "Fil Annonces de l'équipe : messages horodatés des membres, noms floutés, zone de rédaction en bas.",
            caption: "Canal d'annonces en temps réel pour coordonner l'équipe (noms des membres floutés).",
          },
          {
            id: "14-historique",
            alt: "Historique des travaux : filtres par type, année et parcelle, liste chronologique des travaux réalisés avec dates et commentaires.",
            caption: "Historique global des travaux, filtrable par type, année et parcelle.",
          },
          {
            id: "15-historique-filtre-parcelle",
            alt: "Fenêtre Filtrer par parcelle listant toutes les parcelles par numéro.",
            caption: "Sélecteur de parcelle pour filtrer l'historique.",
          },
        ],
      },
      {
        title: "Équipes, types de travaux et réglages",
        shots: [
          {
            id: "16-reglages",
            alt: "Réglages : notifications activées, créer ou rejoindre une équipe par QR code, gérer mes équipes, types de travaux, compte Google (adresse floutée).",
            caption: "Réglages : notifications, équipes, types de travaux et compte (adresse e-mail floutée).",
          },
          {
            id: "17-gerer-mes-equipes",
            alt: "Gérer mes équipes : équipe active, liste des équipes avec le rôle Membre ou Créateur, boutons Créer et Rejoindre une équipe.",
            caption: "Plusieurs équipes, rôle créateur ou membre, changement d'équipe active.",
          },
          {
            id: "18-detail-equipe-chbas",
            alt: "Détail d'une équipe de quatre membres avec leurs rôles, identifiants floutés, bouton Gérer cette équipe.",
            caption: "Membres d'une équipe et leurs rôles (identifiants floutés).",
          },
          {
            id: "19-types-de-travaux",
            alt: "Types de travaux : explication sur la conservation de l'historique, bouton Ajouter un type, types de l'équipe renommables et types standard.",
            caption: "Types de travaux propres à l'équipe, renommables, à côté des types standard.",
          },
          {
            id: "19-types-de-travaux-bas",
            alt: "Fin de la liste des types standard : Cadre, Émoteur, Autre pour un travail ponctuel avec description obligatoire.",
            caption: "Catalogue complet des types de travaux standard.",
          },
        ],
      },
    ],
    features: [
      { title: "Tableau de bord", text: "Nombre de parcelles, travaux de l'année, à prévoir et enregistrés, activité récente.", shot: "01-accueil" },
      { title: "Carte satellite", text: "Parcelles en polygones sur l'imagerie satellite, avec numéros et contours.", shot: "05-carte-dezoomee" },
      { title: "Aller à une zone", text: "Un dossier choisi, la carte se centre sur ses parcelles.", shot: "06-carte-voyage-rapide" },
      { title: "Tracer une parcelle", text: "Le contour se dessine depuis le panneau d'outils de la carte.", shot: "07-carte-outils-ouverts" },
      { title: "Dossiers et surfaces", text: "Parcelles rangées en dossiers, surface calculée en hectares, dernier travail affiché.", shot: "09-dossier-olivier" },
      { title: "Fiche parcelle", text: "Travaux réalisés, travaux restants et actions sur une seule fiche.", shot: "10-detail-parcelle-olivier" },
      { title: "Tâches à faire", text: "Toutes les tâches programmées réunies, avec date prévue facultative et filtres.", shot: "02-taches-a-faire" },
      { title: "Historique filtrable", text: "Chaque travail réalisé est conservé et filtrable par type, année et parcelle.", shot: "14-historique" },
      { title: "Annonces d'équipe", text: "Messages horodatés partagés en temps réel, avec notification push.", shot: "13-annonces-equipe" },
      { title: "Multi-équipes", text: "Créer une équipe, en rejoindre une par QR code, rôles créateur et membre.", shot: "17-gerer-mes-equipes" },
      { title: "Types de travaux", text: "Types standard et types propres à l'équipe ; un type n'est jamais supprimé, pour préserver l'historique.", shot: "19-types-de-travaux" },
    ],
    techStack: [
      { layer: "Langage et build", value: "Kotlin, Android Gradle Plugin ; minSdk 26, targetSdk 37 ; R8 activé en release" },
      { layer: "Interface", value: "Android Views et Material Components, AppCompat, ConstraintLayout, thème sombre personnalisé ; Jetpack Compose configuré dans le module" },
      { layer: "Cartographie", value: "MapLibre Android SDK (imagerie satellite, contours des parcelles), Google Play Services Location" },
      { layer: "Backend et temps réel", value: "Firebase : Cloud Firestore avec règles de sécurité dédiées, Auth (Google et e-mail via Credential Manager), Cloud Messaging, App Distribution" },
      { layer: "Notifications push", value: "Worker Cloudflare en TypeScript (jose, Web Crypto, déduplication KV), appelé par AndroidX WorkManager" },
      { layer: "Invitations", value: "QR codes : Google Code Scanner et ZXing" },
    ],
    architecture: [
      "Cloud Firestore synchronise en temps réel les parcelles, dossiers, travaux, types de travaux et annonces de chaque équipe, protégés par des règles de sécurité dédiées.",
      "Parcelles affichées en polygones sur une carte satellite MapLibre, avec calcul automatique de la surface en hectares et navigation par zone.",
      "Notifications push envoyées par un worker Cloudflare écrit en TypeScript (signature avec jose et Web Crypto, déduplication par stockage KV), déclenché depuis l'application par WorkManager.",
      "Modèle multi-équipes : invitation par QR code, rôles créateur et membre, équipe active modifiable ; les parcelles et travaux sont partagés avec les membres de l'équipe active.",
      "Historique protégé : un type de travail ne peut pas être supprimé, et le renommer ne modifie pas les travaux déjà enregistrés.",
      "Connexion Google ou e-mail via Firebase Auth et Credential Manager ; build release optimisé par R8, distribution par Firebase App Distribution.",
    ],
    role: [
      "Projet personnel, que j'ai conçu et développé de bout en bout : besoin, parcours, modèle de données Firestore et règles de sécurité, cartographie, worker de notifications et distribution.",
      "L'application est installée et utilisée sur mon téléphone, sur le compte de production de l'équipe : les données visibles sur les captures sont réelles.",
    ],
    notShown:
      "La programmation d'un travail, le tracé d'une parcelle, l'envoi d'une annonce et la gestion du compte n'apparaissent pas : les captures ont été faites en lecture seule sur les données réelles de l'équipe.",
  },
];

export const appBySlug: Record<string, AppCaseStudy> = Object.fromEntries(apps.map((a) => [a.slug, a]));
