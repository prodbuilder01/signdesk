import { Plus } from "lucide-react";
import { SUPPORT_EMAIL } from "./site";

export const FAQS = [
  {
    q: "Does PrintFlow make proper GST invoices?",
    a: "Yes. Enter your GSTIN once and every invoice shows HSN/SAC codes, CGST + SGST for in-state customers or IGST for inter-state customers (picked automatically from the place of supply), the customer's GSTIN, and the total amount in words.",
  },
  {
    q: "Does it work offline? Do I need a computer?",
    a: "PrintFlow works in any phone or computer browser — Chrome, Safari, anything. You can install it on your phone's home screen so it opens like an app. It needs an internet connection to save quotes and invoices, so your data is safe even if the phone is lost.",
  },
  {
    q: "Can I charge dealers and walk-in customers different rates?",
    a: "Yes — that's the core of PrintFlow. Set a rate for each material, machine and print quality, then set Walk-in, Dealer and Corporate prices. Pick the customer and the right price is applied automatically on every line.",
  },
  {
    q: "What about fabrication, LED, channel letters and 3D printing?",
    a: "Each item can be priced per sq ft, per running ft (frames, eyelets, beading), per piece, per hour (fabrication, soldering, site visits) or per gram (3D printing). Combine them in one quote with finishing add-ons.",
  },
  {
    q: "Can I export my data?",
    a: "Yes. Your customers, quotes and invoices belong to you. You can export them to CSV / Excel at any time, including after you cancel.",
  },
  {
    q: "Is Hindi or Telugu supported?",
    a: "The app is in English today. Hindi and Telugu are coming soon — tell us which language you want next.",
  },
  {
    q: "What happens after the 14-day trial?",
    a: "No card is needed to start. After 14 days you can pick Pro or Business, or continue on the Free plan (1 user, 30 invoices a month). Nothing is deleted.",
  },
  {
    q: "Will you help me set up my rate card?",
    a: `Yes. For the first 50 shops we set up your rate card for free — send us your current rate list (photo or Excel) at ${SUPPORT_EMAIL} or on WhatsApp after you sign up.`,
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
      {FAQS.map((f) => (
        <details key={f.q} className="group [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] text-[#EDEDED] focus-visible:outline-2 focus-visible:outline-white/60">
            {f.q}
            <Plus className="size-4 shrink-0 text-[#8B8B8B] transition group-open:rotate-45 group-open:text-[#8FA3FF] motion-reduce:transition-none" />
          </summary>
          <p className="pr-8 pb-5 text-[14px] leading-[22px] text-[#A1A1A1]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
