import Link from 'next/link';

interface PaginationLinksProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  baseHref: string;
  itemLabel?: string;
}

/** Renders consistent numbered pagination and a grounded visible result range. */
export function PaginationLinks({
  page,
  totalPages,
  totalItems,
  pageSize,
  baseHref,
  itemLabel = 'parts',
}: PaginationLinksProps) {
  if (totalPages <= 1) return null;
  const startPage = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(5, totalPages) }, (_, index) => startPage + index);
  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);
  const hrefForPage = (value: number) => `${baseHref}${baseHref.includes('?') ? '&' : '?'}page=${value}`;

  return (
    <nav aria-label="Catalogue pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-4 py-4 sm:px-5">
      {/* <p className="text-xs tabular-nums text-muted">Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of {totalItems.toLocaleString()} {itemLabel}</p> */}
      <div className="flex flex-wrap items-center gap-1.5 text-sm">
        <Link
          href={hrefForPage(Math.max(1, page - 1))}
          aria-disabled={page <= 1}
          tabIndex={page <= 1 ? -1 : undefined}
          className={`inline-flex min-h-9 items-center rounded-lg border border-border px-3 text-primary transition-colors hover:bg-background ${page <= 1 ? 'pointer-events-none opacity-40' : ''}`}
        >
          Previous
        </Link>
        {pages.map((pageNumber) => (
          <Link
            key={pageNumber}
            href={hrefForPage(pageNumber)}
            aria-current={pageNumber === page ? 'page' : undefined}
            className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 tabular-nums transition-colors ${
              pageNumber === page
                ? 'border-primary bg-primary font-medium text-white'
                : 'border-border text-primary hover:bg-background'
            }`}
          >
            {pageNumber}
          </Link>
        ))}
        <Link
          href={hrefForPage(Math.min(totalPages, page + 1))}
          aria-disabled={page >= totalPages}
          tabIndex={page >= totalPages ? -1 : undefined}
          className={`inline-flex min-h-9 items-center rounded-lg bg-accent px-3 text-white transition-colors hover:bg-accent-hover ${page >= totalPages ? 'pointer-events-none opacity-40' : ''}`}
        >
          Next
        </Link>
      </div>
    </nav>
  );
}
