"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import { ChevronDown, Eye, EyeOff, Frame, Package, Plus, Ruler, Search, SquareDashed, Timer, Zap } from "lucide-react";
import { toast } from "sonner";
import { saveProduct, toggleProduct } from "@/app/actions";
import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const MODES = [
  { v: "area", l: "Per sq ft", hint: "Flex, vinyl, boards, UV prints" },
  { v: "perimeter", l: "Per running ft (around)", hint: "Frames, eyelets, beading" },
  { v: "length", l: "Per running ft (length)", hint: "Channel letters, LED strip" },
  { v: "piece", l: "Per piece / job", hint: "Site visit, design, LED module" },
  { v: "measure", l: "Per hour / gram / minute", hint: "Labour, 3D print, CNC time" },
];
const unit = (p) =>
  p.mode === "area"
    ? "sqft"
    : p.mode === "perimeter" || p.mode === "length"
      ? "rft"
      : p.mode === "piece"
        ? "pc"
        : (p.unitLabel ?? "unit");

const FOCUS = "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40";

function marginOf(p) {
  const r = Number(p.rateRetail);
  const cost = p.cost == null ? null : Number(p.cost);
  return cost != null && r > 0 ? Math.round(((r - cost) / r) * 100) : null;
}

function MarginChip({ m }) {
  if (m == null) return <span className="text-muted-foreground">—</span>;
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 text-xs font-medium",
        m < 25 ? "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300" : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      )}
    >
      {m}% margin
    </span>
  );
}

function detailOf(p) {
  return [p.machine, p.material, p.quality].filter(Boolean).join(" · ") || MODES.find((x) => x.v === p.mode)?.l;
}

