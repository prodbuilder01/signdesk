import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** Page title row used on every /app screen. */
export function PageHeader({ title, sub, actions }) {
  return (
    <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

const STATUS = {
  draft: ["Draft", "bg-muted text-muted-foreground"],
  sent: ["Sent", "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-blue-200 dark:ring-blue-500/30"],
  accepted: ["Accepted", "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-200 dark:ring-emerald-500/30"],
  rejected: ["Rejected", "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 ring-red-200 dark:ring-red-500/30"],
  unpaid: ["Unpaid", "bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 ring-amber-200 dark:ring-amber-500/30"],
  partial: ["Part paid", "bg-orange-50 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 ring-orange-200 dark:ring-orange-500/30"],
  paid: ["Paid", "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-200 dark:ring-emerald-500/30"],
  new: ["New", "bg-muted text-foreground"],
  design: ["Design", "bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-violet-200 dark:ring-violet-500/30"],
  printing: ["Printing", "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-blue-200 dark:ring-blue-500/30"],
  fabrication: ["Fabrication", "bg-orange-50 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300 ring-orange-200 dark:ring-orange-500/30"],
  ready: ["Ready", "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-200 dark:ring-emerald-500/30"],
  delivered: ["Delivered", "bg-muted text-muted-foreground"],
  cancelled: ["Cancelled", "bg-muted text-muted-foreground line-through decoration-muted-foreground/60"],
};

export function StatusBadge({ status, className }) {
  const [label, cls] = STATUS[status] ?? [status, "bg-muted"];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-transparent ring-inset", cls, className)}>
      {label}
    </span>
  );
}

export function Money({ value, className = "" }) {
  return <span className={cn("tabular-nums", className)}>{formatINR(value)}</span>;
}

export function Empty({ icon: Icon, title, sub, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-16 text-center">
      {Icon && (
        <div className="flex size-11 items-center justify-center rounded-full bg-muted">
          <Icon className="size-5 text-muted-foreground" />
        </div>
      )}
      <div>
        <p className="font-medium">{title}</p>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
