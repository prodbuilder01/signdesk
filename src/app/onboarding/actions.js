"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { seedRateCard } from "@/lib/data";
import { ONBOARDING_DONE, SERVICES } from "@/lib/seed";
import { stateFromGstin } from "@/lib/pricing";

const str = (v) => (typeof v === "string" ? v.trim() : "");
const MAX_LOGO_BYTES = 300_000; // data URL after client-side resize is typically 10–60 KB

async function advance(org, to, patch = {}, next = `/onboarding?step=${to}`) {
  const db = await getDb();
  await db
    .update(schema.orgs)
    .set({ ...patch, onboardingStep: Math.max(org.onboardingStep, to) })
    .where(eq(schema.orgs.id, org.id));
  revalidatePath("/", "layout");
  redirect(next);
}

/** Step 1 — business name + logo. */
export async function saveIdentity(_, fd) {
  const { org } = await requireUser();
  const name = str(fd.get("name"));
  if (name.length < 2) return { error: "Enter your business name" };
  if (name.length > 80) return { error: "That name is a bit long — keep it under 80 characters" };
  const logo = str(fd.get("logo"));
  const patch = { name };
  if (logo === "remove") patch.logo = null;
  else if (logo) {
    if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(logo)) return { error: "Logo must be a PNG, JPG or WebP image" };
    if (logo.length > MAX_LOGO_BYTES) return { error: "Logo is too large — try a smaller image" };
    patch.logo = logo;
  }
  await advance(org, 2, patch);
}

/** Step 2 — GST, state, address, phone. */
export async function saveBusiness(_, fd) {
  const { org } = await requireUser();
  const registered = fd.get("registered") === "yes";
  const gstin = registered ? str(fd.get("gstin")).toUpperCase() : "";
  if (registered && !stateFromGstin(gstin))
    return { error: "That GSTIN doesn't look right — 15 characters, starting with your state code (e.g. 36…)." };
  const phone = str(fd.get("phone"));
  if (phone && phone.replace(/\D/g, "").length < 10) return { error: "Enter a 10-digit phone number" };
  await advance(org, 3, {
    gstin: gstin || null,
    stateCode: stateFromGstin(gstin) ?? (str(fd.get("stateCode")) || org.stateCode),
    address: str(fd.get("address")) || null,
    phone: phone || null,
  });
}

/** Step 3 — services → (re)build starter rate card while nothing has been billed yet. */
export async function saveServices(_, fd) {
  const { org } = await requireUser();
  const picked = fd.getAll("services").map(String).filter((s) => SERVICES.some((x) => x.id === s));
  if (!picked.length) return { error: "Pick at least one thing your shop does" };
  const db = await getDb();
  const changed = JSON.stringify([...picked].sort()) !== JSON.stringify([...(org.services ?? [])].sort());
  const existing = await db.select({ name: schema.products.name }).from(schema.products).where(eq(schema.products.orgId, org.id));
  const docs = await db.select({ id: schema.documents.id }).from(schema.documents).where(eq(schema.documents.orgId, org.id)).limit(1);
  if ((changed || !existing.length) && !docs.length) {
    // Nothing billed yet: rebuild the starter rate card for the chosen services.
    await db.delete(schema.products).where(eq(schema.products.orgId, org.id));
    await seedRateCard(org.id, picked);
  } else {
    // Keep the owner's edited rates; just add any starter items they don't have yet.
    await seedRateCard(org.id, picked, new Set(existing.map((p) => p.name)));
  }
  await advance(org, 4, { services: picked });
}

/** Step 4 — walk-in / dealer / cost rates. */
export async function saveRates(_, fd) {
  const { org } = await requireUser();
  const db = await getDb();
  for (const id of fd.getAll("id").map(String)) {
    const n = (k) => {
      const s = str(fd.get(`${k}_${id}`));
      if (s === "") return null;
      const v = Number(s);
      return Number.isFinite(v) && v >= 0 ? v : null;
    };
    const on = fd.get(`on_${id}`) === "on";
    const retail = n("retail");
    if (on && retail == null) return { error: "Every item you keep needs a walk-in rate (or untick it)" };
    await db
      .update(schema.products)
      .set({ ...(retail != null && { rateRetail: retail }), rateDealer: n("dealer"), cost: n("cost"), active: on })
      .where(and(eq(schema.products.id, id), eq(schema.products.orgId, org.id)));
  }
  await advance(org, 5);
}

/** "Skip for now" on optional steps (prices, payments): keep defaults and move on. */
export async function skipStep(step) {
  const { org } = await requireUser();
  if (step === 4) await advance(org, 5);
  if (step === 5) await advance(org, ONBOARDING_DONE, {}, "/app?welcome=1");
}

/** Step 5 — how you get paid. Finishes onboarding. */
export async function savePayments(_, fd) {
  const { org } = await requireUser();
  const upi = str(fd.get("upiId"));
  if (upi && !/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi)) return { error: "UPI ID should look like shopname@okhdfcbank" };
  await advance(
    org,
    ONBOARDING_DONE,
    {
      upiId: upi || null,
      bankDetails: str(fd.get("bankDetails")) || null,
      terms: str(fd.get("terms")) || org.terms,
      invoicePrefix: str(fd.get("invoicePrefix")) || org.invoicePrefix,
      quotePrefix: str(fd.get("quotePrefix")) || org.quotePrefix,
    },
    "/app?welcome=1",
  );
}
