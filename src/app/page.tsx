import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { MarketingShell, CheckIcon, SITE_URL } from "@/components/marketing/site";
import { QuoteMockup } from "@/components/marketing/quote-mockup";
import { PlanCards, ComparisonTable } from "@/components/marketing/pricing-data";
import { Faq, FAQS } from "@/components/marketing/faq";

export const metadata: Metadata = {
  title: { absolute: "PrintFlow — Quote any signage job in 30 seconds | GST billing for print shops" },
  description:
    "Quoting and GST billing for Indian flex, signage and print shops. Rate matrix by material, machine and quality, automatic walk-in vs dealer pricing, fabrication/LED/3D estimating, UPI QR invoices and WhatsApp sharing.",
  alternates: { canonical: `${SITE_URL}/` },
  keywords: [
    "flex printing billing software",
    "signage quotation software",
    "print shop billing app India",
    "GST invoice for flex printing",
    "dealer price flex printing",
    "sign board estimate app",
  ],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "PrintFlow",
    title: "PrintFlow — Quote any signage job in 30 seconds",
    description:
      "Right price for walk-in vs dealer, every time. GST invoices, UPI QR, WhatsApp quotes and a job board — built by a print shop owner.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "PrintFlow — Quote any signage job in 30 seconds",
    description: "Quoting & GST billing for Indian flex, signage and print shops.",
  },
};

const JOB_TYPES = ["Flex", "Vinyl", "UV print", "ACP boards", "Channel letters", "LED signs", "3D printing", "Site visits"];

const FEATURES: { title: string; body: string; icon: ReactNode }[] = [
  {
    title: "Rate matrix, not a rate list",
    body: "Price by material × machine × print quality. Star flex on the 10ft solvent at high quality is a different rate from the 6ft UV — PrintFlow knows that.",
    icon: <path d="M4 5h16M4 12h16M4 19h16M9 5v14M15 5v14" />,
  },
  {
    title: "Walk-in, Dealer, Corporate",
    body: "Set tier prices once. Choose the customer and the correct rate applies to every line automatically — no more remembering who gets what.",
    icon: <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM21 19v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8" />,
  },
  {
    title: "Every way you charge",
    body: "Per sq ft, per running ft (frames, eyelets, beading), per piece, per hour (fabrication, soldering, site visit) or per gram (3D prints).",
    icon: <path d="M3 7h18v10H3zM7 7v3M11 7v4M15 7v3M19 7v4" />,
  },
  {
    title: "Finishing add-ons",
    body: "Lamination, eyelets, pasting, framing, installation — attach add-ons to any line and they're priced and totalled for you.",
    icon: <path d="M12 5v14M5 12h14" />,
  },
  {
    title: "Live profit margin",
    body: "Enter your material and machine costs once. Every quote shows your margin as you type, so you never quote below cost to close a deal.",
    icon: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  },
  {
    title: "GST invoices done right",
    body: "CGST/SGST or IGST picked automatically, HSN/SAC codes, customer GSTIN and amount in words. Print or share as PDF.",
    icon: <path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" />,
  },
  {
    title: "UPI QR on every invoice",
    body: "Your UPI QR with the exact amount is printed on each invoice, so customers pay on the spot — PhonePe, GPay, Paytm, any app.",
    icon: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" />,
  },
  {
    title: "Share on WhatsApp",
    body: "Send a clean quote link to your customer on WhatsApp in one tap. They see the items, total and can confirm right away.",
    icon: <path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z" />,
  },
  {
    title: "Job status board",
    body: "Track every order from Design → Printing → Fabrication → Ready → Delivered. Everyone in the shop knows what's next.",
    icon: <path d="M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z" />,
  },
];

const STAGES = ["Design", "Printing", "Fabrication", "Ready", "Delivered"];

const EXAMPLE = {
  walkin: { rate: 12, eyelet: 2 },
  dealer: { rate: 8, eyelet: 1.5 },
};

