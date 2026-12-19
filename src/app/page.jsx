import { Calculator, Quote } from "lucide-react";
import { MarketingShell, SITE_URL } from "@/components/marketing/site";
import { EXAMPLE, computeExample, inr } from "@/components/marketing/quote-mockup";
import { PlanCards, ComparisonTable } from "@/components/marketing/pricing-data";
import { Faq, FAQS } from "@/components/marketing/faq";
import { DIM, INK, IlloCard, MUTED, Mono, Painting, PillButton, SectionTitle, Two } from "@/components/marketing/kit";
import { HeroMockup } from "@/components/marketing/hero-mockup";
import { HairlineFigure } from "@/components/marketing/hairline-figure";
import { CountUp, HeroExpand, HorizontalGallery, Reveal, SlideText, Statement } from "@/components/marketing/motion";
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

const POINTS = [
  "Per sq ft, running ft, piece, hour or gram",
  "Walk-in, dealer and corporate price lists",
  "Finishing add-ons priced automatically",
  "CGST/SGST or IGST picked for you",
  "UPI QR with the exact amount due",
  "Unlimited quotes on Pro",
];

const FEATURES = [
  {
    art: "feat-rate-matrix",
    fig: "rates",
    title: "Rate matrix",
    a: "Material × machine × print quality.",
    b: "Star flex on the 10ft solvent is a different rate from the 6ft UV. PrintFlow knows that.",
  },
  {
    art: "feat-price-lists",
    fig: "tags",
    title: "Customer price lists",
    a: "Set walk-in, dealer and corporate rates once.",
    b: "Pick the customer and every line uses the right one.",
  },
  {
    art: "feat-measure",
    fig: "tape",
    title: "Every way you charge",
    a: "Area, perimeter, length, piece or measure.",
    b: "Frames by running ft, fabrication by the hour, 3D by the gram.",
  },
  {
    art: "feat-margin",
    fig: "scale",
    title: "Live profit margin",
    a: "Add your costs once.",
    b: "Each quote shows what you actually earn before you send it.",
  },
  {
    art: "feat-invoice",
    fig: "billbook",
    title: "GST invoices done right",
    a: "HSN/SAC, place of supply, amount in words.",
    b: "Tax invoice or simple bill, with a UPI QR for the balance.",
  },
  {
    art: "feat-job-board",
    fig: "belt",
    title: "Job board",
    a: "New → design → printing → ready → delivered.",
    b: "Drag a card and the whole shop knows what's next.",
  },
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
    <div className="p-6">
      <div className="flex items-center justify-between">
        <p className={cn("text-[15px] font-medium", INK)}>{tier === "dealer" ? "Dealer" : "Walk-in customer"}</p>
        <Mono className="text-[#8FA3FF]">₹{t.rate}/sq ft</Mono>
      </div>
      <dl className="mt-5 space-y-2.5 text-[13px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className={MUTED}>{k}</dt>
            <dd className="font-mono text-[#D4D4D4] tabular-nums">{v}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 border-t border-white/[0.08] pt-4">
          <dt className={INK}>Total (rounded)</dt>
          <dd className={cn("text-[28px] leading-none font-normal tracking-[-0.03em] tabular-nums", INK)}>
            <CountUp value={r.total} />
          </dd>
        </div>
      </dl>
    </div>
  );
}

const WRAP = "mx-auto max-w-[1120px] px-5";

