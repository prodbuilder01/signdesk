import { formatINR } from "@/lib/pricing";

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: React.ReactNode }) {
  return (
    <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-slate-100 text-slate-600",
  sent: "bg-blue-50 text-blue-700",
  accepted: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  unpaid: "bg-amber-50 text-amber-800",
  partial: "bg-orange-50 text-orange-700",
  paid: "bg-emerald-50 text-emerald-700",
  new: "bg-slate-100 text-slate-700",
  design: "bg-violet-50 text-violet-700",
  printing: "bg-blue-50 text-blue-700",
  fabrication: "bg-orange-50 text-orange-700",
  ready: "bg-emerald-50 text-emerald-700",
  delivered: "bg-slate-100 text-slate-500",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge capitalize ${STATUS_STYLES[status] ?? "bg-slate-100"}`}>{status}</span>;
}

export function Money({ value, className = "" }: { value: number; className?: string }) {
  return <span className={`tabular-nums ${className}`}>{formatINR(value)}</span>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      {children}
    </div>
  );
}

export const fmtDate = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
