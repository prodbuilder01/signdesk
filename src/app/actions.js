"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { JOB_STATUSES } from "@/db/schema";
import { createSession, destroySession, hashPassword, newId, requireUser, verifyPassword } from "@/lib/auth";
import { canCreateInvoice } from "@/lib/plan";
import { getDoc, isCancelled, listProducts, nextNumber, toProduct } from "@/lib/data";
import { DIM_UNITS, MAX_ROUND_OFF, PRICING_MODES, TIERS, priceDocument, stateFromGstin } from "@/lib/pricing";

const PAYMENT_METHODS = ["upi", "cash", "bank", "card", "cheque"];
const str = (v) => (typeof v === "string" ? v.trim() : "");
const optNum = (v) => {
  const s = str(v);
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

// ---------------- Auth ----------------

export async function signup(_, fd) {
  const parsed = z
    .object({
      shop: z.string().min(2, "Enter your shop name"),
      name: z.string().min(2, "Enter your name"),
      email: z.string().email("Enter a valid email").toLowerCase(),
      password: z.string().min(8, "Password must be at least 8 characters"),
      stateCode: z.string().length(2),
    })
    .safeParse({
      shop: str(fd.get("shop")),
      name: str(fd.get("name")),
      email: str(fd.get("email")),
      password: str(fd.get("password")),
      stateCode: str(fd.get("stateCode")) || "36",
    });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const v = parsed.data;
  const db = await getDb();
  const exists = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, v.email))
    .limit(1);
  if (exists.length) return { error: "An account with this email already exists. Log in instead." };
  const orgId = newId("o_");
  const userId = newId("u_");
  await db.insert(schema.orgs).values({
    id: orgId,
    name: v.shop,
    stateCode: v.stateCode,
    email: v.email,
    planRenewsAt: new Date(Date.now() + 14 * 864e5),
    onboardingV2: true,
    terms:
      "1. 50% advance required to start the job.\n2. Goods once delivered will not be taken back.\n3. Delivery dates are estimates and depend on artwork approval.",
  });
  await db
    .insert(schema.users)
    .values({ id: userId, orgId, email: v.email, name: v.name, passwordHash: await hashPassword(v.password) });
  await createSession(userId);
  redirect("/onboarding");
}

export async function login(_, fd) {
  const email = str(fd.get("email")).toLowerCase();
  const password = str(fd.get("password"));
  // Login throttling: 5 failed tries per email and 20 per IP in 15 minutes.
  const { check, hit, reset, clientIp, minutesLeft } = await import("@/lib/rate-limit");
  const LOGIN_WINDOW = { windowMs: 15 * 60 * 1000 };
  const ip = await clientIp();
  const [byEmail, byIp] = await Promise.all([
    check(`login:email:${email}`, { ...LOGIN_WINDOW, limit: 5 }),
    check(`login:ip:${ip}`, { ...LOGIN_WINDOW, limit: 20 }),
  ]);
  if (byEmail.blocked || byIp.blocked)
    return { error: `Too many attempts. Try again in ${minutesLeft(Math.max(byEmail.retryAfterMs, byIp.retryAfterMs))} minutes.` };
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (!u || !(await verifyPassword(password, u.passwordHash))) {
    const [e] = await Promise.all([
      hit(`login:email:${email}`, { ...LOGIN_WINDOW, limit: 5 }),
      hit(`login:ip:${ip}`, { ...LOGIN_WINDOW, limit: 20 }),
    ]);
    if (e.blocked) return { error: `Too many attempts. Try again in ${minutesLeft(e.retryAfterMs)} minutes.` };
    return { error: e.remaining <= 2 ? `Wrong email or password. ${e.remaining} ${e.remaining === 1 ? "try" : "tries"} left before a 15-minute pause.` : "Wrong email or password" };
  }
  await reset(`login:email:${email}`);
  await createSession(u.id);
  redirect("/app");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

// ---------------- Settings ----------------

export async function saveSettings(_, fd) {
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

export async function saveProduct(_, fd) {
  const { org } = await requireUser();
  const mode = str(fd.get("mode"));
  if (!PRICING_MODES.includes(mode)) return { error: "Choose how this item is charged" };
  const name = str(fd.get("name"));
  if (!name) return { error: "Name is required" };
  const retail = optNum(fd.get("rateRetail"));
  if (retail == null || retail < 0) return { error: "Walk-in rate is required" };
  const values = {
    name,
    category: str(fd.get("category")) || "General",
    mode: mode,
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
    await db
      .update(schema.products)
      .set(values)
      .where(and(eq(schema.products.id, id), eq(schema.products.orgId, org.id)));
  } else {
    await db.insert(schema.products).values({ ...values, id: newId("p_"), orgId: org.id, sort: 999 });
  }
  revalidatePath("/app/rate-card");
  return { ok: `Saved “${name}”` };
}

export async function toggleProduct(id, active) {
  const { org } = await requireUser();
  const db = await getDb();
  await db
    .update(schema.products)
    .set({ active })
    .where(and(eq(schema.products.id, id), eq(schema.products.orgId, org.id)));
  revalidatePath("/app/rate-card");
}

// ---------------- Customers ----------------

export async function saveCustomer(_, fd) {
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
    tier: TIERS.includes(tier) ? tier : "retail",
    discountPct: Math.min(100, Math.max(0, optNum(fd.get("discountPct")) ?? 0)),
  };
  const db = await getDb();
  const id = str(fd.get("id"));
  if (id)
    await db
      .update(schema.customers)
      .set(values)
      .where(and(eq(schema.customers.id, id), eq(schema.customers.orgId, org.id)));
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
  withGst: z.boolean().default(true),
  advance: z
    .object({ amount: z.number().nonnegative(), method: z.enum(PAYMENT_METHODS).default("upi"), note: z.string().max(200).optional() })
    .optional(),
  rounding: z
    .object({
      mode: z.enum(["auto", "down", "up", "custom"]),
      value: z.number().nonnegative().optional(),
      step: z.number().positive().optional(),
    })
    .optional(),
});

