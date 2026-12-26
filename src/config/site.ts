import siteNavigation from '@/data/site-navigation.json';

export const SITE_CONFIG = {
  brandName: 'TurbineSpare',
  tagline: 'Gas Turbine & Industrial Spares',
  legalName: 'TurbineSpare Global B2B Supply',
  hqShort: 'Doral, FL, USA · Global B2B Export',
  address:
    '7800 NW 25th Street, Suite 210, Doral, FL 33122, USA',
  shortAddress: '7800 NW 25th Street, Suite 210, Doral, FL 33122, USA',
  phone: '+17137660381',
  phoneHref: 'tel:+17137660381',
  whatsappHref: 'https://wa.me/17137660381',
  salesEmail: 'sales@turbinespare.com',
  contactEmail: 'contact@turbinespare.com',
  countriesServed: '40+',
  logoSrc: '/images/turbinespare-logo.webp',
  logoMarkSrc: '/images/turbinespare-logo-mark.png',
} as const;

export const PRIMARY_NAV = siteNavigation.PRIMARY_NAV as readonly { href: string; label: string }[];
export const FOOTER_QUICK_LINKS = siteNavigation.FOOTER_QUICK_LINKS as readonly { href: string; label: string }[];
export const FOOTER_LEGAL_LINKS = siteNavigation.FOOTER_LEGAL_LINKS as readonly { href: string; label: string }[];
export const PART_NUMBER_PREFIXES = siteNavigation.PART_NUMBER_PREFIXES as readonly string[];
