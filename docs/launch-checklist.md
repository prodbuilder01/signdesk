# PrintFlow — Launch Checklist

Legend: **👤 Founder must do personally** (identity, money, legal, signatures — cannot be delegated to Claude/automation) · **🤖 Can be automated / done in code** · ⏱ typical time · ₹ cost.

> Verify every price and rule on the official site on the day you act — fees and KYC rules change.

---

## 0. Critical path (order matters)

```
Udyam registration (1 day) ─┬─> Business current account (3–7 days) ─┐
PAN/Aadhaar ready ──────────┘                                         ├─> Razorpay KYC & activation (2–10 days) ─> Live payments
Domain + Vercel Pro + legal pages live (1 day, parallel) ────────────┘
Play Store dev account + identity verification (2–7 days, parallel) ─> Closed test 14 days (personal acct) ─> Production
```

Start Udyam, bank account and Play Console on **Day 1** — they're the slowest.

---

## 1. Business & legal setup — 👤 founder

| # | Step | Who | ⏱ | ₹ | Notes |
|---|---|---|---|---|---|
| 1.1 | Decide entity: **sole proprietorship** (fastest, use existing shop or new trade name "PrintFlow") vs LLP/Pvt Ltd later | 👤 | — | 0 | Proprietorship is fine until ~₹25–50 L ARR or if you raise money. Can add PrintFlow as a second business line of your existing proprietorship. |
| 1.2 | **Udyam (MSME) registration** at udyamregistration.gov.in | 👤 (Aadhaar OTP) | 30 min | **Free** | Use NIC code for software/IT services (e.g. 62011 / 63112 — confirm on portal). Acts as business proof for bank & Razorpay. Beware paid look-alike sites. |
| 1.3 | Shop & Establishment / Gumasta licence (state-dependent) | 👤 | 1–7 days | ₹0–2,000 | Some banks ask for it; Udyam often suffices. |
| 1.4 | **Business current account** in trade name (proprietorship) | 👤 (in-branch/video KYC) | 3–7 days | ₹0–10,000 min balance (varies) | Options: your existing bank, or zero/low-balance current accounts from digital banks. Needed for Razorpay settlements in business name. |
| 1.5 | **GST registration for the SaaS** — decide | 👤 | 3–10 days if applying | Free | See 1.5 table below |
| 1.6 | Professional email: support@yourdomain | 👤 sign-up / 🤖 DNS records | 30 min | ₹0–150/mo | Zoho Mail (free/lite) or Google Workspace |
| 1.7 | Trademark search "PrintFlow" (class 9 & 42) on ipindia.gov.in; file if clear | 👤 | 1 hr search | ₹4,500/class (individual/MSME e-filing — verify) | Search before printing flyers. Name collision risk is real ("PrintFlow" is used by others globally). |
| 1.8 | CA for compliance (GST returns if registered, ITR) | 👤 | — | ₹500–2,000/mo | Your shop's existing CA can add this. |

### 1.5 GST for the SaaS — decision table

| Situation | Must register? | Recommendation |
|---|---|---|
| SaaS turnover < ₹20 L/yr (₹10 L in special-category states), intra- and inter-state B2B services | **No** — services threshold exemption applies (inter-state supply of *services* is exempt from compulsory registration under threshold) | Launch unregistered; price all-inclusive (₹499 flat); issue a simple bill of supply/receipt. **Confirm with your CA.** |
| Your existing signage proprietorship is **already GST-registered** and PrintFlow is run under the **same PAN/proprietorship** | **Yes, effectively** — GST registration is per PAN per state; PrintFlow income falls under the same GSTIN | Charge 18% GST (SAC **998314** / 997331 — confirm with CA), show "₹499 + GST", issue tax invoices. Customers who are GST-registered claim ITC. |
| Turnover crosses threshold or many customers want ITC | Yes | Register; switch pricing to "+GST" |
| Selling via Google Play in-app | Google handles GST on Play sales | Avoid in-app sales (see §5) |

⚠️ Most signage shops are GST-registered → if you run PrintFlow under your shop's proprietorship, you're already registered. Decide 1.1 and 1.5 **together with your CA**.

---

## 2. Infrastructure — mostly 🤖, account creation 👤