export async function saveDocument(payload) {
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
    withGst: v.withGst,
  };
  const { lines, totals } = priceDocument(v.inputs, catalog, ctx, v.extraDiscount, v.rounding);
  const bad = lines.find((l) => l.error);
  if (bad) return { error: `${bad.title}: ${bad.error}` };
  if (totals.roundOffTooLarge)
    return { error: `Round-off can be at most ₹${MAX_ROUND_OFF} either way — use Extra discount for bigger reductions` };

  let customerId = v.customerId || null;
  const snap = { ...v.customer, gstin: v.customer.gstin?.toUpperCase() || null };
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
    if (isCancelled(existing)) return { error: "This invoice is cancelled and can't be edited. Duplicate it to make a new one." };
    if (existing.kind === "invoice" && Number(existing.paid) > totals.total)
      return { error: "Total cannot be less than the amount already paid" };
    await db
      .update(schema.documents)
      .set({ ...common, status: statusFor(existing.kind, totals.total, Number(existing.paid), existing.status) })
      .where(eq(schema.documents.id, v.id));
    revalidatePath("/app", "layout");
    return { id: v.id };
  }
  if (v.kind === "invoice") {
    const allowed = await canCreateInvoice(org);
    if (!allowed.ok) return { error: allowed.message, upgrade: true };
  }
  const advance = v.kind === "invoice" && v.advance?.amount > 0 ? round2(v.advance.amount) : 0;
  if (advance > totals.total + 0.005) return { error: `Advance can't be more than the total (₹${totals.total})` };
  const id = newId("d_");
  await db.insert(schema.documents).values({
    ...common,
    id,
    orgId: org.id,
    kind: v.kind,
    number: await nextNumber(org, v.kind),
    shareToken: randomBytes(16).toString("base64url"),
    status: v.kind === "quote" ? "sent" : statusFor("invoice", totals.total, advance, "unpaid"),
    paid: advance,
  });
  if (advance > 0) {
    await db.insert(schema.payments).values({
      id: newId("pay_"),
      orgId: org.id,
      documentId: id,
      amount: advance,
      method: v.advance.method,
      note: v.advance.note || "Advance",
    });
  }
  revalidatePath("/app", "layout");
  return { id };
}

function statusFor(kind, total, paid, current) {
  if (kind === "quote") return current;
  if (paid <= 0) return "unpaid";
  return paid + 0.005 >= total ? "paid" : "partial";
}

