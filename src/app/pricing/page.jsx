import { MarketingShell, CheckDot, SITE_URL } from "@/components/marketing/site";
import { PlanCards, ComparisonTable } from "@/components/marketing/pricing-data";
import { Faq } from "@/components/marketing/faq";
import { DocCard } from "@/components/marketing/quote-mockup";
import { Eyebrow, INK, MUTED, PillButton, SkyPanel } from "@/components/marketing/kit";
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
      <section className="px-5 pt-14 pb-12 text-center sm:pt-20">
        <Eyebrow>Pricing</Eyebrow>
        <h1 className={cn("mx-auto mt-5 max-w-[640px] text-[40px] leading-[48px] font-semibold tracking-[-0.03em] sm:text-[52px] sm:leading-[58px]", INK)}>
          Simple plans that pay for themselves on the first job
        </h1>
        <p className={cn("mx-auto mt-4 max-w-[520px] text-base leading-6 font-medium tracking-[-0.02em]", MUTED)}>
          All prices in INR, plus 18% GST. Pay monthly, or yearly and get 2 months free. Cancel anytime.
        </p>
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {["14-day free trial of Pro", "No card needed", "Free rate-card setup for first 50 shops"].map((t) => (
            <li key={t} className={cn("flex items-center gap-2 text-sm font-medium tracking-[-0.02em]", INK)}>
              <CheckDot /> {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="px-5 pb-20">
        <div className="mx-auto max-w-[1040px]">
          <PlanCards />
        </div>
      </section>

      <section className="bg-white px-5 py-20">
        <div className="mx-auto max-w-[860px]">
          <h2 className={cn("mb-8 text-center text-[28px] leading-9 font-semibold tracking-[-0.03em] sm:text-[32px] sm:leading-10", INK)}>
            PrintFlow vs typical billing apps
          </h2>
          <ComparisonTable />
        </div>
      </section>

      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-[1040px] gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className={cn("text-[32px] leading-10 font-semibold tracking-[-0.03em]", INK)}>FAQs</h2>
            <p className={cn("mt-3 text-base font-medium tracking-[-0.02em]", MUTED)}>Anything else? Write to us any time.</p>
          </div>
          <Faq />
        </div>
      </section>

      <section className="px-3 pb-20 sm:px-5">
        <SkyPanel className="mx-auto grid max-w-[1200px] items-center gap-8 px-6 py-14 sm:px-12 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <h2 className="text-[32px] leading-10 font-semibold tracking-[-0.03em] text-white drop-shadow-[0_1px_8px_rgba(0,80,140,0.25)]">
              Ready to quote faster?
            </h2>
            <p className="mt-3 text-base font-medium tracking-[-0.02em] text-white/90">Set up in minutes. Your first 14 days of Pro are on us.</p>
            <PillButton href="/signup" size="lg" className="mt-7">Start free trial</PillButton>
          </div>
          <div className="flex justify-center">
            <DocCard tier="dealer" number="QT/26-27/0143" className="max-w-full rotate-[2deg]" />
          </div>
        </SkyPanel>
      </section>
    </MarketingShell>
  );
}
