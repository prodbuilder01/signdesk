import "server-only";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { evaluateWindow } from "./rate-limit-math";

export { evaluateWindow };

/** How many tries are left / when the window resets, without counting a new attempt. */
export async function check(key, { limit, windowMs }) {
  const db = await getDb();
  const [row] = await db.select().from(schema.rateLimits).where(eq(schema.rateLimits.key, key)).limit(1);
  return evaluateWindow(row, Date.now(), { limit, windowMs });
}

/** Count one attempt against `key` (fixed window). Returns the state after counting. */
export async function hit(key, { limit, windowMs }) {
  const db = await getDb();
  const now = Date.now();
  const [row] = await db.select().from(schema.rateLimits).where(eq(schema.rateLimits.key, key)).limit(1);
  const state = evaluateWindow(row, now, { limit, windowMs });
  const count = state.expired ? 1 : state.count + 1;
  const windowStart = state.expired ? new Date(now) : new Date(row.windowStart);
  await db
    .insert(schema.rateLimits)
    .values({ key, count, windowStart })
    .onConflictDoUpdate({ target: schema.rateLimits.key, set: { count, windowStart } });
  return evaluateWindow({ count, windowStart }, now, { limit, windowMs });
}

export async function reset(key) {
  const db = await getDb();
  await db.delete(schema.rateLimits).where(eq(schema.rateLimits.key, key));
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

export const minutesLeft = (ms) => Math.max(1, Math.ceil(ms / 60000));
