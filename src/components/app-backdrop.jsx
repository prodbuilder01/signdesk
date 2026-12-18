import {
  BookOpenText, FileText, IndianRupee, KanbanSquare, LayoutDashboard, Plus, ReceiptIndianRupee, Settings, TrendingUp,
  Users, Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  ["Sell", [[LayoutDashboard, "Dashboard", true], [FileText, "Quotes"], [ReceiptIndianRupee, "Invoices"]]],
  ["Production", [[KanbanSquare, "Job board"]]],
  ["Setup", [[BookOpenText, "Rate card"], [Users, "Customers"], [Settings, "Settings"]]],
];

const STATS = [
  [IndianRupee, "Sales this month", "₹1,84,250", "42 invoices"],
  [TrendingUp, "Profit (est.)", "₹71,930", "39% margin"],
  [Wallet, "To collect", "₹23,400", "6 unpaid invoices"],
  [FileText, "Open quotes", "11", "64% won so far"],
];
const BARS = [30, 55, 40, 70, 45, 85, 60, 35, 75, 90, 50, 65, 80, 95];
const ROWS = [
  ["Sai Medicals", "INV/26-27/0042", "Paid", "₹4,720"],
  ["Hotel Grand Kakatiya", "QT/26-27/0118", "Sent", "₹38,500"],
  ["Sri Balaji Textiles", "INV/26-27/0041", "Part paid", "₹12,980"],
  ["Rainbow Kids School", "INV/26-27/0040", "Unpaid", "₹6,195"],
];

/** Static, non-interactive replica of the app shell shown behind onboarding. */
export function AppBackdrop({ shop, logo, user }) {
  const initials = shop.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "PF";
  return (
    <div inert aria-hidden className="pointer-events-none fixed inset-0 flex select-none bg-sidebar">
      <aside className="hidden w-64 shrink-0 flex-col p-2 md:flex">
        <div className="flex items-center gap-2 rounded-lg p-2">
          <div className="flex size-8 items-center justify-center overflow-hidden rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-all">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {logo ? <img src={logo} alt="" className="size-full bg-white object-contain" /> : initials}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold transition-all">{shop}</p>
            <p className="text-xs text-muted-foreground">PrintFlow</p>
          </div>
        </div>
        <div className="mt-1 flex h-8 items-center gap-2 rounded-md bg-primary px-2 text-sm text-primary-foreground">
          <Plus className="size-4" /> New quote
        </div>
        {NAV.map(([label, items]) => (
          <div key={label} className="mt-4 px-2">
            <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
            {items.map(([Icon, l, active]) => (
              <div key={l} className={cn("flex h-8 items-center gap-2 rounded-md px-2 text-sm", active && "bg-sidebar-accent font-medium")}>
                <Icon className="size-4" /> {l}
              </div>
            ))}
          </div>
        ))}
        <div className="mt-auto flex items-center gap-2 rounded-lg p-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-sm">{user.name[0]?.toUpperCase()}</div>
          <div className="min-w-0 text-sm leading-tight">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      </aside>

      <main className="m-2 flex-1 overflow-hidden rounded-xl bg-background p-8 shadow-sm md:ml-0">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Good morning, {user.name.split(" ")[0]}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{shop}</p>
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-24 rounded-lg border" />
            <div className="h-9 w-32 rounded-lg bg-primary" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATS.map(([Icon, l, v, s]) => (
            <div key={l} className="rounded-xl border p-4">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Icon className="size-3.5" />{l}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">{v}</p>
              <p className="text-xs text-muted-foreground">{s}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border p-5 lg:col-span-2">
            <p className="font-medium">Sales · last 14 days</p>
            <div className="mt-6 flex h-36 items-end gap-1.5">
              {BARS.map((h, i) => <div key={i} className="flex-1 rounded-sm bg-primary/80" style={{ height: `${h}%` }} />)}
            </div>
          </div>
          <div className="rounded-xl border p-5">
            <p className="font-medium">In production</p>
            {["Printing", "Design", "Ready", "New"].map((s, i) => (
              <div key={s} className="mt-3 flex items-center justify-between text-sm">
                <span>{ROWS[i][0]}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4 rounded-xl border p-5">
          <p className="font-medium">Recent activity</p>
          {ROWS.map(([n, num, st, amt]) => (
            <div key={num} className="mt-3 flex items-center justify-between border-t pt-3 text-sm">
              <div><p className="font-medium">{n}</p><p className="text-xs text-muted-foreground">{num}</p></div>
              <div className="flex items-center gap-4"><span className="rounded-full bg-muted px-2 py-0.5 text-xs">{st}</span><span className="w-20 text-right">{amt}</span></div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
