import { cn } from "@/lib/utils";

/* Worked example: 10 × 4 ft flex with eyelets all round, 18% GST, rounded total. */
export function computeExample(rate, eyelet) {
  const area = 10 * 4;
  const rft = 2 * (10 + 4);
  const print = area * rate;
  const eyelets = rft * eyelet;
  const subtotal = print + eyelets;
  const gst = Math.round(subtotal * 0.18 * 100) / 100;
  const total = Math.round(subtotal + gst);
  return { area, rft, print, eyelets, subtotal, gst, total };
}

export const EXAMPLE = {
  walkin: { label: "Walk-in", rate: 12, eyelet: 2 },
  dealer: { label: "Dealer", rate: 8, eyelet: 1.5 },
};

export const inr = (n, frac = 2) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: frac, maximumFractionDigits: frac });

const Label = ({ children }) => (
  <p className="text-xs font-medium tracking-[0.08em] text-[#5F6368] uppercase">{children}</p>
);

/** A white quote document card (our own design). */
export function DocCard({ tier = "walkin", number = "QT/26-27/0142", customer = "Sri Sai Medicals", className, compact }) {
  const t = EXAMPLE[tier];
  const r = computeExample(t.rate, t.eyelet);
  return (
    <div className={cn("w-[340px] rounded-[16px] bg-white p-5 text-[#1E1E1E] shadow-[0_1.8px_8px_rgba(0,0,0,0.05),0_0.9px_2.7px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04]", className)}>
      <div className="flex items-start justify-between">
        <div>
          <Label>Quote no</Label>
          <p className="mt-0.5 font-mono text-xs text-[#1E1E1E]">{number}</p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", tier === "dealer" ? "bg-[#6C55FC]/15 text-[#4B33D6]" : "bg-[#0098F2]/15 text-[#005A9E]")}>
          {t.label} price
        </span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <Label>From</Label>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="flex size-5 items-center justify-center rounded-md bg-[#0D111B] text-[8px] font-bold text-white">SF</span>
            <p className="text-[13px] font-semibold tracking-[-0.02em]">Sai Flex &amp; Signs</p>
          </div>
          <p className="mt-0.5 text-xs text-[#5F6368]">Ameerpet, Hyderabad</p>
        </div>
        <div>
          <Label>To</Label>
          <p className="mt-1.5 text-[13px] font-semibold tracking-[-0.02em]">{tier === "dealer" ? "Ravi Ads (dealer)" : customer}</p>
          <p className="mt-0.5 text-xs text-[#5F6368]">{tier === "dealer" ? "Dealer price list" : "Walk-in customer"}</p>
        </div>
      </div>
      {!compact && (
        <div className="mt-4 space-y-1.5 border-t border-dashed border-black/10 pt-3 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-[#1E1E1E]">Star flex · 10 × 4 ft · {r.area} sq ft × ₹{t.rate}</span>
            <span className="tabular-nums">{inr(r.print)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#1E1E1E]">+ Eyelets · {r.rft} rft × ₹{t.eyelet}</span>
            <span className="tabular-nums">{inr(r.eyelets)}</span>
          </div>
          <div className="flex justify-between gap-2 text-[#5F6368]">
            <span>CGST 9% + SGST 9%</span>
            <span className="tabular-nums">{inr(r.gst)}</span>
          </div>
        </div>
      )}
      <div className="mt-3 flex items-end justify-between border-t border-black/5 pt-3">
        <div>
          <Label>Total</Label>
          <p className="mt-0.5 text-[22px] leading-7 font-semibold tracking-[-0.03em] tabular-nums">{inr(r.total, 0)}</p>
        </div>
        <span className="rounded-full bg-[#25D366]/15 px-2.5 py-1 text-xs font-semibold text-[#0A5C31]">Send on WhatsApp</span>
      </div>
    </div>
  );
}

/** Fanned stack of documents used in the hero. */
export function DocStack({ className }) {
  const walk = computeExample(EXAMPLE.walkin.rate, EXAMPLE.walkin.eyelet);
  const deal = computeExample(EXAMPLE.dealer.rate, EXAMPLE.dealer.eyelet);
  return (
    <div
      role="img"
      aria-label={`Two PrintFlow quotes for the same 10 by 4 ft banner: walk-in customer ${inr(walk.total, 0)}, dealer ${inr(deal.total, 0)}`}
      className={cn("relative mx-auto max-w-[980px] pb-10", className)}
    >
      <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-center lg:gap-0">
        <DocCard tier="walkin" className="relative z-10 max-w-full lg:-rotate-2" />

        {/* Connector: same job, two prices */}
        <div className="relative z-20 flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E1E1E] shadow-[0_2px_10px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06] lg:mx-5 lg:shrink-0">
          <span className="size-1.5 rounded-full bg-[#0098F2]" aria-hidden />
          Same 10 × 4 ft banner
          <span className="size-1.5 rounded-full bg-[#6C55FC]" aria-hidden />
        </div>

        <DocCard tier="dealer" number="QT/26-27/0143" className="relative hidden max-w-full lg:block lg:translate-y-4 lg:rotate-2" />
        <p className="max-w-[340px] text-center text-sm font-medium text-[#5F6368] lg:hidden">
          A dealer pays <span className="font-semibold text-[#4B33D6]">{inr(deal.total, 0)}</span> for the same job — picked automatically.
        </p>
      </div>
    </div>
  );
}

/** Kept for any older imports. */
export function QuoteMockup(props) {
  return <DocStack {...props} />;
}
