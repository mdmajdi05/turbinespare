'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  SlidersHorizontal,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Table2,
} from 'lucide-react';
import type { BrandMeta, CategoryMeta, PartItem, ProductsResponse } from '@/types/catalog';
import { ProductCard } from '@/components/catalog/ProductCard';
import { SourcingProductCard } from '@/components/catalog/SourcingProductCard';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { recordBrowserSlugs } from '@/lib/catalog/browser-slug-map';

interface ProductsCatalogClientProps {
  categories: CategoryMeta[];
  brands: BrandMeta[];
  initialQuery: string;
  initialCategories: string[];
  initialBrands: string[];
  initialData: ProductsResponse;
}

const ITEMS_PER_PAGE = 50;

export function ProductsCatalogClient({
  categories,
  brands,
  initialQuery,
  initialCategories,
  initialBrands,
  initialData,
}: ProductsCatalogClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategories);
  const [selectedOems, setSelectedOems] = useState<string[]>(initialBrands);
  const [page, setPage] = useState(initialData.page);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [catFilterQuery, setCatFilterQuery] = useState('');
  const [brandFilterQuery, setBrandFilterQuery] = useState('');
  const [searchedBrands, setSearchedBrands] = useState<BrandMeta[] | null>(null);
  const [brandSearching, setBrandSearching] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [jumpPageInput, setJumpPageInput] = useState('');
  const [data, setData] = useState<ProductsResponse>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFirstRender = useRef(true);

  useEffect(() => {
    setSearchQuery(initialQuery);
    setDebouncedQuery(initialQuery);
    setSelectedCategories(initialCategories);
    setSelectedOems(initialBrands);
    setPage(initialData.page);
    setData(initialData);
  }, [initialQuery, initialCategories, initialBrands, initialData]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 180);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const categoriesKey = selectedCategories.join(',');
  const oemsKey = selectedOems.join(',');

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const controller = new AbortController();
    async function loadProducts() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
        if (categoriesKey) params.set('categories', categoriesKey);
        if (oemsKey) params.set('brands', oemsKey);
        params.set('page', String(page));
        params.set('limit', String(ITEMS_PER_PAGE));

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: ProductsResponse = await res.json();
        setData(json);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Unable to load catalog items right now. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    loadProducts();
    return () => controller.abort();
  }, [debouncedQuery, categoriesKey, oemsKey, page]);

  function toggleCategory(catName: string) {
    setPage(1);
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  }

  function toggleOem(oemName: string) {
    setPage(1);
    setSelectedOems((prev) =>
      prev.includes(oemName) ? prev.filter((o) => o !== oemName) : [...prev, oemName]
    );
  }

  useEffect(() => {
    recordBrowserSlugs({
      products: data.items.map((p) => ({ id: p.id, slug: p.slug })),
      brands: brands.map((b) => ({ id: b.slug, slug: b.slug })),
      categories: categories.map((c) => ({ id: c.slug, slug: c.slug })),
    });
  }, [data.items, brands, categories]);

  useEffect(() => {
    const q = brandFilterQuery.trim();
    if (!q) {
      setSearchedBrands(null);
      setBrandSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setBrandSearching(true);
      try {
        const res = await fetch(`/api/brands?page=1&limit=25&q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const items: BrandMeta[] = Array.isArray(json?.items) ? json.items : Array.isArray(json) ? json : [];
        setSearchedBrands(items);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setSearchedBrands([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBrandSearching(false);
        }
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [brandFilterQuery]);

  function handleResetFilters() {
    setSearchQuery('');
    setDebouncedQuery('');
    setCatFilterQuery('');
    setBrandFilterQuery('');
    setSearchedBrands(null);
    setSelectedCategories([]);
    setSelectedOems([]);
    setPage(1);
    router.push('/products');
  }

  const normalizedCatQuery = catFilterQuery.trim().toLowerCase();
  const filteredCategories = normalizedCatQuery
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(normalizedCatQuery) ||
          c.short.toLowerCase().includes(normalizedCatQuery)
      )
    : categories;
  const displayedCategories = showAllCategories || normalizedCatQuery
    ? filteredCategories.slice(0, 30)
    : filteredCategories.slice(0, 8);

  const brandSource = searchedBrands ?? brands.slice(0, 12);
  // Always pin selected OEMs at the top so users never lose track of active filters.
  const displayedBrandNames = new Set(brandSource.map((b) => b.name));
  const pinnedOems = selectedOems.filter((name) => !displayedBrandNames.has(name));
  const startItem = data.total === 0 ? 0 : (data.page - 1) * data.limit + 1;
  const endItem = Math.min(data.page * data.limit, data.total);

  return (
    <div className="py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-24 bg-surface border border-border rounded-2xl p-5 flex flex-col gap-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2 font-semibold text-sm text-primary">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>Filter Products</span>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-semibold text-accent hover:underline cursor-pointer"
            >
              Reset
            </button>
          </div>

          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 absolute left-3 text-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search part number or OEM..."
              aria-label="Search part number or OEM"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-background border border-border text-xs text-foreground placeholder:text-muted focus:bg-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-primary tracking-normal">Categories</div>
              {selectedCategories.length > 0 && (
                <span className="font-mono text-[10px] font-semibold text-accent">
                  {selectedCategories.length} selected
                </span>
              )}
            </div>
            {categories.length > 6 && (
              <input
                type="search"
                value={catFilterQuery}
                onChange={(e) => setCatFilterQuery(e.target.value)}
                placeholder="Filter categories..."
                aria-label="Filter categories"
                className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
              />
            )}
            <div className="flex max-h-72 flex-col gap-2 overflow-y-auto pr-1">
              {displayedCategories.map((cat) => (
                <label
                  key={cat.slug}
                  className="flex items-center justify-between text-xs text-foreground cursor-pointer gap-2"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat.name)}
                      onChange={() => toggleCategory(cat.name)}
                      className="rounded border-border text-primary focus:ring-primary accent-navy shrink-0"
                    />
                    <span className="truncate">{cat.short}</span>
                  </span>
                </label>
              ))}
              {displayedCategories.length === 0 && (
                <p className="text-[11px] text-muted">No matching categories.</p>
              )}
            </div>
            {!normalizedCatQuery && filteredCategories.length > 8 && (
              <button
                type="button"
                onClick={() => setShowAllCategories((prev) => !prev)}
                className="text-xs font-semibold text-accent hover:underline text-left pt-1 cursor-pointer"
              >
                {showAllCategories ? 'Show fewer categories' : `Show more (${filteredCategories.length} total) →`}
              </button>
            )}
          </div>

          <div className="border-t border-border pt-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-primary tracking-normal">
                OEM Manufacturers
              </div>
              {selectedOems.length > 0 && (
                <span className="font-mono text-[10px] font-semibold text-accent">
                  {selectedOems.length} selected
                </span>
              )}
            </div>
            <input
              type="search"
              value={brandFilterQuery}
              onChange={(e) => setBrandFilterQuery(e.target.value)}
              placeholder="Search 15,000+ OEM brands..."
              aria-label="Search OEM manufacturers"
              className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted focus:border-primary focus:bg-surface focus:outline-none"
            />
            <div className="flex max-h-96 flex-col gap-2 overflow-y-auto pr-1">
              {pinnedOems.map((name) => (
                <label
                  key={`pinned-${name}`}
                  className="flex items-center justify-between text-xs text-primary font-medium cursor-pointer gap-2"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked
                      onChange={() => toggleOem(name)}
                      className="rounded border-border text-primary focus:ring-primary accent-navy shrink-0"
                    />
                    <span className="truncate">{name}</span>
                  </span>
                </label>
              ))}
              {brandSearching ? (
                <p className="text-[11px] text-muted">Searching OEM directory...</p>
              ) : brandSource.length > 0 ? (
                brandSource.map((brand) => (
                  <label
                    key={brand.slug || brand.name}
                    className="flex items-center justify-between text-xs text-foreground cursor-pointer gap-2"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedOems.includes(brand.name)}
                        onChange={() => toggleOem(brand.name)}
                        className="rounded border-border text-primary focus:ring-primary accent-navy shrink-0"
                      />
                      <span className="truncate">{brand.name}</span>
                    </span>
                  </label>
                ))
              ) : (
                <p className="text-[11px] text-muted">No matching OEM brands found.</p>
              )}
            </div>
            <Link href="/brands" className="text-xs font-semibold text-accent hover:underline pt-1">
              Browse full OEM directory →
            </Link>
          </div>

          <div className="border-t border-border pt-4 flex flex-col gap-1.5 text-xs">
            <Link href="/part-numbers" className="font-semibold text-accent hover:underline">
              Open A–Z Part Number Index →
            </Link>
            <Link href="/categories" className="font-semibold text-muted hover:text-primary">
              Browse Category Tree →
            </Link>
          </div>
        </aside>

        <div className="lg:col-span-9 flex flex-col gap-6">
          <div className="bg-surface border border-border rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div>
              <h1 className="text-2xl font-semibold text-primary">
                Industrial &amp; Gas Turbine Part Numbers
              </h1>
              <p className="text-xs text-muted mt-1 tabular-nums">
                {loading
                  ? 'Searching catalog...'
                  : data.total === 0 && searchQuery.trim()
                    ? `Showing sourcing availability for "${searchQuery.trim()}"`
                    : 'Indexed reference parts'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div role="group" aria-label="View mode" className="inline-flex rounded-lg border border-border bg-background p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-pressed={viewMode === 'grid'}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-surface text-primary shadow-2xs'
                      : 'text-muted hover:text-primary'
                  }`}
                >
                  <LayoutGrid size={14} aria-hidden="true" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-pressed={viewMode === 'table'}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'table'
                      ? 'bg-surface text-primary shadow-2xs'
                      : 'text-muted hover:text-primary'
                  }`}
                >
                  <Table2 size={14} aria-hidden="true" />
                  <span>Table</span>
                </button>
              </div>
              <RfqTrigger className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap">
                Request custom BOM quote <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </RfqTrigger>
            </div>
          </div>

          <QuickAnswer>
            {data.total === 0 && searchQuery.trim()
              ? `"${searchQuery.trim()}" is available for direct OEM & global stock sourcing through TurbineSpare. Submit an RFQ to confirm condition, pricing, and lead time.`
              : 'The TurbineSpare product catalogue contains matching reference records for gas turbine and industrial spare parts. Search by OEM part number, manufacturer, or category, review the matching item details, and submit an RFQ to confirm availability, condition, price, and lead time.'}
          </QuickAnswer>

          {error && (
            <div className="bg-danger-background border border-danger-border rounded-2xl p-4 text-xs text-danger flex items-center justify-between">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setPage((p) => p)}
                className="px-3 py-1 rounded-lg bg-surface border border-danger-border font-semibold cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-surface border border-border rounded-2xl p-4 flex flex-col gap-3 "
                >
                  <div className="bg-background rounded-xl h-40 w-full" />
                  <div className="h-3 bg-background rounded w-1/2" />
                  <div className="h-4 bg-background rounded w-5/6" />
                  <div className="h-3 bg-background rounded w-1/3" />
                  <div className="h-8 bg-background rounded-lg w-full mt-2" />
                </div>
              ))}
            </div>
          ) : data.items.length === 0 ? (
            searchQuery.trim() ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <SourcingProductCard
                  query={searchQuery.trim()}
                  brandLabel={selectedOems.length > 0 ? selectedOems.join(', ') : undefined}
                  onReset={handleResetFilters}
                />
              </div>
            ) : (
              <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3 shadow-sm">
                <div className="text-base font-semibold text-primary">
                  Custom OEM Sourcing Available
                </div>
                <p className="text-xs text-muted max-w-md">
                  Reset filters or send your part number directly to our engineering desk for custom
                  OEM sourcing.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-5 py-2 rounded-lg border border-primary text-primary hover:bg-background text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <RfqTrigger prefill={{ partNumber: searchQuery.trim() }} className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
                    Request custom sourcing
                  </RfqTrigger>
                </div>
              </div>
            )
          ) : (
            <>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {data.items.map((p) => (
                    <ProductCard key={p.id} part={p} />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-border bg-background text-[11px] font-semibold uppercase tracking-wider text-muted">
                        <th className="px-4 py-3">Part Number</th>
                        <th className="px-4 py-3">Description</th>
                        <th className="px-4 py-3">OEM</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.items.map((p) => (
                        <tr key={p.id} className="transition-colors hover:bg-background/70">
                          <td className="px-4 py-3 font-mono font-semibold text-primary tabular-nums">
                            <Link href={`/products/${encodeURIComponent(p.slug)}`} className="hover:text-accent hover:underline">
                              {p.part}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-foreground">
                            <Link href={`/products/${encodeURIComponent(p.slug)}`} className="font-medium hover:text-accent">
                              {p.title}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-muted">{p.oem}</td>
                          <td className="px-4 py-3 text-muted">{p.cat}</td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                href={`/products/${encodeURIComponent(p.slug)}`}
                                className="rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium text-primary transition-colors hover:border-primary"
                              >
                                Details
                              </Link>
                              <RfqTrigger
                                prefill={{ productName: p.title, partNumber: p.part }}
                                className="rounded-md bg-accent px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-accent-hover"
                              >
                                Request quote
                              </RfqTrigger>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {data.totalPages > 1 && (() => {
                const goToPage = (target: number) => {
                  const clamped = Math.min(data.totalPages, Math.max(1, target));
                  setPage(clamped);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                };

                const tokens: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [];
                if (data.totalPages <= 7) {
                  for (let i = 1; i <= data.totalPages; i++) tokens.push(i);
                } else {
                  tokens.push(1);
                  const wStart = Math.max(2, data.page - 1);
                  const wEnd = Math.min(data.totalPages - 1, data.page + 1);
                  if (wStart > 2) tokens.push('ellipsis-start');
                  for (let i = wStart; i <= wEnd; i++) tokens.push(i);
                  if (wEnd < data.totalPages - 1) tokens.push('ellipsis-end');
                  tokens.push(data.totalPages);
                }

                return (
                  <nav
                    aria-label="Product pagination"
                    className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <p className="text-xs tabular-nums text-muted">
                      Showing <span className="font-semibold text-primary">{startItem.toLocaleString()}–{endItem.toLocaleString()}</span> of{' '}
                      <span className="font-semibold text-primary">{data.total.toLocaleString()}</span> products
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={data.page <= 1}
                        onClick={() => goToPage(data.page - 1)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-primary transition-colors hover:bg-background disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Prev
                      </button>

                      {data.totalPages > 20 && data.page > 10 && (
                        <button
                          type="button"
                          onClick={() => goToPage(data.page - 10)}
                          title="Jump back 10 pages"
                          className="inline-flex min-h-9 items-center rounded-lg border border-border px-2 font-mono text-[11px] text-muted transition-colors hover:border-primary hover:text-primary cursor-pointer"
                        >
                          -10
                        </button>
                      )}

                      {tokens.map((token) =>
                        typeof token === 'number' ? (
                          <button
                            key={token}
                            type="button"
                            aria-current={token === data.page ? 'page' : undefined}
                            onClick={() => goToPage(token)}
                            className={`h-9 min-w-9 rounded-lg border px-2.5 text-xs tabular-nums transition-colors cursor-pointer ${
                              token === data.page
                                ? 'border-primary bg-primary font-semibold text-white'
                                : 'border-border text-primary hover:bg-background'
                            }`}
                          >
                            {token.toLocaleString()}
                          </button>
                        ) : (
                          <span key={token} className="px-1 text-xs text-muted select-none" aria-hidden="true">
                            …
                          </span>
                        )
                      )}

                      {data.totalPages > 20 && data.page + 10 <= data.totalPages && (
                        <button
                          type="button"
                          onClick={() => goToPage(data.page + 10)}
                          title="Jump forward 10 pages"
                          className="inline-flex min-h-9 items-center rounded-lg border border-border px-2 font-mono text-[11px] text-muted transition-colors hover:border-primary hover:text-primary cursor-pointer"
                        >
                          +10
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={data.page >= data.totalPages}
                        onClick={() => goToPage(data.page + 1)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-accent px-3 text-xs font-medium text-white transition-colors hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                      >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {data.totalPages > 7 && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const parsed = Math.floor(Number(jumpPageInput));
                            if (!Number.isFinite(parsed) || parsed < 1) return;
                            setJumpPageInput('');
                            goToPage(parsed);
                          }}
                          className="ml-1 inline-flex items-center gap-1.5 border-l border-border pl-2.5"
                        >
                          <label htmlFor="products-page-jump" className="text-[11px] text-muted whitespace-nowrap">
                            Go to
                          </label>
                          <input
                            id="products-page-jump"
                            type="number"
                            min={1}
                            max={data.totalPages}
                            value={jumpPageInput}
                            onChange={(e) => setJumpPageInput(e.target.value)}
                            placeholder={String(data.page)}
                            className="h-9 w-20 rounded-lg border border-border bg-background px-2 text-xs tabular-nums text-primary focus:border-primary focus:bg-surface focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-background cursor-pointer"
                          >
                            Go
                          </button>
                        </form>
                      )}
                    </div>
                  </nav>
                );
              })()}
            </>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            <div className="bg-surface border border-border rounded-2xl p-5">
              <div className="font-mono text-[11px] font-semibold text-accent ">
                Supply Scope
              </div>
              <h2 className="text-sm font-semibold text-primary mt-1">OEM, Equivalent &amp; Serviceable</h2>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Factory-new OEM assemblies, engineered equivalents, and inspected serviceable surplus
                matched to your revision.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-2xl p-5">
              <div className="font-mono text-[11px] font-semibold text-accent ">
                Traceability &amp; QA
              </div>
              <h2 className="text-sm font-semibold text-primary mt-1">Inspection &amp; Documentation</h2>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Specify serial details, condition checks, Certificates of Conformance, and packing-list
                requirements for confirmation against the quoted line items.
              </p>
            </div>
            <div className="bg-surface border border-border rounded-2xl p-5">
              <div className="font-mono text-[11px] font-semibold text-accent ">
                Global Export
              </div>
              <h2 className="text-sm font-semibold text-primary mt-1">AOG &amp; Scheduled Dispatch</h2>
              <p className="text-xs text-muted mt-1.5 leading-relaxed">
                Discuss packing, HS classification, destination, and requested air or sea freight
                arrangements during quotation.
              </p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
