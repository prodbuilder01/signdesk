import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listDocs } from "@/lib/data";
import { DocList } from "@/components/doc-list";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Quotes" };

export default async function Quotes() {
  const { org } = await requireUser();
  const docs = await listDocs(org.id, "quote");
  return (
    <>
      <PageHeader title="Quotes" sub="Send on WhatsApp, convert to invoice in one tap." actions={<Link href="/app/new?kind=quote" className="btn-primary">+ New quote</Link>} />
      <DocList docs={docs} kind="quote" />
    </>
  );
}
