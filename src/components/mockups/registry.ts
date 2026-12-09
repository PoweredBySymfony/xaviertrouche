import type { ComponentType } from "react";
import type { GalleryKey } from "@/data/realisations";
import { PretsAudit, PretsCartes, PretsDashboard, PretsInventaire, PretsListe, PretsScan } from "./PretsScreens";
import { WifiDashboard, WifiDemandes, WifiIntendance, WifiJournalisation, WifiMac, WifiVouchers } from "./WifiScreens";
import { CertAcces, CertDashboard, CertInventaire, CertReferentiels } from "./CertificatsScreens";
import { SiteCatalogue, SiteEntreprises, SiteFiche } from "./SiteScreens";

export interface Screen {
  id: string;
  title: string;
  caption: string;
  interactive?: boolean;
  Component: ComponentType;
}

export const galleries: Record<GalleryKey, Screen[]> = {
  prets: [
    { id: "scan", title: "Scan", caption: "Un champ unique : la carte RFID ou la référence produit déclenche la bonne action.", interactive: true, Component: PretsScan },
    { id: "dashboard", title: "Tableau de bord", caption: "Raccourcis, produits, prêts en retard et prêts en cours.", Component: PretsDashboard },
    { id: "prets", title: "Prêts", caption: "Recherche, filtres, tri et pagination pour retrouver ou clôturer un prêt.", Component: PretsListe },
    { id: "inventaire", title: "Inventaire", caption: "Produits, marques, catégories et types, exportables en CSV et PDF.", Component: PretsInventaire },
    { id: "audit", title: "Audit", caption: "Journal des actions versionné, avec restauration.", Component: PretsAudit },
    { id: "cartes", title: "Cartes et rôles", caption: "Cartes RFID liées aux prêts, utilisateurs et rôles.", Component: PretsCartes },
  ],
  wifi: [
    { id: "dashboard", title: "Dashboard", caption: "Vue d'exploitation : connexions, accès SMS et raccourcis d'administration.", Component: WifiDashboard },
    { id: "vouchers", title: "Vouchers", caption: "Accès temporaires avec durée ; suppression groupée des vouchers libres.", interactive: true, Component: WifiVouchers },
    { id: "mac", title: "Liste blanche", caption: "Équipements autorisés sans passer par le portail. Adresses masquées.", Component: WifiMac },
    { id: "demandes", title: "Demandes", caption: "File des demandes d'accès à approuver ou refuser.", interactive: true, Component: WifiDemandes },
    { id: "intendance", title: "Intendance SMS", caption: "Rôle délégué : prolonger un accès SMS selon des durées prédéfinies.", Component: WifiIntendance },
    { id: "journalisation", title: "Journalisation", caption: "Supervision de la collecte et seuils d'alerte, sans donnée nominative.", Component: WifiJournalisation },
  ],
  certificats: [
    { id: "dashboard", title: "Tableau de bord", caption: "Certificats actifs, ressources, utilisateurs et échéances proches.", Component: CertDashboard },
    { id: "certificats", title: "Certificats", caption: "Inventaire par ressource, VLAN, statut et expiration ; actions sur chaque certificat.", interactive: true, Component: CertInventaire },
    { id: "referentiels", title: "Types et VLAN", caption: "Les référentiels qui encadrent chaque émission.", Component: CertReferentiels },
    { id: "acces", title: "Utilisateurs et ressources", caption: "Rôles de l'application et ressources externes bénéficiaires.", Component: CertAcces },
  ],
  site: [
    { id: "catalogue", title: "Catalogue", caption: "Formations filtrables par niveau.", interactive: true, Component: SiteCatalogue },
    { id: "fiche", title: "Fiche formation", caption: "Rubriques identiques pour chaque formation, données réglementées comprises.", interactive: true, Component: SiteFiche },
    { id: "publics", title: "Publics", caption: "Pages métiers, espace entreprises et actualités.", Component: SiteEntreprises },
  ],
};
