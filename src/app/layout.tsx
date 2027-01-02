import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { GoogleTagManager } from '@next/third-parties/google';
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

const SITE_TITLE = 'TurbineSpare | B2B Gas Turbine & Industrial Spare Parts';
const SITE_DESCRIPTION =
  'Search gas turbine and industrial spare-part records by OEM, part number, category or platform. Request a B2B quotation from TurbineSpare.';

const LOGO_URL = `${SITE_URL}/images/turbinespare-logo-mark.png`;
// Default 1200x630 Open Graph preview image.
const OG_IMAGE = '/images/og-default.jpg';

// TODO: add your real profile URLs (LinkedIn, YouTube, IndiaMART, Google Business Profile, etc.)
const SAME_AS: string[] = [];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_CONFIG.brandName,
  authors: [{ name: SITE_CONFIG.brandName, url: SITE_URL }],
  creator: SITE_CONFIG.brandName,
  publisher: SITE_CONFIG.brandName,
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description:
      'Explore indexed gas turbine and industrial spare-part records, OEM brands, platform references and technical procurement guides.',
    type: 'website',
    url: SITE_URL,
    siteName: SITE_CONFIG.brandName,
    locale: 'en_US',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.brandName} - B2B gas turbine and industrial spare parts`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description:
      'B2B gas turbine and industrial spare parts searchable by OEM, part number, category and platform.',
    images: [OG_IMAGE],
  },
  manifest: '/site.webmanifest',
  // Google Search Console (two codes) and Bing Webmaster Tools verification.
  verification: {
    google: [
      'dDuYrDeX0m4ucCTLNlpxPp4khapH6mdg2UjC6pneHVY',
    ],
    other: {
      'msvalidate.01': '49F1D9786DD0EE7E989DEA3F617D7A53',
    },
  },
  // Do not set alternates.canonical here: set it per page so each URL points to itself.
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const orgJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_CONFIG.brandName,
      legalName: SITE_CONFIG.legalName,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        '@id': `${SITE_URL}/#logo`,
        url: LOGO_URL,
        contentUrl: LOGO_URL,
        caption: SITE_CONFIG.brandName,
      },
      image: { '@id': `${SITE_URL}/#logo` },
      description:
        'B2B supplier of gas turbine and industrial spare parts, including turbine components, controls, vibration monitoring hardware, valves, pumps, and related equipment spares.',
      email: SITE_CONFIG.salesEmail,
      telephone: SITE_CONFIG.phone,
      address: {
        '@type': 'PostalAddress',
        streetAddress: '7800 NW 25th Street, Suite 210',
        addressLocality: 'Doral',
        addressRegion: 'FL',
        postalCode: '33122',
        addressCountry: 'US',
      },
      // Adjust if you only serve specific regions.
      areaServed: 'Worldwide',
      knowsAbout: [
        'Gas turbine spare parts',
        'Industrial spare parts',
        'Turbine control systems',
        'Vibration monitoring hardware',
        'Industrial valves',
        'Industrial pumps',
        'B2B spare parts procurement',
      ],
      ...(SAME_AS.length > 0 ? { sameAs: SAME_AS } : {}),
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
          contactType: 'customer support',
          email: SITE_CONFIG.contactEmail,
          availableLanguage: ['English'],
        },
      ],
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: SITE_CONFIG.brandName,
      url: SITE_URL,
      image: { '@id': `${SITE_URL}/#logo` },
      telephone: SITE_CONFIG.phone,
      email: SITE_CONFIG.salesEmail,
      parentOrganization: { '@id': `${SITE_URL}/#organization` },
      address: {
        '@type': 'PostalAddress',
        streetAddress: '7800 NW 25th Street, Suite 210',
        addressLocality: 'Doral',
        addressRegion: 'FL',
        postalCode: '33122',
        addressCountry: 'US',
      },
      areaServed: 'Worldwide',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_CONFIG.brandName,
      url: SITE_URL,
      inLanguage: 'en',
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={inter.variable}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});",
          }}
        />
      </head>
      <GoogleTagManager gtmId="GTM-NV34WWSL" />
      <body className="bg-background text-foreground font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeSafeJsonLd(orgJsonLd) }}
        />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}