"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { JOB_STATUSES, type CustomerSnapshot } from "@/db/schema";
import { createSession, destroySession, hashPassword, newId, requireUser, verifyPassword } from "@/lib/auth";
import { getDoc, listProducts, nextNumber, toProduct } from "@/lib/data";
import { DIM_UNITS, PRICING_MODES, TIERS, priceDocument, stateFromGstin } from "@/lib/pricing";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");
const optNum = (v: FormDataEntryValue | null) => {
  const s = str(v);
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

// ---------------- Auth ----------------

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = z
    .object({
      shop: z.string().min(2, "Enter your shop name"),
      name: z.string().min(2, "Enter your name"),
      email: z.string().email("Enter a valid email").toLowerCase(),
      password: z.string().min(8, "Password must be at least 8 characters"),
      stateCode: z.string().length(2),
    })
    .safeParse({ shop: str(fd.get("shop")), name: str(fd.get("name")), email: str(fd.get("email")), password: str(fd.get("password")), stateCode: str(fd.get("stateCode")) || "36" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const db = await getDb();
  const exists = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, v.email)).limit(1);
  if (exists.length) return { error: "An account with this email already exists. Log in instead." };
  const orgId = newId("o_");
  const userId = newId("u_");
  await db.insert(schema.orgs).values({
    id: orgId,
    name: v.shop,
    stateCode: v.stateCode,
    email: v.email,
    planRenewsAt: new Date(Date.now() + 14 * 864e5),
    terms: "1. 50% advance required to start the job.\n2. Goods once delivered will not be taken back.\n3. Delivery dates are estimates and depend on artwork approval.",
  });
  await db.insert(schema.users).values({ id: userId, orgId, email: v.email, name: v.name, passwordHash: await hashPassword(v.password) });
  await createSession(userId);
  redirect("/onboarding");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd.get("email")).toLowerCase();
  const password = str(fd.get("password"));
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (!u || !(await verifyPassword(password, u.passwordHash))) return { error: "Wrong email or password" };
  await createSession(u.id);
  redirect("/app");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

// ---------------- Settings ----------------

export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  const { org } = await requireUser();
  const gstin = str(fd.get("gstin")).toUpperCase() || null;
  if (gstin && !stateFromGstin(gstin)) return { error: "GSTIN looks invalid (15 characters, starts with state code)" };
  const db = await getDb();
  await db
    .update(schema.orgs)
    .set({
      name: str(fd.get("name")) || org.name,
      gstin,
      stateCode: stateFromGstin(gstin) ?? (str(fd.get("stateCode")) || org.stateCode),
      address: str(fd.get("address")) || null,
      phone: str(fd.get("phone")) || null,
      email: str(fd.get("email")) || null,
      upiId: str(fd.get("upiId")) || null,
      bankDetails: str(fd.get("bankDetails")) || null,
      terms: str(fd.get("terms")) || null,
      quotePrefix: str(fd.get("quotePrefix")) || "QT",
      invoicePrefix: str(fd.get("invoicePrefix")) || "INV",
    })
    .where(eq(schema.orgs.id, org.id));
  revalidatePath("/app", "layout");
  return { ok: "Settings saved" };
}

// ---------------- Rate card ----------------

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  const { org } = await requireUser();
  const mode = str(fd.get("mode"));
  if (!PRICING_MODES.includes(mode as never)) return { error: "Choose how this item is charged" };
  const name = str(fd.get("name"));
  if (!name) return { error: "Name is required" };
  const retail = optNum(fd.get("rateRetail"));
  if (retail == null || retail < 0) return { error: "Walk-in rate is required" };
  const values = {
    name,
    category: str(fd.get("category")) || "General",
    mode: mode as (typeof PRICING_MODES)[number],
    unitLabel: str(fd.get("unitLabel")) || null,
    rateRetail: retail,
    rateDealer: optNum(fd.get("rateDealer")),
    rateCorporate: optNum(fd.get("rateCorporate")),
    cost: optNum(fd.get("cost")),
    roundTo: optNum(fd.get("roundTo")),
    minArea: optNum(fd.get("minArea")),
    minCharge: optNum(fd.get("minCharge")),
    hsn: str(fd.get("hsn")) || null,
    gstRate: optNum(fd.get("gstRate")) ?? 18,
    machine: str(fd.get("machine")) || null,
    material: str(fd.get("material")) || null,
    quality: str(fd.get("quality")) || null,
    isAddon: fd.get("isAddon") === "on",
  };
  const db = await getDb();
  const id = str(fd.get("id"));
  if (id) {
    await db.update(schema.products).set(values).where(and(eq(schema.products.id, id), eq(schema.products.orgId, org.id)));
  } else {
    await db.insert(schema.products).values({ ...values, id: newId("p_"), orgId: org.id, sort: 999 });
  }
  revalidatePath("/app/rate-card");
  return { ok: `Saved “${name}”` };
}

