import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Terms of Service — NyumbaFind',
  description: 'Terms and conditions for using NyumbaFind rental platform in Kenya',
}

export default function TermsPage() {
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
        <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated: August 29, 2026</p>

        <div className="mt-8 space-y-8 text-sm leading-relaxed text-gray-700">
          <section>
            <h2 className="text-xl font-semibold text-gray-900">1. Acceptance of Terms</h2>
            <p>
              By accessing or using NyumbaFind (&quot;the Platform&quot;), you agree to be bound by these Terms of Service.
              If you do not agree to these terms, please do not use the Platform. NyumbaFind is a rental listing
              platform connecting landlords and tenants in Kenya.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">2. Eligibility</h2>
            <p>
              You must be at least 18 years old and a resident of Kenya to use this Platform. By creating an account,
              you represent and warrant that you have the legal capacity to enter into these terms and comply with all
              applicable laws and regulations.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">3. User Accounts</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>You must provide accurate, current, and complete information during registration.</li>
              <li>You are responsible for all activities that occur under your account.</li>
              <li>You must notify us immediately of any unauthorized use of your account.</li>
              <li>We reserve the right to suspend or terminate accounts that violate these terms.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">4. Listing Obligations</h2>
            <p>As a landlord or property owner using NyumbaFind to list properties, you agree to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Provide accurate, truthful, and non-misleading information about the property.</li>
              <li>Upload real photographs of the actual property being listed.</li>
              <li>Accurately describe amenities, including water availability, electricity, and security features.</li>
              <li>Respond to tenant inquiries in a timely manner.</li>
              <li>Update listing status promptly when a property is rented or no longer available.</li>
              <li>Not post duplicate listings for the same property.</li>
              <li>Ensure you have the legal right to list and show the property.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">5. Prohibited Conduct</h2>
            <p>You agree not to:</p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Post fraudulent, misleading, or scam listings.</li>
              <li>Use the Platform for any illegal purpose or in violation of Kenyan law.</li>
              <li>Harass, threaten, or discriminate against other users.</li>
              <li>Attempt to circumvent Platform fees or payment systems.</li>
              <li>Scrape, copy, or use Platform data without written permission.</li>
              <li>Interfere with the proper functioning of the Platform.</li>
              <li>Create multiple accounts for the same purpose.</li>
              <li>List properties you do not own or have authority to manage.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">6. Listing Accuracy & Verification</h2>
            <p>
              While NyumbaFind strives to maintain quality standards, we do not guarantee the accuracy, completeness,
              or reliability of any listing. Users are encouraged to verify property details independently before
              entering into any rental agreement. NyumbaFind is not a party to any rental agreement between landlords
              and tenants.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">7. Payment Terms</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>
                <strong>Free Platform:</strong> NyumbaFind is currently free to use. All services, including listing
                properties, browsing, and contacting landlords, are provided at no cost during this early growth phase.
              </li>
              <li>
                <strong>Future Paid Features:</strong> We may introduce premium features (such as boosted listings)
                at a later date. Any paid services will be clearly communicated in advance, with pricing displayed
                in Kenyan Shillings (KES) inclusive of applicable taxes.
              </li>
              <li>
                <strong>Rent Payments:</strong> NyumbaFind does not process rent payments between tenants and landlords.
                All rental payments are made directly between parties outside the Platform.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">8. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by Kenyan law, NyumbaFind shall not be liable for:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Any indirect, incidental, special, or consequential damages.</li>
              <li>Loss of profits, data, or business opportunities.</li>
              <li>Disputes between landlords and tenants.</li>
              <li>Accuracy or condition of listed properties.</li>
              <li>Any transactions or agreements made outside the Platform.</li>
            </ul>
            <p className="mt-3">
              Our total liability shall not exceed the amount you paid to NyumbaFind in the 12 months preceding the claim.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">9. Intellectual Property</h2>
            <p>
              All content on NyumbaFind, including text, graphics, logos, and software, is the property of NyumbaFind
              or its licensors and is protected by Kenyan and international copyright laws. Users retain ownership of
              content they upload but grant NyumbaFind a non-exclusive, worldwide license to display and distribute
              such content on the Platform.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">10. Termination</h2>
            <p>
              We reserve the right to suspend or terminate your account at any time, with or without notice, for
              violations of these terms or for any other reason we deem appropriate. Upon termination, your right to
              use the Platform ceases immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">11. Dispute Resolution</h2>
            <p>
              These terms are governed by the laws of Kenya. Any disputes arising from these terms or your use of the
              Platform shall first be attempted to be resolved through good-faith negotiation. If negotiation fails,
              disputes shall be submitted to mediation under the rules of the Chartered Institute of Arbitrators (Kenya
              Branch) before pursuing litigation.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">12. Changes to Terms</h2>
            <p>
              We may update these Terms of Service from time to time. Material changes will be notified via email or
              through a prominent notice on the Platform at least 7 days before taking effect. Continued use of the
              Platform after changes take effect constitutes acceptance of the revised terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900">13. Contact Information</h2>
            <p>
              For questions about these Terms of Service, please contact us at:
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
