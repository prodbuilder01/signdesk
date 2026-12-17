import Link from "next/link";
import { CheckIcon, CrossIcon } from "./site";

type Plan = {
  name: string;
  tagline: string;
  monthly: string;
  yearly?: string;
  yearlyNote?: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
};

export const PLANS: Plan[] = [
  {
    name: "Free",
    tagline: "For trying it out on a small counter",
    monthly: "₹0",
    features: ["1 user", "30 invoices / month", "Rate card & quote builder", "GST invoices with UPI QR", "WhatsApp quote sharing"],
    cta: "Start free",
  },
  {
    name: "Pro",
    tagline: "For a busy shop with a few staff",
    monthly: "₹499",
    yearly: "₹4,999",
    yearlyNote: "2 months free",
    features: [
      "Unlimited quotes & invoices",
      "Walk-in / Dealer / Corporate tiers",
      "Material × machine × quality rate matrix",
      "GST: CGST/SGST/IGST, HSN/SAC",
      "UPI QR on every invoice",
      "Live profit margin on quotes",
      "Up to 3 users",
    ],
    cta: "Start 14-day free trial",
    highlighted: true,
  },
  {
    name: "Business",
    tagline: "For shops with production staff & dealers",
    monthly: "₹999",
    yearly: "₹9,999",
    yearlyNote: "2 months free",
    features: [
      "Everything in Pro",
      "Job status board (design → delivered)",
      "Dealer portal (coming soon)",
      "Unlimited users",
      "Priority WhatsApp support",
    ],
    cta: "Start 14-day free trial",
  },
];

export function PlanCards() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {PLANS.map((p) => (
        <div
          key={p.name}
          className={`relative flex flex-col rounded-2xl border bg-white p-6 ${
            p.highlighted ? "border-brand-600 shadow-xl shadow-brand-600/10 ring-1 ring-brand-600" : "border-slate-200"
          }`}
        >
          {p.highlighted && (
            <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
              Most popular
            </span>
          )}
          <h3 className="text-lg font-semibold text-ink">{p.name}</h3>
          <p className="mt-1 text-sm text-slate-500">{p.tagline}</p>
          <div className="mt-5 flex items-baseline gap-1">
            <span className="text-4xl font-bold tracking-tight text-ink">{p.monthly}</span>
            <span className="text-sm text-slate-500">/month</span>
          </div>
          {p.yearly ? (
            <p className="mt-1 text-sm text-slate-600">
              or <span className="font-semibold text-ink">{p.yearly}/year</span>{" "}
              <span className="badge bg-emerald-50 text-emerald-700">{p.yearlyNote}</span>
            </p>
          ) : (
            <p className="mt-1 text-sm text-slate-600">Free forever</p>
          )}
          <p className="mt-1 text-xs text-slate-400">+ 18% GST</p>
          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
            {p.features.map((f) => (
              <li key={f} className="flex gap-2">
                <CheckIcon className="mt-0.5 h-4 w-4 text-brand-600" />
                {f}
              </li>
            ))}
          </ul>
          <Link href="/signup" className={`${p.highlighted ? "btn-primary" : "btn-ghost"} mt-8 w-full py-2.5`}>
            {p.cta}
          </Link>
        </div>
      ))}
    </div>
  );
}

const COMPARISON: { feature: string; us: boolean | string; them: boolean | string }[] = [
  { feature: "Rates by material × machine × print quality", us: true, them: "One rate per item" },
  { feature: "Walk-in / Dealer / Corporate pricing applied automatically", us: true, them: false },
  { feature: "Per sq ft, running ft, per piece, per hour / gram", us: true, them: "Mostly per piece" },
  { feature: "Fabrication, LED, channel letter & 3D estimating", us: true, them: false },
  { feature: "Finishing add-ons (eyelets, lamination, frames)", us: true, them: "Manual line items" },
  { feature: "Live profit margin on every quote", us: true, them: false },
  { feature: "GST invoice with CGST/SGST/IGST, HSN/SAC, amount in words", us: true, them: true },
  { feature: "UPI QR printed on every invoice", us: true, them: "Sometimes" },
  { feature: "Share quote on WhatsApp in one tap", us: true, them: "Sometimes" },
  { feature: "Job board: design → printing → fabrication → delivered", us: true, them: false },
  { feature: "Works on phone, installable like an app", us: true, them: "Often desktop-only" },
  { feature: "Simple monthly plan, cancel anytime", us: true, them: "Often yearly / one-time license" },
];

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <CheckIcon className="mx-auto h-5 w-5 text-emerald-600" />;
  if (v === false) return <CrossIcon className="mx-auto h-5 w-5 text-slate-300" />;
  return <span className="text-xs text-slate-500">{v}</span>;
}

export function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th className="px-4 py-3 text-left font-medium text-slate-600">Feature</th>
            <th className="w-36 px-4 py-3 text-center font-semibold text-brand-700">PrintFlow</th>
            <th className="w-40 px-4 py-3 text-center font-medium text-slate-500">Typical billing apps</th>
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((r) => (
            <tr key={r.feature} className="border-b border-slate-100 last:border-0">
              <td className="px-4 py-3 text-slate-700">{r.feature}</td>
              <td className="px-4 py-3 text-center"><Cell v={r.us} /></td>
              <td className="px-4 py-3 text-center"><Cell v={r.them} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
