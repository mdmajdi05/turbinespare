'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, ArrowRight } from 'lucide-react';
import type { BrandMeta, ProductsResponse } from '@/types/catalog';
import { PART_NUMBER_PREFIXES } from '@/config/site';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';

interface PartNumbersClientProps {
  brands: BrandMeta[];
  initialPrefix: string;
  initialBrand: string;
  initialQuery: string;
  initialData: ProductsResponse;
}

export function PartNumbersClient({
  brands,
  initialPrefix,
  initialBrand,
  initialQuery,
  initialData,
}: PartNumbersClientProps) {
  const [prefix, setPrefix] = useState(initialPrefix);
  const [brand, setBrand] = useState(initialBrand);
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(initialData.page);
  const [data, setData] = useState<ProductsResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const isFirstRender = useRef(true);

  useEffect(() => {
    setPrefix(initialPrefix);
    setBrand(initialBrand);
    setQuery(initialQuery);
    setPage(initialData.page);
    setData(initialData);
  }, [initialPrefix, initialBrand, initialQuery, initialData]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const params = new URLSearchParams();
        if (prefix !== 'ALL') params.set('startsWith', prefix);
        if (brand) params.set('brands', brand);
        if (query.trim()) params.set('q', query.trim());
        params.set('page', String(page));
        params.set('limit', '50');

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: ProductsResponse = await res.json();
        setData(json);
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          setLoadError('Part numbers could not be loaded. Please adjust your filters or try again.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [prefix, brand, query, page]);

  return (
    <div className="flex flex-col gap-6">
      {/* Prefix & OEM Bar */}
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {PART_NUMBER_PREFIXES.map((ch) => {
              const active = prefix === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    setPrefix(ch);
                    setPage(1);
                  }}
                  className={
                    active
                      ? 'px-2.5 py-1.5 rounded-lg bg-primary text-white font-mono text-xs font-semibold cursor-pointer'
                      : 'px-2.5 py-1.5 rounded-lg bg-background hover:bg-accent-soft text-foreground hover:text-accent-hover font-mono text-xs font-semibold transition-colors cursor-pointer'
                  }
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-border">
          <div className="sm:col-span-5 relative flex items-center">
            <Search
              className="w-4 h-4 absolute left-3.5 text-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Filter inside prefix by part # or keyword..."
              aria-label="Filter part numbers"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-xs text-foreground placeholder:text-muted focus:bg-surface focus:border-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <select
              value={brand}
              onChange={(e) => {
                setBrand(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by OEM Brand"
              className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-xs font-semibold text-primary focus:bg-surface focus:border-primary focus:outline-none"
            >
              <option value="">All {brands.length} OEM Manufacturers</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.name}>
                  {b.name} ({b.count.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3 flex items-center justify-end font-mono text-xs text-muted tabular-nums">
            {loading ? 'Loading...' : `${data.total.toLocaleString()} indexed part numbers`}
          </div>
        </div>
      </div>

      {loadError && (
        <p role="alert" className="border border-danger/30 bg-surface px-4 py-3 text-sm text-danger">
          {loadError}
        </p>
      )}

      {/* Table Directory */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background border-b border-border text-[11px] font-mono font-semibold text-muted  tracking-normal">
                <th className="py-3 px-4">Part Number</th>
                <th className="py-3 px-4">OEM Manufacturer</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {data.items.length === 0 ? (
                query.trim() ? (
                  <tr className="hover:bg-background/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-accent tabular-nums whitespace-nowrap">
                      {query.trim()}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-semibold text-foreground">
                      {brand || 'Multi-OEM Sourcing'}
                    </td>
                    <td className="py-3 px-4 text-foreground max-w-md whitespace-normal break-words">
                      {query.trim()} — Available for OEM &amp; Global Stock Sourcing
                    </td>
                    <td className="py-3 px-4 text-emerald-700 dark:text-emerald-400 font-medium whitespace-nowrap">
                      Available on request
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <RfqTrigger prefill={{ productName: query.trim(), partNumber: query.trim() }} className="inline-flex items-center gap-1 font-medium text-accent hover:text-primary">
                        <span>Request quote</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </RfqTrigger>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={5} className="py-10 px-6 text-center text-muted">
                      Available for custom OEM sourcing.{' '}
                      <RfqTrigger className="font-medium text-accent underline" prefill={{ partNumber: query }}>Request manual sourcing →</RfqTrigger>
                    </td>
                  </tr>
                )
              ) : (
                data.items.map((item) => (
                  <tr key={item.id} className="hover:bg-background/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-primary tabular-nums whitespace-nowrap">
                      <Link
                        href={`/products/${encodeURIComponent(item.slug)}`}
                        className="hover:text-accent hover:underline"
                      >
                        {item.part}
                      </Link>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-semibold text-foreground">
                      <Link
                        href={`/brands/${item.brandSlug}`}
                        className="hover:text-accent hover:underline"
                      >
                        {item.oem}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-foreground max-w-md whitespace-normal break-words">{item.title}</td>
                    <td className="py-3 px-4 text-muted whitespace-nowrap">
                      <Link
                        href={`/categories/${item.catSlug}`}
                        className="hover:text-accent hover:underline"
                      >
                        {item.cat}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <RfqTrigger prefill={{ productName: item.title, partNumber: item.part }} className="inline-flex items-center gap-1 font-medium text-accent hover:text-primary">
                        <span>RFQ</span>
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </RfqTrigger>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data.totalPages > 1 && (() => {
          const firstPage = Math.max(1, Math.min(data.page - 2, data.totalPages - 4));
          const pageNumbers = Array.from({ length: Math.min(5, data.totalPages) }, (_, index) => firstPage + index);
          const firstItem = (data.page - 1) * 50 + 1;
          const lastItem = Math.min(data.page * 50, data.total);
          return (
            <nav aria-label="Part number pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/60 px-4 py-4 sm:px-5">
              <p className="text-xs tabular-nums text-muted">Showing {firstItem.toLocaleString()}–{lastItem.toLocaleString()} of {data.total.toLocaleString()} part numbers</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" disabled={data.page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="min-h-9 rounded-lg border border-border px-3 text-xs font-medium text-primary disabled:opacity-40">Previous</button>
                {pageNumbers.map((pageNumber) => (
                  <button key={pageNumber} type="button" aria-current={pageNumber === data.page ? 'page' : undefined} onClick={() => setPage(pageNumber)} className={`h-9 min-w-9 rounded-lg border px-2.5 text-xs tabular-nums ${pageNumber === data.page ? 'border-primary bg-primary font-medium text-white' : 'border-border text-primary hover:bg-surface'}`}>{pageNumber}</button>
                ))}
                <button type="button" disabled={data.page >= data.totalPages} onClick={() => setPage((value) => Math.min(data.totalPages, value + 1))} className="min-h-9 rounded-lg bg-accent px-3 text-xs font-medium text-white disabled:opacity-40">Next</button>
              </div>
            </nav>
          );
        })()}
      </div>
    </div>
  );
}
