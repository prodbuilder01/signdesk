"use server";

import { requireUser } from "@/lib/auth";
import { balanceOf, isCancelled, listCustomers, listDocs, listProducts } from "@/lib/data";

/**
 * Everything the ⌘K search can find, for the signed-in shop only, slimmed to what a result row shows.
 * Fetched when the search opens; matching happens in the browser so typing is instant.
 */
export async function searchIndex() {
  const { org } = await requireUser();
  const [quotes, invoices, customers, products] = await Promise.all([
    listDocs(org.id, "quote"),
    listDocs(org.id, "invoice"),
    listCustomers(org.id),
    listProducts(org.id, true),
  ]);
  const doc = (d) => ({
    id: d.id,
    kind: d.kind,
    number: d.number,
    customer: d.customer?.name ?? "",
    phone: d.customer?.phone ?? "",
    items: (d.lines ?? [])
      .flatMap((l) => [l.title, l.description, ...(l.components ?? []).map((c) => c.name)])
      .filter(Boolean)
      .join(" "),
    total: d.totals?.total ?? 0,
    balance: balanceOf(d),
    paid: Number(d.paid) > 0,
    status: isCancelled(d) ? "cancelled" : d.status,
    jobStatus: d.jobStatus,
    date: d.date,
  });
  return {
    docs: [...quotes, ...invoices].map(doc).sort((a, b) => new Date(b.date) - new Date(a.date)),
    customers: customers.map((c) => ({ id: c.id, name: c.name, phone: c.phone ?? "", gstin: c.gstin ?? "", tier: c.tier })),
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      detail: [p.machine, p.material, p.quality].filter(Boolean).join(" · "),
      active: p.active,
    })),
  };
}
