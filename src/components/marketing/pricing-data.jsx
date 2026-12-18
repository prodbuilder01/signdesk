import { cn } from "@/lib/utils";
import { CheckDot, CrossIcon } from "./site";
import { Eyebrow, INK, MUTED, PillButton } from "./kit";

export const PLANS = [
  {
    name: "Free",
    tagline: "For trying it out on a small counter",
    monthly: "₹0",
    features: [
      "1 user",
      "30 invoices / month",
      "Rate card & quote builder",
      "GST invoices with UPI QR",
      "WhatsApp quote sharing",
    ],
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
    <div className="grid gap-3 lg:grid-cols-3">
      {PLANS.map((p) => (
        <div
          key={p.name}
          className={cn(
            "relative flex flex-col rounded-[20px] p-6",
            p.highlighted ? "bg-white shadow-[0_1.8px_8px_rgba(0,0,0,0.05),0_0.9px_2.7px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.06]" : "bg-[#FAFAFA]",
          )}
        >
          <div className="flex items-center justify-between">
            <h3 className={cn("text-[17px] font-semibold tracking-[-0.03em]", INK)}>{p.name}</h3>
            {p.highlighted && <Eyebrow className="py-0.5 text-xs">Most popular</Eyebrow>}
          </div>
          <p className={cn("mt-1 text-sm font-medium tracking-[-0.02em]", MUTED)}>{p.tagline}</p>
          <div className="mt-6 flex items-baseline gap-1">
            <span className={cn("text-[40px] leading-none font-semibold tracking-[-0.04em]", INK)}>{p.monthly}</span>
            <span className={cn("text-sm font-medium", MUTED)}>/month</span>
          </div>
          <p className={cn("mt-2 text-sm font-medium tracking-[-0.02em]", MUTED)}>
            {p.yearly ? (
              <>
                or <span className={INK}>{p.yearly}/year</span> · {p.yearlyNote}
              </>
            ) : (
              "Free forever"
            )}
            <span className="block text-xs">+ 18% GST</span>
          </p>
          <ul className="mt-6 flex-1 space-y-2.5">
            {p.features.map((f) => (
              <li key={f} className={cn("flex gap-2.5 text-sm font-medium tracking-[-0.02em]", INK)}>
                <CheckDot className="mt-px" />
                {f}
              </li>
            ))}
          </ul>
          <PillButton href="/signup" variant={p.highlighted ? "dark" : "light"} className="mt-8 w-full">
            {p.cta}
          </PillButton>
        </div>
      ))}
    </div>
  );
}

const COMPARISON = [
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

function Cell({ v }) {
  if (v === true) return <CheckDot className="mx-auto" />;
  if (v === false) return <CrossIcon className="mx-auto h-4 w-4 text-black/20" />;
  return <span className={cn("text-xs font-medium", MUTED)}>{v}</span>;
}

export function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-[20px] bg-[#FAFAFA] p-2">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr>
            <th className={cn("px-4 py-3 text-left font-medium", MUTED)}>Feature</th>
            <th className={cn("w-36 px-4 py-3 text-center font-semibold", INK)}>PrintFlow</th>
            <th className={cn("w-40 px-4 py-3 text-center font-medium", MUTED)}>Typical billing apps</th>
          </tr>
        </thead>
        <tbody className="rounded-[16px] bg-white">
          {COMPARISON.map((r, i) => (
            <tr key={r.feature} className={i ? "border-t border-black/5" : ""}>
              <td className={cn("px-4 py-3 font-medium tracking-[-0.02em]", INK)}>{r.feature}</td>
              <td className="px-4 py-3 text-center">
                <Cell v={r.us} />
              </td>
              <td className="px-4 py-3 text-center">
                <Cell v={r.them} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
