import Link from "next/link";
import type { ReactNode } from "react";

/* Reusable UI component library (Milestone 1). Grayscale + single accent, responsive,
   with loading / empty / error states. Styling via the classes in globals.css. */

export function Button({
  children, href, variant = "primary", type = "button", className = "", disabled,
}: {
  children: ReactNode; href?: string; variant?: "primary" | "outline" | "ghost";
  type?: "button" | "submit"; className?: string; disabled?: boolean;
}) {
  const cls = `${variant === "primary" ? "btn-primary" : variant === "outline" ? "btn-outline" : "btn-ghost"} ${className}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type={type} className={cls} disabled={disabled}>{children}</button>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "red" | "accent" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-green-100 text-green-700",
    amber: "bg-amber-100 text-amber-800",
    red: "bg-red-100 text-red-700",
    accent: "bg-accent-muted text-accent",
  } as const;
  return <span className={`badge ${tones[tone]}`}>{children}</span>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-500" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-accent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">—</div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      {body && <p className="max-w-sm text-sm text-slate-500">{body}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = "Something went wrong", body = "Please try again.", retryHref }: { title?: string; body?: string; retryHref?: string }) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 border-red-200 bg-red-50/40 px-6 py-16 text-center">
      <h3 className="text-base font-semibold text-red-700">{title}</h3>
      <p className="max-w-sm text-sm text-red-600/80">{body}</p>
      {retryHref && <Button href={retryHref} variant="outline">Retry</Button>}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card animate-pulse overflow-hidden">
      <div className="aspect-square bg-slate-100" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-3/4 rounded bg-slate-100" />
        <div className="h-3 w-1/2 rounded bg-slate-100" />
      </div>
    </div>
  );
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-amber-500">
      {"★".repeat(Math.round(value))}<span className="text-slate-300">{"★".repeat(5 - Math.round(value))}</span>
      {count != null && <span className="ml-1 text-xs text-slate-400">({count})</span>}
    </span>
  );
}
