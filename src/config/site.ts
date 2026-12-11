import siteNavigation from '@/data/site-navigation.json';

export const SITE_CONFIG = {
  brandName: 'TurbineSpare',
  tagline: 'Gas Turbine & Industrial Spares',
  legalName: 'TurbineSpare Global B2B Supply',
  hqShort: 'New Delhi, India · Global B2B Export',
  address:
    'A-24/5, 3rd Floor, NH-19, Mohan Cooperative Industrial Estate, New Delhi, Delhi 110044, India',
  shortAddress: 'A-24/5, 3rd Floor, NH-19, Mohan Cooperative Industrial Estate, New Delhi 110044, India',
  phone: '+91 7011123269',
  phoneHref: 'tel:+917011123269',
  whatsappHref: 'https://wa.me/917011123269',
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
