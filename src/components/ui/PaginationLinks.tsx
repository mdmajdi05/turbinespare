'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationLinksProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  baseHref: string;
  itemLabel?: string;
}

function buildPageTokens(current: number, total: number): Array<number | 'ellipsis-start' | 'ellipsis-end'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const tokens: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [1];
  const windowStart = Math.max(2, current - 1);
  const windowEnd = Math.min(total - 1, current + 1);

  if (windowStart > 2) tokens.push('ellipsis-start');
  for (let p = windowStart; p <= windowEnd; p++) {
    tokens.push(p);
  }
  if (windowEnd < total - 1) tokens.push('ellipsis-end');
  tokens.push(total);
  return tokens;
}

/**
 * Scalable pagination with first/last page links, ellipsis, ±10 jumps,
 * and a "Go to page" jump input for large catalogues (thousands of pages).
 */
export function PaginationLinks({
  page,
  totalPages,
  totalItems,
  pageSize,
  baseHref,
  itemLabel = 'parts',
}: PaginationLinksProps) {
  const router = useRouter();
  const [jumpInput, setJumpInput] = useState('');

  if (totalPages <= 1) return null;

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);
  const hrefForPage = (value: number) => `${baseHref}${baseHref.includes('?') ? '&' : '?'}page=${value}`;
  const tokens = buildPageTokens(page, totalPages);

  function handleJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Math.floor(Number(jumpInput));
    if (!Number.isFinite(parsed) || parsed < 1) return;
    const target = Math.min(totalPages, Math.max(1, parsed));
    setJumpInput('');
    router.push(hrefForPage(target));
  }

  return (
    <nav
      aria-label="Catalogue pagination"
      className="flex flex-col gap-3 rounded-xl border border-border bg-surface px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
    >
      <p className="text-xs tabular-nums text-muted">
        Showing <span className="font-semibold text-primary">{startItem.toLocaleString()}–{endItem.toLocaleString()}</span> of{' '}
        <span className="font-semibold text-primary">{totalItems.toLocaleString()}</span> {itemLabel}
      </p>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <Link
          href={hrefForPage(Math.max(1, page - 1))}
          aria-disabled={page <= 1}
          tabIndex={page <= 1 ? -1 : undefined}
          className={`inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-2.5 font-medium text-primary transition-colors hover:bg-background ${
            page <= 1 ? 'pointer-events-none opacity-40' : ''
          }`}
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Prev
        </Link>

        {totalPages > 20 && page > 10 && (
          <Link
            href={hrefForPage(Math.max(1, page - 10))}
            title="Jump back 10 pages"
            className="inline-flex min-h-9 items-center rounded-lg border border-border px-2 font-mono text-[11px] text-muted transition-colors hover:border-primary hover:text-primary"
          >
            -10
          </Link>
        )}

        {tokens.map((token) =>
          typeof token === 'number' ? (
            <Link
              key={token}
              href={hrefForPage(token)}
              aria-current={token === page ? 'page' : undefined}
              className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 tabular-nums transition-colors ${
                token === page
                  ? 'border-primary bg-primary font-semibold text-white'
                  : 'border-border text-primary hover:bg-background'
              }`}
            >
              {token.toLocaleString()}
            </Link>
          ) : (
            <span key={token} className="px-1 text-muted select-none" aria-hidden="true">
              …
            </span>
          )
        )}

        {totalPages > 20 && page + 10 <= totalPages && (
          <Link
            href={hrefForPage(Math.min(totalPages, page + 10))}
            title="Jump forward 10 pages"
            className="inline-flex min-h-9 items-center rounded-lg border border-border px-2 font-mono text-[11px] text-muted transition-colors hover:border-primary hover:text-primary"
          >
            +10
          </Link>
        )}

        <Link
          href={hrefForPage(Math.min(totalPages, page + 1))}
          aria-disabled={page >= totalPages}
          tabIndex={page >= totalPages ? -1 : undefined}
          className={`inline-flex min-h-9 items-center gap-1 rounded-lg bg-accent px-3 font-medium text-white transition-colors hover:bg-accent-hover ${
            page >= totalPages ? 'pointer-events-none opacity-40' : ''
          }`}
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>

        {totalPages > 7 && (
          <form onSubmit={handleJump} className="ml-1 inline-flex items-center gap-1.5 border-l border-border pl-2.5">
            <label htmlFor="pagination-jump" className="text-[11px] text-muted whitespace-nowrap">
              Go to
            </label>
            <input
              id="pagination-jump"
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={String(page)}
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
}
