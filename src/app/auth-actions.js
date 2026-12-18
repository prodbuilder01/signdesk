"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb, schema } from "@/db";
import {
  createSession,
  currentSessionId,
  hashPassword,
  requireUser,
  revokeSessions,
  sha,
  verifyPassword,
} from "@/lib/auth";
import { clientIp, hit, minutesLeft } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

const str = (v) => (typeof v === "string" ? v.trim() : "");
const HOUR = 60 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;
const SENT = "If an account exists for that email, we've sent a link to reset your password. It works for 30 minutes.";

async function origin() {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function checkNewPassword(pw, confirm) {
  if (pw.length < 8) return { field: "password", error: "Use at least 8 characters." };
  if (pw.length > 200) return { field: "password", error: "That password is too long." };
  if (pw !== confirm) return { field: "confirm", error: "The two passwords don't match." };
  return null;
}

/** Step 1 — email a reset link. Always answers the same way so it can't be used to find accounts. */
export async function requestPasswordReset(_, fd) {
  const email = str(fd.get("email")).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { field: "email", error: "Enter the email you signed up with." };

  const ip = await clientIp();
  const [byIp, byEmail] = await Promise.all([
    hit(`reset:ip:${ip}`, { limit: 10, windowMs: HOUR }),
    hit(`reset:email:${email}`, { limit: 3, windowMs: HOUR }),
  ]);
  // `hit` has already counted this request, so "over the limit" means count > limit.
  if (byIp.count > 10 || byEmail.count > 3) {
    const wait = Math.max(byIp.count > 10 ? byIp.retryAfterMs : 0, byEmail.count > 3 ? byEmail.retryAfterMs : 0) || HOUR;
    return { error: `Too many reset requests. Try again in ${minutesLeft(wait)} minutes.` };
  }

  const db = await getDb();
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await db.insert(schema.passwordResets).values({
      id: sha(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + RESET_TTL_MS),
    });
    const link = `${await origin()}/reset-password?token=${token}`;
    try {
      await sendEmail({
        to: email,
        subject: "Reset your PrintFlow password",
        text: `Hi ${user.name},\n\nUse this link to set a new PrintFlow password. It works for 30 minutes:\n${link}\n\nIf you didn't ask for this, you can ignore this email — your password stays the same.`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Use this link to set a new PrintFlow password. It works for 30 minutes:</p><p><a href="${link}">Reset my password</a></p><p>If you didn't ask for this, you can ignore this email — your password stays the same.</p>`,
      });
    } catch {
      return { error: "We couldn't send the email right now. Please try again in a few minutes." };
    }
  }
  return { ok: SENT };
}

/** Is a reset token usable? Used by the reset page before showing the form. */
export async function resetTokenValid(token) {
  if (!token || !/^[A-Za-z0-9_-]{20,100}$/.test(token)) return false;
  const db = await getDb();
  const [row] = await db
    .select({ id: schema.passwordResets.id })
    .from(schema.passwordResets)
    .where(
      and(
        eq(schema.passwordResets.id, sha(token)),
        isNull(schema.passwordResets.usedAt),
        gt(schema.passwordResets.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return !!row;
}

/** Step 2 — set the new password, sign out everywhere, sign in here. */
export async function resetPassword(_, fd) {
  const token = str(fd.get("token"));
  const pw = typeof fd.get("password") === "string" ? fd.get("password") : "";
  const confirm = typeof fd.get("confirm") === "string" ? fd.get("confirm") : "";
  const bad = checkNewPassword(pw, confirm);
  if (bad) return bad;

  const db = await getDb();
  const [row] = await db
    .select()
    .from(schema.passwordResets)
    .where(
      and(
        eq(schema.passwordResets.id, sha(token)),
        isNull(schema.passwordResets.usedAt),
        gt(schema.passwordResets.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (!row) return { expired: true, error: "This reset link has expired or was already used." };

  await db.update(schema.passwordResets).set({ usedAt: new Date() }).where(eq(schema.passwordResets.id, row.id));
  await db.update(schema.users).set({ passwordHash: await hashPassword(pw) }).where(eq(schema.users.id, row.userId));
  await revokeSessions(row.userId);
  await createSession(row.userId);
  redirect("/app");
}

/** Settings — change password while logged in. Other devices are signed out. */
export async function changePassword(_, fd) {
  const { user } = await requireUser();
  const current = typeof fd.get("current") === "string" ? fd.get("current") : "";
  const pw = typeof fd.get("password") === "string" ? fd.get("password") : "";
  const confirm = typeof fd.get("confirm") === "string" ? fd.get("confirm") : "";

  const limited = await hit(`pwchange:${user.id}`, { limit: 5, windowMs: 15 * 60 * 1000 });
  if (limited.count > 5) return { error: `Too many attempts. Try again in ${minutesLeft(limited.retryAfterMs)} minutes.` };

  if (!(await verifyPassword(current, user.passwordHash)))
    return { field: "current", error: "Your current password isn't right." };
  const bad = checkNewPassword(pw, confirm);
  if (bad) return bad;
  if (pw === current) return { field: "password", error: "Choose a password different from your current one." };

  const db = await getDb();
  await db.update(schema.users).set({ passwordHash: await hashPassword(pw) }).where(eq(schema.users.id, user.id));
  await revokeSessions(user.id, { except: await currentSessionId() });
  return { ok: "Password changed. You've been signed out on other devices." };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