| # | Step | Who | ₹ | Notes |
|---|---|---|---|---|
| 2.1 | Buy domain (`.in` or `.com`; buy both if cheap) | 👤 (payment) | ₹800–1,200/yr each | Registrars: Cloudflare, GoDaddy, Hostinger, BigRock, or Vercel Domains. Enable auto-renew + registrar lock. |
| 2.2 | Create **Vercel** account, upgrade team to **Pro** | 👤 (sign-up + card) | ~$20/seat/mo | Hobby is non-commercial — paid SaaS must be on Pro. |
| 2.3 | Create **Neon** account + project, region **AWS ap-south-1 (Mumbai)** if available, else Singapore | 👤 sign-up / 🤖 config | Free → usage-based | Enable point-in-time restore on paid plan once you have paying users. |
| 2.4 | Connect GitHub repo → Vercel project; set env vars (DATABASE_URL, auth secret, Razorpay keys, email API key) | 🤖 | — | Separate Preview vs Production DB branches (Neon branching). |
| 2.5 | Add domain to Vercel, DNS (A/CNAME), HTTPS auto | 🤖 (after 👤 gives registrar access) | — | `app.` subdomain for app, root for marketing, or single domain. |
| 2.6 | Email DNS: MX, SPF, DKIM, DMARC for support@ and transactional sender | 🤖 | — | Prevents invoices/OTP mails going to spam. |
| 2.7 | Transactional email provider (Resend / Amazon SES / Zoho ZeptoMail) | 👤 sign-up / 🤖 integration | Free tier | Password reset, receipts, trial reminders. |
| 2.8 | File storage for logos & PDFs (Vercel Blob / Cloudflare R2) | 🤖 | ₹0–400/mo | — |
| 2.9 | Error monitoring (Sentry free), uptime check (UptimeRobot / Better Stack free) | 👤 sign-up / 🤖 wiring | Free | Alerts to your phone/WhatsApp. |
| 2.10 | Analytics (Vercel Analytics / Plausible / PostHog free tier) + Google Search Console | 👤 verify / 🤖 | Free | Track signup source (`?ref=`, `utm_`). |
| 2.11 | Daily DB backup export to separate storage + monthly restore test | 🤖 | ~₹0 | Trust-critical: "your data is safe" must be true. |
| 2.12 | Data residency note: Neon/Vercel region documented in Privacy Policy | 🤖 | — | DPDP Act 2023 compliance basics. |

---

## 3. Website & legal pages (Razorpay activation requires these) — 🤖 draft, 👤 review

Razorpay's website review typically checks that the site is live on your own domain, shows what you sell and prices, and has these policy pages linked in the footer. Business name on the site should match the KYC name.

| # | Page | Must contain | Who |
|---|---|---|---|
| 3.1 | Home / product page | What PrintFlow is, screenshots, who it's for | 🤖 |
| 3.2 | **Pricing** | Free / Pro / Business with ₹ prices, billing period, GST note | 🤖 |
| 3.3 | **Contact Us** | Legal business name, **full physical address**, phone, email, support hours | 🤖 draft / 👤 real details |
| 3.4 | **Terms & Conditions** | Service description, accounts, acceptable use, liability limit, governing law (your city/state courts), operator's legal name | 🤖 draft / 👤 review (ideally CA/lawyer) |
| 3.5 | **Privacy Policy** | Data collected (shop, customer, invoice data), purpose, storage location, retention, deletion on request, grievance officer name + email (DPDP Act) | 🤖 draft / 👤 review |
| 3.6 | **Refund & Cancellation Policy** | Monthly: cancel anytime, no refund for current month; Annual: pro-rata or 30-day full refund (match founding offer); refund timeline (5–7 working days to source) | 🤖 draft / 👤 decide |
| 3.7 | **Shipping / Delivery Policy** | "Digital service — access delivered instantly on payment via email/login; no physical shipping" | 🤖 |
| 3.8 | About / founder story | Your shop, machines, photo — builds trust vs flexOS | 👤 photo + 🤖 copy |
| 3.9 | Footer: links to all above + business name | | 🤖 |

---

## 4. Payments (Razorpay) — 👤 KYC, 🤖 integration

