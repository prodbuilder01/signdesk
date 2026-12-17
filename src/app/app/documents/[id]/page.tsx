import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { balanceOf, getDoc } from "@/lib/data";
import { baseUrl } from "@/lib/url";
import { DocSheet } from "@/components/doc-sheet";
import { DocActions, PaymentForm } from "@/components/doc-actions";
import { Money, StatusBadge, fmtDate } from "@/components/ui";

export default async function DocPage({ params }: PageProps<"/app/documents/[id]">) {
  const { org, user } = await requireUser();
  const { id } = await params;
  const d = await getDoc(org.id, id);
  if (!d) notFound();
  const db = await getDb();
  const pays = d.kind === "invoice" ? await db.select().from(schema.payments).where(eq(schema.payments.documentId, d.id)).orderBy(desc(schema.payments.date)) : [];
  const balance = balanceOf(d);
  const source = d.sourceId ? await getDoc(org.id, d.sourceId) : null;

  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <Link href={d.kind === "quote" ? "/app/quotes" : "/app/invoices"} className="text-sm text-slate-500 hover:text-slate-800">← {d.kind === "quote" ? "Quotes" : "Invoices"}</Link>
        <h1 className="text-xl font-semibold">{d.number}</h1>
        <StatusBadge status={d.status} />
        {source && <Link href={`/app/documents/${source.id}`} className="text-xs text-brand-600">from quote {source.number}</Link>}
        <span className="ml-auto text-sm text-slate-500">Margin <Money value={d.totals.margin} /> ({d.totals.marginPct}%)</span>
      </div>
      <DocActions
        id={d.id} kind={d.kind} status={d.status} jobStatus={d.jobStatus}
        shareUrl={`${await baseUrl()}/q/${d.shareToken}`}
        phone={d.customer.phone} customerName={d.customer.name} number={d.number}
        total={d.totals.total} balance={balance} shopName={org.name}
        canDelete={user.role === "owner" && !(d.kind === "invoice" && Number(d.paid) > 0)}
      />
      {d.kind === "invoice" && <PaymentForm documentId={d.id} balance={balance} />}
      <DocSheet org={org} doc={d} />
      {pays.length > 0 && (
        <section className="no-print card mx-auto mt-6 max-w-4xl p-4">
          <h2 className="mb-2 font-medium">Payments</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {pays.map((p) => (
              <li key={p.id} className="flex justify-between py-2">
                <span>{fmtDate(p.date)} · <span className="uppercase">{p.method}</span>{p.note ? ` · ${p.note}` : ""}</span>
                <Money value={Number(p.amount)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
