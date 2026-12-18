import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { balanceOf, listDocs } from "@/lib/data";
import { DocList } from "@/components/doc-list";
import { Money, PageHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Invoices" };

export default async function Invoices() {
  const { org } = await requireUser();
  const docs = await listDocs(org.id, "invoice");
  const due = docs.reduce((s, d) => s + balanceOf(d), 0);
  const billed = docs.reduce((s, d) => s + d.totals.total, 0);
  return (
    <>
      <PageHeader
        title="Invoices"
        sub="GST-ready invoices with UPI QR."
        actions={
          <Button asChild>
            <Link href="/app/new?kind=invoice">
              <Plus /> New invoice
            </Link>
          </Button>
        }
      />
      {docs.length > 0 && (
        <div className="mb-4 grid grid-cols-2 gap-3 sm:max-w-md">
          <div className="rounded-xl border bg-card p-3">
            <p className="text-xs text-muted-foreground">Total billed</p>
            <Money value={billed} className="text-lg font-semibold" />
          </div>
          <div className="rounded-xl border bg-card p-3">
            <p className="text-xs text-muted-foreground">Outstanding</p>
            <Money value={due} className="text-lg font-semibold text-amber-700 dark:text-amber-300" />
          </div>
        </div>
      )}
      <DocList docs={docs.map(slim)} kind="invoice" />
    </>
  );
}

function slim(d) {
  return {
    id: d.id,
    number: d.number,
    customer: { name: d.customer.name, tier: d.customer.tier },
    date: d.date,
    status: d.status,
    jobStatus: d.jobStatus,
    total: d.totals.total,
    balance: balanceOf(d),
  };
}