| # | Step | Who | ⏱ | Notes |
|---|---|---|---|---|
| 4.1 | Sign up at razorpay.com with business email + mobile | 👤 | 10 min | Test mode works immediately — build integration in parallel. |
| 4.2 | Submit KYC: PAN (proprietor), Aadhaar, business proof (Udyam / GST cert / Shop Act), **current account** details + cancelled cheque/statement, website URL | 👤 | 30 min | Business category: Software / SaaS. Describe: "Subscription billing software for print shops". |
| 4.3 | Respond to Razorpay queries (website changes, video KYC) | 👤 | 2–10 days | Common rejection reasons: missing policy pages, address mismatch, pricing not visible, site not on own domain. |
| 4.4 | Integrate Checkout (Orders API) for one-time annual + monthly payments; optionally Subscriptions (UPI AutoPay / card mandate) | 🤖 | — | Start with **payment for 1 month / 1 year** (simpler, no mandate friction); add Subscriptions later. Subscriptions add ~0.9–0.99% fee. |
| 4.5 | **Webhook** endpoint (`payment.captured`, `subscription.charged`, `payment.failed`) with signature verification + idempotency | 🤖 | — | Plan activation must be driven by verified webhook, not the browser redirect. |
| 4.6 | Generate our own invoice/receipt for each SaaS payment (with GSTIN if registered) | 🤖 | — | Dogfood PrintFlow's invoice engine. |
| 4.7 | Test end-to-end in test mode: UPI success/failure, card, netbanking, refund | 🤖 | — | Use Razorpay's published test cards/UPI IDs. |
| 4.8 | Switch to live keys after activation; ₹1 live test payment by founder, then refund | 👤 | 10 min | — |
| 4.9 | Fallback before activation: static UPI QR of business account + manual plan activation from admin panel | 🤖 admin panel / 👤 verify payment | — | Lets you take the first payment even if KYC is pending. |

Fees to expect: ~2% + 18% GST on fee for standard domestic methods incl. UPI (verify on razorpay.com/pricing); settlement T+2 working days typically.

---

## 5. Android app on Play Store (TWA) — 👤 account, 🤖 build

### 5.1 Costs

| Item | Cost | Notes |
|---|---|---|
| Google Play developer registration | **US$25 one-time** (verified on Google Play Console Help) ≈ **₹2,100–2,250** after conversion + card forex markup/GST | Needs an international-enabled debit/credit card; prepaid cards not accepted. |
| D-U-N-S number (only for Organization account) | Free (via Dun & Bradstreet India; takes ~1–4 weeks) | Required for organization accounts. |
| Google Play service fee | 15% on subscriptions *if* sold via Play Billing | Avoid — see 5.3. |
| Signing / hosting | ₹0 | Play App Signing is free. |

### 5.2 Steps

