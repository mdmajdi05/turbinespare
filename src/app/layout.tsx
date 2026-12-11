import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { LogoLoader } from '@/components/layout/LogoLoader';
import { SiteShell } from '@/components/layout/SiteShell';
import { SITE_CONFIG } from '@/config/site';
import { sanitizeHttpBaseUrl, serializeSafeJsonLd } from '@/lib/security/sanitize';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
  preload: true,
});

const SITE_URL = sanitizeHttpBaseUrl(process.env.APP_URL, 'https://turbinespare.com');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'TurbineSpare | B2B Gas Turbine & Industrial Spare Parts',
  description:
    'Search 53k+ indexed gas turbine and industrial spare-part records by OEM, part number, category, or platform. Review catalogue references and request a B2B quotation from TurbineSpare.',
  openGraph: {
    title: 'TurbineSpare | B2B Gas Turbine & Industrial Spare Parts',
    description:
      'Explore 53k+ indexed gas turbine and industrial spare-part records, OEM brands, platform references, and technical procurement guides.',
    type: 'website',
    siteName: SITE_CONFIG.brandName,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TurbineSpare | B2B Gas Turbine & Industrial Spare Parts',
    description:
      'B2B gas turbine and industrial spare parts searchable by OEM, part number, category, and platform.',
  },
  icons: {
    icon: '/images/turbinespare-logo-mark.png',
    apple: '/images/turbinespare-logo-mark.png',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_CONFIG.brandName,
        legalName: SITE_CONFIG.legalName,
        url: SITE_URL,
        description:
          'B2B supplier of gas turbine and industrial spare parts, including turbine components, controls, vibration monitoring hardware, valves, pumps, and related equipment spares.',
        email: SITE_CONFIG.salesEmail,
        telephone: SITE_CONFIG.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: SITE_CONFIG.address,
          addressLocality: 'New Delhi',
          addressRegion: 'Delhi',
          postalCode: '110044',
          addressCountry: 'IN',
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            email: SITE_CONFIG.salesEmail,
            telephone: SITE_CONFIG.phone,
            availableLanguage: ['English'],
          },
          {
            '@type': 'ContactPoint',
            contactType: 'general enquiries',
            email: SITE_CONFIG.contactEmail,
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_CONFIG.brandName,
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#organization` },
        description:
          'B2B industrial spare parts catalogue with search by OEM, part number, category, and equipment platform.',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/products?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={inter.variable}
    >
      <body className="bg-background text-foreground font-sans antialiased">
        <LogoLoader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(orgJsonLd) }}
        />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
