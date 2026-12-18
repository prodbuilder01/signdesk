import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { listProducts } from "@/lib/data";
import { ONBOARDING_DONE } from "@/lib/seed";
import { OnboardingFlow } from "@/components/onboarding";

export const metadata = { title: "Set up your business" };

export default async function Onboarding({ searchParams }) {
  const { org, user } = await requireUser();
  const sp = await searchParams;
  if (org.onboardingStep >= ONBOARDING_DONE && !sp.step) redirect("/app");
  const reached = Math.min(org.onboardingStep, ONBOARDING_DONE - 1);
  const step = Math.min(Math.max(1, Number(sp.step) || reached), reached);

  let rateItems = [];
  if (step === 4) {
    rateItems = (await listProducts(org.id, true)).map((r) => ({
      id: r.id, name: r.name, category: r.category, mode: r.mode, unitLabel: r.unitLabel,
      retail: Number(r.rateRetail), dealer: r.rateDealer == null ? null : Number(r.rateDealer),
      cost: r.cost == null ? null : Number(r.cost), active: r.active,
      detail: [r.machine, r.quality].filter(Boolean).join(" · "),
    }));
  }

  return (
    <OnboardingFlow
      key={step}
      step={step}
      rateItems={rateItems}
      user={{ name: user.name, email: user.email }}
      org={{
        name: org.name, logo: org.logo, gstin: org.gstin, stateCode: org.stateCode, address: org.address,
        phone: org.phone, services: org.services, upiId: org.upiId, bankDetails: org.bankDetails,
        onboardingStep: org.onboardingStep,
      }}
    />
  );
}
