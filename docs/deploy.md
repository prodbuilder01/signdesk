# Deploying PrintFlow

Stack in production: **Vercel** (site + app) · **Neon** (Postgres) · **Resend** (email). All three have free tiers that cover the first few hundred shops.

The database tables are created automatically the first time the app connects — there is no separate migration step.

---

## 1. Put the code on GitHub (5 min)

1. Create a **private** repository on github.com, e.g. `printflow`.
2. In this folder:
   ```bash
   git remote add origin https://github.com/<you>/printflow.git
   git push -u origin main
   ```

## 2. Create the database — Neon (5 min)

Easiest: do it from inside Vercel in step 3 (Storage → Neon → Create), which adds `DATABASE_URL` for you.

Or directly at neon.tech:
1. New project → region **Asia Pacific (Singapore)** — closest to India.
2. Copy the **pooled** connection string (`postgresql://…-pooler…/neondb?sslmode=require`). That is `DATABASE_URL`.

## 3. Create the Vercel project (10 min)

1. vercel.com → **Add New → Project** → import the GitHub repo. Framework is detected as Next.js; leave build settings as they are.
2. **Settings → Functions → Region:** Mumbai (`bom1`) — same side of the world as Neon Singapore and your customers.
3. **Environment Variables** (Production + Preview):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | from step 2 (skip if you added Neon through Vercel Storage) |
   | `APP_URL` | `https://printflow.in` (or the `*.vercel.app` URL until the domain is connected) |
   | `NEXT_PUBLIC_SITE_URL` | same as `APP_URL` |
   | `SUPPORT_WHATSAPP` | your number, digits only, e.g. `9198…` |
   | `RESEND_API_KEY`, `EMAIL_FROM` | from step 4 (can be added later) |

4. **Deploy.** If `DATABASE_URL` is missing the app shows an error page saying so instead of losing data.

## 4. Email — Resend (15 min + DNS wait)

1. resend.com → add domain `printflow.in` → add the DNS records it shows (at your domain registrar or in Vercel DNS).
2. Create an API key → set `RESEND_API_KEY`, and `EMAIL_FROM="PrintFlow <hello@printflow.in>"`.
3. Redeploy. Until this is done, password-reset links only appear in **Vercel → Logs**.

## 5. Domain (10 min + DNS wait)

Vercel → Project → **Settings → Domains** → add `printflow.in` and `www.printflow.in`, follow the DNS instructions. Then update `APP_URL` / `NEXT_PUBLIC_SITE_URL` and redeploy.

## 6. Check it works (10 min)

On the live URL:
- [ ] Home page and /pricing load
- [ ] Sign up a new shop → setup flow → rate card has starter items
- [ ] Make a quote → convert to invoice → record a payment → WhatsApp share link opens the public invoice
- [ ] Forgot password → email arrives (or link is in Vercel logs) → reset works
- [ ] Phone: open the app on your own phone, bottom tabs show

## Later: Razorpay

Online subscription payment needs a Razorpay account with KYC done (2–3 days). Until then the Billing page's **Upgrade** button opens WhatsApp to `SUPPORT_WHATSAPP` and you switch the shop's plan by hand.

## Local development

```bash
nvm use 22
npm install
npm run dev     # http://localhost:3000, data in ./.data (no setup needed)
npm test
```
