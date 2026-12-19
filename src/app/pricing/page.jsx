import { MarketingShell, SITE_URL } from "@/components/marketing/site";
import { PlanCards, ComparisonTable } from "@/components/marketing/pricing-data";
import { Faq } from "@/components/marketing/faq";
import { INK, MUTED, PillButton, SectionTitle } from "@/components/marketing/kit";
import { HairlineFigure } from "@/components/marketing/hairline-figure";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Pricing",
  description:
    "Simple monthly pricing for print and signage shops. Free plan, Pro at ₹499/month and Business at ₹999/month (+ GST). 14-day free trial of Pro, no card needed.",
  alternates: { canonical: `${SITE_URL}/pricing` },
  openGraph: {
    title: "PrintFlow pricing — from ₹0 to ₹999/month",
    description: "14-day free trial of Pro, no card needed. Free rate-card setup for the first 50 shops.",
    url: `${SITE_URL}/pricing`,
    locale: "en_IN",
  },
};

export default function PricingPage() {
  return (
    <MarketingShell>
      <section className="mx-auto max-w-[1120px] px-5 pt-16 pb-12 sm:pt-24">
        <h1
          className={cn("max-w-[680px] text-[36px] leading-[1.1] font-normal tracking-[-0.025em] sm:text-[52px]", INK)}
        >
          Simple plans that pay for themselves on the first job.
        </h1>
        <p className={cn("mt-5 max-w-[520px] text-[15px] leading-6", MUTED)}>
          All prices in INR, plus 18% GST. Pay monthly, or yearly and get 2 months free. Cancel anytime.
        </p>
        <p className="mt-5 font-mono text-[12px] text-[#8B8B8B]">
          14-day free trial of Pro · No card needed · Free rate-card setup for first 50 shops
        </p>
      </section>

      <section className="mx-auto max-w-[1120px] px-5 pb-28">
        <PlanCards />
      </section>

      <section className="border-t border-white/[0.06] bg-[#0B0B0B]">
        <div className="mx-auto max-w-[900px] px-5 py-28">
          <SectionTitle title="PrintFlow vs typical billing apps" className="mb-8" />
          <ComparisonTable />
        </div>
      </section>

      <section className="mx-auto grid max-w-[1120px] gap-10 px-5 py-28 lg:grid-cols-[1fr_1.6fr]">
        <SectionTitle title="Answers" sub="Anything else? Write to us any time." />
        <Faq />
      </section>

      <section className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1120px] px-5 pt-28 pb-10 text-center">
          <h2 className={cn("text-[32px] leading-[1.1] font-normal tracking-[-0.025em] sm:text-[44px]", INK)}>
            Ready to quote faster?
          </h2>
          <p className={cn("mt-4 text-[15px]", MUTED)}>Set up in minutes. Your first 14 days of Pro are on us.</p>
          <PillButton href="/signup" size="lg" className="mt-8">
            Start free trial
          </PillButton>
          <div className="mx-auto mt-16 max-w-[640px]">
            <HairlineFigure
              name="shops"
              label="A row of print shops with signboards; one rolls its shutter up and lights its sign"
            />
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
