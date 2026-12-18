import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { balanceOf, getDoc } from "@/lib/data";
import { baseUrl } from "@/lib/url";
import { DocSheet } from "@/components/doc-sheet";
import { DocActions, PaymentForm } from "@/components/doc-actions";
import { ArrowLeft } from "lucide-react";
import { Money, StatusBadge, fmtDate } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Document" };

export default async function DocPage({ params }) {
  const { org, user } = await requireUser();
  const { id } = await params;
  const d = await getDoc(org.id, id);
  if (!d) notFound();
  const db = await getDb();
  const pays =
    d.kind === "invoice"
      ? await db
          .select()
          .from(schema.payments)
          .where(eq(schema.payments.documentId, d.id))
          .orderBy(desc(schema.payments.date))
      : [];
  const balance = balanceOf(d);
  const source = d.sourceId ? await getDoc(org.id, d.sourceId) : null;

  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <Link
          href={d.kind === "quote" ? "/app/quotes" : "/app/invoices"}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {d.kind === "quote" ? "Quotes" : "Invoices"}
        </Link>
        <h1 className="text-xl font-semibold">{d.number}</h1>
        <StatusBadge status={d.status} />
        {source && (
          <Badge asChild variant="outline">
            <Link href={`/app/documents/${source.id}`}>from quote {source.number}</Link>
          </Badge>
        )}
        <span className="ml-auto rounded-lg border bg-card px-2.5 py-1 text-sm text-muted-foreground">
          Margin{" "}
          <Money
            value={d.totals.margin}
            className={d.totals.marginPct < 20 ? "font-medium text-red-600" : "font-medium text-emerald-700"}
          />{" "}
          ({d.totals.marginPct}%)
        </span>
      </div>
      <DocActions
        id={d.id}
        kind={d.kind}
        status={d.status}
        jobStatus={d.jobStatus}
        shareUrl={`${await baseUrl()}/q/${d.shareToken}`}
        phone={d.customer.phone}
        customerName={d.customer.name}
        number={d.number}
        total={d.totals.total}
        balance={balance}
        shopName={org.name}
        canDelete={user.role === "owner" && !(d.kind === "invoice" && Number(d.paid) > 0)}
      />
      {d.kind === "invoice" && <PaymentForm documentId={d.id} balance={balance} />}
      <DocSheet org={org} doc={d} />
      {pays.length > 0 && (
        <Card className="no-print mx-auto mt-6 max-w-4xl">
          <CardHeader>
            <CardTitle>Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y text-sm">
              {pays.map((p) => (
                <li key={p.id} className="flex justify-between py-2">
                  <span>
                    {fmtDate(p.date)} · <span className="uppercase">{p.method}</span>
                    {p.note ? ` · ${p.note}` : ""}
                  </span>
                  <Money value={Number(p.amount)} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
}
