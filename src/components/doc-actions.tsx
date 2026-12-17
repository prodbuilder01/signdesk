"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { convertToInvoice, deleteDocument, recordPayment, setJobStatus, setQuoteStatus } from "@/app/actions";
import { formatINR } from "@/lib/pricing";

const JOBS = ["new", "design", "printing", "fabrication", "ready", "delivered"];

export function DocActions(props: {
  id: string; kind: "quote" | "invoice"; status: string; jobStatus: string; shareUrl: string;
  phone?: string | null; customerName: string; number: string; total: number; balance: number; canDelete: boolean; shopName: string;
}) {
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const label = props.kind === "quote" ? "quotation" : "invoice";
  const msg =
    `Namaste ${props.customerName},\n\nPlease find your ${label} ${props.number} from ${props.shopName} for ${formatINR(props.total)}.` +
    (props.kind === "invoice" && props.balance > 0 ? `\nBalance due: ${formatINR(props.balance)} (UPI QR inside).` : "") +
    `\n\nView: ${props.shareUrl}\n\nThank you!`;
  const phone = (props.phone ?? "").replace(/\D/g, "");
  const wa = `https://wa.me/${phone.length === 10 ? "91" + phone : phone}?text=${encodeURIComponent(msg)}`;

  return (
    <div className="no-print mb-6 flex flex-wrap items-center gap-2">
      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-[#25D366] text-white hover:brightness-95">WhatsApp</a>
      <button className="btn-ghost" onClick={() => window.print()}>Print / PDF</button>
      <button className="btn-ghost" onClick={async () => { await navigator.clipboard.writeText(props.shareUrl); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
        {copied ? "Copied ✓" : "Copy link"}
      </button>
      <Link href={`/app/documents/${props.id}/edit`} className="btn-ghost">Edit</Link>
      <Link href={`/app/new?kind=${props.kind}&from=${props.id}`} className="btn-ghost">Duplicate</Link>
      {props.kind === "quote" && (
        <>
          <button className="btn-primary" disabled={pending} onClick={() => start(() => convertToInvoice(props.id))}>Convert to invoice</button>
          <select className="input w-auto" value={props.status} disabled={pending}
            onChange={(e) => start(() => setQuoteStatus(props.id, e.target.value as "sent" | "accepted" | "rejected"))}>
            <option value="sent">Sent</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option>
          </select>
        </>
      )}
      {props.kind === "invoice" && (
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Job:
          <select className="input w-auto" value={props.jobStatus} disabled={pending} onChange={(e) => start(() => setJobStatus(props.id, e.target.value))}>
            {JOBS.map((j) => <option key={j} value={j} className="capitalize">{j}</option>)}
          </select>
        </label>
      )}
      {props.canDelete && (
        <button className="btn-danger ml-auto" disabled={pending}
          onClick={() => { if (confirm(`Delete ${label} ${props.number}? This cannot be undone.`)) start(() => deleteDocument(props.id)); }}>
          Delete
        </button>
      )}
    </div>
  );
}

export function PaymentForm({ documentId, balance }: { documentId: string; balance: number }) {
  const [state, action, pending] = useActionState(recordPayment, undefined);
  if (balance <= 0) return null;
  return (
    <form action={action} className="no-print card mx-auto mb-6 flex max-w-4xl flex-wrap items-end gap-3 p-4">
      <input type="hidden" name="documentId" value={documentId} />
      <div>
        <label className="label">Record payment (₹)</label>
        <input key={balance} className="input w-36" name="amount" type="number" step="0.01" min="0.01" max={balance} defaultValue={balance} />
      </div>
      <div>
        <label className="label">Mode</label>
        <select className="input w-32" name="method"><option value="upi">UPI</option><option value="cash">Cash</option><option value="bank">Bank</option><option value="card">Card</option><option value="cheque">Cheque</option></select>
      </div>
      <div className="min-w-40 flex-1">
        <label className="label">Note</label>
        <input className="input" name="note" placeholder="Advance / UTR no." />
      </div>
      <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save payment"}</button>
      {state?.error && <p className="w-full text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="w-full text-sm text-emerald-700">{state.ok}</p>}
    </form>
  );
}
