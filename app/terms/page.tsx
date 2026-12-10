import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactBlock, LegalDocument, LegalSection } from '@/components/LegalDocument';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms of service',
  description: 'Terms for buying a Competitor Review Spy report.',
};

export default function TermsPage() {
  return (
    <LegalDocument title="Terms of service">
      <LegalSection heading="Agreement">
        <p>
          These terms are a contract between you and Competitor Review Spy, a sole proprietorship
          in Ontario, Canada. By creating an account or paying for a report, you agree to them. If
          you do not agree, do not use the site.
        </p>
        <p>
          The{' '}
          <Link href="/privacy" className="text-red-accent hover:underline">
            Privacy policy
          </Link>{' '}
          explains PIPEDA, CASL, the data we collect (including email, business information, Google
          Business data, Stripe payments, the Facebook Pixel and cookies, Brevo, Resend, and
          Supabase), and how to contact us.
        </p>
      </LegalSection>

      <LegalSection heading="The report">
        <p>
          Competitor Review Spy sells a digital report. The current price is $9 US, charged once
          at checkout. It is not a subscription. There is no free trial. The report uses public
          Google data for the business and competitor URLs you submit. It is a snapshot at the time
          we generate it, not a live feed and not a promise of rankings, revenue, or reviews.
        </p>
        <p>
          We sell to customers in Canada and the United States. You must give us URLs you are
          allowed to ask us to look up, and accurate account details.
        </p>
      </LegalSection>

      <LegalSection heading="Accounts">
        <p>
          You are responsible for your password and for activity under your account. Tell us if you
          think someone else is using it. We can suspend an account that abuses the site, tries to
          break it, or uses it in a way that breaks the law.
        </p>
      </LegalSection>

      <LegalSection heading="Payment">
        <p>
          Stripe processes the charge in US dollars. We do not store your full card number. Taxes
          may be added if Stripe or the law requires them. A successful payment is a request for
          immediate delivery of the report.
        </p>
      </LegalSection>

      <LegalSection heading="Refunds">
        <p>
          The report is a digital product. You ask us to prepare and send it right after payment.
        </p>
        <p>
          If we do not deliver the report, contact us and we will send it or refund the $9.
        </p>
        <p>
          If the report was delivered, the sale is final, except where the law does not allow a
          final sale. If the report never arrived or you cannot use it, email us within 14 days and
          we will resend it or refund the $9.
        </p>
      </LegalSection>

      <LegalSection heading="Acceptable use">
        <p>
          Do not misuse the site, probe it for weaknesses, overload it, or submit information you
          are not allowed to share. Do not resell the site or present our pages as your own product.
          You may use a report you bought for your own business or your own clients.
        </p>
      </LegalSection>

      <LegalSection heading="Intellectual property">
        <p>
          The site, the report layout, and our copy belong to Competitor Review Spy or our
          licensors. Google data in a report stays subject to Google&apos;s terms. Buying a report
          gives you a licence to use that report, not ownership of the site.
        </p>
      </LegalSection>

      <LegalSection heading="Disclaimers">
        <p>
          The report is information from public sources and our own calculations. It is not legal,
          financial, or marketing advice. Rankings, review counts, and ratings change, and Google
          can change what it shows. We provide the report as is, except for rights the law does not
          allow us to exclude.
        </p>
      </LegalSection>

      <LegalSection heading="Liability">
        <p>
          To the maximum extent the law allows, our total liability for a claim about the report or
          the site is limited to the amount you paid us for the report the claim is about. We are
          not liable for indirect, incidental, special, or consequential losses, including lost
          profits, lost customers, or lost data.
        </p>
        <p>
          This does not limit liability that the law of Ontario does not allow us to limit,
          including liability that cannot legally be capped.
        </p>
      </LegalSection>

      <LegalSection heading="Governing law">
        <p>
          These terms are governed by the laws of the Province of Ontario and the federal laws of
          Canada that apply in Ontario. The courts of Ontario will hear disputes, unless a law that
          applies to you gives you the right to sue in another court.
        </p>
      </LegalSection>

      <LegalSection heading="Contact">
        <ContactBlock />
      </LegalSection>
    </LegalDocument>
  );
}
