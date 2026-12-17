import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { balanceOf, listDocs } from "@/lib/data";
import { DocList } from "@/components/doc-list";
import { Money, PageHeader } from "@/components/ui";

export const metadata = { title: "Invoices" };

export default async function Invoices() {
  const { org } = await requireUser();
  const docs = await listDocs(org.id, "invoice");
  const due = docs.reduce((s, d) => s + balanceOf(d), 0);
  return (
    <>
      <PageHeader title="Invoices" sub={docs.length ? undefined : "GST-ready invoices with UPI QR."} actions={<Link href="/app/new?kind=invoice" className="btn-primary">+ New invoice</Link>} />
      {due > 0 && <p className="mb-4 text-sm text-slate-600">Total outstanding: <Money value={due} className="font-semibold text-amber-700" /></p>}
      <DocList docs={docs} kind="invoice" />
    </>
  );
}
