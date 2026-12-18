import { LegalPage, BUSINESS_NAME, SUPPORT_EMAIL, SITE_URL } from "@/components/marketing/site";

export const metadata = {
  title: "Privacy Policy",
  description: "How PrintFlow collects, uses and protects your data.",
  alternates: { canonical: `${SITE_URL}/privacy` },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="18 December 2026">
      <p>
        This Privacy Policy explains how {BUSINESS_NAME} (&quot;we&quot;, &quot;us&quot;, &quot;PrintFlow&quot;)
        collects, uses, stores and shares information when you use the PrintFlow website and application (the
        &quot;Service&quot;). It is published in accordance with the Information Technology Act, 2000, the Information
        Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011
        and the Digital Personal Data Protection Act, 2023, as applicable.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Account information:</strong> name, business name, email address, phone number, password (stored
          hashed).
        </li>
        <li>
          <strong>Business information:</strong> GSTIN, address, logo, UPI ID, bank details you choose to print on
          invoices.
        </li>
        <li>
          <strong>Business data you enter:</strong> rate cards, customers and their contact/GST details, quotes,
          invoices and job records.
        </li>
        <li>
          <strong>Payment information:</strong> subscription payments are processed by our payment gateway (Razorpay).
          We do not store your card, UPI or net-banking credentials.
        </li>
        <li>
          <strong>Usage data:</strong> device and browser type, IP address, pages visited and error logs, used to
          operate and improve the Service.
        </li>
      </ul>

      <h2>2. How we use information</h2>
      <ul>
        <li>To provide, maintain and secure the Service and your account.</li>
        <li>To process subscription payments and send invoices and receipts.</li>
        <li>To respond to support requests and send important service notices.</li>
        <li>To improve features, fix bugs and prevent fraud or abuse.</li>
      </ul>
      <p>
        We do not sell your personal data or your customers&apos; data. We do not use your business data for
        advertising.
      </p>

      <h2>3. Your customers&apos; data</h2>
      <p>
        Customer information you enter (names, phone numbers, GSTINs, addresses) is processed on your behalf. You are
        responsible for having a lawful basis to collect it. We only use it to provide the Service to you.
      </p>

      <h2>4. Sharing</h2>
      <p>
        We share information only with service providers who help us run the Service, under confidentiality obligations:
      </p>
      <ul>
        <li>Cloud hosting and database providers.</li>
        <li>Payment gateway (Razorpay) for subscription billing.</li>
        <li>Email / messaging providers for transactional messages.</li>
      </ul>
      <p>We may disclose information if required by law, court order or a government authority in India.</p>

      <h2>5. Data storage and security</h2>
      <p>
        Data is encrypted in transit (HTTPS) and stored with reputable cloud providers. Access is restricted to
        authorised personnel. No method of transmission or storage is 100% secure, but we follow reasonable security
        practices.
      </p>

      <h2>6. Data retention and export</h2>
      <p>
        We keep your data while your account is active. You can export your data at any time. After account deletion we
        remove your data within 30 days, except where we must retain records (for example, tax invoices) under Indian
        law.
      </p>

      <h2>7. Your rights</h2>
      <p>
        You may access, correct, export or request deletion of your personal data, and withdraw consent, by writing to
        us at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2>8. Cookies</h2>
      <p>We use essential cookies to keep you signed in and secure your session. We do not use advertising cookies.</p>

      <h2>9. Children</h2>
      <p>The Service is meant for businesses and is not directed at anyone under 18.</p>

      <h2>10. Changes</h2>
      <p>We may update this policy. Material changes will be notified by email or in the app.</p>

      <h2>11. Grievance Officer / Contact</h2>
      <p>
        {BUSINESS_NAME}, India. Email: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We aim to respond to
        grievances within 15 days.
      </p>
    </LegalPage>
  );
}
