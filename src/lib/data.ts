import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Org, ProductRow } from "@/db/schema";
import type { Product } from "./pricing";
import { newId } from "./auth";
import { STARTER_RATE_CARD, categoriesFor } from "./seed";

export function toProduct(r: ProductRow): Product {
  const opt = (n: number | null) => (n == null ? undefined : Number(n));
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    mode: r.mode,
    unitLabel: r.unitLabel ?? undefined,
    rates: { retail: Number(r.rateRetail), dealer: opt(r.rateDealer), corporate: opt(r.rateCorporate) },
    cost: opt(r.cost),
    roundTo: opt(r.roundTo),
    minArea: opt(r.minArea),
    minCharge: opt(r.minCharge),
    hsn: r.hsn ?? undefined,
    gstRate: Number(r.gstRate),
    machine: r.machine ?? undefined,
    material: r.material ?? undefined,
    quality: r.quality ?? undefined,
  };
}

export async function listProducts(orgId: string, includeInactive = false) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.products)
    .where(includeInactive ? eq(schema.products.orgId, orgId) : and(eq(schema.products.orgId, orgId), eq(schema.products.active, true)))
    .orderBy(asc(schema.products.sort), asc(schema.products.name));
  return rows;
}

export async function seedRateCard(orgId: string, services?: string[]) {
  const db = await getDb();
  const cats = services ? categoriesFor(services) : null;
  const items = STARTER_RATE_CARD.map((s, i) => ({ s, i })).filter(({ s }) => !cats || cats.has(s.category));
  if (!items.length) return;
  await db.insert(schema.products).values(
    items.map(({ s, i }) => ({
      id: newId("p_"),
      orgId,
      name: s.name,
      category: s.category,
      mode: s.mode,
      unitLabel: s.unitLabel,
      rateRetail: s.retail,
      rateDealer: s.dealer,
      rateCorporate: s.corporate,
      cost: s.cost,
      roundTo: s.roundTo,
      minArea: s.minArea,
      minCharge: s.minCharge,
      hsn: s.hsn,
      gstRate: s.gst ?? 18,
      machine: s.machine,
      material: s.material,
      quality: s.quality,
      isAddon: s.addon ?? false,
      sort: i,
    })),
  );
}

/** Atomically reserve the next document number for an org. */
export async function nextNumber(org: Org, kind: "quote" | "invoice") {
  const db = await getDb();
  const col = kind === "quote" ? schema.orgs.nextQuote : schema.orgs.nextInvoice;
  const [row] = await db
    .update(schema.orgs)
    .set(kind === "quote" ? { nextQuote: sql`${col} + 1` } : { nextInvoice: sql`${col} + 1` })
    .where(eq(schema.orgs.id, org.id))
    .returning({ n: col });
  const n = Number(row.n) - 1;
  const prefix = kind === "quote" ? org.quotePrefix : org.invoicePrefix;
  // Indian financial year, e.g. 2026-27
  const d = new Date();
  const fy = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${prefix}/${String(fy).slice(2)}-${String(fy + 1).slice(2)}/${String(n).padStart(4, "0")}`;
}

export async function listDocs(orgId: string, kind: "quote" | "invoice") {
  const db = await getDb();
  return db
    .select()
    .from(schema.documents)
    .where(and(eq(schema.documents.orgId, orgId), eq(schema.documents.kind, kind)))
    .orderBy(desc(schema.documents.createdAt))
    .limit(500);
}

export async function getDoc(orgId: string, id: string) {
  const db = await getDb();
  const [d] = await db
    .select()
    .from(schema.documents)
    .where(and(eq(schema.documents.orgId, orgId), eq(schema.documents.id, id)))
    .limit(1);
  return d ?? null;
}

export async function listCustomers(orgId: string) {
  const db = await getDb();
  return db.select().from(schema.customers).where(eq(schema.customers.orgId, orgId)).orderBy(asc(schema.customers.name));
}

export function balanceOf(d: { kind: string; totals: { total: number }; paid: number }) {
  return Math.max(0, Math.round((d.totals.total - Number(d.paid)) * 100) / 100);
}
