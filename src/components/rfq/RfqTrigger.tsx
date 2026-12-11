'use client';

import type { MouseEvent, ReactNode } from 'react';
import { openRfqModal, type RfqPrefill } from '@/components/rfq/rfqEvents';
import { buildMailtoHref } from '@/components/rfq/rfqEmailHelpers';

interface RfqTriggerProps {
  children: ReactNode;
  className?: string;
  prefill?: RfqPrefill;
  ariaLabel?: string;
  type?: 'button' | 'submit';
}

/**
 * A reusable link that triggers the user's default email client via mailto:,
 * and automatically opens the webmail/copy fallback dialog if no email client handles it.
 */
export function RfqTrigger({
  children,
  className,
  prefill,
  ariaLabel,
}: RfqTriggerProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    // Allow modified clicks (Ctrl/Cmd/Shift/middle-click) to behave normally.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    let handledByExternalApp = false;
    const markHandled = () => {
      handledByExternalApp = true;
    };

    window.addEventListener('blur', markHandled, { once: true });
    document.addEventListener('visibilitychange', markHandled, { once: true });

    window.setTimeout(() => {
      window.removeEventListener('blur', markHandled);
      document.removeEventListener('visibilitychange', markHandled);

      if (!handledByExternalApp && !document.hidden) {
        openRfqModal(prefill);
      }
    }, 600);
  }

  return (
    <a
      href={buildMailtoHref(prefill)}
      onClick={handleClick}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </a>
  );
}
