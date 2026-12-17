"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { seedRateCard } from "@/lib/data";
import { SERVICES } from "@/lib/seed";
import { stateFromGstin } from "@/lib/pricing";

export type StepState = { error?: string } | undefined;
const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v.trim() : "");

async function advance(orgId: string, current: number, to: number, patch: Partial<typeof schema.orgs.$inferInsert> = {}) {
  const db = await getDb();
  await db.update(schema.orgs).set({ ...patch, onboardingStep: Math.max(current, to) }).where(eq(schema.orgs.id, orgId));
  redirect(`/onboarding?step=${to}`);
}

export async function saveBusiness(_: StepState, fd: FormData): Promise<StepState> {
  const { org } = await requireUser();
  const name = str(fd.get("name"));
  if (name.length < 2) return { error: "Enter your shop name" };
  const gstin = str(fd.get("gstin")).toUpperCase() || null;
  if (gstin && !stateFromGstin(gstin)) return { error: "That GSTIN doesn't look right — it should be 15 characters and start with your state code (e.g. 36…). Leave it blank if you don't have one." };
  const phone = str(fd.get("phone"));
  if (phone && phone.replace(/\D/g, "").length < 10) return { error: "Enter a 10-digit phone number" };
  await advance(org.id, org.onboardingStep, 2, {
    name,
    gstin,
    stateCode: stateFromGstin(gstin) ?? (str(fd.get("stateCode")) || org.stateCode),
    address: str(fd.get("address")) || null,
    phone: phone || null,
  });
}

export async function saveServices(_: StepState, fd: FormData): Promise<StepState> {
  const { org } = await requireUser();
  const picked = fd.getAll("services").map(String).filter((s) => SERVICES.some((x) => x.id === s));
  if (!picked.length) return { error: "Pick at least one thing your shop does" };
  const db = await getDb();
  const changed = JSON.stringify([...picked].sort()) !== JSON.stringify([...(org.services ?? [])].sort());
  const existing = await db.select({ id: schema.products.id }).from(schema.products).where(eq(schema.products.orgId, org.id)).limit(1);
  if (changed || !existing.length) {
    const docs = await db.select({ id: schema.documents.id }).from(schema.documents).where(eq(schema.documents.orgId, org.id)).limit(1);
    if (!docs.length) {
      // Still setting up: rebuild the starter rate card for the chosen services.
      await db.delete(schema.products).where(eq(schema.products.orgId, org.id));
      await seedRateCard(org.id, picked);
    }
  }
  await advance(org.id, org.onboardingStep, 3, { services: picked });
}

export async function saveRates(_: StepState, fd: FormData): Promise<StepState> {
  const { org } = await requireUser();
  const db = await getDb();
  const ids = fd.getAll("id").map(String);
  for (const id of ids) {
    const n = (k: string) => {
      const s = str(fd.get(`${k}_${id}`));
      if (s === "") return null;
      const v = Number(s);
      return Number.isFinite(v) && v >= 0 ? v : null;
    };
    const retail = n("retail");
    if (retail == null) return { error: "Every item needs a walk-in rate (or untick it to hide it)" };
    await db
      .update(schema.products)
      .set({ rateRetail: retail, rateDealer: n("dealer"), cost: n("cost"), active: fd.get(`on_${id}`) === "on" })
      .where(and(eq(schema.products.id, id), eq(schema.products.orgId, org.id)));
  }
  await advance(org.id, org.onboardingStep, 4);
}

export async function savePayments(_: StepState, fd: FormData): Promise<StepState> {
  const { org } = await requireUser();
  const upi = str(fd.get("upiId"));
  if (upi && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) return { error: "UPI ID should look like shopname@okhdfcbank" };
  await advance(org.id, org.onboardingStep, 5, {
    upiId: upi || null,
    bankDetails: str(fd.get("bankDetails")) || null,
    terms: str(fd.get("terms")) || null,
    invoicePrefix: str(fd.get("invoicePrefix")) || "INV",
    quotePrefix: str(fd.get("quotePrefix")) || "QT",
  });
}
