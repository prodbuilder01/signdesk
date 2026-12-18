import { LegalPage, BUSINESS_NAME, SUPPORT_EMAIL, SITE_URL } from "@/components/marketing/site";

export const metadata = {
  title: "Refund & Cancellation Policy",
  description: "Refund and cancellation policy for PrintFlow subscriptions.",
  alternates: { canonical: `${SITE_URL}/refund` },
};

export default function RefundPage() {
  return (
    <LegalPage title="Refund & Cancellation Policy" updated="18 December 2026">
      <p>
        This policy applies to PrintFlow subscriptions purchased from {BUSINESS_NAME}. PrintFlow is a digital software
        service; no physical goods are shipped.
      </p>

      <h2>1. Free trial</h2>
      <p>
        New accounts get a 14-day free trial of the Pro plan. No payment method is required, so you are never charged
        for the trial. Please use the trial to make sure PrintFlow fits your shop before you pay.
      </p>

      <h2>2. Cancellation</h2>
      <ul>
        <li>
          You can cancel a subscription at any time from your account settings or by emailing{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </li>
        <li>
          On cancellation, auto-renewal stops. You keep paid features until the end of the current billing period, after
          which the account moves to the Free plan.
        </li>
        <li>Your data is not deleted on cancellation and can be exported at any time.</li>
      </ul>

      <h2>3. Refunds</h2>
      <ul>
        <li>
          <strong>Monthly plans:</strong> If you are charged for a new month and have not used paid features in that
          month, request a refund within 7 days of the charge and we will refund it in full.
        </li>
        <li>
          <strong>Yearly plans:</strong> You may request a full refund within 7 days of the first yearly payment. After
          7 days, yearly plans are non-refundable but you keep access until the end of the year.
        </li>
        <li>
          <strong>Duplicate or wrong charges:</strong> Any accidental duplicate payment or incorrect charge will be
          refunded in full.
        </li>
      </ul>

      <h2>4. How refunds are processed</h2>
      <p>
        Approved refunds are issued to the original payment method through our payment gateway (Razorpay) within 5–7
        business days of approval. The time for the amount to reflect in your account depends on your bank or UPI app.
      </p>

      <h2>5. Contact</h2>
      <p>
        For refund or cancellation requests, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with your
        registered email address and payment reference. {BUSINESS_NAME}, India.
      </p>
    </LegalPage>
  );
}
