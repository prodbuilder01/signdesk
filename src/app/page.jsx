import {
  Calculator, Cpu, FileText, Hammer, IndianRupee, KanbanSquare, Layers, Lightbulb, MessageCircle, Percent, Printer,
  QrCode, Ruler, Store, Sun, Users,
} from "lucide-react";
import { MarketingShell, CheckDot, SITE_URL } from "@/components/marketing/site";
import { DocCard, DocStack, EXAMPLE, computeExample, inr } from "@/components/marketing/quote-mockup";
import { PlanCards, ComparisonTable } from "@/components/marketing/pricing-data";
import { Faq, FAQS } from "@/components/marketing/faq";
import {
  Eyebrow, INK, IconTile, MUTED, PillButton, SectionTitle, SkyPanel, SwatchFan, Tile, Two, VinylRoll, Eyelets,
} from "@/components/marketing/kit";
import { cn } from "@/lib/utils";

export const metadata = {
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

const WHO = [
  { icon: Printer, tone: "blue", title: "Flex printing shops", a: "Price every banner by size, material and print quality.", b: "Walk-in and dealer rates apply on their own." },
  { icon: Hammer, tone: "amber", title: "Signage fabricators", a: "Frames, ACP and glow boxes, costed properly.", b: "Running-ft and labour hours never get missed." },
  { icon: Sun, tone: "violet", title: "UV & vinyl studios", a: "Acrylic, ACP, foam board and sunboard.", b: "Each machine and quality has its own rate." },
  { icon: Lightbulb, tone: "amber", title: "LED & electrical", a: "Modules, strips, SMPS and soldering hours.", b: "Light programming as a one-line item." },
  { icon: Cpu, tone: "pink", title: "CNC & 3D printing", a: "Charge per minute of cutting or per gram printed.", b: "Minimum charges handled automatically." },
  { icon: Store, tone: "green", title: "Dealers & wholesalers", a: "Supply other shops at dealer prices.", b: "Your margin stays visible on every job." },
];

const POINTS = [
  "Per sq ft, running ft, piece, hour or gram",
  "Walk-in, dealer and corporate price lists",
  "Finishing add-ons priced automatically",
  "CGST/SGST or IGST picked for you",
  "UPI QR with the exact amount due",
  "Unlimited quotes on Pro",
];

const FEATURES = [
  { icon: Layers, tone: "blue", title: "Rate matrix", a: "Material × machine × print quality.", b: "Star flex on the 10ft solvent at HQ is a different rate from the 6ft UV — PrintFlow knows that." },
  { icon: Users, tone: "violet", title: "Customer price lists", a: "Set walk-in, dealer and corporate rates once.", b: "Pick the customer and every line uses the right one." },
  { icon: Ruler, tone: "amber", title: "Every way you charge", a: "Area, perimeter, length, piece or measure.", b: "Frames by running ft, fabrication by the hour, 3D by the gram." },
  { icon: Percent, tone: "green", title: "Live profit margin", a: "Add your costs once.", b: "Each quote shows what you actually earn before you send it." },
  { icon: FileText, tone: "pink", title: "GST invoices done right", a: "HSN/SAC, place of supply and amount in words.", b: "Tax invoice or simple bill, printed or shared as a link." },
  { icon: KanbanSquare, tone: "blue", title: "Job board", a: "Design → printing → fabrication → ready → delivered.", b: "The whole shop knows what's next." },
];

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

function Breakdown({ tier }) {
  const t = EXAMPLE[tier];
  const r = computeExample(t.rate, t.eyelet);
  const rows = [
    [`Flex print · ${r.area} sq ft × ₹${t.rate}`, inr(r.print)],
    [`Eyelets · ${r.rft} running ft × ₹${t.eyelet}`, inr(r.eyelets)],
    ["Subtotal", inr(r.subtotal)],
    ["GST 18% (CGST 9% + SGST 9%)", inr(r.gst)],
  ];
  return (
    <div className="rounded-[16px] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className={cn("text-base font-semibold tracking-[-0.02em]", INK)}>{tier === "dealer" ? "Dealer" : "Walk-in customer"}</p>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", tier === "dealer" ? "bg-[#6C55FC]/15 text-[#6C55FC]" : "bg-[#0098F2]/15 text-[#0098F2]")}>
          ₹{t.rate}/sq ft
        </span>
      </div>
      <dl className="mt-4 space-y-2 text-sm font-medium tracking-[-0.01em]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className={MUTED}>{k}</dt>
            <dd className={cn("tabular-nums", INK)}>{v}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-black/5 pt-3">
          <dt className={cn("font-semibold", INK)}>Total (rounded)</dt>
          <dd className={cn("text-xl font-semibold tracking-[-0.03em] tabular-nums", INK)}>{inr(r.total, 0)}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function Home() {
  return (
    <MarketingShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([appJsonLd, faqJsonLd]) }} />

      {/* HERO */}
      <section className="relative overflow-hidden px-5 pt-14 sm:pt-20">
        <VinylRoll className="absolute top-28 -left-8 hidden lg:block" />
        <SwatchFan className="absolute top-20 right-10 hidden rotate-12 lg:block" />
        <Eyelets className="absolute top-[360px] left-24 hidden lg:flex" />

        <div className="relative mx-auto max-w-[720px] text-center">
          <Eyebrow>Built by a print shop, for print shops</Eyebrow>
          <h1 className={cn("mt-5 text-[40px] leading-[48px] font-semibold tracking-[-0.03em] sm:text-[56px] sm:leading-[60px]", INK)}>
            Quote any signage job
            <br className="hidden sm:block" /> in 30 seconds
          </h1>
          <p className={cn("mx-auto mt-5 max-w-[520px] text-base leading-6 font-medium tracking-[-0.02em]", MUTED)}>
            Flex, vinyl, UV, ACP, channel letters, LED and 3D, with the right price for walk-in vs dealer every time.
            Turn it into a GST invoice with a UPI QR and send it on WhatsApp.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-2 sm:flex-row">
            <PillButton href="/signup" size="lg">Start 14-day free trial</PillButton>
            <PillButton href="#example" size="lg" variant="ghost">See a worked example</PillButton>
          </div>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {["No card needed", "Works on any phone", "GST ready"].map((t) => (
              <li key={t} className={cn("flex items-center gap-2 text-sm font-medium tracking-[-0.02em]", INK)}>
                <CheckDot /> {t}
              </li>
            ))}
          </ul>
        </div>

        <DocStack className="mt-14" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-[#F7FAFC]" />
      </section>

      {/* FOUNDER LINE */}
      <section className="px-5 py-20 sm:py-28">
        <figure className="mx-auto max-w-[760px] text-center">
          <blockquote className={cn("text-[22px] leading-8 font-semibold tracking-[-0.03em] sm:text-[24px]", INK)}>
            &ldquo;We run a 10ft flex printer, a 6ft UV, vinyl, CNC and 3D printers. Every quote meant a calculator,
            a rate diary and remembering who&apos;s a dealer. So we built the tool we wanted at our own counter.&rdquo;
          </blockquote>
          <figcaption className={cn("mt-4 text-sm font-medium tracking-[-0.02em]", MUTED)}>Founder, PrintFlow · runs a signage shop in India</figcaption>
        </figure>
      </section>

      {/* WHO IT'S FOR */}
      <section id="who" className="scroll-mt-24 bg-white px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-[1040px]">
          <SectionTitle center eyebrow="Who is this for?" title={<>Pricing that works the way<br className="hidden sm:block" /> signage is actually sold</>} />
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WHO.map((w) => (
              <Tile key={w.title} className="transition hover:-translate-y-0.5">
                <div className="flex items-center gap-3">
                  <IconTile icon={w.icon} tone={w.tone} />
                  <h3 className={cn("text-[17px] font-semibold tracking-[-0.03em]", INK)}>{w.title}</h3>
                </div>
                <Two className="mt-3 text-[15px]" a={w.a} b={w.b} />
              </Tile>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM / POINTS */}
      <section className="px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-[1040px]">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className={cn("text-[32px] leading-10 font-semibold tracking-[-0.03em] sm:text-[40px] sm:leading-[48px]", INK)}>
              Right price.
              <br />
              No calculator.
            </h2>
            <Two
              a="One rate per material doesn't run a print shop."
              b="Your dealer pays less than a walk-in, UV costs more than solvent, and a channel-letter job is part print, part fabrication, part LED. PrintFlow prices all of it from one rate card."
            />
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-3">
            {POINTS.map((p) => (
              <Tile key={p} className="flex min-h-[120px] items-end bg-white p-5">
                <p className={cn("text-[15px] leading-5 font-medium tracking-[-0.02em]", INK)}>{p}</p>
              </Tile>
            ))}
          </div>
          <PillButton href="/signup" className="mt-8">Make your first quote</PillButton>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-24 bg-white px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-[1040px]">
          <SectionTitle eyebrow="Features" title="Everything from the counter to delivery" sub="Built around how signage is priced in India — not adapted from a kirana billing app." />
          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <Tile key={f.title} className="flex gap-4">
                <IconTile icon={f.icon} tone={f.tone} />
                <div>
                  <h3 className={cn("text-[17px] font-semibold tracking-[-0.03em]", INK)}>{f.title}</h3>
                  <Two className="mt-1.5 text-[15px]" a={f.a} b={f.b} />
                </div>
              </Tile>
            ))}
          </div>

          {/* Showcase rows */}
          <div className="mt-20 grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h3 className={cn("text-2xl leading-8 font-semibold tracking-[-0.03em]", INK)}>
                Send one link on WhatsApp.
                <br />
                Get paid by UPI the same day.
              </h3>
              <Two className="mt-3" a="Every invoice carries a UPI QR for the exact balance." b="Customers scan with PhonePe, GPay or Paytm — part payments and advances are tracked for you." />
              <ul className="mt-6 space-y-2.5">
                {[
                  [MessageCircle, "One-tap WhatsApp share with a clean quote link"],
                  [QrCode, "UPI QR printed with the amount due"],
                  [IndianRupee, "Advances, part payments and dues in one place"],
                ].map(([Icon, t]) => (
                  <li key={t} className={cn("flex items-center gap-3 text-[15px] font-medium tracking-[-0.02em]", INK)}>
                    <Icon className="size-4 text-primary" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <SkyPanel className="flex min-h-[380px] items-center justify-center p-8">
              <DocCard tier="walkin" className="rotate-[-2deg]" />
            </SkyPanel>
          </div>

          <div className="mt-20 grid items-center gap-10 lg:grid-cols-2">
            <Tile className="order-2 overflow-x-auto p-5 lg:order-1">
              <div className="grid min-w-[480px] grid-cols-5 gap-2">
                {["Design", "Printing", "Fabrication", "Ready", "Delivered"].map((s, i) => (
                  <div key={s} className="rounded-[12px] bg-white p-2.5">
                    <p className="text-xs font-semibold tracking-[-0.01em] text-[#8D8D8D]">{s}</p>
                    <div className="mt-2 space-y-1.5">
                      {Array.from({ length: [2, 3, 1, 2, 1][i] }).map((_, k) => (
                        <div key={k} className="rounded-[8px] bg-[#FAFAFA] p-2">
                          <div className="h-1.5 w-4/5 rounded bg-black/10" />
                          <div className="mt-1 h-1.5 w-1/2 rounded bg-black/[0.06]" />
                          <span className={cn("mt-1.5 block h-1 w-6 rounded-full", ["bg-[#6C55FC]", "bg-[#0098F2]", "bg-amber-400", "bg-emerald-500", "bg-black/20"][i])} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Tile>
            <div className="order-1 lg:order-2">
              <h3 className={cn("text-2xl leading-8 font-semibold tracking-[-0.03em]", INK)}>
                Every invoice is a job.
                <br />
                Every job has a place.
              </h3>
              <Two className="mt-3" a="Move work from design to delivery in a tap." b="Printers, fabricators and the counter see the same board, so nothing waits on a phone call." />
            </div>
          </div>
        </div>
      </section>

      {/* WORKED EXAMPLE */}
      <section id="example" className="scroll-mt-24 px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-[1040px]">
          <SectionTitle
            eyebrow="Worked example"
            title="Same banner. Two customers. Two right prices."
            sub="A 10 × 4 ft flex banner with eyelets on all sides. Pick the customer — PrintFlow applies their rate to the print and the eyelets, adds 18% GST and rounds the total."
          />
          <Tile className="mt-10 grid gap-3 p-3 sm:grid-cols-2">
            <Breakdown tier="walkin" />
            <Breakdown tier="dealer" />
          </Tile>
          <p className={cn("mt-4 text-[13px] font-medium", MUTED)}>
            <Calculator className="mr-1 inline size-3.5" /> Illustrative rates. You set your own for every material, machine, quality and price list.
          </p>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-24 bg-white px-5 py-20 sm:py-28">
        <div className="mx-auto max-w-[1040px]">
          <SectionTitle center eyebrow="Pricing" title="Less than one flex banner a month" sub="Start with a 14-day free trial of Pro — no card needed. Free rate-card setup for the first 50 shops." />
          <div className="mt-12">
            <PlanCards />
          </div>
          <div className="mt-16">
            <h3 className={cn("mb-5 text-center text-xl font-semibold tracking-[-0.03em]", INK)}>PrintFlow vs typical billing apps</h3>
            <ComparisonTable />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-24 px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-[1040px] gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className={cn("text-[32px] leading-10 font-semibold tracking-[-0.03em] sm:text-[40px] sm:leading-[48px]", INK)}>FAQs</h2>
            <p className={cn("mt-3 text-base font-medium tracking-[-0.02em]", MUTED)}>Questions shop owners ask us at the counter.</p>
          </div>
          <Faq />
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-3 pb-20 sm:px-5">
        <SkyPanel className="mx-auto max-w-[1200px] px-6 pt-16 pb-0 text-center sm:pt-20">
          <h2 className="text-[32px] leading-10 font-semibold tracking-[-0.03em] text-white drop-shadow-[0_1px_8px_rgba(0,80,140,0.25)] sm:text-[40px] sm:leading-[48px]">
            Send a quote that gets
            <br /> you paid faster
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base font-medium tracking-[-0.02em] text-white/90">
            Set up your rate card once. Quote every job in seconds, at the right price, with your margin in view.
          </p>
          <div className="mt-7 flex justify-center">
            <PillButton href="/signup" size="lg">Start 14-day free trial</PillButton>
          </div>
          <p className="mt-3 text-[13px] font-medium text-white/85">No card needed · Cancel anytime</p>
          <div className="relative mx-auto mt-12 h-[200px] max-w-[760px] overflow-hidden sm:h-[230px]">
            <DocCard tier="dealer" number="QT/26-27/0143" compact className="absolute top-6 left-1/2 hidden -translate-x-[108%] -rotate-[5deg] sm:block" />
            <DocCard tier="walkin" compact className="absolute top-0 left-1/2 -translate-x-1/2 sm:translate-x-[-8%] sm:rotate-[3deg]" />
          </div>
        </SkyPanel>
      </section>
    </MarketingShell>
  );
}
