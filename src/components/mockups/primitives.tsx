// Briques des écrans recréés : interfaces fictives, données inventées, aucun nom réel.
import type { ReactNode } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tone = "ok" | "warn" | "bad" | "info" | "neutral";

const toneClasses: Record<Tone, string> = {
  ok: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  warn: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  bad: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
  info: "bg-primary/10 text-primary",
  neutral: "bg-secondary text-muted-foreground",
};

export const Status = ({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) => (
  <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap", toneClasses[tone])}>
    {children}
  </span>
);

/** Fenêtre d'application fictive. */
export const Frame = ({ app, page, children }: { app: string; page: string; children: ReactNode }) => (
  <div className="rounded-[1.5rem] border border-border bg-card overflow-hidden shadow-[var(--shadow-card)]">
    <div className="flex items-center gap-2 px-4 py-2.5 bg-secondary/70 border-b border-border">
      <span className="flex gap-1.5" aria-hidden="true">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
      </span>
      <span className="ml-2 text-xs font-mono text-muted-foreground truncate">
        {app} / {page}
      </span>
      <span className="ml-auto hidden sm:inline-flex text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground">
        Démo anonymisée
      </span>
    </div>
    <div className="p-4 sm:p-6 bg-background text-sm min-h-[380px]">{children}</div>
  </div>
);

export const PageTitle = ({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
    <div>
      {eyebrow && <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-strong">{eyebrow}</p>}
      <p className="font-display text-lg font-bold text-foreground">{title}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5 max-w-md">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Btn = ({
  children,
  variant = "primary",
  onClick,
  type = "button",
  disabled,
}: {
  children: ReactNode;
  variant?: "primary" | "ghost" | "soft" | "danger";
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
      variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/90",
      variant === "ghost" && "border border-border bg-card text-foreground hover:border-primary hover:text-primary",
      variant === "soft" && "bg-primary/10 text-primary hover:bg-primary/20",
      variant === "danger" && "bg-rose-100 text-rose-800 hover:bg-rose-200 dark:bg-rose-500/15 dark:text-rose-300",
    )}
  >
    {children}
  </button>
);

export const FakeSearch = ({ placeholder }: { placeholder: string }) => (
  <div className="flex items-center gap-2 h-9 px-3 rounded-full border border-border bg-card text-xs text-muted-foreground">
    <Search className="w-3.5 h-3.5" aria-hidden="true" />
    <span className="truncate">{placeholder}</span>
  </div>
);

export const FakeSelect = ({ label }: { label: string }) => (
  <div className="flex items-center justify-between gap-2 h-9 px-3 rounded-full border border-border bg-card text-xs text-foreground">
    <span className="truncate">{label}</span>
    <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" aria-hidden="true" />
  </div>
);

export const Filters = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-2 sm:grid-cols-3 p-3 mb-4 rounded-2xl border border-border bg-card">{children}</div>
);

export const Stat = ({
  label,
  value,
  hint,
  accent = "bg-primary/10 text-primary",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: string;
  icon?: ReactNode;
}) => (
  <div className="rounded-2xl border border-border bg-card p-3.5 flex items-start gap-3">
    {icon && <span className={cn("w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0", accent)}>{icon}</span>}
    <div className="min-w-0">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="font-display text-xl font-bold text-foreground leading-tight">{value}</p>
      {hint && <p className="text-[10px] text-muted-foreground mt-0.5">{hint}</p>}
    </div>
  </div>
);

export const Table = ({ cols, rows }: { cols: string[]; rows: ReactNode[][] }) => (
  <div className="overflow-x-auto rounded-2xl border border-border bg-card">
    <table className="w-full text-xs">
      <thead className="bg-secondary/60 text-muted-foreground">
        <tr>
          {cols.map((c) => (
            <th key={c} scope="col" className="text-left font-semibold uppercase tracking-wider text-[10px] px-3 py-2.5 whitespace-nowrap">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-t border-border">
            {row.map((cell, j) => (
              <td key={j} className="px-3 py-2.5 text-foreground whitespace-nowrap">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Pager = ({ label }: { label: string }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-[11px] text-muted-foreground">
    <span>{label}</span>
    <span className="flex gap-1.5" aria-hidden="true">
      <span className="px-2.5 py-1 rounded-full border border-border bg-card opacity-60">Précédent</span>
      <span className="px-2.5 py-1 rounded-full border border-border bg-card">Suivant</span>
    </span>
  </div>
);

/** Valeur masquée volontairement (code, adresse, identifiant). */
export const Masked = ({ length = 8 }: { length?: number }) => (
  <span className="font-mono tracking-widest text-muted-foreground" aria-label="valeur masquée">
    {"•".repeat(length)}
  </span>
);
