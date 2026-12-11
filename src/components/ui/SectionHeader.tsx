import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeaderProps {
  kicker: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function SectionHeader({
  kicker,
  title,
  subtitle,
  actionLabel,
  actionHref,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="font-mono text-[11px] font-semibold text-accent  tracking-normal">
          {kicker}
        </div>
        <h2 className="text-2xl lg:text-3xl font-semibold text-primary tracking-tight mt-1 text-balance">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-muted mt-1.5 max-w-2xl leading-relaxed">{subtitle}</p>
        )}
      </div>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-primary transition-colors whitespace-nowrap shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
