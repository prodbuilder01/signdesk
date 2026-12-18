import "server-only";

/**
 * Send a transactional email.
 * Production: set RESEND_API_KEY and EMAIL_FROM (e.g. "PrintFlow <hello@printflow.in>").
 * Without them (local dev) the email is printed to the server console instead.
 */
export async function sendEmail({ to, subject, text, html }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`\n[email:dev] To: ${to}\n[email:dev] Subject: ${subject}\n${text}\n`);
    return { dev: true };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, text, html }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("[email] send failed", res.status, body.slice(0, 300));
    throw new Error("Email could not be sent");
  }
  return { ok: true };
}
