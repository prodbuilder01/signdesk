import Link from "next/link";
import { LegalPage, BUSINESS_NAME, SUPPORT_EMAIL, SITE_URL } from "@/components/marketing/site";

export const metadata = {
  title: "Terms of Service",
  description: "Terms and conditions for using PrintFlow.",
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="18 December 2026">
      <p>
        These Terms of Service (&quot;Terms&quot;) govern your use of PrintFlow (the &quot;Service&quot;), operated by{" "}
        {BUSINESS_NAME} (&quot;we&quot;, &quot;us&quot;). By creating an account or using the Service you agree to these
        Terms.
      </p>

      <h2>1. The Service</h2>
      <p>
        PrintFlow is a web-based software service for print and signage businesses to manage rate cards, quotes, GST
        invoices, payments and job status. Features may change over time; features marked &quot;coming soon&quot; are
        not guaranteed.
      </p>

      <h2>2. Accounts</h2>
      <ul>
        <li>You must be at least 18 and provide accurate information.</li>
        <li>
          You are responsible for keeping your login secure and for all activity under your account and its users.
        </li>
        <li>You must tell us promptly of any unauthorised use.</li>
      </ul>

      <h2>3. Plans, trial and payment</h2>
      <ul>
        <li>
          We offer a Free plan and paid plans (Pro and Business) billed monthly or yearly in INR, plus applicable GST.
        </li>
        <li>
          New accounts may receive a 14-day free trial of Pro without a payment method. At the end of the trial the
          account moves to the Free plan unless you subscribe.
        </li>
        <li>
          Paid subscriptions are charged in advance through our payment gateway (Razorpay) and renew automatically until
          cancelled.
        </li>
        <li>We may change prices with at least 30 days&apos; notice; changes apply from your next billing cycle.</li>
        <li>
          Refunds are governed by our <Link href="/refund">Refund &amp; Cancellation Policy</Link>.
        </li>
      </ul>

      <h2>4. Your data and responsibilities</h2>
      <ul>
        <li>
          You own the data you enter. You grant us a limited licence to host and process it solely to provide the
          Service.
        </li>
        <li>
          You are responsible for the accuracy of your rates, tax settings, GSTIN, HSN/SAC codes and invoices, and for
          compliance with GST and other laws. PrintFlow is a tool and does not provide tax or legal advice.
        </li>
        <li>You must not use the Service for unlawful purposes, to send spam, or to infringe anyone&apos;s rights.</li>
      </ul>

      <h2>5. Acceptable use</h2>
      <p>
        You may not attempt to break, overload, reverse-engineer or gain unauthorised access to the Service, or resell
        it without our written permission.
      </p>

      <h2>6. Availability</h2>
      <p>
        We aim for high availability but do not guarantee the Service will be uninterrupted or error-free. We may
        perform maintenance with reasonable notice where possible.
      </p>

      <h2>7. Termination</h2>
      <p>
        You may cancel at any time from your account settings or by emailing us. We may suspend or terminate accounts
        that breach these Terms. You can export your data before termination.
      </p>

      <h2>8. Intellectual property</h2>
      <p>
        The Service, its software, design and brand belong to {BUSINESS_NAME}. These Terms do not transfer any of those
        rights to you.
      </p>

      <h2>9. Disclaimer and limitation of liability</h2>
      <p>
        The Service is provided &quot;as is&quot;. To the maximum extent permitted by law, we are not liable for
        indirect, incidental or consequential losses, including loss of profit or data. Our total liability for any
        claim is limited to the amount you paid us in the 3 months before the claim.
      </p>

      <h2>10. Governing law and jurisdiction</h2>
      <p>
        These Terms are governed by the laws of India. Courts at [City, State], India shall have exclusive jurisdiction
        over any dispute arising from these Terms or the Service.
      </p>

      <h2>11. Contact</h2>
      <p>
        {BUSINESS_NAME}, India. Email: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
