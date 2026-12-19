"use client";

/**
 * Spotlight search (⌘K / Ctrl K): finds any quote, invoice, customer, rate-card item or page, and
 * starts new work (new quote, new invoice, add customer, add rate) from the same box.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpenText, CreditCard, FileText, KanbanSquare, LayoutDashboard, Package, Plus, ReceiptIndianRupee, Search,
  Settings, UserPlus, Users,
} from "lucide-react";
import { searchIndex } from "@/app/search-actions";
import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut,
} from "@/components/ui/command";

const Ctx = createContext({ open: () => {} });
export const useSpotlight = () => useContext(Ctx);

const ACTIONS = [
  { label: "New quote", href: "/app/new?kind=quote", icon: Plus, keys: "create add estimate" },
  { label: "New invoice", href: "/app/new?kind=invoice", icon: Plus, keys: "create add bill tax" },
  { label: "Add customer", href: "/app/customers?open=new", icon: UserPlus, keys: "create new client" },
  { label: "Add a rate", href: "/app/rate-card?open=new", icon: Plus, keys: "create new product item service price" },
];

const PAGES = [
  { label: "Dashboard", href: "/app", icon: LayoutDashboard, keys: "home overview" },
  { label: "Quotes", href: "/app/quotes", icon: FileText, keys: "estimates" },
  { label: "Invoices", href: "/app/invoices", icon: ReceiptIndianRupee, keys: "bills unpaid dues" },
  { label: "Job board", href: "/app/jobs", icon: KanbanSquare, keys: "production printing design ready" },
  { label: "Rate card", href: "/app/rate-card", icon: BookOpenText, keys: "prices products materials" },
  { label: "Customers", href: "/app/customers", icon: Users, keys: "clients dealers" },
  { label: "Settings", href: "/app/settings", icon: Settings, keys: "shop gstin upi logo bank terms" },
  { label: "Billing", href: "/app/billing", icon: CreditCard, keys: "plan subscription upgrade" },
];

const PER_GROUP = 6;
const noop = () => () => {};
const norm = (s) => String(s ?? "").toLowerCase();
const digits = (s) => String(s ?? "").replace(/\D/g, "");

/** Every word of the query must appear somewhere in the row (numbers also match ignoring spaces and dashes). */
function matcher(q) {
  const words = norm(q).split(/\s+/).filter(Boolean);
  return (...fields) => {
    const hay = norm(fields.join(" "));
    const hayDigits = digits(hay);
    return words.every((w) => hay.includes(w) || (/^\d+$/.test(w) && hayDigits.includes(w)));
  };
}

