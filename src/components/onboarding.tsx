"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveBusiness, savePayments, saveRates, saveServices, type StepState } from "@/app/onboarding/actions";
import { INDIAN_STATES, formatINR, stateFromGstin, stateName } from "@/lib/pricing";
import { SERVICES } from "@/lib/seed";

type Act = (s: StepState, fd: FormData) => Promise<StepState>;

function StepForm({ action, back, cta, children }: { action: Act; back?: number; cta: string; children: React.ReactNode }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction}>
      {children}
      {state?.error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
        {back ? <Link href={`/onboarding?step=${back}`} className="btn-ghost">← Back</Link> : <span />}
        <button className="btn-primary px-6 py-2.5" disabled={pending}>{pending ? "Saving…" : cta}</button>
      </div>
    </form>
  );
}

// ---------- Step 1 ----------
export function BusinessStep({ org }: { org: { name: string; gstin: string | null; stateCode: string; address: string | null; phone: string | null } }) {
  const [gstin, setGstin] = useState(org.gstin ?? "");
  const [state, setState] = useState(org.stateCode);
  const gstState = stateFromGstin(gstin);
  return (
    <StepForm action={saveBusiness} cta="Continue →">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Shop name (as it should appear on invoices)</label>
          <input className="input text-base" name="name" defaultValue={org.name} required />
        </div>
        <div>
          <label className="label">GSTIN <span className="font-normal text-slate-400">— optional</span></label>
          <input className="input uppercase" name="gstin" maxLength={15} value={gstin} placeholder="36ABCDE1234F1Z5"
            onChange={(e) => { const g = e.target.value.toUpperCase(); setGstin(g); const st = stateFromGstin(g); if (st) setState(st); }} />
          <p className="mt-1 text-xs text-slate-500">{gstState ? `✓ Registered in ${stateName(gstState)}` : "Without a GSTIN we'll print simple invoices instead of tax invoices."}</p>
        </div>
        <div>
          <label className="label">State</label>
          <select className="input" name="stateCode" value={state} onChange={(e) => setState(e.target.value)} disabled={!!gstState}>
            {INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
          </select>
          {gstState && <input type="hidden" name="stateCode" value={state} />}
          <p className="mt-1 text-xs text-slate-500">Decides CGST + SGST vs IGST automatically.</p>
        </div>
        <div>
          <label className="label">Shop phone / WhatsApp</label>
          <input className="input" name="phone" inputMode="tel" defaultValue={org.phone ?? ""} placeholder="98480 12345" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Shop address</label>
          <textarea className="input" name="address" rows={2} defaultValue={org.address ?? ""} placeholder="Shop no, street, area, city – PIN" />
        </div>
      </div>
    </StepForm>
  );
}

// ---------- Step 2 ----------
export function ServicesStep({ selected }: { selected: string[] }) {
  const [picked, setPicked] = useState<string[]>(selected.length ? selected : ["flex"]);
  return (
    <StepForm action={saveServices} back={1} cta="Build my rate card →">
      <div className="grid gap-3 sm:grid-cols-2">
        {SERVICES.map((s) => {
          const on = picked.includes(s.id);
          return (
            <label key={s.id} className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition ${on ? "border-brand-500 bg-brand-50" : "border-slate-200 hover:border-slate-300"}`}>
              <input type="checkbox" name="services" value={s.id} checked={on} className="mt-1 h-4 w-4 accent-brand-600"
                onChange={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))} />
              <span>
                <span className="block font-medium">{s.label}</span>
                <span className="text-sm text-slate-500">{s.hint}</span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-slate-500">We&apos;ll load typical items for what you pick, plus finishing add-ons (eyelets, lamination, frames). You can add anything else later.</p>
    </StepForm>
  );
}

// ---------- Step 3 ----------
type RateItem = { id: string; name: string; category: string; mode: string; unitLabel: string | null; retail: number; dealer: number | null; cost: number | null; active: boolean; detail: string };
const unit = (i: RateItem) => (i.mode === "area" ? "sq ft" : i.mode === "perimeter" || i.mode === "length" ? "running ft" : i.mode === "piece" ? "piece" : i.unitLabel ?? "unit");

export function RatesStep({ items }: { items: RateItem[] }) {
  const [vals, setVals] = useState(() => Object.fromEntries(items.map((i) => [i.id, { retail: String(i.retail), dealer: i.dealer == null ? "" : String(i.dealer), cost: i.cost == null ? "" : String(i.cost), on: i.active }])));
  const cats = [...new Set(items.map((i) => i.category))];
  const set = (id: string, k: "retail" | "dealer" | "cost", v: string) => setVals((s) => ({ ...s, [id]: { ...s[id], [k]: v } }));
  return (
    <StepForm action={saveRates} back={2} cta="Looks good →">
      <div className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        These are <b>sample rates</b>. Change them to what you actually charge — it&apos;s the most important step. You can fine-tune machines, rounding and minimum charges later in <b>Rate card</b>.
      </div>
      <div className="space-y-5">
        {cats.map((c) => (
          <section key={c}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{c}</h3>
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="hidden grid-cols-[1fr_100px_100px_100px] gap-3 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500 sm:grid">
                <span>Item</span><span>Walk-in ₹</span><span>Dealer ₹</span><span>Your cost ₹</span>
              </div>
              {items.filter((i) => i.category === c).map((i) => {
                const v = vals[i.id];
                const r = Number(v.retail) || 0, d = Number(v.dealer) || 0;
                return (
                  <div key={i.id} className={`grid grid-cols-3 items-center gap-3 border-t border-slate-100 px-3 py-2.5 sm:grid-cols-[1fr_100px_100px_100px] ${v.on ? "" : "opacity-40"}`}>
                    <input type="hidden" name="id" value={i.id} />
                    <label className="col-span-3 flex items-start gap-2 sm:col-span-1">
                      <input type="checkbox" name={`on_${i.id}`} checked={v.on} onChange={(e) => setVals((s) => ({ ...s, [i.id]: { ...s[i.id], on: e.target.checked } }))} className="mt-1 accent-brand-600" />
                      <span>
                        <span className="text-sm font-medium">{i.name}</span>
                        <span className="block text-xs text-slate-500">per {unit(i)}{i.detail ? ` · ${i.detail}` : ""}</span>
                        {i.mode === "area" && r > 0 && <span className="block text-xs text-brand-700">8×4 ft board → {formatINR(r * 32)} walk-in{d ? ` · ${formatINR(d * 32)} dealer` : ""}</span>}
                      </span>
                    </label>
                    <input aria-label="Walk-in rate" className="input" name={`retail_${i.id}`} type="number" step="any" min={0} value={v.retail} onChange={(e) => set(i.id, "retail", e.target.value)} />
                    <input aria-label="Dealer rate" className="input" name={`dealer_${i.id}`} type="number" step="any" min={0} value={v.dealer} placeholder="same" onChange={(e) => set(i.id, "dealer", e.target.value)} />
                    <input aria-label="Your cost" className="input" name={`cost_${i.id}`} type="number" step="any" min={0} value={v.cost} placeholder="—" onChange={(e) => set(i.id, "cost", e.target.value)} />
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">Your cost is private — it&apos;s only used to show you profit margin on each quote.</p>
    </StepForm>
  );
}

// ---------- Step 4 ----------
export function PaymentsStep({ org }: { org: { upiId: string | null; bankDetails: string | null; terms: string | null; invoicePrefix: string; quotePrefix: string } }) {
  const [upi, setUpi] = useState(org.upiId ?? "");
  return (
    <StepForm action={savePayments} back={3} cta="Finish setup →">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">UPI ID</label>
          <input className="input text-base" name="upiId" value={upi} onChange={(e) => setUpi(e.target.value.trim())} placeholder="yourshop@okhdfcbank" />
          <p className="mt-1 text-xs text-slate-500">{upi ? "✓ Every invoice will carry a UPI QR for the exact balance due." : "Add it and customers can scan-to-pay the exact amount straight from the invoice."}</p>
        </div>
        <div className="sm:col-span-2">
          <label className="label">Bank details <span className="font-normal text-slate-400">— optional</span></label>
          <textarea className="input" name="bankDetails" rows={2} defaultValue={org.bankDetails ?? ""} placeholder="A/c 1234567890 · IFSC HDFC0001234 · HDFC Bank, Ameerpet" />
        </div>
        <div>
          <label className="label">Quote numbers start with</label>
          <input className="input" name="quotePrefix" defaultValue={org.quotePrefix} />
        </div>
        <div>
          <label className="label">Invoice numbers start with</label>
          <input className="input" name="invoicePrefix" defaultValue={org.invoicePrefix} />
          <p className="mt-1 text-xs text-slate-500">e.g. INV/26-27/0001 — resets every financial year.</p>
        </div>
        <div className="sm:col-span-2">
          <label className="label">Terms printed on quotes & invoices</label>
          <textarea className="input" name="terms" rows={4} defaultValue={org.terms ?? ""} />
        </div>
      </div>
    </StepForm>
  );
}
