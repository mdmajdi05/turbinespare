'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, Cpu, Flame, Layers, Mail, Menu, Phone, Search, Wrench, X } from 'lucide-react';
import { PRIMARY_NAV, SITE_CONFIG } from '@/config/site';
import { PLATFORMS } from '@/lib/catalog/product-content';
import { GlobalSearchBar } from '@/components/catalog/GlobalSearchBar';
import { CategoryGlyph } from '@/components/ui/CategoryIcon';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { buildDirectGmailUrl } from '@/components/rfq/rfqEmailHelpers';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import type { BrandMeta, CategoryMeta } from '@/types/catalog';

/** Renders the sticky, responsive header with the approved brand logo and RFQ action. */
export function Navbar({ categories, brands }: { categories: CategoryMeta[]; brands: BrandMeta[] }) {
  const pathname = usePathname() || '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [activeMegaTab, setActiveMegaTab] = useState<'categories' | 'platforms' | 'brands' | 'tools'>('categories');
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const productsMenuRef = useRef<HTMLDivElement>(null);
  const productsBannerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  function openProductsMenu() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setProductsMenuOpen(true);
  }

  function scheduleCloseProductsMenu() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setProductsMenuOpen(false);
    }, 140);
  }

  useEffect(() => {
    setProductsMenuOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!productsMenuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      const inTrigger = productsMenuRef.current?.contains(target);
      const inBanner = productsBannerRef.current?.contains(target);
      if (!inTrigger && !inBanner) {
        setProductsMenuOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setProductsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [productsMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <>
      <div className="bg-secondary text-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <a
              href={buildDirectGmailUrl(SITE_CONFIG.salesEmail)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-muted-inverse transition-colors hover:text-white"
            >
              <Mail size={14} aria-hidden="true" />
              <span>Sales / RFQ: {SITE_CONFIG.salesEmail}</span>
            </a>
            <a href={SITE_CONFIG.phoneHref} className="inline-flex items-center gap-2 text-muted-inverse transition-colors hover:text-white">
              <Phone size={14} aria-hidden="true" />
              <span className="tabular-nums">{SITE_CONFIG.phone}</span>
            </a>
          </div>
          <span className="hidden text-muted-inverse md:inline">{SITE_CONFIG.hqShort}</span>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-border bg-surface">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[76px] items-center justify-between gap-4 py-2">
            <Link href="/" className="flex w-[164px] shrink-0 items-center sm:w-[190px] lg:w-[210px]" aria-label={`${SITE_CONFIG.brandName} home`}>
              <Image
                src={SITE_CONFIG.logoSrc}
                alt={`${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`}
                width={420}
                height={140}
                priority
                sizes="(max-width: 640px) 164px, (max-width: 1024px) 190px, 210px"
                className="h-auto w-full object-contain"
              />
            </Link>

            <nav aria-label="Primary navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex">
              {PRIMARY_NAV.map((item) => {
                const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

                if (item.href === '/products') {
                  return (
                    <div
                      key={item.href}
                      ref={productsMenuRef}
                      className="relative"
                      onMouseEnter={openProductsMenu}
                      onMouseLeave={scheduleCloseProductsMenu}
                    >
                      <div className="inline-flex items-center">
                        <Link
                          href={item.href}
                          aria-current={isActive ? 'page' : undefined}
                          className={`whitespace-nowrap rounded-l-md py-2 pl-2.5 pr-1 text-[13px] leading-5 transition-colors ${
                            isActive
                              ? 'bg-background font-medium text-accent'
                              : 'text-foreground hover:bg-background hover:text-primary'
                          }`}
                        >
                          {item.label}
                        </Link>
                        <button
                          type="button"
                          onClick={() => (productsMenuOpen ? setProductsMenuOpen(false) : openProductsMenu())}
                          aria-label="Toggle products menu"
                          aria-expanded={productsMenuOpen}
                          aria-haspopup="true"
                          className={`inline-flex items-center rounded-r-md py-2 pl-0.5 pr-2 text-[13px] leading-5 transition-colors ${
                            isActive
                              ? 'bg-background font-medium text-accent'
                              : 'text-foreground hover:bg-background hover:text-primary'
                          }`}
                        >
                          <ChevronDown
                            size={14}
                            aria-hidden="true"
                            className={`transition-transform duration-150 ${productsMenuOpen ? 'rotate-180' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`whitespace-nowrap rounded-md px-2.5 py-2 text-[13px] leading-5 transition-colors ${
                      isActive
                        ? 'bg-background font-medium text-accent'
                        : 'text-foreground hover:bg-background hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden shrink-0 items-center gap-2 xl:flex">
              <GlobalSearchBar className="hidden w-56 xl:block 2xl:w-64" />
              <a
                href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent('Hello TurbineSpare, I want to enquire about spare parts.')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message TurbineSpare on WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:bg-background hover:text-primary"
              >
                <WhatsAppIcon size={18} className="text-[#25D366]" />
              </a>
              <RfqTrigger className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
                Request Quote
              </RfqTrigger>
            </div>

            <button
              ref={mobileMenuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border text-primary transition-colors hover:bg-background xl:hidden"
            >
              {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div id="mobile-navigation" className="border-t border-border pb-4 pt-4 xl:hidden">
              <GlobalSearchBar className="mb-3 w-full" placeholder="Search part number or OEM" onNavigate={() => setMobileMenuOpen(false)} />
              <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {PRIMARY_NAV.map((item) => {
                  const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`min-h-10 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                        isActive ? 'bg-background font-medium text-accent' : 'text-foreground hover:bg-background'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="min-h-10 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-background">Services</Link>
                <Link href="/blog" onClick={() => setMobileMenuOpen(false)} className="min-h-10 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-background">Blog</Link>
                <Link href="/part-numbers" onClick={() => setMobileMenuOpen(false)} className="min-h-10 rounded-md px-3 py-2.5 text-left text-sm text-foreground hover:bg-background">Part Numbers</Link>
              </nav>
              <div className="mt-3 flex flex-wrap gap-2">
                <RfqTrigger className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-hover" ariaLabel="Open request for quotation form">
                  Request Quote
                </RfqTrigger>
                <a
                  href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent('Hello TurbineSpare, I want to enquire about spare parts.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary"
                >
                  <WhatsAppIcon size={17} className="text-[#25D366]" /> WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>

        {productsMenuOpen && (
          <div className="pointer-events-none absolute left-0 right-0 top-full z-50 hidden px-4 pt-2 sm:px-6 lg:px-8 xl:block">
            <div
              ref={productsBannerRef}
              onMouseEnter={openProductsMenu}
              onMouseLeave={scheduleCloseProductsMenu}
              className="pointer-events-auto mx-auto max-w-5xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            >
              <div className="flex min-h-[300px]">
                <div className="w-64 shrink-0 border-r border-border bg-background/60 p-3">
                  <div className="flex flex-col gap-1">
                    {[
                      { id: 'categories' as const, label: 'Product Categories' },
                      { id: 'platforms' as const, label: 'Turbine Platforms' },
                      { id: 'brands' as const, label: 'Parts by Manufacturer' },
                      { id: 'tools' as const, label: 'Smart Procurement Tools' },
                    ].map((tab) => {
                      const active = activeMegaTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onMouseEnter={() => setActiveMegaTab(tab.id)}
                          onClick={() => setActiveMegaTab(tab.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors ${
                            active
                              ? 'border border-border bg-surface font-semibold text-accent shadow-xs'
                              : 'border border-transparent font-medium text-primary hover:bg-surface/70'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <ChevronRight
                            size={14}
                            aria-hidden="true"
                            className={active ? 'text-accent' : 'text-muted'}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex-1 p-5">
                  {activeMegaTab === 'categories' && (
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Product Categories
                        </p>
                        <Link
                          href="/categories"
                          onClick={() => setProductsMenuOpen(false)}
                          className="text-xs font-semibold text-accent hover:underline"
                        >
                          View all →
                        </Link>
                      </div>
                      <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1">
                        {categories.slice(0, 16).map((category) => (
                          <Link
                            key={category.slug}
                            href={`/categories/${encodeURIComponent(category.slug)}`}
                            onClick={() => setProductsMenuOpen(false)}
                            className="group flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-background"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background group-hover:bg-surface">
                              <CategoryGlyph category={category.name || category.slug} size={16} />
                            </span>
                            <p className="min-w-0 truncate text-xs font-semibold text-primary group-hover:text-accent">
                              {category.name}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMegaTab === 'platforms' && (
                    <div>
                      <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Featured Turbine Platforms
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {PLATFORMS.map((plat) => (
                          <Link
                            key={plat.id}
                            href={`/platforms/${plat.slug}`}
                            onClick={() => setProductsMenuOpen(false)}
                            className="group flex items-start gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-background"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent group-hover:bg-surface">
                              <Flame size={16} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-primary group-hover:text-accent">
                                {plat.tag} — {plat.title}
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-[11px] text-muted">
                                {plat.description}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMegaTab === 'brands' && (
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                          Top OEM Manufacturers
                        </p>
                        <Link
                          href="/brands"
                          onClick={() => setProductsMenuOpen(false)}
                          className="text-xs font-semibold text-accent hover:underline"
                        >
                          Search all OEMs →
                        </Link>
                      </div>
                      <div className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1">
                        {brands.slice(0, 16).map((brand) => {
                          const words = brand.name.trim().split(/[\s\-&]+/).filter(Boolean);
                          const monogram =
                            words.length >= 2
                              ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                              : brand.name.slice(0, 2).toUpperCase();
                          return (
                            <Link
                              key={brand.slug}
                              href={`/brands/${encodeURIComponent(brand.slug)}`}
                              onClick={() => setProductsMenuOpen(false)}
                              className="group flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-background"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-background font-mono text-[10px] font-semibold text-primary transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-white">
                                {monogram}
                              </span>
                              <p className="min-w-0 truncate text-xs font-semibold text-primary group-hover:text-accent">
                                {brand.name}
                              </p>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeMegaTab === 'tools' && (
                    <div>
                      <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Smart Procurement Tools
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          href="/products"
                          onClick={() => setProductsMenuOpen(false)}
                          className="group flex items-start gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-background"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent group-hover:bg-surface">
                            <Layers size={16} aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-primary group-hover:text-accent">Full Product Catalogue</p>
                            <p className="mt-0.5 text-[11px] text-muted">Filter all spare parts by OEM &amp; category</p>
                          </div>
                        </Link>
                        <Link
                          href="/part-numbers"
                          onClick={() => setProductsMenuOpen(false)}
                          className="group flex items-start gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-background"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent group-hover:bg-surface">
                            <Search size={16} aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-primary group-hover:text-accent">Part Number Index (A–Z)</p>
                            <p className="mt-0.5 text-[11px] text-muted">Look up parts directly by SKU prefix</p>
                          </div>
                        </Link>
                        <Link
                          href="/services"
                          onClick={() => setProductsMenuOpen(false)}
                          className="group flex items-start gap-3 rounded-xl border border-transparent p-2.5 transition-colors hover:border-border hover:bg-background"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent group-hover:bg-surface">
                            <Wrench size={16} aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-primary group-hover:text-accent">Procurement &amp; QA Services</p>
                            <p className="mt-0.5 text-[11px] text-muted">Documentation, CoC &amp; global export logistics</p>
                          </div>
                        </Link>
                        <RfqTrigger className="group flex items-start gap-3 rounded-xl border border-transparent p-2.5 text-left transition-colors hover:border-border hover:bg-background">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent group-hover:bg-surface">
                            <Mail size={16} aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-primary group-hover:text-accent">Request Custom BOM Quote</p>
                            <p className="mt-0.5 text-[11px] text-muted">Email {SITE_CONFIG.salesEmail} directly</p>
                          </div>
                        </RfqTrigger>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-background/60 px-5 py-3 text-[11px] text-muted">
                <div className="flex flex-wrap items-center gap-5">
                  <Link href="/part-numbers" onClick={() => setProductsMenuOpen(false)} className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
                    <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
                    <span>Part-number search</span>
                  </Link>
                  <Link href="/platforms" onClick={() => setProductsMenuOpen(false)} className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
                    <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
                    <span>Browse by platform</span>
                  </Link>
                  <RfqTrigger className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
                    <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
                    <span>Request-based sourcing</span>
                  </RfqTrigger>
                  <Link href="/services" onClick={() => setProductsMenuOpen(false)} className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
                    <CheckCircle2 size={13} className="text-emerald-600" aria-hidden="true" />
                    <span>Documentation requests</span>
                  </Link>
                </div>
                <Link href="/products" onClick={() => setProductsMenuOpen(false)} className="font-semibold text-accent hover:underline">
                  View all products →
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
