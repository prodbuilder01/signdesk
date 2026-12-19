import { cn } from "@/lib/utils";
import { CheckDot, CrossIcon } from "./site";
import { INK, MUTED, Mono, PillButton } from "./kit";
import { HairlineFigure } from "./hairline-figure";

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
  const art = {
    Free: ["aframe", "An A-frame pavement sign"],
    Pro: ["rollup", "A roll-up banner stand"],
    Business: ["pylon", "A pylon sign with a panel for each branch"],
  };
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {PLANS.map((p) => (
        <div
          key={p.name}
          className={cn(
            "relative flex flex-col overflow-hidden rounded-[14px] border bg-[#121212]",
            p.highlighted ? "border-[#002FFF]" : "border-white/[0.08]",
          )}
        >
          <div className="border-b border-white/[0.06] px-10 pt-5 pb-3">
            <HairlineFigure name={art[p.name][0]} label={art[p.name][1]} className="mx-auto max-w-[240px]" />
          </div>
          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-center justify-between">
              <h3 className={cn("text-[17px] font-medium tracking-[-0.01em]", INK)}>{p.name}</h3>
              {p.highlighted && (
                <Mono className="rounded-[4px] bg-[#002FFF] px-1.5 py-0.5 text-[11px] text-white">Most popular</Mono>
              )}
            </div>
            <p className={cn("mt-1 text-[13px]", MUTED)}>{p.tagline}</p>
            <div className="mt-6 flex items-baseline gap-1">
              <span className={cn("text-[40px] leading-none font-normal tracking-[-0.03em]", INK)}>{p.monthly}</span>
              <span className={cn("text-[13px]", MUTED)}>/month</span>
            </div>
            <p className={cn("mt-2 text-[13px]", MUTED)}>
              {p.yearly ? (
                <>
                  or <span className={INK}>{p.yearly}/year</span> · {p.yearlyNote}
                </>
              ) : (
                "Free forever"
              )}
              <span className="mt-0.5 block font-mono text-[11px] text-[#8B8B8B]">+ 18% GST</span>
            </p>
            <ul className="mt-6 flex-1 space-y-2.5">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5 text-[13px] text-[#D4D4D4]">
                  <CheckDot className="mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <PillButton href="/signup" variant={p.highlighted ? "accent" : "dark"} className="mt-8 w-full">
              {p.cta}
            </PillButton>
          </div>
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
  if (v === false) return <CrossIcon className="mx-auto h-4 w-4 text-white/20" />;
  return <span className="text-[12px] text-[#8B8B8B]">{v}</span>;
}

export function ComparisonTable() {
  return (
    <div className="overflow-x-auto rounded-[14px] border border-white/[0.08]">
      <table className="w-full min-w-[560px] text-[13px]">
        <thead className="bg-[#121212]">
          <tr className="border-b border-white/[0.08]">
            <th className="px-4 py-3 text-left font-mono text-[12px] font-normal text-[#8B8B8B]">Feature</th>
            <th className={cn("w-36 px-4 py-3 text-center font-medium", INK)}>PrintFlow</th>
            <th className="w-40 px-4 py-3 text-center font-normal text-[#A1A1A1]">Typical billing apps</th>
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((r, i) => (
            <tr key={r.feature} className={i ? "border-t border-white/[0.06]" : ""}>
              <td className="px-4 py-3 text-[#D4D4D4]">{r.feature}</td>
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