export async function convertToInvoice(quoteId) {
  const { org } = await requireUser();
  const q = await getDoc(org.id, quoteId);
  if (!q || q.kind !== "quote") return { error: "Quote not found" };
  const allowed = await canCreateInvoice(org);
  if (!allowed.ok) return { error: allowed.message, upgrade: true };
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

export async function setQuoteStatus(id, status) {
  const { org } = await requireUser();
  const db = await getDb();
  await db
    .update(schema.documents)
    .set({ status })
    .where(and(eq(schema.documents.id, id), eq(schema.documents.orgId, org.id), eq(schema.documents.kind, "quote")));
  revalidatePath("/app", "layout");
}

export async function setJobStatus(id, jobStatus) {
  const { org } = await requireUser();
  if (!JOB_STATUSES.includes(jobStatus)) return;
  const db = await getDb();
  await db
    .update(schema.documents)
    .set({ jobStatus: jobStatus })
    .where(and(eq(schema.documents.id, id), eq(schema.documents.orgId, org.id)));
  revalidatePath("/app", "layout");
}

export async function recordPayment(_, fd) {
  const { org } = await requireUser();
  const docId = str(fd.get("documentId"));
  const amount = optNum(fd.get("amount"));
  if (!amount || amount <= 0) return { error: "Enter an amount" };
  const d = await getDoc(org.id, docId);
  if (!d || d.kind !== "invoice") return { error: "Invoice not found" };
  if (isCancelled(d)) return { error: "This invoice is cancelled" };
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
  await db
    .update(schema.documents)
    .set({ paid, status: statusFor("invoice", d.totals.total, paid, d.status) })
    .where(eq(schema.documents.id, docId));
  revalidatePath("/app", "layout");
  return { ok: "Payment recorded" };
}

export async function deleteDocument(id) {
  const { org, user } = await requireUser();
  if (user.role !== "owner") throw new Error("Only the owner can delete");
  const d = await getDoc(org.id, id);
  if (!d) return;
  // GST: issued invoice numbers must stay in sequence — invoices are cancelled, never deleted.
  if (d.kind === "invoice") throw new Error("Invoices can't be deleted — cancel it instead");
  const db = await getDb();
  await db.delete(schema.documents).where(eq(schema.documents.id, id));
  revalidatePath("/app", "layout");
  redirect(d.kind === "quote" ? "/app/quotes" : "/app/invoices");
}

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

/** Cancel an invoice: keeps its number (GST sequence), removes it from sales and dues. */
export async function cancelInvoice(id, reason) {
  const { org, user } = await requireUser();
  if (user.role !== "owner") return { error: "Only the owner can cancel invoices" };
  const d = await getDoc(org.id, id);
  if (!d || d.kind !== "invoice") return { error: "Invoice not found" };
  if (isCancelled(d)) return { error: "Already cancelled" };
  if (Number(d.paid) > 0) return { error: "Remove the payments on this invoice first (or refund them), then cancel it." };
  const db = await getDb();
  await db
    .update(schema.documents)
    .set({ status: "cancelled", cancelledAt: new Date(), cancelReason: String(reason ?? "").trim().slice(0, 300) || null })
    .where(and(eq(schema.documents.id, id), eq(schema.documents.orgId, org.id)));
  revalidatePath("/app", "layout");
  return { ok: `Invoice ${d.number} cancelled` };
}

/** Remove a wrongly recorded payment and recompute what's paid. */
export async function deletePayment(paymentId) {
  const { org, user } = await requireUser();
  if (user.role !== "owner") return { error: "Only the owner can remove payments" };
  const db = await getDb();
  const [p] = await db
    .select()
    .from(schema.payments)
    .where(and(eq(schema.payments.id, paymentId), eq(schema.payments.orgId, org.id)))
    .limit(1);
  if (!p) return { error: "Payment not found" };
  const d = await getDoc(org.id, p.documentId);
  if (!d) return { error: "Invoice not found" };
  await db.delete(schema.payments).where(eq(schema.payments.id, paymentId));
  const rest = await db.select({ amount: schema.payments.amount }).from(schema.payments).where(eq(schema.payments.documentId, d.id));
  const paid = round2(rest.reduce((s, r) => s + Number(r.amount), 0));
  await db
    .update(schema.documents)
    .set({ paid, status: isCancelled(d) ? "cancelled" : statusFor("invoice", d.totals.total, paid, d.status) })
    .where(eq(schema.documents.id, d.id));
  revalidatePath("/app", "layout");
  return { ok: `Removed payment of ₹${Number(p.amount).toFixed(2)}` };
}
