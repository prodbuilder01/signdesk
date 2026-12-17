# PrintFlow — Business Plan (v1, Dec 2026)

> Quoting + GST billing + job tracking for Indian flex, signage and print shops.
> Built by a working signage shop owner, for shops like his.

---

## 1. Problem

A typical Indian flex/signage shop runs its money on **WhatsApp + a notebook + memory**.

| Pain | What actually happens today | Cost to the shop |
|---|---|---|
| Walk-in vs dealer pricing | Owner keeps two (or five) rate lists in his head. Staff quote the walk-in rate to a dealer, or the dealer rate to a walk-in. | Lost dealers (overcharged) or lost margin (undercharged) on every confused quote |
| Sq-ft maths | 10 ft × 4 ft 6 in, min 1 sq ft, rounding to 0.5 ft, eyelets + pasting extra — done on a calculator, per line | 5–10 min per quote; errors in 1 of ~10 quotes (founder's own estimate) |
| Mixed jobs | One order = flex + ACP frame + LED backlight + site visit + fitting. Generic billing apps only know "item × qty". | Fabrication/electrical/visit charges forgotten or under-quoted |
| GST invoices | Handwritten bill books or Vyapar/myBillBook with no area pricing; B2B customers need proper tax invoices with GSTIN | Lost corporate jobs, CA cleanup at year-end |
| Job status | "Bhaiya, mera banner ready hai?" — 20 calls a day | Owner time, missed deadlines |
| Udhaar / dues | Dealers run credit; nobody knows the true outstanding | Cash-flow crunch, bad debt |
| Machine utilisation | 10 ft Polaris, 6 ft UV, vinyl cutter, 3D printers, CNC — no idea which machine actually earns | Wrong capex decisions |

**Founder's own shop (reference customer #0):** 10 ft Polaris flex, 6 ft UV, vinyl printer, 3D printers, CNC, fabrication, site visits, electrical/LED work, light programming. Every one of these needs a different pricing mode (area, running ft, piece, hours, grams, visit). That's the product spec.

---

## 2. ICP & segments

| | **A. Solo flex shop** | **B. Multi-machine signage shop** (primary ICP) | **C. Dealer / wholesaler printer** |
|---|---|---|---|
| Profile | 1 flex machine (6–10 ft), DTP PC, 1–3 staff, walk-in + local businesses | 2–6 machines (flex, UV, vinyl, laser/CNC), fabrication, LED, site installs; 4–15 staff | Large-format printer selling mainly to other shops/designers at trade rates; high volume, low margin |
| Monthly invoices | 80–250 | 200–800 | 300–1,500 (mostly B2B) |
| Key pain | Fast sq-ft quotes, WhatsApp bill, udhaar | Mixed-job estimating, walk-in vs dealer tiers, job queue per machine, staff roles | Dealer rate cards, credit limits, outstanding statements, bulk orders |
| Current tool | Notebook, Vyapar free, Excel | Vyapar/Tally + Excel + WhatsApp; some flexOS | Tally + Excel, sometimes custom software |
| Willingness to pay | ₹0–300/mo | ₹500–1,500/mo | ₹1,000–3,000/mo |
| PrintFlow plan | Free → Pro | **Pro / Business** | Business (+ dealer portal later) |
| Decision maker | Owner | Owner (sometimes son/nephew who handles "computer") | Owner + accountant |
| Where to find | Every market street, IndiaMART, Justdial | Justdial "sign board makers", Google Maps, material suppliers | Supplier references, the founder's own buying network |

**Why B first:** biggest pain (mixed jobs + tiers), clear willingness to pay, and it's exactly the founder's own shop — he can demo from his own data. Segment C is the **distribution lever**: one dealer printer has 50–300 shops buying from him.

---

## 3. Market sizing (India)

### 3.1 What published sources say

| Data point | Figure | Source | Reliability |
|---|---|---|---|
| India printing industry market | ~USD 36.5 bn (2025) | [Ken Research — India Printing Industry](https://www.kenresearch.com/industry-reports/india-printing-industry-market.md) | Vendor estimate |
| Number of print "players" (all print) | 2,50,000+ | [Ken Research — India Print Market](https://www.kenresearch.com/industry-reports/india-print-market.md) | Vendor estimate, broad definition |
| Digital printing players | ~18,000 | [Ken Research — Digital Printing](https://www.kenresearch.com/industry-reports/india-digital-printing-market.md) | Vendor estimate; almost certainly undercounts micro flex shops |
| Indian outdoor signage industry | ₹8,000–10,000 crore (excl. digital screens); "relies heavily on a large number of small printers" | [PrintWeek India](https://printweek.in/features/cottage-industry-corporate-status-18141?amp=1) | Trade press, undated |
| Signage trend | Eco-solvent flex stagnating; LED/UV growing; shop closures post-COVID in some clusters | [Indian Printer & Publisher, 2023](https://indianprinterpublisher.com/?p=82182) | Trade press |
| Official survey coverage | Factory-registered printing units only; most small presses fall outside the frame | [NIIR](https://www.niir.org/market-research/printing-market) | — |
| MSMEs on Udyam | 6.63 crore (Jul 2025) | [PIB / Ministry of MSME](https://pib.gov.in/PressReleasePage.aspx?PRID=2246892) | Official; no flex-specific breakdown found |

**No published source counts flex/signage shops directly.** So we size bottom-up, with every assumption labelled.

### 3.2 Bottom-up estimate

| # | Assumption | Low | Mid | High | Basis |
|---|---|---|---|---|---|
| A1 | Towns + cities in India | 7,900 | 7,900 | 7,900 | Census 2011 statutory + census towns (~7,933) |
| A2 | Avg. flex/signage shops per town (incl. metros) | 6 | 12 | 20 | Founder's observation: small towns 3–8, district HQs 20–60, metros 500+ |
| A3 | Rural/semi-urban shops outside towns | 10,000 | 20,000 | 30,000 | Founder estimate |
| = | **TAM: flex/signage shops** | **~57,000** | **~1,15,000** | **~1,88,000** | A1×A2 + A3 |
| A4 | % with smartphone + GST/regular B2B billing need | 50% | 60% | 70% | Founder estimate |
| = | **SAM: shops that could use PrintFlow** | **~28,500** | **~69,000** | **~1,31,000** | |
| A5 | Blended ARPU ₹/yr (paid) | 5,000 | 6,000 | 7,500 | Pricing below |
| = | **SAM value ₹/yr** | **₹14 cr** | **₹41 cr** | **₹98 cr** | |
| A6 | 3-year achievable share of SAM | 0.5% | 1% | 2% | Micro-SaaS, founder-led |
| = | **SOM (yr 3)** | **~140 shops / ₹7 L ARR** | **~690 shops / ₹41 L ARR** | **~2,600 shops / ₹1.95 cr ARR** | |

**Takeaway:** This is a real but small niche — a ₹40 L–2 cr ARR micro-SaaS at 1–2% share, not a venture-scale market on its own. That's fine: low CAC (founder-led, insider), low cost to serve. Expansion paths (adjacent: offset/DTP shops, gift/sublimation printers, LED sign makers, Gulf markets) raise the ceiling.

**Validate A2 in week 1:** count "flex printing" + "sign board" listings on Google Maps/Justdial for your city and 2 nearby towns. Replace the assumption with your number.

---

## 4. Positioning

**One-liner:** *"Quote any signage job in 30 seconds — walk-in or dealer rate — and send a GST bill on WhatsApp."*

**For** signage & flex shop owners **who** lose money on confused rates and mixed jobs, **PrintFlow** is a quoting + GST billing app **that** knows sq-ft, running-ft, fabrication, LED and site-visit pricing and applies the right customer tier automatically. **Unlike** flexOS (one rate per material, email-to-pay) or Vyapar/myBillBook (generic item × qty), **we** are built and used daily by a working signage shop.

| Dimension | PrintFlow | flexOS | Vyapar / myBillBook |
|---|---|---|---|
| Sq-ft / inch / running-ft pricing | Yes | Yes | No |
| Dealer / walk-in / corporate tiers | **Yes, automatic** | No (one rate per material) | Manual price lists only |
| Fabrication, LED, site visit, 3D (grams/hours), CNC estimating | **Yes** | No | No |
| Margin per quote | **Yes** | No | No |
| Free plan | Yes (30 invoices/mo) | No (7-day trial) | Yes |
| Monthly plan | **₹499** | No (₹2,849/quarter min) | Yes |
| Self-serve online payment | **Razorpay/UPI** | Email support | Yes |
| Android app | PWA now, Play Store TWA soon | Web only | Yes |
| Trust signals | Real shop, founder face, demo video, address | None visible | Strong brands |
| Geography | Pan-India, Hindi/Hinglish first | Hyderabad/Telangana | Pan-India |

**Messaging pillars:** (1) "Dealer rate ya walk-in rate — software khud lagayega." (2) "Flex se LED board tak, ek hi quote." (3) "Ek print shop wale ne banaya hai."

---

## 5. Pricing & rationale

| Plan | Price | Who | Includes |
|---|---|---|---|
| **Free** | ₹0 | Segment A, trial-afterlife | 1 user, 30 invoices/mo, sq-ft quotes, GST invoice PDF, WhatsApp share link, UPI QR |
| **Pro** | ₹499/mo or ₹4,999/yr (2 months free) | Segment A/B | Unlimited invoices, customer tiers (retail/dealer/corporate), rate matrix, all pricing modes, udhaar ledger, 3 users |
| **Business** | ₹999/mo or ₹9,999/yr | Segment B/C | Everything + job queue per machine, unlimited users & roles, margin reports, dealer statements, (later) dealer portal + WhatsApp API quota |
| Trial | 14 days of Business, no card | All | Downgrades to Free, never locks data |
| Launch offer | Free rate-card setup for first 50 shops | All | We enter their rate card + customer tiers |

**Rationale**

| Decision | Why |
|---|---|
| ₹499/mo entry | Below one lost dealer order (a single 10×20 ft flex ≈ ₹1,600–2,400 at ₹8–12/sq ft). Monthly removes flexOS's ₹2,849 upfront barrier. |
| ₹4,999/yr Pro vs flexOS ₹9,990/yr | Half the price for the core job; still 1.1× Vyapar's top plan — justified by vertical features. |
| Business ₹9,999/yr ≈ flexOS price | Same price, more features (tiers, fabrication, machine queues). Forces direct feature comparison we win. |
| Free 30 invoices/mo | Solo shops do 80–250/mo → they hit the wall in week 1–2 of real use. Free is a funnel, not a home. |
| Annual = 2 months free | Indian SMBs prefer one payment/yr and dislike recurring mandates; annual improves cash + retention. |
| Prices **exclusive** of GST once GST-registered | Registered shops claim ITC; display "₹499 + GST" to stay comparable with flexOS. Until registered, price is all-in (see launch-checklist). |
| Free setup for first 50 | Removes the #1 adoption blocker (typing in rate cards) and gives the founder 50 sales conversations. |

---

## 6. Unit economics

### 6.1 Fixed monthly costs (verify prices before launch; USD at ~₹85)

| Item | Cost/mo | Notes |
|---|---|---|
| Vercel Pro | ~₹1,700 ($20/seat) | Hobby plan is **non-commercial** — a paid SaaS must be on Pro. Verify on vercel.com/pricing |
| Neon Postgres | ₹0–1,700 | Free tier fine for <50 shops; usage-based paid plan after ([Neon pricing](https://neon.com/pricing)) |
| Domain (.in / .com) | ~₹80 | ₹800–1,200/yr |
| Email (Zoho Mail Lite / Google Workspace) | ₹60–₹140 | support@ address — needed for Razorpay & trust |
| Transactional email (Resend/SES) | ₹0–850 | Free tiers suffice early |
| PDF/file storage (Vercel Blob / R2) | ₹0–400 | Logos, invoice PDFs |
| Error monitoring (Sentry free) | ₹0 | |
| Play Store (amortised) | ~₹180 | $25 one-time ÷ 12 |
| **Total** | **~₹2,000–5,000/mo** | Break-even at **5–10 Pro customers** |

### 6.2 Per-customer variable costs (Pro, ₹499/mo)

| Item | ₹/mo | Basis |
|---|---|---|
| Razorpay platform fee 2% + 18% GST on fee | 11.8 | [Razorpay pricing](https://razorpay.com/pricing) — 2% standard incl. UPI |
| Razorpay Subscriptions add-on (~0.9–0.99%) if using auto-debit | ~5.8 | [Razorpay Subscriptions](https://razorpay.com/subscriptions/); skip by using payment links/annual |
| Compute + DB share | 10–25 | At 100+ shops |
| WhatsApp (free tier: wa.me share links) | 0 | User sends from own WhatsApp |
| WhatsApp Cloud API (Business plan only, later) | 40–60 | 150 invoices × 2 utility msgs × ~₹0.115–0.145 + 18% GST ([Meta pricing](https://developers.facebook.com/docs/whatsapp/pricing), [MyOperator 2026](https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026), [AiSensy 2026](https://m.aisensy.com/blog/whatsapp-per-message-pricing-update-effective-january-1-2026/)) |
| Support time (founder, WhatsApp) | ~₹30 (opportunity) | ~15 min/customer/mo |
| **Total variable (Pro)** | **~₹30–45** | **Gross margin ≈ 91–94%** |
| **Total variable (Business with API)** | **~₹90–130** | **Gross margin ≈ 87–91%** |

**Rule:** never include unlimited WhatsApp API messages. Business plan includes a quota (e.g. 500 utility msgs/mo); above that, ₹0.25/msg pass-through. Marketing-category templates (₹0.86–1.09/msg) are never free.

### 6.3 CAC, LTV, payback

| Metric | Assumption | Value |
|---|---|---|
| CAC (founder-led, first 50) | Fuel + chai + 1 hr setup | ₹300–800 |
| CAC (paid/partner, later) | 20% referral/partner commission yr 1, Google Ads ₹15–40/click | ₹1,000–2,500 |
| Monthly churn (assumed) | SMB SaaS India | 3–5% |
| LTV (Pro, 4% churn, 92% GM) | 499 × 0.92 ÷ 0.04 | **~₹11,500** |
| LTV : CAC | at ₹1,500 CAC | **~7.6×** |
| Payback | | 2–4 months |

---

## 7. 12-month revenue scenarios

Assumptions common to all: launch in Month 1 (Jan 2027); "Paid" = Pro + Business; MRR uses **blended net ARPU** (mix of monthly, annual-equivalent and Business, after discounts); annual plans recognised monthly (actual cash is front-loaded — better).

### Conservative — founder part-time, 1 city, ARPU ₹520

| Month | Free/trial signups (cum.) | Paid shops | MRR (₹) | Cumulative revenue (₹) |
|---|---|---|---|---|
| M1 | 0 | 0 | 0 | 0 |
| M2 | 15 | 2 | 1,040 | 1,040 |
| M3 | 30 | 4 | 2,080 | 3,120 |
| M4 | 45 | 7 | 3,640 | 6,760 |
| M5 | 60 | 10 | 5,200 | 11,960 |
| M6 | 75 | 13 | 6,760 | 18,720 |
| M7 | 95 | 17 | 8,840 | 27,560 |
| M8 | 115 | 21 | 10,920 | 38,480 |
| M9 | 135 | 25 | 13,000 | 51,480 |
| M10 | 160 | 30 | 15,600 | 67,080 |
| M11 | 185 | 35 | 18,200 | 85,280 |
| M12 | 210 | 40 | 20,800 | **1,06,080** |

### Base — founder-led + 2 supplier partners + SEO, ARPU ₹580

| Month | Signups (cum.) | Paid shops | MRR (₹) | Cumulative revenue (₹) |
|---|---|---|---|---|
| M1 | 10 | 1 | 580 | 580 |
| M2 | 40 | 4 | 2,320 | 2,900 |
| M3 | 80 | 9 | 5,220 | 8,120 |
| M4 | 120 | 15 | 8,700 | 16,820 |
| M5 | 170 | 22 | 12,760 | 29,580 |
| M6 | 220 | 30 | 17,400 | 46,980 |
| M7 | 280 | 40 | 23,200 | 70,180 |
| M8 | 340 | 52 | 30,160 | 1,00,340 |
| M9 | 400 | 65 | 37,700 | 1,38,040 |
| M10 | 470 | 80 | 46,400 | 1,84,440 |
| M11 | 540 | 98 | 56,840 | 2,41,280 |
| M12 | 620 | 120 | 69,600 | **3,10,880** |

### Optimistic — dealer-network flywheel + Play Store + YouTube traction, ARPU ₹620

| Month | Signups (cum.) | Paid shops | MRR (₹) | Cumulative revenue (₹) |
|---|---|---|---|---|
| M1 | 20 | 2 | 1,240 | 1,240 |
| M2 | 80 | 8 | 4,960 | 6,200 |
| M3 | 160 | 18 | 11,160 | 17,360 |
| M4 | 260 | 30 | 18,600 | 35,960 |
| M5 | 380 | 45 | 27,900 | 63,860 |
| M6 | 500 | 62 | 38,440 | 1,02,300 |
| M7 | 650 | 85 | 52,700 | 1,55,000 |
| M8 | 800 | 110 | 68,200 | 2,23,200 |
| M9 | 980 | 140 | 86,800 | 3,10,000 |
| M10 | 1,180 | 180 | 1,11,600 | 4,21,600 |
| M11 | 1,400 | 235 | 1,45,700 | 5,67,300 |
| M12 | 1,650 | 300 | 1,86,000 | **7,53,300** |

### Summary

| | Conservative | Base | Optimistic |
|---|---|---|---|
| Paid shops at M12 | 40 | 120 | 300 |
| Exit MRR | ₹20,800 | ₹69,600 | ₹1,86,000 |
| Exit ARR run-rate | ₹2.5 L | ₹8.4 L | ₹22.3 L |
| Yr-1 revenue | ₹1.06 L | ₹3.1 L | ₹7.5 L |
| Yr-1 infra + tools cost (est.) | ₹30,000 | ₹45,000 | ₹80,000 |
| Signup → paid conversion | ~19% | ~19% | ~18% |
| Implied net new paid / month (M7–12) | 4–5 | 13–22 | 23–65 |

**Decision gates:** if paid < 10 by M6 → re-examine ICP/pricing (talk to 20 churned trials). If paid > 60 by M6 → hire a part-time onboarding person (₹12–15k/mo) and start Play Store + Hindi.

---

## 8. Risks & mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Shops won't pay for software ("Vyapar free hai") | High | High | Lead with dealer-tier + mixed-job quoting that Vyapar can't do; free setup; show ₹ saved on one dealer order |
| Founder time split with own signage business | High | High | Use own shop as daily test bed; batch sales to 2 afternoons/week; automate onboarding |
| flexOS copies tiers / drops price | Medium | Medium | Move fast on fabrication/LED/3D modes + Hindi + Play Store; build community and content moat |
| Vyapar/myBillBook add sq-ft pricing | Medium | High | Go deeper on job workflow, machine queues, dealer portal — too niche for horizontal players |
| Industry shift flex → LED/UV (flex stagnation) | Medium | Medium | We already price LED/UV/fabrication — position as "signage", not just "flex" |
| Data loss / downtime → trust destroyed | Low | Very high | Neon PITR backups, daily export to Excel, status page, offline-tolerant PWA |
| GST/e-invoice rule changes | Medium | Medium | Keep tax logic config-driven; Tally export; e-invoice only for >₹5 cr shops (rare in ICP) |
| WhatsApp API costs/policy changes | Medium | Low | Default to free wa.me share; API only on Business with quota |
| Razorpay KYC delays | Medium | Medium | Start KYC in week 1; fallback: UPI QR + manual activation for first customers |
| Churn after setup (shop reverts to notebook) | High | High | Day-3/7/14 WhatsApp check-ins; staff training video in Hindi; usage alerts when a shop goes quiet |

---

## 9. Roadmap

| Phase | Target | Scope | Success metric |
|---|---|---|---|
| **0. MVP (shipped)** | Done | Quotes, rate matrix, customer tiers, GST invoice PDF, UPI QR, WhatsApp share link, PWA | Founder's shop runs 100% on it |
| **1. Payments** | Month 1 | Razorpay checkout for plans (monthly + annual), plan limits, invoices for our own SaaS, trial expiry | First paid customer |
| **2. WhatsApp API** | Month 2–3 | Cloud API via Meta directly or a BSP; bill delivery, payment reminders, "job ready" alerts; per-plan quotas | 30% of Business shops using it |
| **3. Dealer portal** | Month 3–5 | Dealer login to see their rates, place orders, upload artwork, see outstanding & statements | 3 dealer printers with ≥10 dealers each |
| **4. Android TWA on Play Store** | Month 4–5 | Bubblewrap TWA, Play listing in English + Hindi, Digital Asset Links | 25% of signups from Play Store |
| **5. Tally export / e-invoice** | Month 6–8 | Tally XML/Excel export, GSTR-1 JSON, e-invoice (IRP) via GSP for larger shops | CA-approved; unlocks Segment C |
| **6. Regional languages** | Month 8–12 | Hindi first, then Telugu, Tamil, Marathi, Gujarati, Bengali (UI + invoice labels) | Non-English UI used by >30% of active shops |

Later bets: inventory of media rolls (sq-ft consumption per job), machine ink cost tracking, multi-branch, GCC (UAE/Saudi) version with VAT.

---

## Sources

- [Ken Research — India Printing Industry Market](https://www.kenresearch.com/industry-reports/india-printing-industry-market.md)
- [Ken Research — India Print Market](https://www.kenresearch.com/industry-reports/india-print-market.md)
- [Ken Research — India Digital Printing Market](https://www.kenresearch.com/industry-reports/india-digital-printing-market.md)
- [PrintWeek India — Cottage industry? Or corporate status?](https://printweek.in/features/cottage-industry-corporate-status-18141?amp=1)
- [Indian Printer & Publisher — Printed signage industry slows down, LED gains](https://indianprinterpublisher.com/?p=82182)
- [NIIR — Printing market](https://www.niir.org/market-research/printing-market)
- [PIB — Ministry of MSME, Udyam registrations](https://pib.gov.in/PressReleasePage.aspx?PRID=2246892)
- [Razorpay pricing](https://razorpay.com/pricing) · [Razorpay Subscriptions](https://razorpay.com/subscriptions/) · [Razorpay SaaS payment pricing blog](https://razorpay.com/blog/best-payment-gateway-pricing-saas-india-tco-guide/)
- [Meta — WhatsApp Business Platform pricing](https://developers.facebook.com/docs/whatsapp/pricing) · [MyOperator 2026 India rates](https://myoperator.com/blog/whatsapp-business-api-pricing-india-2026) · [AiSensy 2026 update](https://m.aisensy.com/blog/whatsapp-per-message-pricing-update-effective-january-1-2026/) · [Interakt pricing](https://www.interakt.shop/whatsapp-business-api/whatsapp-business-api-pricing/)
- [Neon pricing](https://neon.com/pricing) · [Vercel Pro plan docs](https://vercel.com/docs/accounts/plans/pro)
- Competitor data: see `competitor-analysis.md` (flexos.in, vyaparapp.in, mybillbook.in)
