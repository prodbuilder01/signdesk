import Link from "next/link";
import { Ban } from "lucide-react";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { balanceOf, getDoc } from "@/lib/data";
import { baseUrl } from "@/lib/url";
import { DocSheet } from "@/components/doc-sheet";
import { DocActions, PaymentForm, PaymentList } from "@/components/doc-actions";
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
          className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:text-foreground md:min-h-8"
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
            className={d.totals.marginPct < 20 ? "font-medium text-red-600 dark:text-red-300" : "font-medium text-emerald-700 dark:text-emerald-300"}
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
        paid={Number(d.paid)}
        canDelete={user.role === "owner"}
      />
      {d.status === "cancelled" && (
        <div role="status" className="no-print mx-auto mb-6 flex max-w-4xl items-start gap-3 rounded-xl border bg-muted/50 p-4 text-sm">
          <Ban className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <p>
            <span className="font-medium">Cancelled on {fmtDate(d.cancelledAt)}.</span>{" "}
            {d.cancelReason ? `Reason: ${d.cancelReason}. ` : ""}It keeps its number but doesn&apos;t count in sales or dues.
          </p>
        </div>
      )}
      {d.kind === "invoice" && d.status !== "cancelled" && <PaymentForm documentId={d.id} balance={balance} />}
      <DocSheet org={org} doc={d} />
      <PaymentList
        canRemove={user.role === "owner"}
        payments={pays.map((p) => ({ id: p.id, amount: Number(p.amount), method: p.method, note: p.note, dateLabel: fmtDate(p.date) }))}
      />
    </>
  );
}
