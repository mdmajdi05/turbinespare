import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { FOOTER_LEGAL_LINKS, SITE_CONFIG } from '@/config/site';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { buildDirectGmailUrl } from '@/components/rfq/rfqEmailHelpers';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

const COMPANY_LINKS = [
  { href: '/about', label: 'About TurbineSpare' },
  { href: '/services', label: 'Procurement Services' },
  { href: '/blog', label: 'Technical Guides & Blog' },
  { href: '/contact', label: 'Contact Us' },
] as const;

const CATALOGUE_LINKS = [
  { href: '/products', label: 'Product Catalogue' },
  { href: '/part-numbers', label: 'Part Number Index' },
  { href: '/platforms', label: 'Platforms & Models' },
  { href: '/brands', label: 'OEM Brands' },
  { href: '/categories', label: 'Categories' },
] as const;

/** Renders a structured, five-section enterprise footer with configured business contact details. */
export function Footer() {
  return (
    <footer className="border-t border-border bg-surface text-foreground">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8">
        <div className="flex flex-col items-start gap-4 lg:col-span-3">
          <Link href="/" aria-label={`${SITE_CONFIG.brandName} home`} className="block w-[200px] max-w-full">
            <Image
              src={SITE_CONFIG.logoSrc}
              alt={`${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`}
              width={420}
              height={140}
              sizes="200px"
              className="h-auto w-full object-contain"
            />
          </Link>
          <p className="max-w-xs text-xs leading-5 text-muted">
            B2B catalogue and quotation support for gas turbine and industrial spare parts across {SITE_CONFIG.countriesServed} countries.
          </p>
          <div className="flex flex-col gap-2 text-xs text-muted">
            <address className="flex items-start gap-2 not-italic leading-5">
              <MapPin size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
              <span>{SITE_CONFIG.shortAddress}</span>
            </address>
            <a href={SITE_CONFIG.phoneHref} className="inline-flex items-center gap-2 font-medium tabular-nums text-foreground transition-colors hover:text-accent">
              <Phone size={14} className="shrink-0 text-accent" aria-hidden="true" />
              <span>{SITE_CONFIG.phone}</span>
            </a>
            <span className="inline-flex items-center gap-2">
              <Globe size={14} className="shrink-0 text-accent" aria-hidden="true" />
              <span>{SITE_CONFIG.countriesServed} Countries Served · Global Export</span>
            </span>
          </div>
        </div>

        <nav aria-label="Company links" className="flex flex-col items-start gap-2.5 text-xs lg:col-span-2">
          <h2 className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
            Company
          </h2>
          {COMPANY_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted transition-colors hover:text-accent">
              {link.label}
            </Link>
          ))}
        </nav>

        <nav aria-label="Catalogue links" className="flex flex-col items-start gap-2.5 text-xs lg:col-span-2">
          <h2 className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
            Catalogue
          </h2>
          {CATALOGUE_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted transition-colors hover:text-accent">
              {link.label}
            </Link>
          ))}
        </nav>

        <nav aria-label="Resources and legal" className="flex flex-col items-start gap-2.5 text-xs lg:col-span-2">
          <h2 className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
            Resources &amp; Legal
          </h2>
          <Link href="/faq" className="text-muted transition-colors hover:text-accent">
            Frequently Asked Questions
          </Link>
          {FOOTER_LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-muted transition-colors hover:text-accent">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col items-start gap-3 rounded-xl border border-border bg-background p-4 text-xs lg:col-span-3">
          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
            Procurement &amp; RFQ Desk
          </h2>
          <div className="w-full space-y-2">
            <div>
              <p className="text-[11px] text-muted">Sales / RFQ</p>
              <a
                href={buildDirectGmailUrl(SITE_CONFIG.salesEmail)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 break-all font-medium text-foreground transition-colors hover:text-accent"
              >
                <Mail size={13} className="shrink-0 text-accent" aria-hidden="true" />
                <span>{SITE_CONFIG.salesEmail}</span>
              </a>
            </div>
            <div>
              <p className="text-[11px] text-muted">General Contact</p>
              <a
                href={buildDirectGmailUrl(SITE_CONFIG.contactEmail)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 break-all font-medium text-foreground transition-colors hover:text-accent"
              >
                <Mail size={13} className="shrink-0 text-accent" aria-hidden="true" />
                <span>{SITE_CONFIG.contactEmail}</span>
              </a>
            </div>
          </div>
          <div className="mt-1 flex w-full flex-wrap gap-2">
            <a
              href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent('Hello TurbineSpare, I want to enquire about spare parts.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 font-medium text-foreground transition-colors hover:border-primary"
            >
              <WhatsAppIcon size={15} className="text-[#25D366]" />
              <span>WhatsApp</span>
            </a>
            <RfqTrigger className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-accent px-3 py-1.5 font-medium text-white transition-colors hover:bg-accent-hover">
              Request Quote
            </RfqTrigger>
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-muted sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} {SITE_CONFIG.legalName} · All rights reserved</span>
          <span className="hidden sm:inline">{SITE_CONFIG.hqShort}</span>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 font-medium text-foreground transition-colors hover:border-primary hover:text-accent"
          >
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
