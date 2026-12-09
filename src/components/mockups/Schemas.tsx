// Schémas illustratifs pour les études de cas sans capture. Ce ne sont pas des écrans.
import { ArrowDown, ArrowRight, BarChart3, Database, FileText, Globe, Lock, Megaphone, ShoppingCart, Users } from "lucide-react";
import type { SchemaKey } from "@/data/realisations";

const Node = ({ icon: Icon, label, sub, strong }: { icon: typeof Database; label: string; sub?: string; strong?: boolean }) => (
  <div
    className={`flex items-center gap-3 p-3.5 rounded-2xl border ${
      strong ? "bg-navy text-navy-foreground border-navy shadow-lg" : "bg-card border-border"
    }`}
  >
    <span className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${strong ? "bg-white/10 text-cyan" : "bg-primary/10 text-primary"}`}>
      <Icon className="w-5 h-5" aria-hidden="true" />
    </span>
    <div>
      <p className="font-semibold text-sm">{label}</p>
      {sub && <p className={`text-xs ${strong ? "text-navy-foreground/75" : "text-muted-foreground"}`}>{sub}</p>}
    </div>
  </div>
);

const Arrow = () => (
  <div className="flex justify-center text-primary" aria-hidden="true">
    <ArrowDown className="w-5 h-5 md:hidden" />
    <ArrowRight className="w-5 h-5 hidden md:block" />
  </div>
);

const Pim = () => (
  <div className="grid md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
    <div className="space-y-2">
      <Node icon={Users} label="Service commercial" sub="Fiches produits" />
      <Node icon={Megaphone} label="Service marketing" sub="Contenus produits" />
    </div>
    <Arrow />
    <Node icon={Database} label="PIM" sub="Source de vérité unique" strong />
    <Arrow />
    <div className="space-y-2">
      <Node icon={ShoppingCart} label="PrestaShop" sub="Boutique en ligne" />
      <Node icon={Globe} label="WordPress" sub="Site" />
      <Node icon={BarChart3} label="Outils commerciaux et marketing" />
    </div>
  </div>
);

const Dashboards = () => (
  <div className="grid md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
    <Node icon={Database} label="Données" sub="Requêtes SQL personnalisées" />
    <Arrow />
    <Node icon={Lock} label="Droits" sub="Qui voit quel tableau" strong />
    <Arrow />
    <Node icon={BarChart3} label="Tableaux de bord" sub="Par profil utilisateur" />
  </div>
);

const Pmo = () => (
  <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
    {[
      ["Planning", "Microsoft Project, jalons et charge"],
      ["Comités", "Animation et arbitrages"],
      ["Comptes rendus", "Décisions et actions tracées"],
      ["Suivi budgétaire", "Indicateurs CPI et SPI"],
    ].map(([t, s], i) => (
      <li key={t} className="relative p-4 rounded-2xl border border-border bg-card">
        <span className="absolute -top-3 left-4 w-7 h-7 rounded-full bg-navy text-navy-foreground text-xs font-bold flex items-center justify-center">
          {i + 1}
        </span>
        <FileText className="w-5 h-5 text-primary mt-2" aria-hidden="true" />
        <p className="font-semibold text-sm mt-2">{t}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{s}</p>
      </li>
    ))}
  </ol>
);

const schemas: Record<SchemaKey, { title: string; Component: () => JSX.Element }> = {
  pim: { title: "Flux des données produits", Component: Pim },
  dashboards: { title: "Fonctionnement de l'outil", Component: Dashboards },
  pmo: { title: "Cycle de pilotage dans la simulation", Component: Pmo },
};

export const Schema = ({ kind }: { kind: SchemaKey }) => {
  const { title, Component } = schemas[kind];
  return (
    <figure>
      <Component />
      <figcaption className="mt-4 text-sm text-muted-foreground">
        <span className="font-semibold text-foreground">{title}.</span> Schéma illustratif, pas une capture d'écran.
      </figcaption>
    </figure>
  );
};
