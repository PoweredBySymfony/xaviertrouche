import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  FileDown,
  FileText,
  HandCoins,
  Pencil,
  Plus,
  RotateCcw,
  ScanLine,
  Trash2,
} from "lucide-react";
import { Btn, FakeSearch, FakeSelect, Filters, Frame, PageTitle, Pager, Stat, Status, Table } from "./primitives";

const APP = "prets";

// Données fictives.
const loans = [
  ["utilisateur01@exemple.fr", "CARTE-0012", "02/03", "16/03", <Status tone="info">En cours</Status>],
  ["utilisateur02@exemple.fr", "Sans carte", "28/02", "07/03", <Status tone="bad">En retard</Status>],
  ["utilisateur03@exemple.fr", "CARTE-0031", "25/02", "04/03", <Status tone="ok">Clôturé</Status>],
  ["utilisateur04@exemple.fr", "CARTE-0007", "01/03", "Non définie", <Status tone="info">En cours</Status>],
];

/** Scan interactif : la saisie simule la reconnaissance d'une carte ou d'un produit. */
export const PretsScan = () => {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<null | { kind: "carte" | "produit"; ref: string }>(null);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ref = value.trim() || "CARTE-0012";
    setResult({ kind: /^ref|^p/i.test(ref) ? "produit" : "carte", ref: ref.toUpperCase() });
  };

  return (
    <Frame app={APP} page="scan">
      <div className="max-w-md mx-auto text-center pt-4">
        <p className="font-display text-xl font-bold">Scan</p>
        <p className="text-xs text-muted-foreground mt-1">
          Scannez une carte ou une référence produit pour ouvrir un prêt, le modifier, le clôturer ou retrouver un produit.
        </p>
        <form onSubmit={onSubmit} className="mt-5 p-5 rounded-[1.5rem] border border-border bg-card">
          <span className="inline-block px-3 py-1 rounded-full border border-border text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Scan direct
          </span>
          <label htmlFor="mock-scan" className="sr-only">
            Carte ou référence produit
          </label>
          <input
            id="mock-scan"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ex. CARTE-0012 ou REF-0042"
            className="mt-4 w-full h-10 px-4 rounded-full border-2 border-primary/50 bg-background text-center text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="mt-3 w-full h-10 rounded-full bg-navy text-navy-foreground font-display font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
          >
            <ScanLine className="w-4 h-4" aria-hidden="true" />
            Scanner
          </button>
          <p className="mt-3 text-xs text-muted-foreground">Créer un prêt sans carte ?</p>
        </form>
        <div aria-live="polite" className="min-h-[72px] mt-4">
          {result && (
            <div className="text-left flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 animate-fade-up motion-reduce:animate-none">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-semibold text-foreground">
                  {result.kind === "carte" ? `Carte ${result.ref} reconnue` : `Produit ${result.ref} trouvé`}
                </p>
                <p className="text-muted-foreground mt-0.5">
                  {result.kind === "carte"
                    ? "Un prêt est en cours sur cette carte : modifier ou clôturer ?"
                    : "En stock : ouvrir un prêt pour ce produit ?"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Frame>
  );
};

export const PretsDashboard = () => (
  <Frame app={APP} page="tableau-de-bord">
    <div className="grid sm:grid-cols-2 gap-3 mb-4">
      <div className="grid gap-3">
        <span className="h-12 rounded-2xl bg-navy text-navy-foreground flex items-center justify-center gap-2 text-sm font-semibold">
          <HandCoins className="w-4 h-4" aria-hidden="true" /> Ajouter un prêt
        </span>
        <span className="h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center gap-2 text-sm font-semibold">
          <Boxes className="w-4 h-4" aria-hidden="true" /> Ajouter un produit
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Produits" value="128" icon={<Boxes className="w-4 h-4" />} />
        <Stat
          label="Prêts en retard"
          value="2"
          accent="bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
      </div>
    </div>
    <PageTitle title="Prêts en cours" subtitle="Recherche par utilisateur, carte ou commentaire." />
    <Table cols={["Utilisateur", "Carte", "Début", "Fin prévue", "Statut"]} rows={loans} />
    <p className="mt-2 text-[10px] text-muted-foreground">Valeurs fictives.</p>
  </Frame>
);

export const PretsListe = () => (
  <Frame app={APP} page="prets">
    <PageTitle
      title="Gestion des prêts"
      subtitle="Liste compacte et orientée action pour retrouver un prêt, le filtrer ou le clôturer."
      action={<Btn><Plus className="w-3.5 h-3.5" aria-hidden="true" />Ajouter un prêt</Btn>}
    />
    <Filters>
      <FakeSearch placeholder="Utilisateur, carte ou commentaire" />
      <FakeSelect label="Tous les prêts" />
      <FakeSelect label="Tri : début ↓" />
    </Filters>
    <Table cols={["Utilisateur", "Carte", "Début", "Fin prévue", "Statut"]} rows={loans} />
    <Pager label="Page 1 sur 3" />
  </Frame>
);

export const PretsInventaire = () => (
  <Frame app={APP} page="produits">
    <PageTitle
      title="Inventaire"
      subtitle="Produits, marques, catégories et types : un référentiel structuré."
      action={
        <div className="flex flex-wrap gap-1.5">
          <Btn><Plus className="w-3.5 h-3.5" aria-hidden="true" />Ajouter</Btn>
          <Btn variant="ghost"><FileDown className="w-3.5 h-3.5" aria-hidden="true" />CSV</Btn>
          <Btn variant="ghost"><FileText className="w-3.5 h-3.5" aria-hidden="true" />PDF</Btn>
        </div>
      }
    />
    <div className="flex flex-wrap gap-1.5 mb-3" aria-hidden="true">
      {["Produits", "Marques", "Catégories", "Types"].map((t, i) => (
        <span key={t} className={`px-3 py-1 rounded-full text-xs font-semibold ${i === 0 ? "bg-navy text-navy-foreground" : "bg-secondary text-muted-foreground"}`}>
          {t}
        </span>
      ))}
    </div>
    <Filters>
      <FakeSearch placeholder="Nom, référence, marque…" />
      <FakeSelect label="Catégorie : toutes" />
      <FakeSelect label="Type : tous" />
    </Filters>
    <Table
      cols={["Nom", "Réf. interne", "Marque", "Catégorie", "Quantité"]}
      rows={[
        ["Adaptateur USB-C vers HDMI", "REF-0042", "Marque A", "Connectique", "6"],
        ["Adaptateur alimentation PoE", "REF-0043", "Marque B", "Réseau", "9"],
        ["Ordinateur portable 14″", "REF-0101", "Marque C", "Poste", "4"],
        ["Borne Wi-Fi", "REF-0120", "Marque B", "Réseau", "2"],
      ]}
    />
  </Frame>
);

export const PretsAudit = () => (
  <Frame app={APP} page="historique">
    <PageTitle title="Historique des actions" subtitle="Chaque création, modification ou suppression est versionnée et restaurable." />
    <Filters>
      <FakeSearch placeholder="Utilisateur, action ou objet" />
      <FakeSelect label="Toutes les entités" />
      <FakeSelect label="Toutes les actions" />
    </Filters>
    <Table
      cols={["Date", "Entité", "Objet", "Action", "Auteur", "Version"]}
      rows={[
        ["05/03 10:12", "Produit", "Pochette 14″", <Status tone="info"><Pencil className="w-3 h-3 mr-1" aria-hidden="true" />Modifié</Status>, "admin01", <Btn variant="soft"><RotateCcw className="w-3 h-3" aria-hidden="true" />Restaurer</Btn>],
        ["05/03 10:09", "Produit", "Pochette 14″", <Status tone="bad"><Trash2 className="w-3 h-3 mr-1" aria-hidden="true" />Supprimé</Status>, "admin01", <Btn variant="soft"><RotateCcw className="w-3 h-3" aria-hidden="true" />Restaurer</Btn>],
        ["04/03 16:40", "Marque", "Marque B", <Status tone="ok"><Plus className="w-3 h-3 mr-1" aria-hidden="true" />Créé</Status>, "admin02", <Status tone="ok">v1</Status>],
        ["04/03 16:38", "Produit", "Borne Wi-Fi", <Status tone="ok"><Plus className="w-3 h-3 mr-1" aria-hidden="true" />Créé</Status>, "admin02", <Status tone="ok">v1</Status>],
      ]}
    />
  </Frame>
);

export const PretsCartes = () => (
  <Frame app={APP} page="cartes-et-utilisateurs">
    <div className="grid lg:grid-cols-2 gap-4">
      <div>
        <PageTitle title="Cartes RFID" subtitle="Une carte par emprunteur, liée à ses prêts." />
        <Table
          cols={["Référence", "Prêts liés", "État"]}
          rows={[
            ["CARTE-0007", "4", <Status tone="info">Utilisée</Status>],
            ["CARTE-0012", "2", <Status tone="info">Utilisée</Status>],
            ["CARTE-0031", "0", <Status>Libre</Status>],
          ]}
        />
      </div>
      <div>
        <PageTitle title="Utilisateurs et rôles" subtitle="Droits d'administration séparés des droits d'usage." />
        <Table
          cols={["Compte", "Rôles", "Prêts"]}
          rows={[
            ["utilisateur01", <Status tone="ok">Utilisateur</Status>, "4"],
            ["admin01", <span className="flex gap-1"><Status tone="info">Admin</Status><Status tone="ok">Utilisateur</Status></span>, "3"],
            ["utilisateur02", <Status tone="ok">Utilisateur</Status>, "1"],
          ]}
        />
      </div>
    </div>
  </Frame>
);