export async function toggleProduct(id: string, active: boolean) {
  const { org } = await requireUser();
  const db = await getDb();
  await db.update(schema.products).set({ active }).where(and(eq(schema.products.id, id), eq(schema.products.orgId, org.id)));
  revalidatePath("/app/rate-card");
}

// ---------------- Customers ----------------

export async function saveCustomer(_: FormState, fd: FormData): Promise<FormState> {
  const { org } = await requireUser();
  const name = str(fd.get("name"));
  if (!name) return { error: "Customer name is required" };
  const tier = str(fd.get("tier"));
  const gstin = str(fd.get("gstin")).toUpperCase() || null;
  if (gstin && !stateFromGstin(gstin)) return { error: "GSTIN looks invalid" };
  const values = {
    name,
    phone: str(fd.get("phone")) || null,
    email: str(fd.get("email")) || null,
    gstin,
    stateCode: stateFromGstin(gstin) ?? (str(fd.get("stateCode")) || null),
    address: str(fd.get("address")) || null,
    tier: (TIERS.includes(tier as never) ? tier : "retail") as (typeof TIERS)[number],
    discountPct: Math.min(100, Math.max(0, optNum(fd.get("discountPct")) ?? 0)),
  };
  const db = await getDb();
  const id = str(fd.get("id"));
  if (id) await db.update(schema.customers).set(values).where(and(eq(schema.customers.id, id), eq(schema.customers.orgId, org.id)));
  else await db.insert(schema.customers).values({ ...values, id: newId("c_"), orgId: org.id });
  revalidatePath("/app/customers");
  return { ok: `Saved ${name}` };
}

// ---------------- Quotes & invoices ----------------

const lineSchema = z.object({
  productId: z.string().min(1),
  description: z.string().max(500).optional(),
  width: z.number().nonnegative().optional(),
  height: z.number().nonnegative().optional(),
  unit: z.enum(DIM_UNITS).optional(),
  qty: z.number().nonnegative().optional(),
  measure: z.number().nonnegative().optional(),
  addonIds: z.array(z.string()).max(10).optional(),
  rateOverride: z.number().nonnegative().optional(),
  discountPct: z.number().min(0).max(100).optional(),
});

const docSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(["quote", "invoice"]),
  customerId: z.string().optional(),
  customer: z.object({
    name: z.string().min(1, "Customer name is required"),
    phone: z.string().optional().nullable(),
    gstin: z.string().optional().nullable(),
    address: z.string().optional().nullable(),
    stateCode: z.string().optional().nullable(),
    tier: z.enum(TIERS),
    discountPct: z.number().min(0).max(100).optional(),
  }),
  placeOfSupply: z.string().length(2),
  inputs: z.array(lineSchema).min(1, "Add at least one item"),
  extraDiscount: z.number().nonnegative().default(0),
  notes: z.string().max(2000).optional(),
  dueDays: z.number().int().min(0).max(365).optional(),
  saveCustomer: z.boolean().optional(),
});
export type DocPayload = z.input<typeof docSchema>;

export async function saveDocument(payload: DocPayload): Promise<{ error?: string; id?: string }> {
  const { org } = await requireUser();
  const parsed = docSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const db = await getDb();
  const catalog = (await listProducts(org.id, true)).map(toProduct);
  const ctx = {
    tier: v.customer.tier,
    customerDiscountPct: v.customer.discountPct ?? 0,
    intraState: v.placeOfSupply === org.stateCode,
  };
  const { lines, totals } = priceDocument(v.inputs, catalog, ctx, v.extraDiscount);
  const bad = lines.find((l) => l.error);
  if (bad) return { error: `${bad.title}: ${bad.error}` };

  let customerId = v.customerId || null;
  const snap: CustomerSnapshot = { ...v.customer, gstin: v.customer.gstin?.toUpperCase() || null };
  if (!customerId && v.saveCustomer) {
    customerId = newId("c_");
    await db.insert(schema.customers).values({
      id: customerId,
      orgId: org.id,
      name: snap.name,
      phone: snap.phone || null,
      gstin: snap.gstin || null,
      stateCode: snap.stateCode || null,
      address: snap.address || null,
      tier: snap.tier,
      discountPct: snap.discountPct ?? 0,
    });
  }
  snap.id = customerId ?? undefined;

  const common = {
    customerId,
    customer: snap,
    placeOfSupply: v.placeOfSupply,
    inputs: v.inputs,
    lines,
    totals,
    extraDiscount: v.extraDiscount,
    notes: v.notes || null,
    dueDate: v.dueDays != null ? new Date(Date.now() + v.dueDays * 864e5) : null,
  };

  if (v.id) {
    const existing = await getDoc(org.id, v.id);
    if (!existing) return { error: "Document not found" };
    if (existing.kind === "invoice" && Number(existing.paid) > totals.total)
      return { error: "Total cannot be less than the amount already paid" };
    await db.update(schema.documents).set({ ...common, status: statusFor(existing.kind, totals.total, Number(existing.paid), existing.status) }).where(eq(schema.documents.id, v.id));
    revalidatePath("/app", "layout");
    return { id: v.id };
  }
  const id = newId("d_");
  await db.insert(schema.documents).values({
    ...common,
    id,
    orgId: org.id,
    kind: v.kind,
    number: await nextNumber(org, v.kind),
    shareToken: randomBytes(16).toString("base64url"),
    status: v.kind === "quote" ? "sent" : "unpaid",
  });
  revalidatePath("/app", "layout");
  return { id };
}

