/**
 * Plans & limits. The trial is 14 days of Pro; after that a shop drops to the Free plan
 * (30 invoices a month) until it pays. A lapsed paid plan also falls back to Free.
 *
 * Pure helpers (no DB) are exported for tests; DB helpers import the database lazily.
 */

export const PLANS = ["free", "pro", "business"];

export const PLAN_LIMITS = {
  free: { invoicesPerMonth: 30, users: 1 },
  pro: { invoicesPerMonth: Infinity, users: 3 },
  business: { invoicesPerMonth: Infinity, users: Infinity },
};

export const PLAN_PRICES = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 499, yearly: 4999 },
  business: { monthly: 999, yearly: 9999 },
};

export const PLAN_NAMES = { free: "Free", pro: "Pro", business: "Business" };

const TZ = "Asia/Kolkata";

/** Whole days left until `end` (0 once it has passed). */
export function daysLeft(end, now = new Date()) {
  if (!end) return 0;
  return Math.max(0, Math.ceil((new Date(end).getTime() - now.getTime()) / 864e5));
}

/**
 * The plan a shop is actually on right now.
 * @returns {{ plan: "free"|"pro"|"business", trial: boolean, trialDaysLeft: number|null, renewsAt: Date|null }}
 */
export function effectivePlan(org, now = new Date()) {
  const end = org?.planRenewsAt ? new Date(org.planRenewsAt) : null;
  const active = !!end && end.getTime() > now.getTime();
  if (org?.plan === "trial") {
    return active
      ? { plan: "pro", trial: true, trialDaysLeft: daysLeft(end, now), renewsAt: end }
      : { plan: "free", trial: false, trialDaysLeft: null, renewsAt: null, trialEnded: true };
  }
  if ((org?.plan === "pro" || org?.plan === "business") && active) {
    return { plan: org.plan, trial: false, trialDaysLeft: null, renewsAt: end };
  }
  if (org?.plan === "pro" || org?.plan === "business") {
    return { plan: "free", trial: false, trialDaysLeft: null, renewsAt: null, lapsed: org.plan };
  }
  return { plan: "free", trial: false, trialDaysLeft: null, renewsAt: null };
}

/** Start of the current calendar month in India, as a UTC Date. */
export function monthStartIST(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  // IST is UTC+05:30 with no DST.
  return new Date(`${parts.year}-${parts.month}-01T00:00:00+05:30`);
}

export const monthNameIST = (now = new Date()) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: TZ, month: "long" }).format(now);

/** Pure decision used by canCreateInvoice (and tests). */
export function invoiceAllowance(org, used, now = new Date()) {
  const ep = effectivePlan(org, now);
  const limit = PLAN_LIMITS[ep.plan].invoicesPerMonth;
  const ok = used < limit;
  return {
    ok,
    used,
    limit,
    plan: ep.plan,
    trial: ep.trial,
    message: ok
      ? null
      : `You've used all ${limit} free invoices for ${monthNameIST(now)}. Upgrade to Pro for unlimited invoices.`,
  };
}

/** Non-cancelled invoices created this calendar month (IST). */
export async function invoicesThisMonth(orgId, now = new Date()) {
  const { and, eq, gte, isNull, sql } = await import("drizzle-orm");
  const { getDb, schema } = await import("@/db");
  const db = await getDb();
  const d = schema.documents;
  const [row] = await db
    .select({ n: sql`count(*)` })
    .from(d)
    .where(and(eq(d.orgId, orgId), eq(d.kind, "invoice"), isNull(d.cancelledAt), gte(d.createdAt, monthStartIST(now))));
  return Number(row?.n ?? 0);
}

/**
 * Call before creating an invoice.
 * @returns {Promise<{ok: boolean, used: number, limit: number, plan: string, trial: boolean, message: string|null}>}
 */
export async function canCreateInvoice(org, now = new Date()) {
  const used = await invoicesThisMonth(org.id, now);
  return invoiceAllowance(org, used, now);
}

/** Everything the billing page / sidebar needs, in one call. */
export async function billingSummary(org, now = new Date()) {
  const ep = effectivePlan(org, now);
  const used = await invoicesThisMonth(org.id, now);
  return {
    ...ep,
    used,
    limit: PLAN_LIMITS[ep.plan].invoicesPerMonth === Infinity ? null : PLAN_LIMITS[ep.plan].invoicesPerMonth,
    month: monthNameIST(now),
  };
}
