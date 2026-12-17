"use client";

import { useActionState } from "react";
import { saveSettings } from "@/app/actions";
import { INDIAN_STATES } from "@/lib/pricing";
import type { Org } from "@/db/schema";

export function SettingsForm({ org }: { org: Org }) {
  const [state, action, pending] = useActionState(saveSettings, undefined);
  return (
    <form action={action} className="max-w-3xl space-y-6">
      <section className="card p-5">
        <h2 className="mb-4 font-medium">Business</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Shop name</label><input className="input" name="name" defaultValue={org.name} /></div>
          <div><label className="label">GSTIN</label><input className="input uppercase" name="gstin" maxLength={15} defaultValue={org.gstin ?? ""} /></div>
          <div><label className="label">State</label><select className="input" name="stateCode" defaultValue={org.stateCode}>{INDIAN_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}</select></div>
          <div><label className="label">Phone</label><input className="input" name="phone" defaultValue={org.phone ?? ""} /></div>
          <div><label className="label">Email</label><input className="input" name="email" type="email" defaultValue={org.email ?? ""} /></div>
          <div className="sm:col-span-2"><label className="label">Address</label><textarea className="input" name="address" rows={2} defaultValue={org.address ?? ""} /></div>
        </div>
      </section>
      <section className="card p-5">
        <h2 className="mb-4 font-medium">Getting paid</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label">UPI ID (prints a QR on invoices)</label><input className="input" name="upiId" placeholder="yourshop@okhdfcbank" defaultValue={org.upiId ?? ""} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Quote prefix</label><input className="input" name="quotePrefix" defaultValue={org.quotePrefix} /></div>
            <div><label className="label">Invoice prefix</label><input className="input" name="invoicePrefix" defaultValue={org.invoicePrefix} /></div>
          </div>
          <div className="sm:col-span-2"><label className="label">Bank details</label><textarea className="input" name="bankDetails" rows={2} placeholder="A/c 1234… · IFSC HDFC0001234 · HDFC Bank, Ameerpet" defaultValue={org.bankDetails ?? ""} /></div>
          <div className="sm:col-span-2"><label className="label">Terms & conditions</label><textarea className="input" name="terms" rows={4} defaultValue={org.terms ?? ""} /></div>
        </div>
      </section>
      <div className="flex items-center gap-3">
        <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button>
        {state?.ok && <span className="text-sm text-emerald-700">{state.ok}</span>}
        {state?.error && <span className="text-sm text-red-600">{state.error}</span>}
      </div>
    </form>
  );
}
