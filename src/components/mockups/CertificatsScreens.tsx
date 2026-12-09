import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  Download,
  Eye,
  KeyRound,
  LayoutDashboard,
  Mail,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Users,
} from "lucide-react";
import { Btn, FakeSearch, FakeSelect, Filters, Frame, PageTitle, Stat, Status, Table, type Tone } from "./primitives";

const APP = "certificats-reseau";

const Shell = ({ active, children }: { active: string; children: React.ReactNode }) => (
  <div className="grid md:grid-cols-[170px_1fr] gap-4">
    <nav aria-hidden="true" className="hidden md:flex flex-col gap-1 p-2 rounded-2xl border border-border bg-card h-fit">
      {[
        [LayoutDashboard, "Tableau de bord"],
        [KeyRound, "Certificats"],
        [Shield, "Types"],
        [Shield, "VLAN"],
        [Users, "Utilisateurs"],
        [Building2, "Ressources externes"],
      ].map(([Icon, label]) => {
        const I = Icon as typeof KeyRound;
        const on = label === active;
        return (
          <span
            key={label as string}
            className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-[11px] font-semibold ${on ? "bg-navy text-navy-foreground" : "text-muted-foreground"}`}
          >
            <I className="w-3.5 h-3.5" />
            {label as string}
          </span>
        );
      })}
    </nav>
    <div className="min-w-0">{children}</div>
  </div>
);

type Cert = { id: number; res: string; vlan: string; exp: string; status: [Tone, string] };
const certs: Cert[] = [
  { id: 412, res: "poste-admin-01", vlan: "VLAN-ADMIN", exp: "12/2027", status: ["ok", "Actif"] },
  { id: 411, res: "prestataire-A", vlan: "VLAN-EXTERNE", exp: "02/2027", status: ["warn", "Expire bientôt"] },
  { id: 410, res: "poste-formation-07", vlan: "VLAN-FORMATION", exp: "09/2027", status: ["ok", "Actif"] },
  { id: 398, res: "poste-ancien-03", vlan: "VLAN-ADMIN", exp: "01/2026", status: ["bad", "Révoqué"] },
];

export const CertDashboard = () => (
  <Frame app={APP} page="tableau-de-bord">
    <Shell active="Tableau de bord">
      <PageTitle title="Tableau de bord" subtitle="Supervision des certificats d'authentification réseau." />
      <div className="grid sm:grid-cols-2 gap-3 mb-4">
        <Stat label="Certificats actifs" value="—" icon={<KeyRound className="w-4 h-4" />} />
        <Stat label="Ressources externes" value="—" accent="bg-cyan/15 text-cyan-strong" icon={<Building2 className="w-4 h-4" />} />
        <Stat label="Utilisateurs" value="—" accent="bg-secondary text-foreground" icon={<Users className="w-4 h-4" />} />
        <Stat
          label="Expirations proches"
          value="—"
          accent="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
          icon={<AlertTriangle className="w-4 h-4" />}
        />
      </div>
      <p className="font-semibold text-xs mb-2">Certificats récents</p>
      <Table
        cols={["#", "Ressource", "VLAN", "Statut"]}
        rows={certs.slice(0, 3).map((c) => [c.id, c.res, c.vlan, <Status tone={c.status[0]}>{c.status[1]}</Status>])}
      />
    </Shell>
  </Frame>
);

/** Inventaire : le filtre par statut fonctionne dans la démo. */
export const CertInventaire = () => {
  const [filter, setFilter] = useState<"Tous" | "Actif" | "Expire bientôt" | "Révoqué">("Tous");
  const shown = certs.filter((c) => filter === "Tous" || c.status[1] === filter);
  return (
    <Frame app={APP} page="certificats">
      <Shell active="Certificats">
        <PageTitle
          title="Gestion des certificats"
          subtitle="Chaque certificat relie une ressource, un VLAN et un type."
          action={<Btn><Plus className="w-3.5 h-3.5" aria-hidden="true" />Nouveau certificat</Btn>}
        />
        <div className="flex flex-wrap gap-1.5 mb-3" role="group" aria-label="Filtrer par statut">
          {(["Tous", "Actif", "Expire bientôt", "Révoqué"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${filter === s ? "bg-navy text-navy-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <ul className="grid sm:grid-cols-2 gap-2">
          {shown.map((c) => (
            <li key={c.id} className="p-3 rounded-2xl border border-border bg-card text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-muted-foreground">#{c.id}</span>
                <Status tone={c.status[0]}>{c.status[1]}</Status>
              </div>
              <p className="font-semibold mt-1.5">{c.res}</p>
              <dl className="grid grid-cols-2 gap-1 mt-2 text-[11px]">
                <div><dt className="text-muted-foreground">VLAN</dt><dd>{c.vlan}</dd></div>
                <div><dt className="text-muted-foreground">Expire</dt><dd>{c.exp}</dd></div>
              </dl>
              <div className="flex justify-end gap-2.5 mt-2 text-muted-foreground" aria-hidden="true">
                <Eye className="w-3.5 h-3.5" /><Mail className="w-3.5 h-3.5" /><Download className="w-3.5 h-3.5" />
                <Trash2 className="w-3.5 h-3.5 text-rose-600" /><RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            </li>
          ))}
        </ul>
      </Shell>
    </Frame>
  );
};

export const CertReferentiels = () => (
  <Frame app={APP} page="referentiels">
    <Shell active="VLAN">
      <PageTitle title="Référentiels" subtitle="Types de certificats et VLAN : la base de chaque émission." />
      <div className="grid lg:grid-cols-2 gap-3">
        <Table
          cols={["Type", "Durée", "Usage"]}
          rows={[
            ["Poste interne", "2 ans", "Équipes"],
            ["Ressource externe", "1 an", "Prestataires"],
            ["Équipement", "3 ans", "Matériel"],
          ]}
        />
        <Table
          cols={["VLAN", "Description"]}
          rows={[
            ["VLAN-ADMIN", "Services administratifs"],
            ["VLAN-FORMATION", "Salles de formation"],
            ["VLAN-EXTERNE", "Bénéficiaires externes"],
          ]}
        />
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">Noms et durées fictifs.</p>
    </Shell>
  </Frame>
);

export const CertAcces = () => (
  <Frame app={APP} page="utilisateurs-et-ressources">
    <Shell active="Ressources externes">
      <Filters>
        <FakeSearch placeholder="Rechercher une ressource" />
        <FakeSelect label="Tous les rôles" />
        <FakeSelect label="Tous les VLAN" />
      </Filters>
      <div className="grid lg:grid-cols-2 gap-3">
        <div>
          <p className="font-semibold text-xs mb-2">Utilisateurs de l'application</p>
          <Table
            cols={["Compte", "Rôle"]}
            rows={[
              ["admin01", <Status tone="info">Administrateur</Status>],
              ["technicien01", <Status tone="ok">Gestionnaire</Status>],
              ["lecture01", <Status>Lecture</Status>],
            ]}
          />
        </div>
        <div>
          <p className="font-semibold text-xs mb-2">Ressources externes bénéficiaires</p>
          <Table
            cols={["Ressource", "Certificats"]}
            rows={[
              ["prestataire-A", "2"],
              ["partenaire-B", "1"],
              ["intervenant-C", "1"],
            ]}
          />
        </div>
      </div>
    </Shell>
  </Frame>
);
