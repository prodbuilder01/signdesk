"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { saveProduct, toggleProduct } from "@/app/actions";
import { formatINR, type PricingMode } from "@/lib/pricing";
import type { ProductRow } from "@/db/schema";

const MODES: { v: PricingMode; l: string; hint: string }[] = [
  { v: "area", l: "Per sq ft", hint: "Flex, vinyl, boards, UV prints" },
  { v: "perimeter", l: "Per running ft (around)", hint: "Frames, eyelets, beading" },
  { v: "length", l: "Per running ft (length)", hint: "Channel letters, LED strip" },
  { v: "piece", l: "Per piece / job", hint: "Site visit, design, LED module" },
  { v: "measure", l: "Per hour / gram / minute", hint: "Labour, 3D print, CNC time" },
];
const unit = (p: ProductRow) => p.mode === "area" ? "sqft" : p.mode === "perimeter" || p.mode === "length" ? "rft" : p.mode === "piece" ? "pc" : p.unitLabel ?? "unit";

export function RateCard({ products }: { products: ProductRow[] }) {
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  const filtered = products.filter((p) => `${p.name} ${p.category} ${p.machine ?? ""} ${p.material ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const cats = [...new Set(filtered.map((p) => p.category))];

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className="input max-w-xs" placeholder="Search items, machines, materials…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary ml-auto" onClick={() => setEditing("new")}>+ Add item</button>
      </div>
      <div className="space-y-5">
        {cats.map((c) => (
          <section key={c} className="card overflow-x-auto">
            <h2 className="border-b border-slate-100 px-4 py-2.5 text-sm font-semibold">{c}</h2>
            <table className="w-full min-w-[720px]">
              <thead><tr className="bg-slate-50/60"><th className="th">Item</th><th className="th text-right">Walk-in</th><th className="th text-right">Dealer</th><th className="th text-right">Corporate</th><th className="th text-right">Cost</th><th className="th text-right">Margin</th><th className="th" /></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.filter((p) => p.category === c).map((p) => {
                  const r = Number(p.rateRetail), cost = p.cost == null ? null : Number(p.cost);
                  const m = cost != null && r > 0 ? Math.round(((r - cost) / r) * 100) : null;
                  return (
                    <tr key={p.id} className={p.active ? "" : "opacity-50"}>
                      <td className="td">
                        <button className="text-left font-medium hover:text-brand-700" onClick={() => setEditing(p)}>{p.name}</button>
                        {p.isAddon && <span className="badge ml-2 bg-slate-100 text-slate-600">add-on</span>}
                        <div className="text-xs text-slate-500">{[p.machine, p.material, p.quality].filter(Boolean).join(" · ") || MODES.find((x) => x.v === p.mode)?.l}</div>
                      </td>
                      <td className="td text-right tabular-nums">{formatINR(r)}<span className="text-xs text-slate-400">/{unit(p)}</span></td>
                      <td className="td text-right tabular-nums">{p.rateDealer != null ? formatINR(Number(p.rateDealer)) : "—"}</td>
                      <td className="td text-right tabular-nums">{p.rateCorporate != null ? formatINR(Number(p.rateCorporate)) : "—"}</td>
                      <td className="td text-right tabular-nums text-slate-500">{cost != null ? formatINR(cost) : "—"}</td>
                      <td className={`td text-right ${m != null && m < 25 ? "text-red-600" : "text-emerald-700"}`}>{m != null ? `${m}%` : "—"}</td>
                      <td className="td text-right text-xs">
                        <button className="text-slate-500 hover:text-slate-800" disabled={pending} onClick={() => start(() => toggleProduct(p.id, !p.active))}>{p.active ? "Hide" : "Show"}</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ))}
      </div>
      {editing && <ProductDialog product={editing === "new" ? null : editing} categories={[...new Set(products.map((p) => p.category))]} onClose={() => setEditing(null)} />}
    </>
  );
}

function ProductDialog({ product: p, categories, onClose }: { product: ProductRow | null; categories: string[]; onClose: () => void }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [mode, setMode] = useState<PricingMode>(p?.mode ?? "area");
  useEffect(() => { if (state?.ok) onClose(); }, [state, onClose]);
  const v = (n: number | null | undefined) => (n == null ? "" : String(n));
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center" onClick={onClose}>
      <form action={action} onClick={(e) => e.stopPropagation()} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl">
        <h2 className="mb-4 text-lg font-semibold">{p ? "Edit item" : "New rate card item"}</h2>
        <input type="hidden" name="id" value={p?.id ?? ""} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Item name *</label><input className="input" name="name" required defaultValue={p?.name} placeholder="Star Flex — HQ" /></div>
          <div>
            <label className="label">Category</label>
            <input className="input" name="category" list="cats" defaultValue={p?.category ?? "Flex"} />
            <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div>
            <label className="label">Charged</label>
            <select className="input" name="mode" value={mode} onChange={(e) => setMode(e.target.value as PricingMode)}>
              {MODES.map((m) => <option key={m.v} value={m.v}>{m.l}</option>)}
            </select>
            <p className="mt-1 text-xs text-slate-500">{MODES.find((m) => m.v === mode)?.hint}</p>
          </div>
          {mode === "measure" && <div><label className="label">Unit name</label><input className="input" name="unitLabel" defaultValue={p?.unitLabel ?? "hour"} placeholder="hour / gram / minute" /></div>}
          <div className="grid grid-cols-3 gap-2 sm:col-span-2">
            <div><label className="label">Machine</label><input className="input" name="machine" defaultValue={p?.machine ?? ""} placeholder="Polaris 10ft" /></div>
            <div><label className="label">Material</label><input className="input" name="material" defaultValue={p?.material ?? ""} placeholder="Star 280gsm" /></div>
            <div><label className="label">Quality</label><input className="input" name="quality" defaultValue={p?.quality ?? ""} placeholder="HQ 8 pass" /></div>
          </div>
        </div>
        <h3 className="mb-2 mt-5 text-sm font-semibold">Rates (₹ per unit)</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><label className="label">Walk-in *</label><input className="input" name="rateRetail" type="number" step="any" min={0} required defaultValue={v(p?.rateRetail)} /></div>
          <div><label className="label">Dealer</label><input className="input" name="rateDealer" type="number" step="any" min={0} defaultValue={v(p?.rateDealer)} /></div>
          <div><label className="label">Corporate</label><input className="input" name="rateCorporate" type="number" step="any" min={0} defaultValue={v(p?.rateCorporate)} /></div>
          <div><label className="label">Your cost</label><input className="input" name="cost" type="number" step="any" min={0} defaultValue={v(p?.cost)} /></div>
        </div>
        <h3 className="mb-2 mt-5 text-sm font-semibold">Rules</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><label className="label">Round size up to (ft)</label><input className="input" name="roundTo" type="number" step="any" min={0} defaultValue={v(p?.roundTo)} placeholder="0.5" /></div>
          <div><label className="label">Min sq ft / piece</label><input className="input" name="minArea" type="number" step="any" min={0} defaultValue={v(p?.minArea)} /></div>
          <div><label className="label">Min charge ₹</label><input className="input" name="minCharge" type="number" step="any" min={0} defaultValue={v(p?.minCharge)} /></div>
          <div><label className="label">GST %</label><select className="input" name="gstRate" defaultValue={v(p?.gstRate ?? 18)}>{[0, 5, 12, 18, 28].map((r) => <option key={r} value={r}>{r}%</option>)}</select></div>
          <div><label className="label">HSN / SAC</label><input className="input" name="hsn" defaultValue={p?.hsn ?? ""} /></div>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" name="isAddon" defaultChecked={p?.isAddon} /> Show as a quick add-on chip on items (lamination, eyelets, frames…)</label>
        {state?.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save item"}</button>
        </div>
      </form>
    </div>
  );
}
