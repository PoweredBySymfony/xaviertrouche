import { useState } from "react";
import {
  Activity,
  BookOpen,
  CalendarPlus,
  Check,
  ExternalLink,
  Inbox,
  KeyRound,
  Lock,
  MessageSquare,
  Network,
  Search,
  Ticket,
  Trash2,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { Btn, FakeSearch, Frame, Masked, PageTitle, Stat, Status, Table } from "./primitives";

const APP = "portail-wifi";

export const WifiDashboard = () => (
  <Frame app={APP} page="administration">
    <PageTitle eyebrow="Administration" title="Dashboard" subtitle="Vue d'exploitation du portail Wi-Fi." />
    <div className="grid sm:grid-cols-2 gap-3 mb-4">
      <Stat label="Utilisateurs connectés" value="—" hint="Par canal d'accès" icon={<Users className="w-4 h-4" />} />
      <div className="rounded-2xl border border-border bg-card p-3.5 flex items-center gap-3">
        <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <Wifi className="w-4 h-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold">Ouvrir le portail captif</p>
          <p className="text-[11px] text-muted-foreground">Page de connexion publique</p>
        </div>
        <ExternalLink className="w-3.5 h-3.5 ml-auto text-muted-foreground" aria-hidden="true" />
      </div>
    </div>
    <div className="rounded-2xl border border-border bg-card p-4 mb-4">
      <p className="flex items-center gap-2 font-semibold text-xs mb-3">
        <MessageSquare className="w-4 h-4 text-primary" aria-hidden="true" /> Accès par SMS
      </p>
      <div className="grid grid-cols-3 gap-2">
        {["SMS envoyés", "7 derniers jours", "Destinataires uniques"].map((l) => (
          <div key={l} className="rounded-xl bg-secondary/60 p-2.5">
            <p className="text-[10px] text-muted-foreground">{l}</p>
            <p className="font-display font-bold text-base">—</p>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground mt-2">Seuls les envois acceptés par le service SMS sont comptés ; un numéro ne compte qu'une fois.</p>
    </div>
    <div className="grid sm:grid-cols-2 gap-2">
      {[
        [CalendarPlus, "Prolonger les accès SMS"],
        [Ticket, "Tous les vouchers"],
        [Network, "Adresses MAC autorisées"],
        [Inbox, "Demandes en attente"],
      ].map(([Icon, label]) => {
        const I = Icon as typeof Ticket;
        return (
          <span key={label as string} className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-card text-xs font-semibold">
            <I className="w-4 h-4 text-primary" aria-hidden="true" />
            {label as string}
          </span>
        );
      })}
    </div>
  </Frame>
);

/** Vouchers : sélection des vouchers libres et suppression groupée, codes masqués. */
export const WifiVouchers = () => {
  const initial = [
    { id: 1, days: 1, user: "Non attribué" },
    { id: 2, days: 7, user: "Non attribué" },
    { id: 3, days: 30, user: "visiteur01@exemple.fr" },
    { id: 4, days: 7, user: "visiteur02@exemple.fr" },
  ];
  const [vouchers, setVouchers] = useState(initial);
  const [selected, setSelected] = useState<number[]>([]);
  const free = vouchers.filter((v) => v.user === "Non attribué");

  return (
    <Frame app={APP} page="vouchers">
      <PageTitle
        eyebrow="Administration"
        title="Vouchers"
        subtitle="Accès temporaires avec durée et expiration. Seuls les vouchers sans utilisateur peuvent être supprimés."
        action={
          <Btn variant="ghost" onClick={() => { setVouchers(initial); setSelected([]); }}>
            Réinitialiser la démo
          </Btn>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 mb-3 rounded-2xl border border-border bg-card">
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            className="accent-[hsl(var(--primary))]"
            checked={free.length > 0 && selected.length === free.length}
            onChange={(e) => setSelected(e.target.checked ? free.map((v) => v.id) : [])}
          />
          Sélectionner les vouchers libres
        </label>
        <span className="text-xs text-muted-foreground" aria-live="polite">{selected.length} sélectionné(s)</span>
        <Btn
          variant="danger"
          disabled={selected.length === 0}
          onClick={() => {
            setVouchers((v) => v.filter((x) => !selected.includes(x.id)));
            setSelected([]);
          }}
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Supprimer
        </Btn>
      </div>
      <ul className="space-y-2">
        {vouchers.map((v) => (
          <li key={v.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5 rounded-xl border border-border bg-card text-xs">
            <Lock className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
            <div>
              <Masked length={10} />
              <p className="text-[11px] text-muted-foreground">Durée : {v.days} jour(s)</p>
            </div>
            <span className="ml-auto text-muted-foreground">{v.user}</span>
            {v.user === "Non attribué" ? <Status>Libre</Status> : <Status tone="info">Attribué</Status>}
          </li>
        ))}
        {vouchers.length === 0 && <li className="text-xs text-muted-foreground p-3">Aucun voucher.</li>}
      </ul>
    </Frame>
  );
};

export const WifiMac = () => (
  <Frame app={APP} page="adresses-mac">
    <PageTitle
      eyebrow="Administration"
      title="Adresses MAC autorisées"
      subtitle="Liste blanche des équipements qui ne peuvent pas passer par le portail."
      action={<Btn>Ajouter un appareil</Btn>}
    />
    <Table
      cols={["Appareil", "Adresse", "Ajouté le", "Statut"]}
      rows={[
        ["Imprimante salle B", <Masked length={12} />, "12/01", <Status tone="ok">Autorisé</Status>],
        ["Écran d'affichage hall", <Masked length={12} />, "08/01", <Status tone="ok">Autorisé</Status>],
        ["Console de démonstration", <Masked length={12} />, "03/12", <Status tone="warn">Expire bientôt</Status>],
      ]}
    />
    <p className="mt-2 text-[10px] text-muted-foreground">Adresses masquées volontairement.</p>
  </Frame>
);

/** Demandes d'accès : approuver ou refuser retire la demande de la file. */
export const WifiDemandes = () => {
  const initial = [
    { id: 1, who: "Visiteur A", why: "Réunion entreprise partenaire" },
    { id: 2, who: "Intervenant B", why: "Formation sur deux jours" },
  ];
  const [items, setItems] = useState(initial);
  const [log, setLog] = useState<string | null>(null);
  const decide = (id: number, ok: boolean) => {
    const it = items.find((i) => i.id === id);
    setItems((l) => l.filter((i) => i.id !== id));
    setLog(`${it?.who} : demande ${ok ? "approuvée" : "refusée"}.`);
  };

  return (
    <Frame app={APP} page="demandes">
      <PageTitle
        eyebrow="Administration"
        title="Demandes en attente"
        subtitle="Approuvez ou refusez les demandes d'accès Wi-Fi."
        action={<Btn variant="ghost" onClick={() => { setItems(initial); setLog(null); }}>Réinitialiser la démo</Btn>}
      />
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 rounded-2xl border border-border bg-card text-muted-foreground">
          <Inbox className="w-8 h-8" aria-hidden="true" />
          <p className="text-xs">Aucune demande en attente.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {items.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border bg-card">
              <div className="text-xs">
                <p className="font-semibold">{i.who}</p>
                <p className="text-muted-foreground">{i.why}</p>
              </div>
              <span className="ml-auto flex gap-1.5">
                <Btn onClick={() => decide(i.id, true)}><Check className="w-3.5 h-3.5" aria-hidden="true" />Approuver</Btn>
                <Btn variant="danger" onClick={() => decide(i.id, false)}><X className="w-3.5 h-3.5" aria-hidden="true" />Refuser</Btn>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p aria-live="polite" className="mt-3 text-xs text-primary min-h-[1rem]">{log}</p>
    </Frame>
  );
};

export const WifiIntendance = () => (
  <Frame app={APP} page="intendance">
    <PageTitle
      eyebrow="Intendance"
      title="Accès SMS en cours"
      subtitle="Retrouver une personne et prolonger son accès selon des durées prédéfinies."
    />
    <div className="flex gap-2 mb-3">
      <div className="flex-1"><FakeSearch placeholder="Nom, prénom, téléphone ou e-mail" /></div>
      <Btn><Search className="w-3.5 h-3.5" aria-hidden="true" />Rechercher</Btn>
    </div>
    <ul className="space-y-2">
      {["Personne A", "Personne B", "Personne C"].map((p, i) => (
        <li key={p} className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border bg-card">
          <div className="text-xs">
            <p className="font-semibold">{p}</p>
            <p className="text-muted-foreground">
              <Masked length={10} /> · Valable jusqu'au {12 + i * 3}/04
            </p>
          </div>
          <span className="ml-auto flex flex-wrap gap-1.5" aria-hidden="true">
            {["+1 jour", "+1 mois", "+1 an"].map((d) => (
              <span key={d} className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-semibold">{d}</span>
            ))}
          </span>
          <Btn><CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />Prolonger</Btn>
        </li>
      ))}
    </ul>
  </Frame>
);

export const WifiJournalisation = () => (
  <Frame app={APP} page="journalisation">
    <PageTitle
      eyebrow="Administration"
      title="Journalisation Wi-Fi"
      subtitle="État de la collecte et statistiques agrégées. Aucun nom affiché : seule une réquisition motivée donne accès aux données nominatives."
    />
    <div className="flex flex-wrap gap-1.5 mb-4" aria-hidden="true">
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-navy text-navy-foreground text-xs font-semibold"><Activity className="w-3.5 h-3.5" />Tableau de bord</span>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-xs font-semibold"><KeyRound className="w-3.5 h-3.5" />Réquisition</span>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-xs font-semibold"><BookOpen className="w-3.5 h-3.5" />Registre</span>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <Stat label="Retard des flux" value={<Status tone="ok">Normal</Status>} hint="Alerte au-delà du seuil défini" />
      <Stat label="Retard des sessions" value={<Status tone="ok">Normal</Status>} hint="Collecte et clé API surveillées" />
      <Stat label="Partition du lendemain" value={<Status tone="ok">Créée</Status>} hint="Maintenance quotidienne active" />
      <Stat label="Taille de la base" value={<Status tone="warn">À surveiller</Status>} hint="Seuil d'alerte paramétré" />
    </div>
    <p className="mt-3 text-[10px] text-muted-foreground">Indicateurs illustratifs, sans valeur réelle.</p>
  </Frame>
);
