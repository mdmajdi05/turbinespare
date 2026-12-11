'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { BrandGroupMeta, BrandMeta, PartItem, ProductsResponse } from '@/types/catalog';
import { ProductCard } from '@/components/catalog/ProductCard';
import { QuickAnswer } from '@/components/seo/QuickAnswer';

interface BrandsDirectoryClientProps {
  brands: BrandMeta[];
  groups: BrandGroupMeta[];
  initialParts: ProductsResponse;
}

export function BrandsDirectoryClient({ brands, groups, initialParts }: BrandsDirectoryClientProps) {
  const [activeBrand, setActiveBrand] = useState<string>('');
  const [brandParts, setBrandParts] = useState<PartItem[]>(initialParts.items);
  const [totalForBrand, setTotalForBrand] = useState<number>(initialParts.total);
  const [brandPage, setBrandPage] = useState<number>(1);
  const [brandTotalPages, setBrandTotalPages] = useState<number>(initialParts.totalPages);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    async function loadBrandParts() {
      setLoading(true);
      setLoadError(null);
      try {
        const params = new URLSearchParams();
        if (activeBrand) params.set('brands', activeBrand);
        params.set('limit', '50');
        params.set('page', String(brandPage));

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: ProductsResponse = await res.json();
        setBrandParts(json.items);
        setTotalForBrand(json.total);
        setBrandTotalPages(json.totalPages);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setBrandParts([]);
          setTotalForBrand(0);
          setBrandTotalPages(1);
          setLoadError('The selected manufacturer parts could not be loaded. Please try selecting the manufacturer again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    loadBrandParts();
    return () => controller.abort();
  }, [activeBrand, brandPage]);

  const selectedBrandMeta = activeBrand ? brands.find((b) => b.name === activeBrand) : undefined;

  return (
    <div className="py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-6 flex flex-col gap-8">
        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <span className="font-mono text-xs font-semibold text-accent  tracking-normal">
              Leading Brands
            </span>
            <h1 className="text-2xl lg:text-3xl font-semibold text-primary mt-1">
              OEM &amp; Manufacturers Directory
            </h1>
            <p className="text-sm text-muted mt-1">
              Select any of our {brands.length} supported OEM manufacturers below to preview SKUs or
              open the dedicated OEM hub page.
            </p>
          </div>
        </div>

        <QuickAnswer>
          The TurbineSpare OEM directory lists {brands.length} manufacturer entries from its current catalogue data. Open a brand hub to browse its indexed part references, associated categories, and available record descriptions; submit an RFQ to verify the exact part number and supply details.
        </QuickAnswer>

        <div className="bg-surface border border-border rounded-xl p-6 lg:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 shadow-sm">
          {groups.map((group) => (
            <div key={group.name}>
              <div className="font-mono text-[11px] font-semibold text-accent  tracking-normal">
                {group.name}
              </div>
              {group.description && (
                <p className="text-[11px] text-muted mt-1 mb-3 leading-relaxed">
                  {group.description}
                </p>
              )}
              <div className="flex flex-col divide-y divide-line text-xs">
                {group.brands.map((b) => {
                  const isSelected = activeBrand === b.name;
                  return (
                    <div
                      key={b.name}
                      className="py-2.5 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => { setActiveBrand(b.name); setBrandPage(1); }}
                        className={`font-semibold text-left transition-colors cursor-pointer whitespace-normal break-words ${
                          isSelected ? 'text-accent font-semibold' : 'text-primary hover:text-accent'
                        }`}
                      >
                        {b.name}
                      </button>
                      <Link
                        href={`/brands/${b.slug}`}
                        className="font-mono text-muted hover:text-primary tabular-nums shrink-0"
                        title={`Open ${b.name} hub`}
                      >
                        {b.count.toLocaleString()} {b.count === 1 ? 'part' : 'parts'} →
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {selectedBrandMeta && (
          <div className="bg-surface border border-border rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="max-w-2xl">
              <div className="font-mono text-[11px] font-semibold text-accent ">
                {selectedBrandMeta.group}
              </div>
              <h2 className="text-lg font-semibold text-primary mt-0.5">{selectedBrandMeta.name}</h2>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                {selectedBrandMeta.description}
              </p>
              <div className="text-xs text-muted mt-2">
                Categories: {selectedBrandMeta.categories.join(' · ')}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/brands/${selectedBrandMeta.slug}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-primary text-primary hover:bg-background text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Open {selectedBrandMeta.name} Hub</span>
              </Link>
              {totalForBrand > 0 && (
                <Link
                  href={`/products?oem=${encodeURIComponent(selectedBrandMeta.name)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Browse All {totalForBrand.toLocaleString()} Parts</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-primary">
              OEM Part Numbers{' '}
              <span className="ml-2 font-mono text-xs font-semibold text-accent">
                {activeBrand || 'All OEMs'}
              </span>
            </h2>
            {!activeBrand && totalForBrand > 50 && (
              <Link href="/products" className="text-xs font-semibold text-accent hover:underline">
                Explore all {totalForBrand.toLocaleString()} parts →
              </Link>
            )}
          </div>

          {loadError && (
            <p role="alert" className="border border-danger/30 bg-surface px-4 py-3 text-sm text-danger">
              {loadError}
            </p>
          )}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-surface border border-border rounded-2xl p-4 h-72 "
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {brandParts.map((p) => (
                <ProductCard key={p.id} part={p} compact />
              ))}
            </div>
          )}
          {brandTotalPages > 1 && (
            <nav aria-label="Brand product pagination" className="flex flex-wrap items-center justify-between gap-3 border border-border bg-surface px-4 py-4">
              <p className="text-xs tabular-nums text-muted">Showing {((brandPage - 1) * 50 + 1).toLocaleString()}–{Math.min(brandPage * 50, totalForBrand).toLocaleString()} of {totalForBrand.toLocaleString()} products</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" disabled={brandPage <= 1} onClick={() => setBrandPage((value) => Math.max(1, value - 1))} className="min-h-9 rounded-lg border border-border px-3 text-xs font-medium text-primary disabled:opacity-40">Previous</button>
                {Array.from({ length: Math.min(5, brandTotalPages) }, (_, index) => Math.max(1, Math.min(brandPage - 2, brandTotalPages - 4)) + index).map((pageNumber) => (
                  <button key={pageNumber} type="button" aria-current={pageNumber === brandPage ? 'page' : undefined} onClick={() => setBrandPage(pageNumber)} className={`h-9 min-w-9 rounded-lg border px-2.5 text-xs ${pageNumber === brandPage ? 'border-primary bg-primary text-white' : 'border-border text-primary hover:bg-background'}`}>{pageNumber}</button>
                ))}
                <button type="button" disabled={brandPage >= brandTotalPages} onClick={() => setBrandPage((value) => Math.min(brandTotalPages, value + 1))} className="min-h-9 rounded-lg bg-accent px-3 text-xs font-medium text-white disabled:opacity-40">Next</button>
              </div>
            </nav>
          )}

          <p className="text-xs text-muted">
            Manufacturer names are listed for identification and compatibility reference only.
          </p>
        </div>
      </div>

    </div>
  );
}
