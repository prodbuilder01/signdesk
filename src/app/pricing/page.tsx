import type { Metadata } from "next";
import Link from "next/link";
import { MarketingShell, SITE_URL } from "@/components/marketing/site";
import { PlanCards, ComparisonTable } from "@/components/marketing/pricing-data";
import { Faq } from "@/components/marketing/faq";

export const metadata: Metadata = {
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
      <section className="bg-gradient-to-b from-brand-50/70 to-white">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-14 text-center sm:px-6 sm:pt-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Pricing</p>
          <h1 className="mx-auto mt-2 max-w-3xl text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Simple plans that pay for themselves on the first job.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            All prices in INR, plus 18% GST. Pay monthly or yearly and get 2 months free. Cancel anytime.
          </p>
          <div className="mx-auto mt-6 flex max-w-xl flex-col items-center justify-center gap-2 text-sm sm:flex-row sm:gap-4">
            <span className="badge bg-emerald-50 px-3 py-1 text-emerald-700">14-day free trial of Pro · no card</span>
            <span className="badge bg-amber-50 px-3 py-1 text-amber-800">Free rate-card setup for first 50 shops</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <PlanCards />
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          PrintFlow vs typical billing apps
        </h2>
        <ComparisonTable />
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h2 className="mb-6 text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">Frequently asked questions</h2>
        <Faq />
      </section>

      <section className="px-4 pb-20 pt-6 text-center sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-ink">Ready to quote faster?</h2>
        <p className="mt-2 text-slate-600">Set up in minutes. Your first 14 days of Pro are on us.</p>
        <Link href="/signup" className="btn-primary mt-6 px-6 py-3 text-base">
          Start free trial
        </Link>
      </section>
    </MarketingShell>
  );
}
