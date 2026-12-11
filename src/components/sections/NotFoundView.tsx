import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { GlobalSearchBar } from '@/components/catalog/GlobalSearchBar';
import { getCatalogMeta } from '@/lib/catalog/store';

export function NotFoundView({ requestedPath }: { requestedPath?: string }) {
  const { totalProducts } = getCatalogMeta();

  return (
    <div className="py-12 pb-16">
      <div className="max-w-[820px] mx-auto px-6 flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-xl p-8 lg:p-10 shadow-sm text-center flex flex-col items-center gap-4">
          <div className="font-mono text-xs font-semibold text-accent  tracking-normal">
            Page or Legacy Part Reference Not Found
          </div>
          <h1 className="text-3xl font-semibold text-primary tracking-tight text-balance">
            Locate Your Spare Part Directly
          </h1>
          <p className="text-sm text-muted max-w-lg leading-relaxed">
            {requestedPath
              ? `The reference path "${requestedPath}" has moved or is unavailable. Search all ${totalProducts.toLocaleString()}+ indexed OEM parts below or submit an RFQ.`
              : 'Search our complete multi-OEM catalog below or jump to a core directory.'}
          </p>

          <GlobalSearchBar
            className="w-full max-w-md mt-2"
            placeholder="Enter part number or OEM (e.g. 3500/42M, GE)..."
          />

          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
            >
              <span>Browse All Products</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/part-numbers"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-background border border-border hover:border-primary text-primary text-xs font-semibold transition-colors"
            >
              <span>A–Z Part Number Index</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
            >
              <span>Request Custom Sourcing</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
