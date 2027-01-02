'use client';

import type { ReactNode } from 'react';
import type { RfqPrefill } from '@/components/rfq/rfqEvents';
import { buildGmailComposeUrl } from '@/components/rfq/rfqEmailHelpers';

interface RfqTriggerProps {
  children: ReactNode;
  className?: string;
  prefill?: RfqPrefill;
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

/**
 * A reusable link that opens a pre-filled quote request directly in Gmail compose.
 */
export function RfqTrigger({
  children,
  className,
  prefill,
  ariaLabel,
}: RfqTriggerProps) {
  return (
    <a
      href={buildGmailComposeUrl(prefill)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </a>
  );
}
