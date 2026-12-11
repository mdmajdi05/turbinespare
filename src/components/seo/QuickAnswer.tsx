'use client';

import type { ReactNode } from 'react';

/** Presents a concise, standalone summary near the beginning of a page. */
export function QuickAnswer({
  children,
  label = 'At a glance',
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <section
      aria-label="Direct answer"
      className="rounded-2xl border border-border bg-surface px-5 py-4 shadow-sm"
    >
      <p className="mb-1 font-mono text-[11px] font-semibold  tracking-normal text-accent">
        {label}
      </p>
      <p className="text-sm leading-relaxed text-foreground">{children}</p>
    </section>
  );
}