function computeExample(rate: number, eyelet: number) {
  const area = 10 * 4;
  const rft = 2 * (10 + 4);
  const print = area * rate;
  const eyelets = rft * eyelet;
  const subtotal = print + eyelets;
  const gst = Math.round(subtotal * 0.18 * 100) / 100;
  const total = Math.round(subtotal + gst);
  return { area, rft, print, eyelets, subtotal, gst, total };
}

const inr = (n: number, frac = 2) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: frac, maximumFractionDigits: frac });

function ExampleCard({ label, tone, rate, eyelet }: { label: string; tone: "brand" | "slate"; rate: number; eyelet: number }) {
  const r = computeExample(rate, eyelet);
  return (
    <div className={`rounded-2xl border p-5 sm:p-6 ${tone === "brand" ? "border-brand-100 bg-brand-50/60" : "border-slate-200 bg-white"}`}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-ink">{label}</h3>
        <span className={`badge ${tone === "brand" ? "bg-brand-600 text-white" : "bg-ink text-white"}`}>₹{rate}/sq ft</span>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-slate-600">Flex print · {r.area} sq ft × ₹{rate}</dt>
          <dd className="font-medium tabular-nums">{inr(r.print)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-600">Eyelets · {r.rft} running ft × ₹{eyelet}</dt>
          <dd className="font-medium tabular-nums">{inr(r.eyelets)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-slate-200 pt-2">
          <dt className="text-slate-600">Subtotal</dt>
          <dd className="font-medium tabular-nums">{inr(r.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-slate-600">GST 18% (CGST 9% + SGST 9%)</dt>
          <dd className="font-medium tabular-nums">{inr(r.gst)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-slate-200 pt-2 text-base">
          <dt className="font-semibold text-ink">Total (rounded)</dt>
          <dd className="font-bold tabular-nums text-ink">{inr(r.total, 0)}</dd>
        </div>
      </dl>
    </div>
  );
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "PrintFlow",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, Android, iOS",
  url: SITE_URL,
  offers: [
    { "@type": "Offer", name: "Free", price: "0", priceCurrency: "INR" },
    { "@type": "Offer", name: "Pro", price: "499", priceCurrency: "INR" },
    { "@type": "Offer", name: "Business", price: "999", priceCurrency: "INR" },
  ],
};

export default function Home() {
  return (
    <MarketingShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([appJsonLd, faqJsonLd]) }}
      />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_10%_-10%,var(--color-brand-100),transparent),radial-gradient(40rem_25rem_at_100%_0%,#d1fae5,transparent)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-40 [background-image:linear-gradient(#e2e8f0_1px,transparent_1px),linear-gradient(90deg,#e2e8f0_1px,transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:pb-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1 text-xs font-medium text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Built for Indian flex, signage &amp; print shops
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Quote any signage job in <span className="text-brand-600">30 seconds</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              Flex, vinyl, UV, ACP, channel letters, LED, 3D, site visits — with the right price for walk-in vs dealer,
              every time. Then turn it into a GST invoice with a UPI QR and send it on WhatsApp.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="btn-primary px-6 py-3 text-base shadow-lg shadow-brand-600/20">
                Start 14-day free trial
              </Link>
              <Link href="#example" className="btn-ghost px-6 py-3 text-base">
                See a worked example
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
              {["No card needed", "Works on any phone", "Free rate-card setup for first 50 shops"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 text-emerald-600" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <QuoteMockup />
        </div>

        <div className="border-y border-slate-200 bg-white/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-4 py-4 sm:px-6">
            <span className="mr-2 text-xs font-medium uppercase tracking-wider text-slate-400">Quotes for</span>
            {JOB_TYPES.map((j) => (
              <span key={j} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700">
                {j}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            One rate per material doesn&apos;t run a print shop.
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Your dealer pays less than a walk-in. UV costs more than solvent. A channel letter job is part printing, part
            fabrication, part LED and a site visit. Generic billing apps make you work it out on a calculator — and that&apos;s
            where money leaks.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ["Wrong rate to the wrong customer", "Dealer price given to a walk-in, or a regular dealer overcharged and lost."],
            ["Fabrication guessed, not costed", "Frames, soldering and fitting hours rarely make it onto the bill."],
            ["No idea of margin", "You know the total, not what you actually earned on the job."],
          ].map(([t, b]) => (
            <div key={t} className="card p-5">
              <p className="font-semibold text-ink">{t}</p>
              <p className="mt-1.5 text-sm text-slate-600">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Features</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Everything from the counter to delivery.
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Built around how signage is actually priced in India — not adapted from a kirana billing app.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/60">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {f.icon}
                  </svg>
                </div>
                <h3 className="mt-4 font-semibold text-ink">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{f.body}</p>
              </div>
            ))}
          </div>

          {/* job board strip */}
          <div className="mt-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <p className="text-sm font-semibold text-ink">Job board</p>
            <div className="mt-4 grid min-w-[640px] grid-cols-5 gap-3">
              {STAGES.map((s, i) => (
                <div key={s} className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s}</span>
                    <span className="text-xs text-slate-400">{[3, 2, 1, 2, 4][i]}</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {Array.from({ length: [2, 2, 1, 1, 1][i] }).map((_, k) => (
                      <div key={k} className="rounded-lg border border-slate-200 bg-white p-2">
                        <div className="h-2 w-3/4 rounded bg-slate-200" />
                        <div className="mt-1.5 h-2 w-1/2 rounded bg-slate-100" />
                        <span
                          className={`mt-2 inline-block h-1.5 w-8 rounded-full ${
                            ["bg-violet-400", "bg-brand-500", "bg-amber-400", "bg-emerald-500", "bg-slate-400"][i]
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WORKED EXAMPLE */}
      <section id="example" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Worked example</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Same banner. Two customers. Two right prices.
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              A 10 × 4 ft flex banner with eyelets on all sides. Pick the customer — PrintFlow applies their tier rate to
              the print and the eyelets, adds 18% GST and rounds the total.
            </p>
            <p className="mt-4 text-sm text-slate-500">
              Illustrative rates. You set your own for every material, machine, quality and tier.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ExampleCard label="Walk-in customer" tone="slate" {...EXAMPLE.walkin} />
            <ExampleCard label="Dealer" tone="brand" {...EXAMPLE.dealer} />
          </div>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="bg-ink py-16 text-white sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-brand-100/80">Why PrintFlow exists</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Built by a print shop owner, for print shops.</h2>
            <p className="mt-4 text-lg leading-8 text-slate-300">
              PrintFlow started inside a working shop running a 10ft Polaris, a 6ft UV printer, a vinyl printer, a CNC
              router and 3D printers. Every feature exists because we needed it at the counter — the dealer rates, the
              running-ft eyelets, the fabrication hours, the UPI QR.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {["10ft Polaris flex", "6ft UV printer", "Vinyl printer", "CNC router", "3D printers", "Fabrication & LED"].map((m) => (
              <div key={m} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                {m}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Pricing</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Less than one flex banner a month.</h2>
          <p className="mt-4 text-lg text-slate-600">
            Start with a 14-day free trial of Pro — no card needed. Free rate-card setup for the first 50 shops.
          </p>
        </div>
        <div className="mt-12">
          <PlanCards />
        </div>
        <div className="mt-16">
          <h3 className="mb-5 text-center text-xl font-semibold text-ink">PrintFlow vs typical billing apps</h3>
          <ComparisonTable />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight text-ink sm:text-4xl">Questions shop owners ask</h2>
          <div className="mt-10">
            <Faq />
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-brand-600 px-6 py-12 text-center text-white shadow-2xl shadow-brand-600/30 sm:px-12 sm:py-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Stop quoting on a calculator.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
            Set up your rate card once. Quote every job in seconds, at the right price, with your margin in view.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="btn bg-white px-6 py-3 text-base text-brand-700 hover:bg-brand-50">
              Start 14-day free trial
            </Link>
            <Link href="/pricing" className="btn border border-white/30 px-6 py-3 text-base text-white hover:bg-white/10">
              See pricing
            </Link>
          </div>
          <p className="mt-4 text-sm text-white/70">No card needed · Cancel anytime</p>
        </div>
      </section>
    </MarketingShell>
  );
}