export function RateCard({ products }) {
  const [editing, setEditing] = useState(null);
  const [q, setQ] = useState("");
  // Opened from search (?open=<id> or ?open=new): show that record's dialog, then tidy the URL.
  const params = useSearchParams();
  const router = useRouter();
  const openId = params.get("open");
  const [handled, setHandled] = useState(null);
  if (openId !== handled) {
    setHandled(openId);
    const found = openId && (openId === "new" ? { isNew: true, name: "" } : products.find((x) => x.id === openId));
    if (found) setEditing(found);
  }
  useEffect(() => {
    if (openId) router.replace(window.location.pathname, { scroll: false });
  }, [openId, router]);
  const [cat, setCat] = useState("all");
  const [pending, start] = useTransition();
  const allCats = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const filtered = products.filter(
    (p) =>
      (cat === "all" || p.category === cat) &&
      `${p.name} ${p.category} ${p.machine ?? ""} ${p.material ?? ""}`.toLowerCase().includes(q.toLowerCase()),
  );
  const cats = [...new Set(filtered.map((p) => p.category))];

  const toggle = (p) =>
    start(async () => {
      await toggleProduct(p.id, !p.active);
      toast.success(p.active ? `Hidden “${p.name}”` : `Showing “${p.name}”`);
    });

  const HideButton = ({ p }) => (
    <Button
      variant="ghost"
      size="icon"
      aria-label={p.active ? `Hide ${p.name} from quotes` : `Show ${p.name} in quotes`}
      title={p.active ? "Hide from quotes" : "Show in quotes"}
      disabled={pending}
      onClick={(e) => {
        e.stopPropagation();
        toggle(p);
      }}
    >
      {p.active ? <EyeOff /> : <Eye />}
    </Button>
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search rate card"
            className="pl-8"
            placeholder="Search items, machines, materials…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Button className="ml-auto max-sm:w-full" onClick={() => setEditing({ isNew: true })}>
          <Plus /> Add item
        </Button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[190px_minmax(0,1fr)]">
        <CategoryNav cats={allCats} products={products} value={cat} onChange={setCat} />
        <div className="min-w-0 space-y-5">
          {cats.map((c) => {
            const items = filtered.filter((p) => p.category === c);
            return (
              <Card key={c} className="gap-0 overflow-hidden py-0">
                <div className="flex items-center justify-between border-b px-4 py-2.5">
                  <h2 className="text-sm font-semibold">{c}</h2>
                  <span className="text-xs text-muted-foreground">{items.length} items</span>
                </div>

                {/* Phones: one compact card per item */}
                <ul className="divide-y md:hidden">
                  {items.map((p) => (
                    <li key={p.id} className={cn("flex items-start gap-2 px-4 py-3", !p.active && "opacity-60")}>
                      <button
                        type="button"
                        onClick={() => setEditing(p)}
                        className={cn("min-h-11 min-w-0 flex-1 rounded-md text-left", FOCUS)}
                      >
                        <span className="flex flex-wrap items-center gap-1.5 font-medium">
                          {p.name}
                          {p.isAddon && <Badge variant="secondary">add-on</Badge>}
                          {!p.active && <Badge variant="outline">hidden</Badge>}
                        </span>
                        <span className="block text-xs text-muted-foreground">{detailOf(p)}</span>
                        <span className="mt-2 grid grid-cols-3 gap-2 text-sm tabular-nums">
                          <span>
                            <span className="block text-xs text-muted-foreground">Walk-in</span>
                            {formatINR(Number(p.rateRetail))}
                            <span className="text-xs text-muted-foreground">/{unit(p)}</span>
                          </span>
                          <span>
                            <span className="block text-xs text-muted-foreground">Dealer</span>
                            {p.rateDealer != null ? formatINR(Number(p.rateDealer)) : "—"}
                          </span>
                          <span>
                            <span className="block text-xs text-muted-foreground">Corporate</span>
                            {p.rateCorporate != null ? formatINR(Number(p.rateCorporate)) : "—"}
                          </span>
                        </span>
                        <span className="mt-2 block">
                          <MarginChip m={marginOf(p)} />
                        </span>
                      </button>
                      <HideButton p={p} />
                    </li>
                  ))}
                </ul>

                {/* Tablet & desktop: table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="pl-4">Item</TableHead>
                        <TableHead className="text-right">Walk-in</TableHead>
                        <TableHead className="text-right">Dealer</TableHead>
                        <TableHead className="text-right">Corporate</TableHead>
                        <TableHead className="text-right">Cost</TableHead>
                        <TableHead className="text-right">Margin</TableHead>
                        <TableHead className="w-12 pr-4">
                          <span className="sr-only">Visibility</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((p) => {
                        const cost = p.cost == null ? null : Number(p.cost);
                        const m = marginOf(p);
                        return (
                          <TableRow
                            key={p.id}
                            className={cn("cursor-pointer", !p.active && "opacity-60")}
                            onClick={() => setEditing(p)}
                          >
                            <TableCell className="pl-4">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditing(p);
                                }}
                                className={cn(
                                  "flex min-h-6 items-center gap-2 rounded-sm text-left font-medium",
                                  FOCUS,
                                )}
                              >
                                {p.name}
                                {p.isAddon && <Badge variant="secondary">add-on</Badge>}
                                {!p.active && <Badge variant="outline">hidden</Badge>}
                              </button>
                              <div className="text-xs text-muted-foreground">{detailOf(p)}</div>
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {formatINR(Number(p.rateRetail))}
                              <span className="text-xs text-muted-foreground">/{unit(p)}</span>
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {p.rateDealer != null ? formatINR(Number(p.rateDealer)) : "—"}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {p.rateCorporate != null ? formatINR(Number(p.rateCorporate)) : "—"}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground tabular-nums">
                              {cost != null ? formatINR(cost) : "—"}
                            </TableCell>
                            <TableCell className="text-right">
                              {m != null ? (
                                <span
                                  className={cn(
                                    "rounded-md px-1.5 py-0.5 text-xs font-medium",
                                    m < 25 ? "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300" : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
                                  )}
                                >
                                  {m}%
                                </span>
                              ) : (
                                "—"
                              )}
                            </TableCell>
                            <TableCell className="pr-4 text-right">
                              <HideButton p={p} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            );
          })}
          {cats.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center">
              <p className="text-sm text-muted-foreground">
                {q.trim() ? <>Nothing in your rate card matches “{q.trim()}”.</> : "No items in this category yet."}
              </p>
              <Button onClick={() => setEditing({ isNew: true, name: q.trim() })}>
                <Plus /> {q.trim() ? <>Add “{q.trim()}” as a new item</> : "Add item"}
              </Button>
            </div>
          )}
        </div>
      </div>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        {editing && (
          <ProductDialog
            key={editing.isNew ? "new" : editing.id}
            product={editing.isNew ? null : editing}
            initialName={editing.isNew ? editing.name : undefined}
            categories={allCats}
            onClose={() => setEditing(null)}
          />
        )}
      </Dialog>
    </>
  );
}

/** Category filter: slim list with counts on desktop, swipeable chips on mobile. */
function CategoryNav({ cats, products, value, onChange }) {
  const count = (c) => (c === "all" ? products.length : products.filter((p) => p.category === c).length);
  const items = [["all", "All items"], ...cats.map((c) => [c, c])];
  return (
    <nav aria-label="Categories" className="min-w-0 lg:sticky lg:top-6 lg:self-start">
      <p className="mb-2 hidden px-2 text-xs font-medium text-muted-foreground lg:block">Categories</p>
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0">
        {items.map(([k, label]) => {
          const on = value === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => onChange(k)}
              aria-current={on ? "true" : undefined}
              className={cn(
                "flex shrink-0 items-center justify-between gap-3 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition max-md:min-h-11 max-md:px-4 max-md:text-sm",
                FOCUS,
                "lg:rounded-md lg:border-0 lg:px-2 lg:py-1.5 lg:text-sm lg:font-normal",
                on
                  ? "border-primary/30 bg-primary/10 text-primary lg:border-transparent lg:bg-primary/10 lg:font-medium lg:text-primary"
                  : "text-muted-foreground hover:text-foreground lg:hover:bg-muted/60",
              )}
            >
              {label}
              <span className={cn("tabular-nums text-xs", on ? "lg:text-muted-foreground" : "text-muted-foreground")}>
                {count(k)}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Field({ label, children, hint, className }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const MODE_UI = {
  area: { icon: SquareDashed, title: "Per sq ft", eg: "Flex, vinyl, boards", unit: "sq ft" },
  perimeter: { icon: Frame, title: "Around (rft)", eg: "Frames, eyelets", unit: "rft" },
  length: { icon: Ruler, title: "Length (rft)", eg: "Letters, LED strip", unit: "rft" },
  piece: { icon: Package, title: "Per piece", eg: "Site visit, module", unit: "pc" },
  measure: { icon: Timer, title: "Hour / gram", eg: "Labour, 3D, CNC", unit: null },
};
const GST_RATES = [0, 5, 12, 18, 28];

function SectionTitle({ n, title, sub }) {
  return (
    <div className="mb-3 flex items-baseline gap-2">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
        {n}
      </span>
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

/** ₹ [ 12 ] / sq ft  — with an optional margin chip underneath. */
function RateInput({ label, name, value, onChange, unitLabel, required, cost, muted, placeholder }) {
  const n = Number(value);
  const margin = cost > 0 && n > 0 ? Math.round(((n - cost) / n) * 100) : null;
  return (
    <label
      className={cn(
        "block rounded-xl border bg-background p-3 transition focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
        muted && "bg-muted/40",
      )}
    >
      <span className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="text-xs font-normal">required</span>}
      </span>
      <span className="mt-1.5 flex items-baseline gap-1">
        <span className="text-lg text-muted-foreground">₹</span>
        <input
          name={name}
          type="number"
          step="any"
          min={0}
          required={required}
          value={value}
          placeholder={placeholder ?? "0"}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-xl font-semibold tabular-nums outline-none placeholder:text-muted-foreground/40 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="shrink-0 text-xs text-muted-foreground">/ {unitLabel}</span>
      </span>
      <span className="mt-1.5 block h-4 text-xs">
        {margin != null && (
          <span
            className={cn(
              "font-medium",
              margin < 20 ? "text-red-600 dark:text-red-300" : margin < 35 ? "text-amber-600 dark:text-amber-300" : "text-emerald-600 dark:text-emerald-300",
            )}
          >
            {margin}% margin
          </span>
        )}
      </span>
    </label>
  );
}

function ProductDialog({ product: p, initialName, categories, onClose }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const v = (n) => (n == null ? "" : String(n));
  const [mode, setMode] = useState(p?.mode ?? "area");
  const [category, setCategory] = useState(p?.category ?? categories[0] ?? "Flex");
  const [newCat, setNewCat] = useState(!!p && !categories.includes(p.category));
  const [unitLabel, setUnitLabel] = useState(p?.unitLabel ?? "hour");
  const [r, setR] = useState({
    retail: v(p?.rateRetail),
    dealer: v(p?.rateDealer),
    corporate: v(p?.rateCorporate),
    cost: v(p?.cost),
  });
  const [gst, setGst] = useState(String(p?.gstRate ?? 18));
  const [addon, setAddon] = useState(!!p?.isAddon);
  const [advanced, setAdvanced] = useState(!!(p?.roundTo || p?.minArea || p?.minCharge || p?.hsn));

  useEffect(() => {
    if (state?.ok) {
      toast.success(state.ok);
      onClose();
    }
  }, [state, onClose]);

  const u = MODE_UI[mode].unit ?? (unitLabel || "unit");
  const cost = Number(r.cost) || 0;
  const retail = Number(r.retail) || 0;
  const dealer = Number(r.dealer) || 0;
  const example =
    mode === "area"
      ? { label: "8 × 4 ft board", qty: 32 }
      : mode === "perimeter"
        ? { label: "8 × 4 ft frame", qty: 24 }
        : mode === "length"
          ? { label: "10 ft", qty: 10 }
          : mode === "piece"
            ? { label: "1 piece", qty: 1 }
            : { label: `5 ${unitLabel || "units"}`, qty: 5 };

  return (
    <DialogContent
      aria-describedby={undefined}
      className="flex max-h-[94vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl lg:max-w-5xl"
    >
      <form action={action} className="flex min-h-0 flex-1 flex-col">
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <input type="hidden" name="mode" value={mode} />
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="gstRate" value={gst} />
        {addon && <input type="hidden" name="isAddon" value="on" />}

        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-lg">{p ? "Edit item" : "Add to rate card"}</DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 lg:grid lg:grid-cols-2 lg:gap-x-10">
          <div className="space-y-6">
            {/* 1. What */}
            <section>
              <SectionTitle n={1} title="What is it?" />
              <Label htmlFor="pd-name" className="sr-only">
                Item name
              </Label>
              <Input
                id="pd-name"
                name="name"
                required
                defaultValue={p?.name ?? initialName}
                placeholder="e.g. Star Flex — High Quality"
                className="h-11 text-base font-medium"
                autoFocus={!p}
              />
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCategory(c);
                      setNewCat(false);
                    }}
                    aria-pressed={!newCat && category === c}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition max-md:min-h-11 max-md:px-4 max-md:text-sm",
                      FOCUS,
                      !newCat && category === c
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "text-foreground/80 hover:border-primary/30 hover:bg-primary/5",
                    )}
                  >
                    {c}
                  </button>
                ))}
                {newCat ? (
                  <Input
                    autoFocus
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="New category"
                    aria-label="New category name"
                    className="h-7 w-36 rounded-full text-xs max-md:h-11 max-md:text-base"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNewCat(true);
                      setCategory("");
                    }}
                    className={cn(
                      "flex items-center gap-1 rounded-full border border-dashed px-3 py-1 text-xs text-muted-foreground hover:text-foreground max-md:min-h-11 max-md:px-4 max-md:text-sm",
                      FOCUS,
                    )}
                  >
                    <Plus className="size-3" /> New
                  </button>
                )}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  ["machine", "Machine", "Polaris 10ft"],
                  ["material", "Material", "Star 280gsm"],
                  ["quality", "Quality", "HQ · 8 pass"],
                ].map(([n, l, ph]) => (
                  <label key={n} className="rounded-lg border bg-muted/30 px-3 py-2 focus-within:border-ring">
                    <span className="block text-xs text-muted-foreground">{l}</span>
                    <input
                      name={n}
                      defaultValue={p?.[n] ?? ""}
                      placeholder={ph}
                      className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/50"
                    />
                  </label>
                ))}
              </div>
            </section>

            {/* 2. How */}
            <section>
              <SectionTitle n={2} title="How do you charge for it?" />
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(MODE_UI).map(([k, m]) => {
                  const on = mode === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setMode(k)}
                      aria-pressed={on}
                      className={cn(
                        "flex min-h-11 flex-col items-center gap-1.5 rounded-xl border px-1.5 py-2.5 text-center transition",
                        FOCUS,
                        on
                          ? "border-primary/50 bg-primary/5 ring-3 ring-primary/15"
                          : "hover:border-primary/30 hover:bg-primary/[0.02]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-8 items-center justify-center rounded-lg",
                          on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                        )}
                      >
                        <m.icon className="size-4" />
                      </span>
                      <span className="text-xs leading-tight font-semibold">{m.title}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Used for: {MODE_UI[mode].eg}</p>
              {mode === "measure" && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Charged per</span>
                  {["hour", "gram", "minute"].map((x) => (
                    <button
                      key={x}
                      type="button"
                      onClick={() => setUnitLabel(x)}
                      aria-pressed={unitLabel === x}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs max-md:min-h-11 max-md:px-4 max-md:text-sm",
                        FOCUS,
                        unitLabel === x
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "text-foreground/80 hover:border-primary/30 hover:bg-primary/5",
                      )}
                    >
                      {x}
                    </button>
                  ))}
                  <Input
                    name="unitLabel"
                    value={unitLabel}
                    onChange={(e) => setUnitLabel(e.target.value)}
                    className="h-7 w-24 text-xs"
                    aria-label="Custom unit"
                  />
                </div>
              )}
            </section>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Zap className="size-4 text-muted-foreground" />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-medium">Quick add-on</span>
                <span className="block text-xs text-muted-foreground">
                  Appears as a one-tap chip on other items — lamination, eyelets, frames.
                </span>
              </span>
              <Switch checked={addon} onCheckedChange={setAddon} aria-label="Quick add-on" />
            </label>
          </div>

          <div className="mt-6 space-y-6 lg:mt-0">
            {/* 3. Prices */}
            <section>
              <SectionTitle
                n={3}
                title="Your prices"
                sub="Dealer and corporate fall back to the walk-in price if left empty."
              />
              <div className="grid grid-cols-2 gap-2.5">
                <RateInput
                  label="Walk-in"
                  name="rateRetail"
                  required
                  value={r.retail}
                  onChange={(x) => setR({ ...r, retail: x })}
                  unitLabel={u}
                  cost={cost}
                />
                <RateInput
                  label="Dealer"
                  name="rateDealer"
                  value={r.dealer}
                  onChange={(x) => setR({ ...r, dealer: x })}
                  unitLabel={u}
                  cost={cost}
                  placeholder={r.retail || "0"}
                />
                <RateInput
                  label="Corporate"
                  name="rateCorporate"
                  value={r.corporate}
                  onChange={(x) => setR({ ...r, corporate: x })}
                  unitLabel={u}
                  cost={cost}
                  placeholder={r.retail || "0"}
                />
                <RateInput
                  label="Your cost"
                  name="cost"
                  value={r.cost}
                  onChange={(x) => setR({ ...r, cost: x })}
                  unitLabel={u}
                  muted
                  placeholder="private"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-primary/5 px-4 py-3 text-sm">
                <span className="text-muted-foreground">{example.label} →</span>
                <span>
                  <span className="font-semibold tabular-nums">{formatINR(retail * example.qty)}</span>{" "}
                  <span className="text-xs text-muted-foreground">walk-in</span>
                </span>
                <span>
                  <span className="font-semibold tabular-nums">{formatINR((dealer || retail) * example.qty)}</span>{" "}
                  <span className="text-xs text-muted-foreground">dealer</span>
                </span>
                {cost > 0 && retail > 0 && (
                  <span className="text-xs text-muted-foreground">
                    profit {formatINR((retail - cost) * example.qty)}
                  </span>
                )}
              </div>
            </section>

            {/* 4. Tax + rules */}
            <section>
              <SectionTitle n={4} title="Tax" />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs text-muted-foreground">GST</span>
                {GST_RATES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGst(String(g))}
                    aria-pressed={gst === String(g)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium tabular-nums max-md:min-h-11 max-md:px-4 max-md:text-sm",
                      FOCUS,
                      gst === String(g)
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "text-foreground/80 hover:border-primary/30 hover:bg-primary/5",
                    )}
                  >
                    {g}%
                  </button>
                ))}
                <label className="ml-auto flex items-center gap-2 rounded-lg border px-2.5 py-1 focus-within:border-ring">
                  <span className="text-xs text-muted-foreground">HSN/SAC</span>
                  <input
                    name="hsn"
                    defaultValue={p?.hsn ?? ""}
                    placeholder="4911"
                    className="w-20 bg-transparent text-sm outline-none"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={() => setAdvanced((a) => !a)}
                className={cn(
                  "mt-5 flex min-h-9 w-full items-center justify-between rounded-lg py-1 text-sm font-medium max-md:min-h-11",
                  FOCUS,
                )}
                aria-expanded={advanced}
              >
                <span>
                  Advanced rules <span className="font-normal text-muted-foreground">· rounding, minimums</span>
                </span>
                <ChevronDown
                  className={cn("size-4 text-muted-foreground transition-transform", advanced && "rotate-180")}
                />
              </button>
              <div className={cn("grid grid-cols-1 gap-2.5 sm:grid-cols-3", !advanced && "hidden")}>
                {[
                  [
                    "roundTo",
                    "Round size up to",
                    "ft",
                    "0.5",
                    '50.5" × 26" bills as 4.5 × 2.5 ft',
                    p?.roundTo,
                    mode !== "piece" && mode !== "measure",
                  ],
                  [
                    "minArea",
                    "Minimum per piece",
                    "sq ft",
                    "1",
                    "Tiny stickers bill as 1 sq ft",
                    p?.minArea,
                    mode === "area",
                  ],
                  ["minCharge", "Minimum charge", "₹", "100", "Small jobs never go below this", p?.minCharge, true],
                ].map(([n, l, suf, ph, hint, val, show]) => (
                  <label key={n} className={cn("rounded-xl border p-3 focus-within:border-ring", !show && "hidden")}>
                    <span className="block text-xs font-medium text-muted-foreground">{l}</span>
                    <span className="mt-1 flex items-baseline gap-1">
                      <input
                        name={n}
                        type="number"
                        step="any"
                        min={0}
                        defaultValue={v(val)}
                        placeholder={ph}
                        className="w-full min-w-0 bg-transparent text-base font-semibold tabular-nums outline-none placeholder:text-muted-foreground/40"
                      />
                      <span className="text-xs text-muted-foreground">{suf}</span>
                    </span>
                    <span className="mt-1 block text-xs leading-tight text-muted-foreground">{hint}</span>
                  </label>
                ))}
              </div>
            </section>

            {/* Add-on */}
          </div>
          {state?.error && (
            <p className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive lg:col-span-2">
              {state.error}
            </p>
          )}
        </div>

        <DialogFooter className="m-0 flex-row items-center justify-between border-t bg-muted/30 px-6 py-3 sm:justify-between">
          <span className="hidden text-xs text-muted-foreground sm:block">
            {retail > 0
              ? `${formatINR(retail)} / ${u} walk-in${dealer ? ` · ${formatINR(dealer)} dealer` : ""}`
              : "Enter a walk-in price to save"}
          </span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled={pending || !category.trim()}>
              {pending ? "Saving…" : p ? "Save changes" : "Add item"}
            </Button>
          </div>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
