import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { listProducts } from "@/lib/data";
import { BusinessStep, PaymentsStep, RatesStep, ServicesStep } from "@/components/onboarding";
import { SERVICES } from "@/lib/seed";

export const metadata = { title: "Set up your shop" };

const STEPS = [
  { n: 1, title: "Your business", sub: "Name, GST and address — exactly as they should print on invoices." },
  { n: 2, title: "What you do", sub: "Pick your machines and services. We'll build a rate card around them." },
  { n: 3, title: "Your prices", sub: "Set walk-in and dealer rates. Quotes will pick the right one automatically." },
  { n: 4, title: "Getting paid", sub: "Add UPI so customers can scan and pay from the invoice." },
  { n: 5, title: "All set", sub: "" },
];

export default async function Onboarding({ searchParams }: PageProps<"/onboarding">) {
  const { org, user } = await requireUser();
  const sp = await searchParams;
  const asked = Number(sp.step) || org.onboardingStep;
  if (org.onboardingStep >= 5 && !sp.step) redirect("/app");
  const step = Math.min(Math.max(1, asked), org.onboardingStep);
  const meta = STEPS[step - 1];

  let body: React.ReactNode = null;
  if (step === 1) body = <BusinessStep org={org} />;
  else if (step === 2) body = <ServicesStep selected={org.services ?? []} />;
  else if (step === 3) {
    const rows = await listProducts(org.id, true);
    body = (
      <RatesStep
        items={rows.map((r) => ({
          id: r.id, name: r.name, category: r.category, mode: r.mode, unitLabel: r.unitLabel,
          retail: Number(r.rateRetail), dealer: r.rateDealer == null ? null : Number(r.rateDealer),
          cost: r.cost == null ? null : Number(r.cost), active: r.active,
          detail: [r.machine, r.quality].filter(Boolean).join(" · "),
        }))}
      />
    );
  } else if (step === 4) body = <PaymentsStep org={org} />;
  else {
    const items = (await listProducts(org.id)).length;
    const services = SERVICES.filter((s) => org.services?.includes(s.id)).map((s) => s.label);
    body = (
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl">✓</div>
        <h2 className="text-2xl font-semibold">{org.name} is ready</h2>
        <p className="mt-2 text-slate-600">{items} items in your rate card · {services.join(", ")}</p>
        <ul className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm text-slate-700">
          <li>✓ Business & GST details {org.gstin ? "(tax invoices on)" : "(simple invoices)"}</li>
          <li>✓ Walk-in and dealer price lists</li>
          <li>{org.upiId ? "✓ UPI QR on every invoice" : "○ UPI not added — you can add it in Settings"}</li>
        </ul>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/app/new?kind=quote" className="btn-primary px-6 py-3 text-base">Make my first quote →</Link>
          <Link href="/app" className="btn-ghost px-6 py-3">Go to dashboard</Link>
        </div>
        <p className="mt-4 text-xs text-slate-500">Tip: pick a customer as “Dealer” and watch every rate switch automatically.</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-white">
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[240px_1fr] lg:py-14">
        <aside>
          <div className="mb-8 flex items-center gap-2 font-semibold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" className="h-8 w-8" /> PrintFlow
          </div>
          <p className="mb-4 text-sm text-slate-600">Hi {user.name.split(" ")[0]} 👋 Let&apos;s set up your shop. Takes about 3 minutes.</p>
          {/* mobile progress */}
          <div className="mb-2 flex gap-1.5 lg:hidden">
            {STEPS.map((s) => <span key={s.n} className={`h-1.5 flex-1 rounded-full ${s.n <= step ? "bg-brand-600" : "bg-slate-200"}`} />)}
          </div>
          <ol className="hidden space-y-1 lg:block">
            {STEPS.map((s) => {
              const done = s.n < org.onboardingStep || (s.n === 5 && org.onboardingStep >= 5);
              const reachable = s.n <= org.onboardingStep;
              const cls = `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${s.n === step ? "bg-white font-medium shadow-sm ring-1 ring-slate-200" : reachable ? "text-slate-700 hover:bg-white/60" : "text-slate-400"}`;
              const dot = <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${done && s.n !== step ? "bg-emerald-500 text-white" : s.n === step ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"}`}>{done && s.n !== step ? "✓" : s.n}</span>;
              return <li key={s.n}>{reachable ? <Link href={`/onboarding?step=${s.n}`} className={cls}>{dot}{s.title}</Link> : <span className={cls}>{dot}{s.title}</span>}</li>;
            })}
          </ol>
        </aside>
        <section className="card p-6 shadow-sm sm:p-8">
          {step < 5 && (
            <header className="mb-6">
              <p className="text-xs font-medium uppercase tracking-wide text-brand-600">Step {step} of 4</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight">{meta.title}</h1>
              <p className="mt-1 text-slate-600">{meta.sub}</p>
            </header>
          )}
          {body}
        </section>
      </div>
    </main>
  );
}
