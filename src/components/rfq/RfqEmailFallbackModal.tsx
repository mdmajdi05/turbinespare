'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Mail, X } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import type { RfqPrefill } from '@/components/rfq/rfqEvents';
import {
  buildGmailComposeUrl,
  buildMailtoHref,
  buildOutlookComposeUrl,
  buildQuoteEmailDraft,
  buildWhatsAppQuoteUrl,
  buildYahooComposeUrl,
} from '@/components/rfq/rfqEmailHelpers';

interface RfqEmailFallbackModalProps {
  open: boolean;
  prefill: RfqPrefill;
  onClose: () => void;
}

/**
 * Fallback email chooser shown when the browser has no default mailto: handler
 * or blocks external protocol handlers.
 */
export function RfqEmailFallbackModal({ open, prefill, onClose }: RfqEmailFallbackModalProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'draft' | null>(null);

  useEffect(() => {
    if (!open) return;
    setCopiedField(null);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const draft = buildQuoteEmailDraft(prefill);
  const mailtoHref = buildMailtoHref(prefill);
  const gmailUrl = buildGmailComposeUrl(prefill);
  const outlookUrl = buildOutlookComposeUrl(prefill);
  const yahooUrl = buildYahooComposeUrl(prefill);
  const whatsAppUrl = buildWhatsAppQuoteUrl(prefill);

  async function copyText(text: string, field: 'email' | 'draft') {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2500);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-email-fallback-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              Direct Email Quote
            </p>
            <h2 id="rfq-email-fallback-title" className="mt-1 text-lg font-semibold text-primary">
              Send Quote Request
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote options"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:bg-background hover:text-primary"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-xs leading-5 text-muted">
          If your device doesn&apos;t have a default email app configured, choose a webmail provider below or copy our email and message directly.
        </p>

        <div className="mt-4 rounded-xl border border-border bg-background p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted">Sales Email</p>
              <p className="truncate font-mono text-xs font-semibold text-primary">{draft.to}</p>
            </div>
            <button
              type="button"
              onClick={() => copyText(draft.to, 'email')}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-primary transition-colors hover:border-primary"
            >
              {copiedField === 'email' ? (
                <>
                  <Check size={13} className="text-accent" aria-hidden="true" /> Copied
                </>
              ) : (
                <>
                  <Copy size={13} aria-hidden="true" /> Copy email
                </>
              )}
            </button>
          </div>
          <p className="mt-2 truncate text-[11px] text-muted">
            <span className="font-medium text-primary">Subject:</span> {draft.subject}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <a
            href={gmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <Mail size={14} aria-hidden="true" />
            Open in Gmail
            <ExternalLink size={12} aria-hidden="true" />
          </a>

          <a
            href={outlookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-background"
          >
            <Mail size={14} aria-hidden="true" />
            Open in Outlook
            <ExternalLink size={12} aria-hidden="true" />
          </a>

          <a
            href={yahooUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-background"
          >
            <Mail size={14} aria-hidden="true" />
            Open in Yahoo Mail
            <ExternalLink size={12} aria-hidden="true" />
          </a>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-background"
          >
            <WhatsAppIcon size={14} className="text-[#25D366]" />
            Send via WhatsApp
          </a>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <button
            type="button"
            onClick={() => copyText(`To: ${draft.to}\nSubject: ${draft.subject}\n\n${draft.body}`, 'draft')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-2 hover:underline"
          >
            {copiedField === 'draft' ? (
              <>
                <Check size={13} className="text-accent" aria-hidden="true" /> Full message copied!
              </>
            ) : (
              <>
                <Copy size={13} aria-hidden="true" /> Copy full message
              </>
            )}
          </button>

          <a
            href={mailtoHref}
            className="text-xs font-medium text-accent underline-offset-2 hover:underline"
          >
            Try default email app →
          </a>
        </div>
      </div>
    </div>
  );
}
