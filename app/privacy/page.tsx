import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Privacy Policy — NyumbaFind',
  description: 'Privacy policy for NyumbaFind rental platform — Kenya Data Protection Act 2019 compliant',
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-gray-500 transition hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to home
      </Link>

      <article className="prose prose-gray max-w-none">
        <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: August 29, 2026</p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-gray-700">
          <section>
            <h2 className="text-xl font-semibold text-gray-900">1. Introduction</h2>
            <p>
              NyumbaFind (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to protecting your privacy in accordance with
              the <strong>Data Protection Act, 2019</strong> of Kenya and its subsidiary regulations. This Privacy Policy
              explains how we collect, use, disclose, and safeguard your personal data when you use our platform.
            </p>
            <p className="mt-3">
              By using NyumbaFind, you consent to the data practices described in this policy. If you do not agree
              with this policy, please do not access or use the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">2. Data Controller</h2>
            <p>
              NyumbaFind is the data controller responsible for your personal data. For any data protection inquiries
              or to exercise your rights, contact our Data Protection Officer at:
            </p>
            <p className="mt-2">
              <strong>Email:</strong> divokorino284@gmail.com<br />
              <strong>Address:</strong> Nairobi, Kenya
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">3. Data We Collect</h2>
            <h3 className="mt-4 text-base font-medium text-gray-900">3.1 Information You Provide</h3>
            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li><strong>Account Information:</strong> Name, email address, and password (hashed).</li>
              <li><strong>Profile Information:</strong> Phone number, profile photo, notification preferences.</li>
              <li><strong>Listing Information:</strong> Property details, photos, location, and contact information you provide as a landlord.</li>
              <li><strong>Communications:</strong> Messages sent through the Platform between users.</li>
              <li><strong>Payment Information:</strong> M-Pesa phone number for premium feature purchases.</li>
            </ul>

            <h3 className="mt-4 text-base font-medium text-gray-900">3.2 Information Collected Automatically</h3>
            <ul className="mt-2 list-disc space-y-2 pl-6">
              <li><strong>Device Information:</strong> IP address, browser type, operating system, device identifiers.</li>
              <li><strong>Usage Data:</strong> Pages visited, time spent on pages, features used, search queries.</li>
              <li><strong>Location Data:</strong> General location based on IP address (with your consent).</li>
              <li><strong>Cookies:</strong> See Section 8 for details on our cookie usage.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">4. Legal Basis for Processing</h2>
            <p>Under the Data Protection Act, 2019, we process your data based on:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li><strong>Consent:</strong> You have given clear consent for specific purposes (e.g., marketing communications).</li>
              <li><strong>Contract:</strong> Processing is necessary for the performance of our Terms of Service.</li>
              <li><strong>Legitimate Interests:</strong> For platform security, fraud prevention, and service improvement.</li>
              <li><strong>Legal Obligation:</strong> To comply with applicable Kenyan laws and regulations.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">5. How We Use Your Data</h2>
            <p>We use your personal data for the following purposes:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>To create and manage your account.</li>
              <li>To display listings and facilitate connections between landlords and tenants.</li>
              <li>To send transactional notifications (messages, listing updates).</li>
              <li>To process payments for premium features via M-Pesa.</li>
              <li>To improve platform functionality and user experience.</li>
              <li>To detect and prevent fraud, abuse, and security incidents.</li>
              <li>To comply with legal obligations.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">6. Data Sharing & Third Parties</h2>
            <p>We do not sell your personal data. We may share data with:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <strong>Other Users:</strong> Landlords see tenant contact information when tenants inquire about listings;
                tenants see landlord contact information on listings.
              </li>
              <li>
                <strong>Service Providers:</strong> Supabase (database hosting), Safaricom (M-Pesa payments), and
                email delivery services, all bound by data processing agreements.
              </li>
              <li>
                <strong>Legal Requirements:</strong> When required by law, court order, or government authority.
              </li>
              <li>
                <strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">7. Data Storage & Security</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>Your data is stored on secure servers provided by Supabase, hosted in compliance with industry standards.</li>
              <li>We implement appropriate technical and organizational measures to protect your data, including encryption in transit and at rest.</li>
              <li>Passwords are hashed and never stored in plain text.</li>
              <li>We retain personal data only as long as necessary to fulfill the purposes for which it was collected.</li>
              <li>Account data is retained for up to 2 years after account deletion, after which it is permanently removed.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">8. Cookies</h2>
            <p>We use cookies and similar technologies for:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li><strong>Essential Cookies:</strong> Required for authentication and session management.</li>
              <li><strong>Functional Cookies:</strong> Remember your preferences and settings.</li>
              <li><strong>Analytics Cookies:</strong> Help us understand how users interact with the Platform.</li>
            </ul>
            <p className="mt-3">
              You can control cookies through your browser settings. Disabling essential cookies may prevent you from
              using certain features of the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">9. Your Data Protection Rights</h2>
            <p>Under the Data Protection Act, 2019, you have the right to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li><strong>Access:</strong> Request a copy of your personal data we hold.</li>
              <li><strong>Rectification:</strong> Request correction of inaccurate or incomplete data.</li>
              <li><strong>Erasure:</strong> Request deletion of your personal data (&quot;right to be forgotten&quot;).</li>
              <li><strong>Restriction:</strong> Request limitation of how we use your data.</li>
              <li><strong>Portability:</strong> Request transfer of your data to another service.</li>
              <li><strong>Objection:</strong> Object to processing based on legitimate interests.</li>
              <li><strong>Withdraw Consent:</strong> Withdraw consent at any time where processing is based on consent.</li>
            </ul>
            <p className="mt-3">
              To exercise any of these rights, contact us at <strong>divokorino284@gmail.com</strong>. We will respond
              within 30 days as required by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">10. Data Transfers</h2>
            <p>
              Your data may be transferred to and processed in countries outside Kenya. Where this occurs, we ensure
              appropriate safeguards are in place, including standard contractual clauses approved by the Office of
              the Data Protection Commissioner (ODPC) of Kenya.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">11. Children&apos;s Privacy</h2>
            <p>
              NyumbaFind is not intended for individuals under 18 years of age. We do not knowingly collect personal
              data from children. If you believe we have collected data from a child, please contact us immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">12. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. Material changes will be communicated via email
              or a prominent notice on the Platform at least 14 days before taking effect. The &quot;Last updated&quot; date
              at the top reflects the most recent revision.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">13. Contact Us</h2>
            <p>
              For privacy-related questions or requests, please contact us:
            </p>
            <p className="mt-2">
              <strong>Email:</strong> divokorino284@gmail.com<br />
              <strong>Address:</strong> Nairobi, Kenya
            </p>
          </section>
        </div>
      </article>
    </div>
  )
}
