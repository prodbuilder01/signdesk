import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

import { newId } from "./auth";
import { STARTER_RATE_CARD, categoriesFor } from "./seed";
import { financialYear, formatDocNumber } from "./fy";

export function toProduct(r) {
  const opt = (n) => (n == null ? undefined : Number(n));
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

export async function listProducts(orgId, includeInactive = false) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.products)
    .where(
      includeInactive
        ? eq(schema.products.orgId, orgId)
        : and(eq(schema.products.orgId, orgId), eq(schema.products.active, true)),
    )
    .orderBy(asc(schema.products.sort), asc(schema.products.name));
  return rows;
}

/**
 * Insert starter items for the chosen services. With `skipNames`, only items
 * whose name isn't already in the rate card are added (a "top-up").
 */
export async function seedRateCard(orgId, services, skipNames) {
  const db = await getDb();
  const cats = services ? categoriesFor(services) : null;
  const items = STARTER_RATE_CARD.map((s, i) => ({ s, i })).filter(
    ({ s }) => (!cats || cats.has(s.category)) && !skipNames?.has(s.name),
  );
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

/**
 * Atomically reserve the next document number for an org.
 * The counter restarts at 0001 on 1 April (Indian financial year); a NULL stored year
 * means "numbers issued before FY tracking existed" and continues the current count.
 */
export async function nextNumber(org, kind, date = new Date()) {
  const db = await getDb();
  const fy = financialYear(date);
  const isQuote = kind === "quote";
  const col = isQuote ? schema.orgs.nextQuote : schema.orgs.nextInvoice;
  const fyCol = isQuote ? schema.orgs.quoteFy : schema.orgs.invoiceFy;
  const next = sql`CASE WHEN ${fyCol} = ${fy} OR ${fyCol} IS NULL THEN ${col} + 1 ELSE 2 END`;
  const [row] = await db
    .update(schema.orgs)
    .set(isQuote ? { nextQuote: next, quoteFy: fy } : { nextInvoice: next, invoiceFy: fy })
    .where(eq(schema.orgs.id, org.id))
    .returning({ n: col });
  const n = Number(row.n) - 1;
  return formatDocNumber(isQuote ? org.quotePrefix : org.invoicePrefix, fy, n);
}

export async function listDocs(orgId, kind) {
  const db = await getDb();
  return db
    .select()
    .from(schema.documents)
    .where(and(eq(schema.documents.orgId, orgId), eq(schema.documents.kind, kind)))
    .orderBy(desc(schema.documents.createdAt))
    .limit(500);
}

export async function getDoc(orgId, id) {
  const db = await getDb();
  const [d] = await db
    .select()
    .from(schema.documents)
    .where(and(eq(schema.documents.orgId, orgId), eq(schema.documents.id, id)))
    .limit(1);
  return d ?? null;
}

export async function listCustomers(orgId) {
  const db = await getDb();
  return db
    .select()
    .from(schema.customers)
    .where(eq(schema.customers.orgId, orgId))
    .orderBy(asc(schema.customers.name));
}

export const isCancelled = (d) => d.status === "cancelled" || !!d.cancelledAt;

export function balanceOf(d) {
  if (isCancelled(d)) return 0;
  return Math.max(0, Math.round((d.totals.total - Number(d.paid)) * 100) / 100);
}
