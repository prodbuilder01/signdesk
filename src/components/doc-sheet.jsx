import QRCode from "qrcode";

import { amountInWords, formatINR, stateName } from "@/lib/pricing";
import { balanceOf } from "@/lib/data";
import { fmtDate } from "./ui";

export function upiLink(org, d, amount) {
  if (!org.upiId) return null;
  const p = new URLSearchParams({ pa: org.upiId, pn: org.name, am: amount.toFixed(2), cu: "INR", tn: `${d.number}` });
  return `upi://pay?${p.toString()}`;
}

/** Printable A4 quote / tax invoice. Server component. */
export async function DocSheet({ org, doc }) {
  const isInvoice = doc.kind === "invoice";
  const intra = doc.placeOfSupply === org.stateCode;
  const t = doc.totals;
  const withGst = t.withGst !== false; // older documents have no flag → they had GST
  const due = isInvoice ? balanceOf(doc) : t.total;
  const cancelled = doc.status === "cancelled";
  const upi = due > 0 && !cancelled ? upiLink(org, doc, due) : null;
  const qr = upi ? await QRCode.toString(upi, { type: "svg", margin: 0, width: 120 }) : null;
  const hsnSet = withGst ? new Set(doc.lines.flatMap((l) => l.components.map((c) => c.hsn).filter(Boolean))) : new Set();

  return (
    <article className="theme-light print-sheet relative mx-auto max-w-4xl rounded-xl border bg-white p-6 text-[13px] leading-relaxed text-neutral-900 shadow-sm sm:p-10">
      {cancelled && (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="-rotate-12 rounded-lg border-4 border-red-600/40 px-6 py-2 text-5xl font-black tracking-widest text-red-600/40 uppercase sm:text-7xl">
            Cancelled
          </span>
        </div>
      )}
      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-neutral-200 pb-5">
        <div className="flex items-start gap-4">
          {org.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={org.logo} alt={`${org.name} logo`} className="size-16 shrink-0 object-contain" />
          )}
          <div>
            <h2 className="text-xl font-bold">{org.name}</h2>
            {org.address && <p className="whitespace-pre-line text-neutral-600">{org.address}</p>}
            <p className="text-neutral-600">{[org.phone, org.email].filter(Boolean).join(" · ")}</p>
            {withGst && org.gstin && <p className="font-medium">GSTIN: {org.gstin}</p>}
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold uppercase tracking-wide text-primary">
            {isInvoice ? (withGst && org.gstin ? "Tax Invoice" : "Invoice") : "Quotation"}
            {cancelled && " — Cancelled"}
          </p>
          <p className="font-medium">{doc.number}</p>
          <p className="text-neutral-600">Date: {fmtDate(doc.date)}</p>
          {isInvoice && doc.dueDate && <p className="text-neutral-600">Due: {fmtDate(doc.dueDate)}</p>}
          {!isInvoice && <p className="text-neutral-600">Valid for 15 days</p>}
        </div>
      </header>

      <section className="grid gap-4 border-b border-neutral-200 py-4 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Bill to</p>
          <p className="font-semibold">{doc.customer.name}</p>
          {doc.customer.address && <p className="whitespace-pre-line text-neutral-600">{doc.customer.address}</p>}
          {doc.customer.phone && <p className="text-neutral-600">{doc.customer.phone}</p>}
          {doc.customer.gstin && <p className="font-medium">GSTIN: {doc.customer.gstin}</p>}
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Place of supply</p>
          <p>
            {doc.placeOfSupply} – {stateName(doc.placeOfSupply)}
          </p>
        </div>
      </section>

      <div className="overflow-x-auto">
        <table className="mt-4 w-full min-w-[560px]">
          <thead className="border-b border-neutral-300 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="py-2 pr-2">#</th>
              <th className="py-2 pr-2">Item</th>
              {hsnSet.size > 0 && <th className="py-2 pr-2">HSN/SAC</th>}
              <th className="py-2 pr-2 text-right">Qty</th>
              <th className="py-2 pr-2 text-right">Rate</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((l, i) =>
              l.components.map((c, j) => (
                <tr key={`${i}-${j}`} className={j === l.components.length - 1 ? "border-b border-neutral-100" : ""}>
                  <td className="py-1.5 pr-2 align-top text-muted-foreground">{j === 0 ? i + 1 : ""}</td>
                  <td className="py-1.5 pr-2 align-top">
                    {j === 0 ? (
                      <>
                        <span className="font-medium">{c.name}</span>
                        {l.sizeLabel && (
                          <span className="text-muted-foreground">
                            {" "}
                            · {l.sizeLabel} × {l.qty} pc{l.qty === 1 ? "" : "s"}
                          </span>
                        )}
                        {l.description && <div className="text-xs text-muted-foreground">{l.description}</div>}
                      </>
                    ) : (
                      <span className="pl-3 text-neutral-600">+ {c.name}</span>
                    )}
                  </td>
                  {hsnSet.size > 0 && <td className="py-1.5 pr-2 align-top text-muted-foreground">{c.hsn}</td>}
                  <td className="py-1.5 pr-2 text-right align-top tabular-nums">
                    {c.quantity} {c.unitLabel}
                  </td>
                  <td className="py-1.5 pr-2 text-right align-top tabular-nums">
                    {c.minChargeApplied ? "min" : formatINR(c.rate)}
                  </td>
                  <td className="py-1.5 text-right align-top tabular-nums">{formatINR(c.amount)}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>

      <section className="mt-4 grid gap-6 sm:grid-cols-[1fr_280px]">
        <div className="space-y-3 text-neutral-600">
          <p>
            <span className="text-xs uppercase tracking-wide text-muted-foreground">Amount in words</span>
            <br />
            <span className="font-medium text-neutral-900">{amountInWords(t.total)}</span>
          </p>
          {doc.notes && <p className="whitespace-pre-line">{doc.notes}</p>}
          {withGst && t.taxByRate.length > 0 && (
            <table className="text-xs">
              <thead>
                <tr className="text-muted-foreground">
                  <th className="pr-4 text-left">GST %</th>
                  <th className="pr-4 text-right">Taxable</th>
                  <th className="text-right">Tax</th>
                </tr>
              </thead>
              <tbody>
                {t.taxByRate.map((r) => (
                  <tr key={r.rate}>
                    <td className="pr-4">{r.rate}%</td>
                    <td className="pr-4 text-right tabular-nums">{formatINR(r.taxable)}</td>
                    <td className="text-right tabular-nums">{formatINR(r.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <dl className="space-y-1">
          <Line label="Subtotal" v={t.subtotal} />
          {t.lineDiscounts > 0 && <Line label="Discount" v={-t.lineDiscounts} />}
          {t.extraDiscount > 0 && <Line label="Extra discount" v={-t.extraDiscount} />}
          {withGst && <Line label="Taxable value" v={t.taxable} />}
          {withGst &&
            (intra ? (
              <>
                <Line label="CGST" v={t.cgst} />
                <Line label="SGST" v={t.sgst} />
              </>
            ) : (
              <Line label="IGST" v={t.igst} />
            ))}
          {t.roundOff !== 0 && <Line label="Round off" v={t.roundOff} />}
          <div className="flex justify-between border-t border-neutral-300 pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatINR(t.total)}</dd>
          </div>
          {isInvoice && Number(doc.paid) > 0 && (
            <>
              <Line label="Paid" v={-Number(doc.paid)} />
              <div className="flex justify-between font-semibold">
                <dt>Balance due</dt>
                <dd className="tabular-nums">{formatINR(due)}</dd>
              </div>
            </>
          )}
        </dl>
      </section>

      <footer className="mt-6 grid gap-6 border-t border-neutral-200 pt-5 sm:grid-cols-[1fr_auto]">
        <div className="space-y-2 text-xs text-neutral-600">
          {org.bankDetails && (
            <p className="whitespace-pre-line">
              <b className="text-neutral-900">Bank:</b> {org.bankDetails}
            </p>
          )}
          {org.terms && (
            <p className="whitespace-pre-line">
              <b className="text-neutral-900">Terms:</b>
              {"\n"}
              {org.terms}
            </p>
          )}
        </div>
        {qr && upi && (
          <a href={upi} className="flex flex-col items-center gap-1 text-center text-xs text-neutral-600">
            <span className="h-[120px] w-[120px]" dangerouslySetInnerHTML={{ __html: qr }} />
            Scan to pay {formatINR(due)} via UPI
            <span className="text-xs text-muted-foreground">{org.upiId}</span>
          </a>
        )}
      </footer>
      <p className="mt-6 text-right text-xs text-muted-foreground">
        For {org.name}
        <br />
        <br />
        Authorised signatory
      </p>
    </article>
  );
}

function Line({ label, v }) {
  return (
    <div className="flex justify-between">
      <dt className="text-neutral-600">{label}</dt>
      <dd className="tabular-nums">{formatINR(v)}</dd>
    </div>
  );
}
