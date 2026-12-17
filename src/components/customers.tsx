"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { saveCustomer } from "@/app/actions";
import { INDIAN_STATES, TIERS, TIER_LABELS, formatINR } from "@/lib/pricing";
import type { Customer } from "@/db/schema";

export function Customers({ customers, dues }: { customers: Customer[]; dues: Record<string, number> }) {
  const [editing, setEditing] = useState<Customer | "new" | null>(null);
  const [q, setQ] = useState("");
  const list = customers.filter((c) => `${c.name} ${c.phone ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="mb-4 flex gap-2">
        <input className="input max-w-xs" placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary ml-auto" onClick={() => setEditing("new")}>+ Add customer</button>
      </div>
      {list.length === 0 ? (
        <div className="card px-6 py-14 text-center text-sm text-slate-500">No customers yet. They&apos;re saved automatically when you make a quote.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead><tr className="bg-slate-50/60"><th className="th">Name</th><th className="th">Phone</th><th className="th">Price list</th><th className="th">GSTIN</th><th className="th text-right">Dues</th><th className="th" /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((c) => (
                <tr key={c.id}>
                  <td className="td font-medium"><button onClick={() => setEditing(c)} className="hover:text-brand-700">{c.name}</button></td>
                  <td className="td text-slate-600">{c.phone ?? "—"}</td>
                  <td className="td"><span className={`badge ${c.tier === "dealer" ? "bg-violet-50 text-violet-700" : c.tier === "corporate" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"}`}>{TIER_LABELS[c.tier]}</span>{Number(c.discountPct) > 0 && <span className="ml-1 text-xs text-slate-500">−{Number(c.discountPct)}%</span>}</td>
                  <td className="td text-xs text-slate-600">{c.gstin ?? "—"}</td>
                  <td className="td text-right tabular-nums">{dues[c.id] ? <span className="text-amber-700">{formatINR(dues[c.id])}</span> : "—"}</td>
                  <td className="td text-right text-xs"><Link className="text-brand-600" href={`/app/new?kind=quote&customer=${c.id}`}>Quote →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <CustomerDialog c={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function CustomerDialog({ c, onClose }: { c: Customer | null; onClose: () => void }) {
  const [state, action, pending] = useActionState(saveCustomer, undefined);
  useEffect(() => { if (state?.ok) onClose(); }, [state, onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center" onClick={onClose}>
      <form action={action} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-t-2xl bg-white p-5 sm:rounded-2xl">
        <h2 className="mb-4 text-lg font-semibold">{c ? "Edit customer" : "New customer"}</h2>
        <input type="hidden" name="id" value={c?.id ?? ""} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Name *</label><input className="input" name="name" required defaultValue={c?.name} /></div>
          <div><label className="label">Phone</label><input className="input" name="phone" defaultValue={c?.phone ?? ""} /></div>
          <div><label className="label">Email</label><input className="input" name="email" type="email" defaultValue={c?.email ?? ""} /></div>
          <div><label className="label">Price list</label><select className="input" name="tier" defaultValue={c?.tier ?? "retail"}>{TIERS.map((t) => <option key={t} value={t}>{TIER_LABELS[t]}</option>)}</select></div>
          <div><label className="label">Extra discount %</label><input className="input" name="discountPct" type="number" min={0} max={100} step="any" defaultValue={c ? Number(c.discountPct) : 0} /></div>
          <div><label className="label">GSTIN</label><input className="input uppercase" name="gstin" maxLength={15} defaultValue={c?.gstin ?? ""} /></div>
          <div><label className="label">State</label><select className="input" name="stateCode" defaultValue={c?.stateCode ?? ""}><option value="">—</option>{INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="label">Address</label><textarea className="input" name="address" rows={2} defaultValue={c?.address ?? ""} /></div>
        </div>
        {state?.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}
