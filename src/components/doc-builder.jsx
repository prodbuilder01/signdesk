"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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

let k = 0;
const key = () => `r${++k}`;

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
        notes,
        dueDays: initial.kind === "invoice" ? 15 : undefined,
        saveCustomer: !customerId && saveCust,
      });
      if (res.error) setError(res.error);
      else router.push(`/app/documents/${res.id}`);
    });
  }

  const t = priced.totals;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* Customer */}
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Customer</h2>
            <select className="input w-auto" value={customerId} onChange={(e) => pickCustomer(e.target.value)}>
              <option value="">+ New / walk-in customer</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.phone ? ` · ${c.phone}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label">Name *</label>
              <input
                className="input"
                value={cust.name}
                onChange={(e) => setCust({ ...cust, name: e.target.value })}
                placeholder="Customer or business name"
              />
            </div>
            <div>
              <label className="label">Phone (WhatsApp)</label>
              <input
                className="input"
                inputMode="tel"
                value={cust.phone ?? ""}
                onChange={(e) => setCust({ ...cust, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Price list</label>
              <div className="flex rounded-lg border border-slate-300 p-0.5">
                {TIERS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setCust({ ...cust, tier })}
                    className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium ${cust.tier === tier ? "bg-brand-600 text-white" : "text-slate-600"}`}
                  >
                    {TIER_LABELS[tier].split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">GSTIN (for B2B)</label>
              <input
                className="input uppercase"
                value={cust.gstin ?? ""}
                maxLength={15}
                onChange={(e) => {
                  const g = e.target.value.toUpperCase();
                  const st = stateFromGstin(g);
                  setCust({ ...cust, gstin: g, stateCode: st ?? cust.stateCode });
                  if (st) setPos(st);
                }}
              />
            </div>
            <div>
              <label className="label">Place of supply</label>
              <select className="input" value={pos} onChange={(e) => setPos(e.target.value)}>
                {INDIAN_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} – {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Customer discount %</label>
              <input
                className="input"
                type="number"
                min={0}
                max={100}
                value={cust.discountPct ?? 0}
                onChange={(e) => setCust({ ...cust, discountPct: Number(e.target.value) || 0 })}
              />
            </div>
          </div>
          {!customerId && (
            <label className="mt-3 flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={saveCust} onChange={(e) => setSaveCust(e.target.checked)} /> Save to
              customer list
            </label>
          )}
        </section>

        {/* Items */}
        <section className="space-y-3">
          {rows.map((r, i) => {
            const p = pmap.get(r.productId);
            const line = priced.lines[i];
            const needsSize = p?.mode === "area" || p?.mode === "perimeter";
            return (
              <div key={r.key} className="card p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-56 flex-1">
                    <label className="label">Item #{i + 1}</label>
                    <select
                      className="input"
                      value={r.productId}
                      onChange={(e) => update(i, { productId: e.target.value, rateOverride: undefined })}
                    >
                      {byCategory.map(([cat, ps]) => (
                        <optgroup key={cat} label={cat}>
                          {ps.map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.name} — {formatINR(rateFor(x, cust.tier))}/{unitShort(x)}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    {p && (p.machine || p.material || p.quality) && (
                      <p className="mt-1 text-xs text-slate-500">
                        {[p.machine, p.material, p.quality].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                  {(needsSize || p?.mode === "length") && (
                    <>
                      <div className="w-24">
                        <label className="label">{p?.mode === "length" ? "Length" : "Width"}</label>
                        <input
                          className="input"
                          type="number"
                          min={0}
                          step="any"
                          inputMode="decimal"
                          value={r.width ?? ""}
                          onChange={(e) => update(i, { width: num(e.target.value) })}
                        />
                      </div>
                      {needsSize && (
                        <div className="w-24">
                          <label className="label">Height</label>
                          <input
                            className="input"
                            type="number"
                            min={0}
                            step="any"
                            inputMode="decimal"
                            value={r.height ?? ""}
                            onChange={(e) => update(i, { height: num(e.target.value) })}
                          />
                        </div>
                      )}
                      <div className="w-20">
                        <label className="label">Unit</label>
                        <select
                          className="input"
                          value={r.unit ?? "ft"}
                          onChange={(e) => update(i, { unit: e.target.value })}
                        >
                          {DIM_UNITS.map((u) => (
                            <option key={u}>{u}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                  {p?.mode === "measure" && (
                    <div className="w-28">
                      <label className="label capitalize">{p.unitLabel ?? "Units"}s</label>
                      <input
                        className="input"
                        type="number"
                        min={0}
                        step="any"
                        value={r.measure ?? ""}
                        onChange={(e) => update(i, { measure: num(e.target.value) })}
                      />
                    </div>
                  )}
                  <div className="w-20">
                    <label className="label">Qty</label>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      step={1}
                      value={r.qty ?? 1}
                      onChange={(e) => update(i, { qty: num(e.target.value) })}
                    />
                  </div>
                  <div className="w-28 text-right">
                    <label className="label">Amount</label>
                    <p className="py-2 font-semibold tabular-nums">{formatINR(line?.gross ?? 0)}</p>
                  </div>
                </div>

                {needsSize && addons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {addons.map((a) => {
                      const on = r.addonIds?.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() =>
                            update(i, {
                              addonIds: on ? r.addonIds?.filter((x) => x !== a.id) : [...(r.addonIds ?? []), a.id],
                            })
                          }
                          className={`rounded-full border px-2.5 py-1 text-xs ${on ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                        >
                          {on ? "✓ " : "+ "}
                          {a.name}
                        </button>
                      );
                    })}
                  </div>
                )}

                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-xs text-slate-500">
                    Description, rate override, discount
                  </summary>
                  <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_120px_120px]">
                    <input
                      className="input"
                      placeholder="Description shown on invoice (e.g. Shop front board – Sai Medicals)"
                      value={r.description ?? ""}
                      onChange={(e) => update(i, { description: e.target.value })}
                    />
                    <input
                      className="input"
                      type="number"
                      min={0}
                      step="any"
                      placeholder={`Rate ${p ? rateFor(p, cust.tier) : ""}`}
                      value={r.rateOverride ?? ""}
                      onChange={(e) => update(i, { rateOverride: num(e.target.value) })}
                    />
                    <input
                      className="input"
                      type="number"
                      min={0}
                      max={100}
                      placeholder="Disc %"
                      value={r.discountPct ?? ""}
                      onChange={(e) => update(i, { discountPct: num(e.target.value) })}
                    />
                  </div>
                </details>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span>
                    {line?.error ? (
                      <span className="text-red-600">{line.error}</span>
                    ) : (
                      line?.components.map((c) => (
                        <span key={c.productId} className="mr-3">
                          {c.name}: {c.quantity} {c.unitLabel} × {formatINR(c.rate)}
                          {c.minChargeApplied ? " (min charge)" : ""}
                        </span>
                      ))
                    )}
                  </span>
                  <span className="flex gap-3">
                    <button
                      type="button"
                      className="hover:text-slate-800"
                      onClick={() => setRows((rs) => [...rs.slice(0, i + 1), { ...r, key: key() }, ...rs.slice(i + 1)])}
                    >
                      Duplicate
                    </button>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        className="text-red-600"
                        onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}
                      >
                        Remove
                      </button>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
          <button
            type="button"
            className="btn-ghost w-full border-dashed py-3"
            onClick={() =>
              setRows((rs) => [
                ...rs,
                { key: key(), productId: products[0]?.id ?? "", unit: rs.at(-1)?.unit ?? "ft", qty: 1 },
              ])
            }
          >
            + Add item
          </button>
        </section>

        <section className="card p-4">
          <label className="label">Notes (shown on {initial.kind})</label>
          <textarea
            className="input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Delivery in 2 days after artwork approval"
          />
        </section>
      </div>

      {/* Totals */}
      <aside className="xl:sticky xl:top-6 xl:self-start">
        <div className="card p-4">
          <h2 className="mb-3 font-medium">
            Summary · <span className="text-sm font-normal text-slate-500">{TIER_LABELS[cust.tier]}</span>
          </h2>
          <div className="mb-4 grid grid-cols-2 rounded-lg border p-0.5 text-xs font-medium" role="radiogroup" aria-label="GST on this bill">
            {[[true, "With GST"], [false, "Without GST"]].map(([v, l]) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={withGst === v}
                onClick={() => setWithGst(v)}
                className={`rounded-md px-2 py-1.5 transition ${withGst === v ? "bg-primary/10 text-primary shadow-xs ring-1 ring-primary/20" : "text-muted-foreground hover:text-foreground"}`}
              >
                {l}
              </button>
            ))}
          </div>
          {!withGst && orgHasGstin && (
            <p className="-mt-2 mb-3 text-xs text-muted-foreground">No GST will be charged or shown on this {initial.kind}.</p>
          )}
          <dl className="space-y-1.5 text-sm">
            <Row label="Subtotal" value={t.subtotal} />
            {t.lineDiscounts > 0 && <Row label="Discounts" value={-t.lineDiscounts} />}
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Extra discount ₹</dt>
              <input
                className="input w-24 py-1 text-right"
                type="number"
                min={0}
                value={extra || ""}
                onChange={(e) => setExtra(Number(e.target.value) || 0)}
              />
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
            <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{formatINR(t.total)}</dd>
            </div>
          </dl>
          <RoundOffPicker exact={t.exact} rounding={rounding} onChange={setRounding} roundOff={t.roundOff} tooLarge={t.roundOffTooLarge} />
          <button
            type="button"
            onClick={() => setShowMargin((s) => !s)}
            className="mt-3 text-xs text-slate-500 underline"
          >
            {showMargin ? "Hide" : "Show"} cost & margin
          </button>
          {showMargin && (
            <div
              className={`mt-2 rounded-lg p-3 text-sm ${t.marginPct < 20 ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}
            >
              Cost {formatINR(t.cost)} · Margin <b>{formatINR(t.margin)}</b> ({t.marginPct}%)
              {t.marginPct < 20 && <p className="mt-1 text-xs">Low margin — check rate or discount.</p>}
            </div>
          )}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button className="btn-primary mt-4 w-full py-2.5" disabled={pending} onClick={submit}>
            {pending ? "Saving…" : initial.id ? "Save changes" : `Create ${initial.kind}`}
          </button>
        </div>
      </aside>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <dt className="text-slate-600">{label}</dt>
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
    ["down", opts.down, "↓"],
    ["auto", opts.auto, ""],
    ["up", opts.up, "↑"],
  ].filter(([m, v], i, all) => m === "auto" || v !== all[1][1]); // hide ↓/↑ when they equal the exact amount
  const btn = (on) =>
    `flex-1 rounded-md px-1.5 py-1.5 text-xs font-medium tabular-nums transition ${
      on ? "bg-primary/10 text-primary ring-1 ring-primary/25" : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;
  return (
    <div className="mt-3 rounded-lg border p-2.5">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-medium">Round off</span>
        {rounding.mode !== "auto" && roundOff !== 0 && (
          <span className={roundOff > 0 ? "text-emerald-600" : "text-amber-700"}>
            {roundOff > 0 ? `+${formatINR(roundOff)} to you` : `${formatINR(-roundOff)} off for customer`}
          </span>
        )}
      </div>
      <div className="flex gap-1" role="radiogroup" aria-label="Round off the total">
        {choices.map(([m, v, arrow]) => (
          <button key={m} type="button" role="radio" aria-checked={rounding.mode === m} className={btn(rounding.mode === m)} onClick={() => onChange({ mode: m })}>
            {arrow && <span className="mr-0.5">{arrow}</span>}
            {formatINR(v).replace(".00", "")}
            {m === "auto" && <span className="block text-xs font-normal opacity-70">exact</span>}
          </button>
        ))}
        <button type="button" role="radio" aria-checked={rounding.mode === "custom"} className={btn(rounding.mode === "custom")} onClick={() => onChange({ mode: "custom", value: Number(custom) || opts.auto })}>
          Custom
        </button>
      </div>
      {rounding.mode === "custom" && (
        <label className="mt-2 flex items-center gap-2 text-xs">
          <span className="text-muted-foreground">Final amount ₹</span>
          <input
            className="input h-8 flex-1 text-right tabular-nums"
            type="number"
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
        </label>
      )}
      {tooLarge && <p className="mt-2 text-xs text-destructive">Round-off is limited to ₹{MAX_ROUND_OFF}. Use Extra discount for bigger reductions.</p>}
    </div>
  );
}
