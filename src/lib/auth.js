import "server-only";
import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, ne } from "drizzle-orm";
import { getDb, schema } from "@/db";

const scrypt = promisify(_scrypt);
const COOKIE = "pf_session";
const SESSION_DAYS = 30;

export const newId = (prefix = "") => prefix + randomBytes(12).toString("base64url");

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
  const [saltHex, keyHex] = stored.split(":");
  if (!saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(keyHex, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}

export const sha = (s) => createHash("sha256").update(s).digest("hex");

export async function createSession(userId) {
  const db = await getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db.insert(schema.sessions).values({ id: sha(token), userId, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(schema.sessions).where(eq(schema.sessions.id, sha(token)));
  }
  jar.delete(COOKIE);
}

export async function getCurrentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const rows = await db
    .select({ user: schema.users, org: schema.orgs })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.users.id, schema.sessions.userId))
    .innerJoin(schema.orgs, eq(schema.orgs.id, schema.users.orgId))
    .where(and(eq(schema.sessions.id, sha(token)), gt(schema.sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0] ?? null;
}

/** Use in every /app page and server action. */
export async function requireUser() {
  const s = await getCurrentUser();
  if (!s) redirect("/login");
  return s;
}

/** Hash of the current browser's session token (null when logged out). */
export async function currentSessionId() {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? sha(token) : null;
}

/** Sign a user out everywhere — optionally keeping one session (the current browser). */
export async function revokeSessions(userId, { except } = {}) {
  const db = await getDb();
  await db
    .delete(schema.sessions)
    .where(except ? and(eq(schema.sessions.userId, userId), ne(schema.sessions.id, except)) : eq(schema.sessions.userId, userId));
}
