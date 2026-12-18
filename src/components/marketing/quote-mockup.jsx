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
  <p className="text-[11px] font-medium tracking-[0.08em] text-[#8D8D8D] uppercase">{children}</p>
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
          <p className="mt-0.5 font-mono text-[11px] text-[#1E1E1E]/80">{number}</p>
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", tier === "dealer" ? "bg-[#6C55FC]/15 text-[#6C55FC]" : "bg-[#0098F2]/15 text-[#0098F2]")}>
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
          <p className="mt-0.5 text-[11px] text-[#8D8D8D]">Ameerpet, Hyderabad</p>
        </div>
        <div>
          <Label>To</Label>
          <p className="mt-1.5 text-[13px] font-semibold tracking-[-0.02em]">{tier === "dealer" ? "Ravi Ads (dealer)" : customer}</p>
          <p className="mt-0.5 text-[11px] text-[#8D8D8D]">{tier === "dealer" ? "Dealer price list" : "Walk-in customer"}</p>
        </div>
      </div>
      {!compact && (
        <div className="mt-4 space-y-1.5 border-t border-dashed border-black/10 pt-3 text-[11px]">
          <div className="flex justify-between gap-2">
            <span className="text-[#1E1E1E]/80">Star flex · 10 × 4 ft · {r.area} sq ft × ₹{t.rate}</span>
            <span className="tabular-nums">{inr(r.print)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#1E1E1E]/80">+ Eyelets · {r.rft} rft × ₹{t.eyelet}</span>
            <span className="tabular-nums">{inr(r.eyelets)}</span>
          </div>
          <div className="flex justify-between gap-2 text-[#8D8D8D]">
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
        <span className="rounded-full bg-[#25D366]/15 px-2.5 py-1 text-[11px] font-semibold text-[#128C4B]">Send on WhatsApp</span>
      </div>
    </div>
  );
}

/** Fanned stack of documents used in the hero. */
export function DocStack({ className }) {
  return (
    <div role="img" className={cn("relative mx-auto h-[330px] w-full max-w-[760px]", className)} aria-label="Two PrintFlow quotes for the same banner: walk-in ₹632 and dealer ₹427">
      <DocCard tier="dealer" number="QT/26-27/0143" className="absolute top-8 left-1/2 hidden -translate-x-[105%] -rotate-[6deg] opacity-90 sm:block" />
      <DocCard tier="walkin" className="absolute top-0 left-1/2 z-10 -translate-x-1/2 sm:translate-x-[-12%] sm:rotate-[3deg]" />
      <div className="absolute top-14 left-1/2 hidden w-[220px] translate-x-[95%] rotate-[8deg] rounded-[16px] bg-white p-4 shadow-[0_1.8px_8px_rgba(0,0,0,0.05),0_0.9px_2.7px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] lg:block">
        <Label>Scan to pay</Label>
        <div className="mt-2 grid size-20 grid-cols-7 gap-[2px] rounded-md border border-black/5 p-1.5">
          {Array.from({ length: 49 }).map((_, i) => (
            <span key={i} className={cn("rounded-[1px]", (i * 13 + 5) % 3 ? "bg-[#1E1E1E]" : "bg-transparent")} />
          ))}
        </div>
        <p className="mt-2 text-[11px] font-medium">UPI · ₹632.00</p>
        <p className="text-[11px] text-[#8D8D8D]">saiflex@okhdfcbank</p>
      </div>
    </div>
  );
}

/** Kept for any older imports. */
export function QuoteMockup(props) {
  return <DocStack {...props} />;
}