| # | Step | Who |
|---|---|---|
| 5.2.1 | Choose account type: **Personal** (fast, but new personal accounts must run a **closed test with ≥12 testers opted-in for 14 continuous days** before production — verify current rule) vs **Organization** (needs D-U-N-S + business docs; no closed-test requirement) | 👤 |
| 5.2.2 | Register at play.google.com/console, pay $25, complete identity verification (govt ID), verify phone & email | 👤 |
| 5.2.3 | Make PWA TWA-ready: valid `manifest.webmanifest` (name, short_name, icons 192/512 + maskable, `start_url`, `display: standalone`, theme colour), service worker, HTTPS, Lighthouse PWA pass | 🤖 |
| 5.2.4 | Generate Android project with **Bubblewrap CLI** (`@bubblewrap/cli`) or **PWABuilder**; package name e.g. `in.printflow.app` | 🤖 |
| 5.2.5 | Create upload keystore; **back it up in 2 places** (losing it = can't update) | 🤖 generate / 👤 store safely |
| 5.2.6 | Publish `/.well-known/assetlinks.json` with the **Play App Signing** SHA-256 fingerprint (from Play Console after first upload) | 🤖 |
| 5.2.7 | Build signed AAB, upload to Internal testing → Closed testing | 🤖 build / 👤 upload |
| 5.2.8 | Recruit 12+ testers (your customers, their staff, friends) for 14 days if personal account | 👤 |
| 5.2.9 | Store listing: title "PrintFlow – Flex Shop Billing & GST", short + full description (English + Hindi), 512 icon, 1024×500 feature graphic, 4–8 phone screenshots, privacy policy URL | 🤖 draft / 👤 approve |
| 5.2.10 | Data safety form, content rating questionnaire, target audience (18+ / business), app access instructions (demo login for reviewer) | 👤 (declarations are legal statements) / 🤖 draft answers |
| 5.2.11 | Apply for production access → roll out to production | 👤 |
| 5.2.12 | Verify no URL bar shows in TWA (Digital Asset Links working) on 2–3 real Android phones incl. a cheap one (₹8–10k Redmi/Realme) | 🤖 / 👤 |

### 5.3 Play billing policy (important)

Selling a digital subscription **inside** an Android app generally requires Google Play Billing (or Play's user-choice billing in India, still with a service fee). To keep Razorpay and avoid the 15%:
- In the TWA, **do not show upgrade/payment buttons or links**; detect TWA (e.g. `document.referrer` starts with `android-app://` or a query param in `start_url`) and hide pricing/checkout.
- Users upgrade on the website. Re-read the current Play Payments policy before submission.

---

## 6. Messaging (WhatsApp)

| # | Step | Who | Notes |
|---|---|---|---|
| 6.1 | Phase 0: `wa.me/?text=` share links from user's own WhatsApp | 🤖 | Free, already in MVP. |
| 6.2 | Get a dedicated SIM/number for PrintFlow support + WhatsApp Business app | 👤 | ₹200–400/mo prepaid. |
| 6.3 | (Phase 2) Meta Business Manager verification (business docs) → WhatsApp Cloud API number, display name approval | 👤 | Business verification needs matching legal name/address. |
| 6.4 | Template approval (utility: invoice, payment reminder, job ready) | 🤖 draft / 👤 submit | Utility ~₹0.115–0.145/msg + GST in India (2026; verify Meta rate card). |

---

## 7. Pre-launch QA checklist

### 7.1 Core billing correctness (highest priority — money bugs kill trust)

| ✅ | Test |
|---|---|
| ☐ | Sq-ft: 10 ft × 4 ft 6 in = 45 sq ft; inches-only input (120 × 54 in) = 45 sq ft; mixed ft+in input |
| ☐ | Minimum area / minimum charge applied (e.g. min 1 sq ft, min ₹100) |
| ☐ | Rounding rules (to 0.5 ft / nearest inch) applied per material as configured |
| ☐ | Running-ft (frame, channel letter edges), piece, hours, grams, visit pricing modes each produce correct totals |
| ☐ | Customer tier switch (retail → dealer → corporate) reprices every line; per-customer discount stacks correctly |
| ☐ | Manual price override is logged and respects role permissions (staff can't override if disallowed) |
| ☐ | GST: intra-state → CGST 9% + SGST 9%; inter-state (customer state ≠ shop state) → IGST 18%; mixed rates per line (e.g. 12%/18%) |
| ☐ | Place of supply derived from customer GSTIN state code; B2C without GSTIN uses shop state |
| ☐ | GSTIN format validation (15 chars, checksum) |
| ☐ | Invoice numbering: sequential, unique per financial year (resets on 1 April), no gaps on concurrent creation, prefix configurable |
| ☐ | Paise rounding: line-level vs invoice-level round-off shown as "Round off" line; totals match PDF |
| ☐ | Amount in words (Indian system: lakh/crore) |
| ☐ | Quote → invoice conversion keeps prices (doesn't silently reprice if rate card changed since) |
| ☐ | Credit note / cancel invoice flow; cancelled invoices remain in sequence |
| ☐ | Udhaar: partial payments, outstanding per customer, ageing |
| ☐ | UPI QR: `upi://pay?pa=…&pn=…&am=…&tn=INV-…` scans and pre-fills amount in GPay, PhonePe, Paytm, BHIM |
| ☐ | HSN/SAC codes printed per line where configured |

### 7.2 Documents & sharing

| ✅ | Test |
|---|---|
| ☐ | Invoice PDF: logo, GSTIN, address, bank details, signature, terms; A4 and thermal/compact layout |
| ☐ | Hindi/regional text and ₹ symbol render in PDF |
| ☐ | WhatsApp share opens with correct number (+91 handling, 10-digit input) and message |
| ☐ | Public quote link: no auth needed, unguessable ID, no other customers' data exposed |

### 7.3 Plans & payments

| ✅ | Test |
|---|---|
| ☐ | Free plan stops at 30 invoices/month with clear upgrade prompt; quotes/data still viewable |
| ☐ | 14-day trial starts on signup, reminder at day 10/13, downgrade to Free at day 15 — **never deletes data** |
| ☐ | Upgrade via Razorpay activates plan only after verified webhook; duplicate webhooks don't double-extend |
| ☐ | Failed/abandoned payment leaves plan unchanged |
| ☐ | Annual vs monthly expiry dates correct; renewal reminder emails/WhatsApp |
| ☐ | Refund path documented and tested in test mode |
| ☐ | Payment pages hidden inside TWA |

### 7.4 Security & data

| ✅ | Test |
|---|---|
| ☐ | Tenant isolation: user of shop A cannot read/modify shop B data via URL/ID tampering (test every API route) |
| ☐ | Roles: owner / manager / staff permissions enforced server-side |
| ☐ | Auth: password reset, OTP/email verification, session expiry, rate limiting on login |
| ☐ | Secrets only in env vars; no keys in client bundle or git |
| ☐ | Backups running; restore tested once |
| ☐ | Data export (Excel/CSV) of customers, invoices, payments works |
| ☐ | Account deletion request flow (DPDP) |

### 7.5 Device & network

| ✅ | Test |
|---|---|
| ☐ | Works on low-end Android (2–3 GB RAM, Chrome) and on slow 3G/patchy 4G (Chrome throttling) |
| ☐ | Usable at 360 px width; tap targets ≥ 44 px; numeric keypad for size fields |
| ☐ | PWA install prompt; app icon & splash correct |
| ☐ | Desktop (shop counter PC, Chrome/Edge, 1366×768) |
| ☐ | Thermal/A4 printing from browser |
| ☐ | Lighthouse: Performance > 80 mobile, Accessibility > 90 |

### 7.6 Launch day

| ✅ | Item | Who |
|---|---|---|
| ☐ | Founder's own shop has used it for ≥2 weeks of real billing | 👤 |
| ☐ | 3 friendly shops onboarded in beta with zero critical bugs open | 👤 |
| ☐ | Uptime monitor + error alerts reach founder's phone | 🤖 |
| ☐ | Support WhatsApp number on every page + inside app | 🤖 |
| ☐ | Hindi 3-min onboarding video linked in app | 👤 record / 🤖 embed |
| ☐ | Rollback plan: previous Vercel deployment promotable in 1 click | 🤖 |
| ☐ | Google Search Console sitemap submitted; GBP created | 👤 / 🤖 |

---

## 8. One-time & recurring cost summary (Year 1 estimate)

| Item | One-time (₹) | Recurring (₹/yr) |
|---|---|---|
| Udyam registration | 0 | 0 |
| Shop & Establishment (if needed) | 0–2,000 | — |
| Domain(s) | — | 800–2,400 |
| Vercel Pro | — | ~20,400 |
| Neon (free → paid) | — | 0–20,000 |
| Email (business + transactional) | — | 0–1,800 |
| Google Play developer | ~2,100–2,250 | — |
| Trademark (1–2 classes, optional) | 4,500–9,000 | — |
| Support SIM | — | 2,400–4,800 |
| CA (incremental) | — | 6,000–24,000 |
| Razorpay | 0 setup | ~2.4% of revenue |
| **Total** | **~₹7,000–13,000** | **~₹30,000–75,000 + 2.4% of revenue** |

---

## 9. What Claude / automation can do vs. what only you can do

| Only you (👤) | Can be automated / delegated (🤖) |
|---|---|
| Udyam, GST, Shop Act registrations (Aadhaar OTP, signatures) | Drafting legal pages, pricing page, About copy |
| Opening the bank account (in-person/video KYC) | Vercel project config, env vars, DNS records, deploys |
| Razorpay sign-up, KYC submission, video KYC, accepting terms | Razorpay Checkout + webhook integration in test mode |
| Paying for domain, Vercel Pro, Play Console | PWA manifest, Bubblewrap TWA build, assetlinks.json |
| Play Console identity verification, policy declarations | Store listing copy & screenshots |
| Meta Business verification for WhatsApp API | WhatsApp template drafts, share-link features |
| Recruiting closed testers, customer demos, sales | QA test scripts, seed data, automated tests |
| Deciding entity, GST status and refund policy with CA | Backup jobs, monitoring, analytics wiring |
