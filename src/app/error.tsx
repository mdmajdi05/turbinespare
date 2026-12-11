'use client';

import Link from 'next/link';

interface AppErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Shows an actionable recovery state when a route throws during rendering. */
export default function AppErrorPage({ reset }: AppErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-[55vh] max-w-3xl flex-col items-start justify-center gap-4 px-6 py-16">
      <p className="text-sm font-medium text-accent">TurbineSpare · Page error</p>
      <h1 className="text-3xl font-semibold leading-[1.4] text-primary">This page could not be loaded</h1>
      <p role="alert" className="max-w-xl text-sm leading-6 text-muted">
        The page encountered an unexpected problem. You can retry the page or return to the catalogue.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
        >
          Try again
        </button>
        <Link
          href="/products"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-background"
        >
          Browse products
        </Link>
      </div>
    </main>
  );
}