const KIND = { quote: { label: "Quote", icon: FileText }, invoice: { label: "Invoice", icon: ReceiptIndianRupee } };
const STATUS = { draft: "Draft", sent: "Sent", accepted: "Accepted", paid: "Paid", unpaid: "Unpaid", cancelled: "Cancelled" };
function docState(d) {
  if (d.status === "cancelled") return "Cancelled";
  if (d.kind === "invoice") return d.balance <= 0 ? "Paid" : d.paid ? "Part paid" : "Unpaid";
  return STATUS[d.status] ?? "";
}
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function SpotlightProvider({ children }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);

  const show = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Fresh data every time it opens, so a quote made a minute ago is findable.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    searchIndex()
      .then((d) => alive && setData(d))
      .catch(() => alive && setData((prev) => prev ?? { docs: [], customers: [], products: [] }));
    return () => {
      alive = false;
    };
  }, [open]);

  const go = (href) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  const results = useMemo(() => {
    const hit = matcher(q);
    const has = q.trim().length > 0;
    const pick = (list, fn) => (has ? list.filter(fn) : list);
    const actions = pick(ACTIONS, (a) => hit(a.label, a.keys));
    const pages = has ? PAGES.filter((p) => hit(p.label, p.keys)) : [];
    if (!data) return { actions, pages, docs: [], customers: [], products: [] };
    const docs = has
      ? data.docs.filter((d) => hit(d.number, d.customer, d.phone, d.items, KIND[d.kind].label, docState(d), d.jobStatus))
      : data.docs.slice(0, 5);
    const customers = has ? data.customers.filter((c) => hit(c.name, c.phone, c.gstin, c.tier)) : [];
    const products = has ? data.products.filter((p) => hit(p.name, p.category, p.detail)) : [];
    return { actions, pages, docs, customers, products };
  }, [q, data]);

  const nothing =
    data && !results.actions.length && !results.pages.length && !results.docs.length && !results.customers.length && !results.products.length;

  return (
    <Ctx.Provider value={{ open: show }}>
      {children}
      <CommandDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setQ("");
        }}
        title="Search PrintFlow"
        description="Find any quote, invoice, customer, rate or page"
        className="sm:max-w-xl"
      >
        <Command shouldFilter={false} loop>
          <CommandInput value={q} onValueChange={setQ} placeholder="Search quotes, invoices, customers, rates…" />
          <CommandList className="max-h-[min(60vh,420px)]">
            {nothing && <CommandEmpty>Nothing matches “{q.trim()}”.</CommandEmpty>}
            {!data && q.trim() && <p className="py-6 text-center text-sm text-muted-foreground">Searching…</p>}

            {results.docs.length > 0 && (
              <CommandGroup heading={q.trim() ? "Quotes & invoices" : "Recent"}>
                {results.docs.slice(0, q.trim() ? PER_GROUP * 2 : 5).map((d) => {
                  const K = KIND[d.kind];
                  return (
                    <CommandItem key={d.id} value={`doc-${d.id}`} onSelect={() => go(`/app/documents/${d.id}`)}>
                      <K.icon className="text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">
                        <span className="font-mono text-xs">{d.number}</span>
                        <span className="text-muted-foreground"> · </span>
                        {d.customer}
                      </span>
                      <span className="hidden text-xs text-muted-foreground sm:inline">
                        {docState(d)}
                        {" · "}
                        {fmtDate(d.date)}
                      </span>
                      <CommandShortcut className="tracking-normal tabular-nums">{formatINR(d.total)}</CommandShortcut>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}

            {results.customers.length > 0 && (
              <CommandGroup heading="Customers">
                {results.customers.slice(0, PER_GROUP).map((c) => (
                  <CommandItem key={c.id} value={`cust-${c.id}`} onSelect={() => go(`/app/customers?open=${c.id}`)}>
                    <Users className="text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    {c.phone && <CommandShortcut className="tracking-normal tabular-nums">{c.phone}</CommandShortcut>}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.products.length > 0 && (
              <CommandGroup heading="Rate card">
                {results.products.slice(0, PER_GROUP).map((p) => (
                  <CommandItem key={p.id} value={`prod-${p.id}`} onSelect={() => go(`/app/rate-card?open=${p.id}`)}>
                    <Package className="text-muted-foreground" />
                    <span className={cn("min-w-0 flex-1 truncate", !p.active && "text-muted-foreground")}>
                      {p.name}
                      {p.detail && <span className="text-muted-foreground"> · {p.detail}</span>}
                    </span>
                    <CommandShortcut className="tracking-normal">{p.active ? p.category : "Hidden"}</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.actions.length > 0 && (
              <CommandGroup heading="Create">
                {results.actions.map((a) => (
                  <CommandItem key={a.href} value={`act-${a.href}`} onSelect={() => go(a.href)}>
                    <a.icon className="text-muted-foreground" />
                    {a.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.pages.length > 0 && (
              <CommandGroup heading="Go to">
                {results.pages.map((p) => (
                  <CommandItem key={p.href} value={`page-${p.href}`} onSelect={() => go(p.href)}>
                    <p.icon className="text-muted-foreground" />
                    {p.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </Ctx.Provider>
  );
}

/** "⌘K" on Apple keyboards, "Ctrl K" elsewhere (decided after mount, so server and client HTML match). */
export function ShortcutHint({ className }) {
  const mac = useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => true,
  );
  return (
    <kbd
      className={cn(
        "pointer-events-none inline-flex h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-sans text-[11px] font-medium text-muted-foreground select-none",
        className,
      )}
    >
      {mac ? "⌘" : "Ctrl "}K
    </kbd>
  );
}

/** Icon button that opens the search (phones' title bar). */
export function SpotlightIconButton({ className }) {
  const { open } = useSpotlight();
  return (
    <button
      type="button"
      onClick={open}
      aria-label="Search"
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
        className,
      )}
    >
      <Search className="size-5" />
    </button>
  );
}