function statusFor(kind: string, total: number, paid: number, current: string) {
  if (kind === "quote") return current;
  if (paid <= 0) return "unpaid";
  return paid + 0.005 >= total ? "paid" : "partial";
}

export async function convertToInvoice(quoteId: string) {
  const { org } = await requireUser();
  const q = await getDoc(org.id, quoteId);
  if (!q || q.kind !== "quote") throw new Error("Quote not found");
  const db = await getDb();
  const id = newId("d_");
  await db.insert(schema.documents).values({
    ...q,
    id,
    kind: "invoice",
    number: await nextNumber(org, "invoice"),
    shareToken: randomBytes(16).toString("base64url"),
    status: "unpaid",
    paid: 0,
    sourceId: q.id,
    date: new Date(),
    createdAt: new Date(),
  });
  await db.update(schema.documents).set({ status: "accepted" }).where(eq(schema.documents.id, q.id));
  revalidatePath("/app", "layout");
  redirect(`/app/documents/${id}`);
}

export async function setQuoteStatus(id: string, status: "sent" | "accepted" | "rejected") {
  const { org } = await requireUser();
  const db = await getDb();
  await db.update(schema.documents).set({ status }).where(and(eq(schema.documents.id, id), eq(schema.documents.orgId, org.id), eq(schema.documents.kind, "quote")));
  revalidatePath("/app", "layout");
}

export async function setJobStatus(id: string, jobStatus: string) {
  const { org } = await requireUser();
  if (!JOB_STATUSES.includes(jobStatus as never)) return;
  const db = await getDb();
  await db.update(schema.documents).set({ jobStatus: jobStatus as (typeof JOB_STATUSES)[number] }).where(and(eq(schema.documents.id, id), eq(schema.documents.orgId, org.id)));
  revalidatePath("/app", "layout");
}

export async function recordPayment(_: FormState, fd: FormData): Promise<FormState> {
  const { org } = await requireUser();
  const docId = str(fd.get("documentId"));
  const amount = optNum(fd.get("amount"));
  if (!amount || amount <= 0) return { error: "Enter an amount" };
  const d = await getDoc(org.id, docId);
  if (!d || d.kind !== "invoice") return { error: "Invoice not found" };
  const paid = Math.round((Number(d.paid) + amount) * 100) / 100;
  if (paid > d.totals.total + 0.005) return { error: `Only ₹${(d.totals.total - Number(d.paid)).toFixed(2)} is due` };
  const db = await getDb();
  await db.insert(schema.payments).values({
    id: newId("pay_"),
    orgId: org.id,
    documentId: docId,
    amount,
    method: str(fd.get("method")) || "upi",
    note: str(fd.get("note")) || null,
  });
  await db.update(schema.documents).set({ paid, status: statusFor("invoice", d.totals.total, paid, d.status) }).where(eq(schema.documents.id, docId));
  revalidatePath("/app", "layout");
  return { ok: "Payment recorded" };
}

export async function deleteDocument(id: string) {
  const { org, user } = await requireUser();
  if (user.role !== "owner") throw new Error("Only the owner can delete");
  const d = await getDoc(org.id, id);
  if (!d) return;
  if (d.kind === "invoice" && Number(d.paid) > 0) throw new Error("Cannot delete an invoice with payments");
  const db = await getDb();
  await db.delete(schema.documents).where(eq(schema.documents.id, id));
  revalidatePath("/app", "layout");
  redirect(d.kind === "quote" ? "/app/quotes" : "/app/invoices");
}
