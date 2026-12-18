import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { balanceOf, listDocs } from "@/lib/data";
import { DocList } from "@/components/doc-list";
import { PageHeader } from "@/components/ui";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Quotes" };

export default async function Quotes() {
  const { org } = await requireUser();
  const docs = await listDocs(org.id, "quote");
  return (
    <>
      <PageHeader
        title="Quotes"
        sub="Send on WhatsApp, convert to invoice in one tap."
        actions={
          <Button asChild>
            <Link href="/app/new?kind=quote">
              <Plus /> New quote
            </Link>
          </Button>
        }
      />
      <DocList docs={docs.map(slim)} kind="quote" />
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
