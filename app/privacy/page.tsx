import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactBlock, LegalDocument, LegalSection } from '@/components/LegalDocument';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Competitor Review Spy collects, uses, and shares personal information.',
};

export default function PrivacyPage() {
  return (
    <LegalDocument title="Privacy policy">
      <LegalSection heading="Who we are">
        <p>
          Competitor Review Spy is a sole proprietorship in Ontario, Canada. We sell a one-time
          digital report for $9 US. The report compares a business&apos;s public Google review data
          with up to three competitors. Customers are in Canada and the United States. There is no
          subscription and no free trial.
        </p>
        <p>
          This policy explains what we collect, why we collect it, and the choices you have. Our{' '}
          <Link href="/terms" className="text-red-accent hover:underline">
            Terms of service
          </Link>{' '}
          cover the purchase, refunds, liability, and Ontario law.
        </p>
      </LegalSection>

      <LegalSection heading="Information we collect">
        <p>Depending on what you do on the site, we collect:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Your email address, and your name if you give it to us.</li>
          <li>
            Account information. Your password is handled by Supabase Auth. We do not see the raw
            password.
          </li>
          <li>
            Business information you submit: a Google Business URL, competitor URLs, and industry.
          </li>
          <li>
            Google Business data returned for those URLs, such as business name, address, ratings,
            review counts, and short samples of public review text.
          </li>
          <li>
            Payment information. Stripe processes the $9 charge. We store a checkout session id and
            whether the report was paid. We do not store your full card number.
          </li>
          <li>
            Technical data such as pages you open, and cookies described below, including the
            Facebook Pixel.
          </li>
        </ul>
      </LegalSection>

      <LegalSection heading="How we use it">
        <p>We use this information to:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Create your account and keep you signed in.</li>
          <li>Build and deliver the report you bought, and show it in your dashboard.</li>
          <li>Send the report email and other messages about that purchase.</li>
          <li>
            Send marketing email when you have agreed to it, and stop when you unsubscribe or when
            you buy a report and should leave a sales sequence.
          </li>
          <li>Prevent abuse, keep tax and payment records, and answer support questions.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="PIPEDA">
        <p>
          We follow Canada&apos;s Personal Information Protection and Electronic Documents Act
          (PIPEDA). We collect personal information for the purposes above, we keep it only as long
          as we need it for those purposes or for records the law requires, and we protect it with
          access limits on our side.
        </p>
        <p>
          You can ask for a copy of the personal information we hold about you, ask us to correct
          it, or withdraw consent for optional uses such as marketing email. Withdrawing consent
          does not undo a report you already received. You can also complain to the Office of the
          Privacy Commissioner of Canada.
        </p>
      </LegalSection>

      <LegalSection heading="CASL and email">
        <p>
          Canada&apos;s anti-spam law (CASL) applies to our commercial email. We send marketing email
          when you give express consent, for example by subscribing, requesting a free snapshot, or
          submitting a lead form.
        </p>
        <p>
          Marketing email names Competitor Review Spy, includes an unsubscribe link, and includes
          our mailing address when we have one on file. Transactional messages about your account
          or a report you bought do not need that unsubscribe link. If you unsubscribe, we stop
          marketing email to that address.
        </p>
      </LegalSection>

      <LegalSection heading="Service providers">
        <ul className="list-disc pl-5 space-y-2">
          <li>Stripe processes payments.</li>
          <li>Supabase hosts account data, report data, and authentication.</li>
          <li>Brevo and Resend send email.</li>
          <li>Google provides the public business and review data you ask us to look up.</li>
          <li>Meta provides the Facebook Pixel used to measure visits and ads.</li>
        </ul>
        <p>
          These providers process information for us. They may store it in Canada or the United
          States.
        </p>
      </LegalSection>

      <LegalSection heading="Cookies and the Facebook Pixel">
        <p>
          The site uses cookies that keep you signed in. Those come from Supabase. The Facebook
          Pixel can set its own cookies to measure page views and ads. You can block cookies in
          your browser. Blocking sign-in cookies will sign you out. Blocking the pixel does not
          stop you from buying a report.
        </p>
      </LegalSection>

      <LegalSection heading="How long we keep it">
        <p>
          We keep account and report data while your account is open, and longer when we need it
          for taxes, fraud checks, or a dispute. You can ask us to delete your account information
          and saved reports, except for records we have to keep.
        </p>
      </LegalSection>

      <LegalSection heading="Refunds, liability, and governing law">
        <p>
          Refunds, the limit on our liability, and Ontario governing law are in the{' '}
          <Link href="/terms" className="text-red-accent hover:underline">
            Terms of service
          </Link>
          . In short: the report is a $9 one-time digital product, refund only if the report fails
          or has an error, and disputes are governed by Ontario law.
        </p>
      </LegalSection>

      <LegalSection heading="Children">
        <p>The site is for business owners. We do not aim it at children.</p>
      </LegalSection>

      <LegalSection heading="Contact">
        <ContactBlock />
      </LegalSection>
    </LegalDocument>
  );
}
