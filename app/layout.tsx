import type { Metadata } from 'next';
import { Bebas_Neue, DM_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import Navbar from '@/components/Navbar';
import ChatWidget from '@/components/ChatWidget';
import SiteFooter from '@/components/SiteFooter';

const FB_PIXEL_ID = '715896611380262';

const bebasNeue = Bebas_Neue({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-bebas',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://competitor-review-spy.com'),
  title: {
    default: 'Competitor Review Spy: See How Your Google Reviews Compare',
    template: '%s | Competitor Review Spy',
  },
  description:
    'See exactly how your Google reviews stack up against competitors. Ratings, review volume, and gap analysis. $9 one-time, instant results.',
  keywords: [
    'competitor review analysis',
    'compare google reviews',
    'google review competitor tool',
    'how do my google reviews compare',
    'google review benchmark',
    'small business review comparison',
    'check competitor google reviews',
    'google review audit',
  ],
  robots: { index: true, follow: true },
  verification: { google: 'jP5kMrWijNgRXvLATGXdjEBCaWsJWOobJlwc9v1zo7o' },
  alternates: { canonical: 'https://competitor-review-spy.com' },
  openGraph: {
    title: 'Competitor Review Spy: See How Your Google Reviews Compare',
    description:
      'See exactly how your Google reviews stack up against competitors. $9 one-time.',
    type: 'website',
    url: 'https://competitor-review-spy.com',
    siteName: 'Competitor Review Spy',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Competitor Review Spy',
    description: 'See how your Google reviews compare to competitors. $9 one-time.',
    site: '@competitorreviewspy',
  },
};

const schemaMarkup = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Competitor Review Spy',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  description:
    'Compare your Google reviews against up to 3 competitors: ratings, review volume, and gap analysis for small business owners.',
  audience: { '@type': 'Audience', audienceType: 'Small business owners' },
  offers: { '@type': 'Offer', price: '9.00', priceCurrency: 'USD' },
  url: 'https://competitor-review-spy.com',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bebasNeue.variable} ${dmSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
        />
      </head>
      <body className="bg-bg font-body text-cream antialiased">
        {/* Facebook Pixel base code */}
        <Script id="fb-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${FB_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height="1" width="1" style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <Navbar />
        {children}
        <SiteFooter />
        <ChatWidget />
      </body>
    </html>
  );
}
