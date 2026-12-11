'use client';

import { useState, useEffect, useRef, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Loader2, X } from 'lucide-react';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import type { SearchResponse } from '@/types/catalog';

interface GlobalSearchBarProps {
  placeholder?: string;
  className?: string;
  onNavigate?: () => void;
}

export function GlobalSearchBar({
  placeholder = 'Search part # or OEM',
  className = '',
  onNavigate,
}: GlobalSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    setLoading(false);
    if (trimmed.length < 2) {
      setResults(null);
      setSearchError(null);
      setOpen(false);
      return;
    }

    setResults(null);
    setSearchError(null);
    setOpen(false);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=6`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Search failed with HTTP ${res.status}`);
        const json: SearchResponse = await res.json();
        setResults(json);
        setOpen(true);
      } catch {
        if (!controller.signal.aborted) {
          setResults(null);
          setSearchError('Search is temporarily unavailable. Please try again.');
          setOpen(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    onNavigate?.();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="flex h-10 items-center gap-1.5 rounded-xl border border-border bg-background pl-3.5 pr-1 transition-colors focus-within:border-accent focus-within:bg-surface"
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if ((results || searchError) && query.trim().length >= 2) setOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Search part number or OEM"
          style={{ outline: 'none', boxShadow: 'none' }}
          className="h-full w-full min-w-0 border-0 bg-transparent p-0 text-xs text-foreground placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setResults(null);
              setSearchError(null);
              setOpen(false);
            }}
            aria-label="Clear search"
            className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-background hover:text-primary"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search parts"
          className="w-8 h-8 rounded-lg bg-accent hover:bg-accent-hover text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Search className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </form>

      {open && searchError && (
        <div
          role="alert"
          className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted shadow-sm sm:w-96"
        >
          {searchError}
        </div>
      )}

      {open && results && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface border border-border rounded-2xl shadow-sm overflow-hidden z-50">
          <div className="px-4 py-2.5 bg-background border-b border-border flex items-center justify-between text-[11px] text-muted">
            <span className="font-mono font-semibold tabular-nums">
              {loading
                ? 'Searching indexed part records...'
                : `${results.totalMatched.toLocaleString()} matches`}
            </span>
            <Link
              href={`/products?q=${encodeURIComponent(results.query)}`}
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="font-semibold text-accent hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" aria-hidden="true" />
            </Link>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-line">
            {results.brands.length > 0 && (
              <div className="p-3 bg-background/70">
                <div className="font-mono text-[10px] font-semibold text-muted  mb-1.5">
                  OEM Manufacturers
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {results.brands.map((b) => (
                    <Link
                      key={b.slug}
                      href={`/brands/${b.slug}`}
                      onClick={() => {
                        setOpen(false);
                        onNavigate?.();
                      }}
                      className="text-xs font-semibold text-primary hover:text-accent bg-surface border border-border rounded-lg px-2.5 py-1 transition-colors"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {results.products.length === 0 ? (
              <div className="p-4 text-xs text-muted">
                No direct SKU hit.{' '}
                <RfqTrigger
                  prefill={{ partNumber: results.query }}
                  className="font-semibold text-accent underline"
                >
                  Submit custom RFQ for &ldquo;{results.query}&rdquo; →
                </RfqTrigger>
              </div>
            ) : (
              results.products.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${encodeURIComponent(item.slug)}`}
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className="block px-4 py-2.5 hover:bg-background/70 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-accent break-all">
                      {item.part}
                    </span>
                    <span className="text-[11px] font-medium text-muted shrink-0">
                      {item.oem}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-primary break-words mt-0.5">
                    {item.title}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