export default function Home() {
  return (
    <MarketingShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([appJsonLd, faqJsonLd]) }} />

      {/* HERO */}
      <section className={cn(WRAP, "relative z-10 pt-16 pb-6 sm:pt-24")}>
        <div className="max-w-[640px]">
          <h1
            style={{ "--rv-delay": "0ms" }}
            className={cn("pf-rise text-[36px] leading-[1.1] font-normal tracking-[-0.025em] sm:text-[52px]", INK)}
          >
            Quote any signage job <br className="hidden sm:block" />
            in <span className="text-[#8FA3FF]">30 seconds.</span>
          </h1>
          <p
            style={{ "--rv-delay": "160ms" }}
            className={cn("pf-rise mt-5 max-w-[520px] text-[15px] leading-6", MUTED)}
          >
            Every print, signage and fabrication job, at the right price for walk-in and dealer customers. Turn it into
            a GST invoice with a UPI QR and send it on WhatsApp.
          </p>
          <div style={{ "--rv-delay": "220ms" }} className={cn("pf-rise", "mt-8 flex flex-wrap gap-2")}>
            <PillButton href="/signup" size="lg">
              Start 14-day free trial
            </PillButton>
            <PillButton href="#example" size="lg" variant="dark">
              See a worked example
            </PillButton>
          </div>
          <p style={{ "--rv-delay": "320ms" }} className={cn("pf-rise", "mt-5 font-mono text-[12px] text-[#8B8B8B]")}>
            No card needed · Works on any phone · GST ready
          </p>
        </div>
      </section>

      <HeroExpand backdrop={<Painting />} caption="Built for every print shop that's done with the rate diary.">
        <HeroMockup />
      </HeroExpand>

      {/* STATEMENT */}
      <Statement
        lead="A calculator, a rate diary, and remembering who's a dealer. That's how most print shops still quote. Time to change that."
        note={
          <div className="flex gap-4">
            <Quote className="mt-0.5 size-5 shrink-0 text-[#002FFF]" strokeWidth={1.75} aria-hidden />
            <div>
              Billing was the problem we kept putting off. Every quote and invoice meant working it out by hand, and
              that time added up. So I built the tool I wished we had at our own counter.
              <span className="mt-4 block text-[14px] leading-5 font-normal text-[#A1A1A1]">Founder, PrintFlow</span>
            </div>
          </div>
        }
      />

      {/* FEATURES — pinned, cards slide sideways */}
      <section id="features" className="scroll-mt-20 py-16 md:py-0">
        <HorizontalGallery
          header={<SectionTitle title="Features" sub="Built around how signage is actually priced." />}
        >
          {FEATURES.map((f) => (
            <IlloCard key={f.title} name={f.art} figure={f.fig} title={f.title} className="h-full">
              <Two a={f.a} b={f.b} className="text-[13px] leading-5" />
            </IlloCard>
          ))}
        </HorizontalGallery>
      </section>

      {/* RIGHT PRICE */}
      <section className="mt-16 border-y border-white/[0.06] bg-[#0B0B0B] md:mt-0">
        <div className={cn(WRAP, "grid gap-12 py-24 sm:py-32 lg:grid-cols-[1fr_1fr]")}>
          <Reveal from="left">
            <h2 className={cn("text-[32px] leading-[1.1] font-normal tracking-[-0.02em] sm:text-[44px]", INK)}>
              Right price.
              <br />
              <span className={DIM}>No calculator.</span>
            </h2>
            <Two
              className="mt-6 max-w-md text-[15px] leading-6"
              a="One rate per material doesn't run a print shop."
              b="Your dealer pays less than a walk-in, UV costs more than solvent, and a channel-letter job is part print, part fabrication, part LED. PrintFlow prices all of it from one rate card."
            />
            <PillButton href="/signup" className="mt-8">
              Make your first quote
            </PillButton>
          </Reveal>
          <ol className="self-end border-t border-white/[0.06]">
            {POINTS.map((p, i) => (
              <Reveal
                as="li"
                key={p}
                from="right"
                delay={i * 80}
                className="flex items-baseline gap-5 border-b border-white/[0.06] py-4"
              >
                <Mono className="text-[#8FA3FF]">{String(i + 1).padStart(2, "0")}</Mono>
                <span className="text-[15px] text-[#D4D4D4]">{p}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* SHARE */}
      <section className="pt-24 sm:pt-32">
        <SlideText>Everything from the counter to delivery.</SlideText>
        <div className={cn(WRAP, "pt-16 pb-28 sm:pb-36")}>
          {/* Sharing row */}
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal from="left">
              <h3 className={cn("text-[26px] leading-[1.2] font-normal tracking-[-0.02em] sm:text-[32px]", INK)}>
                Send one link on WhatsApp.
                <br />
                <span className={DIM}>Get paid by UPI the same day.</span>
              </h3>
              <Two
                className="mt-5 max-w-md text-[15px] leading-6"
                a="Every invoice carries a UPI QR for the exact balance."
                b="Customers scan with PhonePe, GPay or Paytm. Advances and part payments are tracked for you."
              />
            </Reveal>
            <Reveal from="right" delay={120} className="rounded-[14px] border border-white/[0.08] bg-[#121212] p-8">
              <HairlineFigure
                name="upi"
                label="A UPI QR code stand on a shop counter, with a scan line reading the code"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* WORKED EXAMPLE */}
      <section id="example" className="scroll-mt-20 border-t border-white/[0.06]">
        <div className={cn(WRAP, "py-28 sm:py-36")}>
          <Reveal>
            <SectionTitle
              title="Same banner. Two customers. Two right prices."
              sub="A 10 × 4 ft flex banner with eyelets on all sides. Pick the customer and PrintFlow applies their rate to the print and the eyelets, adds 18% GST and rounds the total."
            />
          </Reveal>
          <Reveal delay={120} className="mt-10 overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#121212]">
            <div className="border-b border-white/[0.06] px-6 py-8 sm:px-16">
              <HairlineFigure
                name="banner"
                label="A 10 by 4 ft flex banner ruled into 40 square feet, with eyelets and dimension lines"
                crop={[44, 50, 312, 200]}
                className="mx-auto max-w-[1000px]"
              />
            </div>
            <div className="grid divide-y divide-white/[0.06] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <Breakdown tier="walkin" />
              <Breakdown tier="dealer" />
            </div>
          </Reveal>
          <p className="mt-4 flex items-center gap-1.5 font-mono text-[12px] text-[#8B8B8B]">
            <Calculator className="size-3.5" aria-hidden /> Illustrative rates. You set your own for every material,
            machine, quality and price list.
          </p>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-20 border-t border-white/[0.06] bg-[#0B0B0B] pt-24 sm:pt-32">
        <SlideText reverse className="text-[#6E6E6E]">
          Less than one flex banner a month.
        </SlideText>
        <div className={cn(WRAP, "pt-16 pb-28 sm:pb-36")}>
          <Reveal>
            <SectionTitle title="Membership." sub="Start with a 14-day free trial of Pro, no card needed." />
          </Reveal>
          <Reveal delay={120} className="mt-10">
            <PlanCards />
          </Reveal>
          <Reveal className="mt-20">
            <h3 className={cn("mb-6 text-[22px] font-normal tracking-[-0.02em]", INK)}>
              PrintFlow vs typical billing apps
            </h3>
            <ComparisonTable />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={cn(WRAP, "grid scroll-mt-20 gap-10 py-28 sm:py-36 lg:grid-cols-[1fr_1.6fr]")}>
        <Reveal from="left">
          <SectionTitle title="Answers" sub="Questions shop owners ask us at the counter." />
        </Reveal>
        <Reveal delay={120}>
          <Faq />
        </Reveal>
      </section>

      {/* FINAL CTA */}
      <section className="border-t border-white/[0.06]">
        <div className={cn(WRAP, "pt-28 pb-10 text-center sm:pt-36")}>
          <Reveal
            as="h2"
            className={cn(
              "mx-auto max-w-[620px] text-[34px] leading-[1.1] font-normal tracking-[-0.025em] sm:text-[48px]",
              INK,
            )}
          >
            Your counter
            <br />
            has a system now.
          </Reveal>
          <Reveal as="p" delay={100} className={cn("mx-auto mt-5 max-w-md text-[15px] leading-6", MUTED)}>
            Set up your rate card once. Quote every job in seconds, at the right price, with your margin in view.
          </Reveal>
          <Reveal delay={200} className="mt-8 flex justify-center gap-2">
            <PillButton href="/signup" size="lg">
              Start 14-day free trial
            </PillButton>
            <PillButton href="/pricing" size="lg" variant="dark">
              See pricing
            </PillButton>
          </Reveal>
          <Reveal delay={300} className="mx-auto mt-16 max-w-[640px]">
            <HairlineFigure
              name="shops"
              label="A row of print shops with signboards; one rolls its shutter up and lights its sign"
            />
          </Reveal>
        </div>
      </section>
    </MarketingShell>
  );
}
