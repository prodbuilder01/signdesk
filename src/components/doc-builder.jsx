"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronsUpDown, Copy, Loader2, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { saveDocument } from "@/app/actions";
import {
  MAX_ROUND_OFF,
  roundingOptions,
  DIM_UNITS,
  INDIAN_STATES,
  TIERS,
  TIER_LABELS,
  formatINR,
  priceDocument,
  rateFor,
  stateFromGstin,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";

let k = 0;
const key = () => `r${++k}`;

/** Native <select> styled like shadcn Input (keeps the OS picker on phones). */
const SELECT =
  "h-8 max-md:h-11 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm max-md:text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
/** Soft brand-blue selected state shared by toggles and chips. */
const ON = "bg-primary/10 text-primary ring-1 ring-primary/25";
const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function Field({ id, label, className, children }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

export function DocBuilder({ initial, products, addonIds, customers, orgState, orgHasGstin }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState();
  const [customerId, setCustomerId] = useState(initial.customerId ?? "");
  const [cust, setCust] = useState(
    initial.customer ?? {
      name: "",
      phone: "",
      gstin: "",
      address: "",
      stateCode: orgState,
      tier: "retail",
      discountPct: 0,
    },
  );
  const [pos, setPos] = useState(initial.placeOfSupply ?? orgState);
  const [rows, setRows] = useState(() =>
    (initial.inputs?.length
      ? initial.inputs
      : [{ productId: products[0]?.id ?? "", width: undefined, height: undefined, unit: "ft", qty: 1 }]
    ).map((r) => ({ ...r, key: key() })),
  );
  const [extra, setExtra] = useState(initial.extraDiscount ?? 0);
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [withGst, setWithGst] = useState(initial.withGst ?? !!orgHasGstin);
  const [rounding, setRounding] = useState(initial.rounding ?? { mode: "auto" });
  const takesAdvance = initial.kind === "invoice" && !initial.id;
  const [advance, setAdvance] = useState({ amount: "", method: "upi" });
  const [saveCust, setSaveCust] = useState(true);
  const [showMargin, setShowMargin] = useState(false);

  const byCategory = useMemo(() => {
    const m = new Map();
    for (const p of products) {
      if (addonIds.includes(p.id) && p.category === "Finishing") continue;
      m.set(p.category, [...(m.get(p.category) ?? []), p]);
    }
    return [...m.entries()];
  }, [products, addonIds]);
  const addons = useMemo(() => products.filter((p) => addonIds.includes(p.id)), [products, addonIds]);
  const pmap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const ctx = { tier: cust.tier, customerDiscountPct: cust.discountPct ?? 0, intraState: pos === orgState, withGst };
  const priced = priceDocument(rows, products, ctx, extra, rounding);

  const update = (i, patch) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const num = (v) => (v === "" ? undefined : Number(v));

  function pickCustomer(id) {
    setCustomerId(id);
    const c = customers.find((x) => x.id === id);
    if (c) {
      setCust({
        name: c.name,
        phone: c.phone,
        gstin: c.gstin,
        address: c.address,
        stateCode: c.stateCode ?? orgState,
        tier: c.tier,
        discountPct: Number(c.discountPct),
      });
      setPos(c.stateCode ?? orgState);
    } else {
      setCust({ name: "", phone: "", gstin: "", address: "", stateCode: orgState, tier: "retail", discountPct: 0 });
      setPos(orgState);
    }
  }

  function submit() {
    setError(undefined);
    start(async () => {
      const res = await saveDocument({
        id: initial.id,
        kind: initial.kind,
        customerId: customerId || undefined,
        customer: cust,
        placeOfSupply: pos,
        inputs: rows.map(stripKey),
        extraDiscount: extra || 0,
        withGst,
        rounding,
        advance: takesAdvance && Number(advance.amount) > 0 ? { amount: Number(advance.amount), method: advance.method } : undefined,
        notes,
        dueDays: initial.kind === "invoice" ? 15 : undefined,
        saveCustomer: !customerId && saveCust,
      });
      if (res.error) setError(res.error);
      else router.push(`/app/documents/${res.id}`);
    });
  }

  const t = priced.totals;
  const saveLabel = pending ? "Saving…" : initial.id ? "Save changes" : `Create ${initial.kind}`;

  return (
    <div className="grid gap-6 pb-24 max-md:pb-40 xl:grid-cols-[1fr_340px] xl:pb-0">
      <div className="min-w-0 space-y-6">
        {/* Customer */}
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>Customer</CardTitle>
            <div className="w-full sm:w-72">
              <label htmlFor="pick-customer" className="sr-only">
                Saved customer
              </label>
              <select
                id="pick-customer"
                className={SELECT}
                value={customerId}
                onChange={(e) => pickCustomer(e.target.value)}
              >
                <option value="">New or walk-in customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.phone ? ` · ${c.phone}` : ""}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field id="cust-name" label="Name (required)">
              <Input
                id="cust-name"
                value={cust.name}
                autoComplete="off"
                onChange={(e) => setCust({ ...cust, name: e.target.value })}
                placeholder="Customer or business name"
              />
            </Field>
            <Field id="cust-phone" label="Phone (WhatsApp)">
              <Input
                id="cust-phone"
                inputMode="tel"
                autoComplete="off"
                value={cust.phone ?? ""}
                onChange={(e) => setCust({ ...cust, phone: e.target.value })}
              />
            </Field>
            <div className="grid gap-1.5">
              <span id="tier-label" className="text-xs font-medium text-muted-foreground">
                Price list
              </span>
              <div role="radiogroup" aria-labelledby="tier-label" className="grid grid-cols-3 gap-1 rounded-lg border p-1">
                {TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    role="radio"
                    aria-checked={cust.tier === tier}
                    onClick={() => setCust({ ...cust, tier })}
                    className={cn(
                      "h-7 rounded-md px-2 text-xs font-medium transition max-md:h-11",
                      FOCUS,
                      cust.tier === tier ? ON : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    {TIER_LABELS[tier].split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
            <Field id="cust-gstin" label="GSTIN (for business customers)">
              <Input
                id="cust-gstin"
                className="uppercase"
                value={cust.gstin ?? ""}
                maxLength={15}
                autoComplete="off"
                onChange={(e) => {
                  const g = e.target.value.toUpperCase();
                  const st = stateFromGstin(g);
                  setCust({ ...cust, gstin: g, stateCode: st ?? cust.stateCode });
                  if (st) setPos(st);
                }}
              />
            </Field>
            <Field id="cust-pos" label="Place of supply">
              <select id="cust-pos" className={SELECT} value={pos} onChange={(e) => setPos(e.target.value)}>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} – {s.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="cust-disc" label="Customer discount %">
              <Input
                id="cust-disc"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                value={cust.discountPct ?? 0}
                onChange={(e) => setCust({ ...cust, discountPct: Number(e.target.value) || 0 })}
              />
            </Field>
            {!customerId && (
              <label
                htmlFor="save-cust"
                className="-mx-2 flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm sm:col-span-2 lg:col-span-3 md:min-h-8"
              >
                <Checkbox id="save-cust" checked={saveCust} onCheckedChange={(v) => setSaveCust(!!v)} />
                Save to customer list
              </label>
            )}
          </CardContent>
        </Card>

        {/* Items */}
        <section aria-label="Items" className="space-y-3">
          {rows.map((r, i) => {
            const p = pmap.get(r.productId);
            const line = priced.lines[i];
            const needsSize = p?.mode === "area" || p?.mode === "perimeter";
            const id = (s) => `${r.key}-${s}`;
            return (
              <Card key={r.key} className="gap-4 py-4">
                <CardContent className="space-y-4 px-4">
                  <div className="flex flex-wrap items-end gap-3">
                    <Field id={id("item")} label={`Item ${i + 1}`} className="min-w-56 flex-1">
                      <ItemPicker
                        id={id("item")}
                        value={r.productId}
                        product={p}
                        groups={byCategory}
                        tier={cust.tier}
                        onSelect={(pid) => update(i, { productId: pid, rateOverride: undefined })}
                      />
                    </Field>
                    {(needsSize || p?.mode === "length") && (
                      <>
                        <Field id={id("w")} label={p?.mode === "length" ? "Length" : "Width"} className="w-24">
                          <Input
                            id={id("w")}
                            type="number"
                            min={0}
                            step="any"
                            inputMode="decimal"
                            value={r.width ?? ""}
                            onChange={(e) => update(i, { width: num(e.target.value) })}
                          />
                        </Field>
                        {needsSize && (
                          <Field id={id("h")} label="Height" className="w-24">
                            <Input
                              id={id("h")}
                              type="number"
                              min={0}
                              step="any"
                              inputMode="decimal"
                              value={r.height ?? ""}
                              onChange={(e) => update(i, { height: num(e.target.value) })}
                            />
                          </Field>
                        )}
                        <Field id={id("u")} label="Unit" className="w-20">
                          <select
                            id={id("u")}
                            className={SELECT}
                            value={r.unit ?? "ft"}
                            onChange={(e) => update(i, { unit: e.target.value })}
                          >
                            {DIM_UNITS.map((u) => (
                              <option key={u}>{u}</option>
                            ))}
                          </select>
                        </Field>
                      </>
                    )}
                    {p?.mode === "measure" && (
                      <Field id={id("m")} label={`${(p.unitLabel ?? "unit").replace(/^./, (c) => c.toUpperCase())}s`} className="w-28">
                        <Input
                          id={id("m")}
                          type="number"
                          min={0}
                          step="any"
                          inputMode="decimal"
                          value={r.measure ?? ""}
                          onChange={(e) => update(i, { measure: num(e.target.value) })}
                        />
                      </Field>
                    )}
                    <Field id={id("q")} label="Qty" className="w-20">
                      <Input
                        id={id("q")}
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        value={r.qty ?? 1}
                        onChange={(e) => update(i, { qty: num(e.target.value) })}
                      />
                    </Field>
                    <div className="ml-auto grid gap-1.5 text-right">
                      <span className="text-xs font-medium text-muted-foreground">Amount</span>
                      <p className="flex h-8 items-center justify-end text-base font-semibold tabular-nums max-md:h-11">
                        {formatINR(line?.gross ?? 0)}
                      </p>
                    </div>
                  </div>

                  {p && (p.machine || p.material || p.quality) && (
                    <p className="-mt-2 text-xs text-muted-foreground">
                      {[p.machine, p.material, p.quality].filter(Boolean).join(" · ")}
                    </p>
                  )}

                  {needsSize && addons.length > 0 && (
                    <div className="flex flex-wrap gap-2" role="group" aria-label={`Add-ons for item ${i + 1}`}>
                      {addons.map((a) => {
                        const on = r.addonIds?.includes(a.id);
                        return (
                          <button
                            key={a.id}
                            type="button"
                            aria-pressed={!!on}
                            onClick={() =>
                              update(i, {
                                addonIds: on ? r.addonIds?.filter((x) => x !== a.id) : [...(r.addonIds ?? []), a.id],
                              })
                            }
                            className={cn(
                              "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-xs font-medium transition max-md:h-11",
                              FOCUS,
                              on
                                ? "border-primary/30 bg-primary/10 text-primary"
                                : "text-foreground/80 hover:border-primary/30 hover:bg-primary/5",
                            )}
                          >
                            {on ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                            {a.name}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <LineDetails
                    rowKey={r.key}
                    row={r}
                    tierRate={p ? rateFor(p, cust.tier) : ""}
                    onChange={(patch) => update(i, patch)}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                    <p className="min-w-0 flex-1 text-xs text-muted-foreground">
                      {line?.error ? (
                        <span className="text-destructive">{line.error}</span>
                      ) : (
                        line?.components.map((c) => (
                          <span key={c.productId} className="mr-3 inline-block">
                            {c.name}: {c.quantity} {c.unitLabel} × {formatINR(c.rate)}
                            {c.minChargeApplied ? " (min charge)" : ""}
                          </span>
                        ))
                      )}
                    </p>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="max-md:h-11"
                        onClick={() => setRows((rs) => [...rs.slice(0, i + 1), { ...r, key: key() }, ...rs.slice(i + 1)])}
                      >
                        <Copy /> Duplicate
                      </Button>
                      {rows.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive max-md:h-11"
                          onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                        >
                          <Trash2 /> Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full border-dashed max-md:h-12"
            onClick={() =>
              setRows((rs) => [
                ...rs,
                { key: key(), productId: products[0]?.id ?? "", unit: rs.at(-1)?.unit ?? "ft", qty: 1 },
              ])
            }
          >
            <Plus /> Add item
          </Button>
        </section>

        <Card>
          <CardContent className="grid gap-1.5">
            <Label htmlFor="doc-notes" className="text-xs font-medium text-muted-foreground">
              Notes (shown on {initial.kind})
            </Label>
            <Textarea
              id="doc-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery in 2 days after artwork approval"
            />
          </CardContent>
        </Card>
      </div>

      {/* Summary */}
      <aside aria-label="Summary" className="xl:sticky xl:top-6 xl:self-start">
        <Card>
          <CardHeader>
            <CardTitle>
              Summary <span className="text-sm font-normal text-muted-foreground">· {TIER_LABELS[cust.tier]}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 grid grid-cols-2 gap-1 rounded-lg border p-1" role="radiogroup" aria-label="GST on this bill">
              {[
                [true, "With GST"],
                [false, "Without GST"],
              ].map(([v, l]) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={withGst === v}
                  onClick={() => setWithGst(v)}
                  className={cn(
                    "h-7 rounded-md px-2 text-xs font-medium transition max-md:h-11",
                    FOCUS,
                    withGst === v ? ON : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            {!withGst && orgHasGstin && (
              <p className="-mt-2 mb-3 text-xs text-muted-foreground">
                No GST will be charged or shown on this {initial.kind}.
              </p>
            )}
            <dl className="space-y-1.5 text-sm">
              <Row label="Subtotal" value={t.subtotal} />
              {t.lineDiscounts > 0 && <Row label="Discounts" value={-t.lineDiscounts} />}
              <div className="flex items-center justify-between gap-3">
                <dt>
                  <Label htmlFor="extra-disc" className="font-normal text-muted-foreground">
                    Extra discount ₹
                  </Label>
                </dt>
                <dd>
                  <Input
                    id="extra-disc"
                    className="w-28 text-right tabular-nums"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    value={extra || ""}
                    onChange={(e) => setExtra(Number(e.target.value) || 0)}
                  />
                </dd>
              </div>
              {withGst && <Row label="Taxable value" value={t.taxable} />}
              {withGst &&
                (ctx.intraState ? (
                  <>
                    <Row label="CGST" value={t.cgst} />
                    <Row label="SGST" value={t.sgst} />
                  </>
                ) : (
                  <Row label="IGST" value={t.igst} />
                ))}
              {t.roundOff !== 0 && <Row label="Round off" value={t.roundOff} />}
              <div className="flex justify-between border-t pt-2 text-lg font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums" aria-live="polite">
                  {formatINR(t.total)}
                </dd>
              </div>
            </dl>
            <RoundOffPicker
              exact={t.exact}
              rounding={rounding}
              onChange={setRounding}
              roundOff={t.roundOff}
              tooLarge={t.roundOffTooLarge}
            />
            {takesAdvance && (
              <AdvanceInput total={t.total} value={advance} onChange={setAdvance} />
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={showMargin}
              onClick={() => setShowMargin((s) => !s)}
              className="mt-2 -ml-2 text-muted-foreground max-md:h-11"
            >
              <ChevronDown className={cn("transition-transform", showMargin && "rotate-180")} />
              {showMargin ? "Hide" : "Show"} cost & margin
            </Button>
            {showMargin && (
              <div
                className={cn(
                  "mt-1 rounded-lg p-3 text-sm",
                  t.marginPct < 20 ? "bg-red-50 dark:bg-red-500/15 text-red-800 dark:text-red-300" : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300",
                )}
              >
                Cost {formatINR(t.cost)} · Margin <b>{formatINR(t.margin)}</b> ({t.marginPct}%)
                {t.marginPct < 20 && <p className="mt-1 text-xs">Low margin — check rate or discount.</p>}
              </div>
            )}
            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <Button size="lg" className="mt-4 hidden w-full xl:flex" disabled={pending} onClick={submit}>
              {pending && <Loader2 className="animate-spin" />} {saveLabel}
            </Button>
          </CardContent>
        </Card>
      </aside>

      {/* Phone / tablet: sticky total + save */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[calc(0.75rem+env(safe-area-inset-bottom))] px-4 pt-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 xl:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="truncate text-lg font-semibold tabular-nums">{formatINR(t.total)}</p>
          </div>
          {error && <span className="sr-only">{error}</span>}
          <Button size="lg" className="h-11 px-6" disabled={pending} onClick={submit}>
            {pending && <Loader2 className="animate-spin" />} {saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Searchable item picker grouped by category, showing the rate for the current price list. */
function ItemPicker({ id, value, product, groups, tier, onSelect }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-haspopup="listbox"
          className={cn(
            "flex h-8 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 text-left text-sm transition-colors max-md:h-11 max-md:text-base",
            "outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          )}
        >
          <span className="min-w-0 truncate">
            {product ? (
              <>
                {product.name}
                <span className="text-muted-foreground">
                  {" "}
                  · {formatINR(rateFor(product, tier))}/{unitShort(product)}
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">Choose an item</span>
            )}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72 p-0" align="start">
        <Command filter={itemFilter}>
          <CommandInput placeholder="Search items…" aria-label="Search items" />
          <CommandList id={`${id}-list`} className="max-h-72">
            <CommandEmpty>No items found.</CommandEmpty>
            {groups.map(([cat, ps]) => (
              <CommandGroup key={cat} heading={cat}>
                {ps.map((x) => (
                  <CommandItem
                    key={x.id}
                    value={`${x.name}  ${cat} ${x.machine ?? ""} ${x.material ?? ""} ${x.id}`}
                    onSelect={() => {
                      onSelect(x.id);
                      setOpen(false);
                    }}
                    className="max-md:py-2.5"
                  >
                    <Check className={cn("size-4", value === x.id ? "opacity-100 text-primary" : "opacity-0")} />
                    <span className="min-w-0 flex-1 truncate">{x.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatINR(rateFor(x, tier))}/{unitShort(x)}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/** Collapsible description / rate override / discount for one line. */
function LineDetails({ rowKey, row, tierRate, onChange }) {
  const hasValue = !!(row.description || row.rateOverride != null || row.discountPct);
  const [open, setOpen] = useState(hasValue);
  const num = (v) => (v === "" ? undefined : Number(v));
  const id = (s) => `${rowKey}-${s}`;
  return (
    <div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-expanded={open}
        aria-controls={id("details")}
        onClick={() => setOpen((o) => !o)}
        className="-ml-2 text-muted-foreground max-md:h-11"
      >
        <SlidersHorizontal />
        Description, rate override, discount
        <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
      </Button>
      {open && (
        <div id={id("details")} className="mt-2 grid gap-3 sm:grid-cols-[1fr_130px_110px]">
          <Field id={id("desc")} label="Description on bill">
            <Input
              id={id("desc")}
              placeholder="e.g. Shop front board – Sai Medicals"
              value={row.description ?? ""}
              onChange={(e) => onChange({ description: e.target.value })}
            />
          </Field>
          <Field id={id("rate")} label="Rate override ₹">
            <Input
              id={id("rate")}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              placeholder={String(tierRate)}
              value={row.rateOverride ?? ""}
              onChange={(e) => onChange({ rateOverride: num(e.target.value) })}
            />
          </Field>
          <Field id={id("disc")} label="Discount %">
            <Input
              id={id("disc")}
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              placeholder="0"
              value={row.discountPct ?? ""}
              onChange={(e) => onChange({ discountPct: num(e.target.value) })}
            />
          </Field>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{formatINR(value)}</dd>
    </div>
  );
}

function unitShort(p) {
  return p.mode === "area"
    ? "sqft"
    : p.mode === "perimeter" || p.mode === "length"
      ? "rft"
      : p.mode === "piece"
        ? "pc"
        : (p.unitLabel ?? "unit");
}

function stripKey(r) {
  const { key: _ignored, ...rest } = r;
  return rest;
}

/** Pick the final payable amount: round down / exact / round up to ₹10, or type a custom figure. */
function RoundOffPicker({ exact, rounding, onChange, roundOff, tooLarge }) {
  const opts = roundingOptions(exact || 0);
  const [custom, setCustom] = useState(rounding.mode === "custom" ? String(rounding.value ?? "") : "");
  if (!exact) return null;
  const choices = [
    ["down", opts.down, "↓", "Round down to"],
    ["auto", opts.auto, "", "Exact amount"],
    ["up", opts.up, "↑", "Round up to"],
  ].filter(([m, v], i, all) => m === "auto" || v !== all[1][1]); // hide ↓/↑ when they equal the exact amount
  const btn = (on) =>
    cn(
      "flex min-h-9 flex-1 flex-col items-center justify-center rounded-md px-1.5 py-1 text-xs font-medium tabular-nums transition max-md:min-h-11",
      FOCUS,
      on ? ON : "text-muted-foreground hover:bg-muted hover:text-foreground",
    );
  return (
    <div className="mt-3 rounded-lg border p-2.5">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span id="roundoff-label" className="font-medium">
          Round off
        </span>
        {rounding.mode !== "auto" && roundOff !== 0 && (
          <span className={roundOff > 0 ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}>
            {roundOff > 0 ? `+${formatINR(roundOff)} to you` : `${formatINR(-roundOff)} off for customer`}
          </span>
        )}
      </div>
      <div className="flex gap-1" role="radiogroup" aria-labelledby="roundoff-label">
        {choices.map(([m, v, arrow, sr]) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={rounding.mode === m}
            aria-label={`${sr} ${formatINR(v)}`}
            className={btn(rounding.mode === m)}
            onClick={() => onChange({ mode: m })}
          >
            <span>
              {arrow && (
                <span className="mr-0.5" aria-hidden>
                  {arrow}
                </span>
              )}
              {formatINR(v).replace(".00", "")}
            </span>
            {m === "auto" && <span className="text-xs font-normal">exact</span>}
          </button>
        ))}
        <button
          type="button"
          role="radio"
          aria-checked={rounding.mode === "custom"}
          className={btn(rounding.mode === "custom")}
          onClick={() => onChange({ mode: "custom", value: Number(custom) || opts.auto })}
        >
          Custom
        </button>
      </div>
      {rounding.mode === "custom" && (
        <div className="mt-2 flex items-center gap-2 text-xs">
          <Label htmlFor="roundoff-custom" className="font-normal text-muted-foreground">
            Final amount ₹
          </Label>
          <Input
            id="roundoff-custom"
            className="flex-1 text-right tabular-nums"
            type="number"
            inputMode="numeric"
            min={0}
            step="1"
            autoFocus
            value={custom}
            placeholder={String(opts.auto)}
            onChange={(e) => {
              setCustom(e.target.value);
              onChange({ mode: "custom", value: e.target.value === "" ? opts.auto : Number(e.target.value) });
            }}
          />
        </div>
      )}
      {tooLarge && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          Round-off is limited to ₹{MAX_ROUND_OFF}. Use Extra discount for bigger reductions.
        </p>
      )}
    </div>
  );
}

/**
 * Word-based search for the item picker: every typed word must appear in the item
 * (no fuzzy letter matching), and matches in the item name rank above machine/material.
 */
function itemFilter(value, search) {
  const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const v = value.toLowerCase();
  if (!words.every((w) => v.includes(w))) return 0;
  const name = v.split("  ")[0];
  return words.every((w) => name.includes(w)) ? 1 : 0.5;
}

/** Money received while creating the invoice (walk-in advance). Saved as the first payment. */
function AdvanceInput({ total, value, onChange }) {
  const amt = Number(value.amount) || 0;
  const over = amt > total + 0.005;
  return (
    <div className="mt-3 rounded-lg border p-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="advance-amount" className="text-xs font-medium">Advance received now</Label>
        {total > 0 && (
          <button type="button" className="rounded px-1 text-xs font-medium text-primary hover:underline" onClick={() => onChange({ ...value, amount: String(total) })}>
            Full amount
          </button>
        )}
      </div>
      <div className="mt-2 flex gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
          <Input
            id="advance-amount"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            placeholder="0"
            value={value.amount}
            aria-invalid={over || undefined}
            onChange={(e) => onChange({ ...value, amount: e.target.value })}
            className="pl-6 tabular-nums"
          />
        </div>
        <select
          aria-label="Payment mode"
          value={value.method}
          onChange={(e) => onChange({ ...value, method: e.target.value })}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm max-md:h-11 max-md:text-base"
        >
          {[["upi", "UPI"], ["cash", "Cash"], ["bank", "Bank"], ["card", "Card"], ["cheque", "Cheque"]].map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>
      <p className={`mt-1.5 text-xs ${over ? "text-destructive" : "text-muted-foreground"}`}>
        {over ? "Advance can't be more than the total." : amt > 0 ? `Balance due after saving: ${formatINR(Math.max(0, total - amt))}` : "Leave empty if nothing was paid yet."}
      </p>
    </div>
  );
}
