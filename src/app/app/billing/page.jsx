import { requireUser } from "@/lib/auth";
import { PLAN_PRICES, billingSummary } from "@/lib/plan";
import { CurrentPlan, PlanPicker } from "@/components/billing";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "Billing" };

export default async function BillingPage() {
  const { org } = await requireUser();
  const summary = await billingSummary(org);
  return (
    <>
      <PageHeader title="Billing" sub="Your PrintFlow plan and invoice usage." />
      <div className="space-y-8">
        <CurrentPlan summary={JSON.parse(JSON.stringify(summary))} />
        <PlanPicker
          current={summary.trial ? null : summary.plan}
          prices={PLAN_PRICES}
          razorpayReady={!!process.env.RAZORPAY_KEY_ID}
          supportWhatsapp={process.env.SUPPORT_WHATSAPP || null}
        />
        <p className="text-sm text-muted-foreground">
          Prices are in Indian rupees and exclude 18% GST. Cancel anytime — your data stays yours.
        </p>
      </div>
    </>
  );
}
