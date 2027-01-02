'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie } from 'lucide-react';

const STORAGE_KEY = 'ts_cookie_consent_v1';

type ConsentState = 'accepted' | 'rejected';

function pushConsentUpdate(granted: boolean) {
  const win = window as Window & { dataLayer?: Object[] };
  win.dataLayer = win.dataLayer || [];
  const state = granted ? 'granted' : 'denied';
  win.dataLayer.push([
    'consent',
    'update',
    {
      ad_storage: state,
      analytics_storage: state,
      ad_user_data: state,
      ad_personalization: state,
    },
  ]);
}

/** Lightweight GDPR / Google Consent Mode v2 cookie notice with zero layout shift. */
export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ConsentState | null;
      if (saved === 'accepted') {
        pushConsentUpdate(true);
        return;
      }
      if (saved === 'rejected') {
        pushConsentUpdate(false);
        return;
      }
      setVisible(true);
    } catch {
      // Storage unavailable; do not block page interaction.
    }
  }, []);

  function choose(value: ConsentState) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Ignore storage write errors in restricted browsing modes.
    }
    pushConsentUpdate(value === 'accepted');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl rounded-2xl border border-border bg-surface p-4 shadow-xl sm:right-auto sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <Cookie className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-primary">Privacy &amp; Cookies</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            We use essential cookies to keep the site running and optional analytics cookies to improve catalogue search. See our{' '}
            <Link href="/privacy" className="font-medium text-accent underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => choose('accepted')}
              className="inline-flex min-h-9 items-center justify-center rounded-lg bg-accent px-4 text-xs font-semibold text-white transition-colors hover:bg-accent-hover cursor-pointer"
            >
              Accept analytics
            </button>
            <button
              type="button"
              onClick={() => choose('rejected')}
              className="inline-flex min-h-9 items-center justify-center rounded-lg border border-border bg-surface px-4 text-xs font-semibold text-primary transition-colors hover:bg-background cursor-pointer"
            >
              Essential only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
