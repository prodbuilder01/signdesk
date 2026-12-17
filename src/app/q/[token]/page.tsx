import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { DocSheet } from "@/components/doc-sheet";
import { PrintButton } from "@/components/print-button";

async function load(token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const db = await getDb();
  const [row] = await db
    .select({ doc: schema.documents, org: schema.orgs })
    .from(schema.documents)
    .innerJoin(schema.orgs, eq(schema.orgs.id, schema.documents.orgId))
    .where(eq(schema.documents.shareToken, token))
    .limit(1);
  return row ?? null;
}

export async function generateMetadata({ params }: PageProps<"/q/[token]">): Promise<Metadata> {
  const r = await load((await params).token);
  return {
    title: r ? `${r.doc.kind === "quote" ? "Quotation" : "Invoice"} ${r.doc.number} — ${r.org.name}` : "Not found",
    robots: { index: false, follow: false },
  };
}

export default async function PublicDoc({ params }: PageProps<"/q/[token]">) {
  const r = await load((await params).token);
  if (!r) notFound();
  return (
    <main className="px-3 py-6 sm:py-10">
      <div className="no-print mx-auto mb-4 flex max-w-4xl justify-end"><PrintButton /></div>
      <DocSheet org={r.org} doc={r.doc} />
      <p className="no-print mt-6 text-center text-xs text-slate-400">
        Made with <Link href="/" className="underline">PrintFlow</Link> — billing for print & signage shops
      </p>
    </main>
  );
}
