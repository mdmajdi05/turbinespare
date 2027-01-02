'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Mail, X } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { SITE_CONFIG } from '@/config/site';
import {
  buildRfqRequestGmailUrl,
  buildRfqWhatsAppUrl,
  validateRfqRequest,
  type RfqRequestInput,
} from '@/services/rfqService';
import type { RfqPrefill } from '@/components/rfq/rfqEvents';

interface RfqModalProps {
  open: boolean;
  prefill: RfqPrefill;
  onClose: () => void;
}

const INPUT_CLASS =
  'min-h-11 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm leading-6 text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15';

const EMPTY_VALUES: RfqRequestInput = {
  name: '',
  email: '',
  phone: '',
  company: '',
  productName: '',
  model: '',
  partNumber: '',
  quantity: '',
  message: '',
};

/** Presents the validated frontend-only RFQ flow and keeps the user on the current page. */
export function RfqModal({ open, prefill, onClose }: RfqModalProps) {
  const [values, setValues] = useState<RfqRequestInput>(EMPTY_VALUES);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [emailDraftOpened, setEmailDraftOpened] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const submittingRef = useRef(false);
  const whatsAppDraftOpenedRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    setValues({ ...EMPTY_VALUES, ...prefill });
    setError(null);
    setNotice(null);
    setIsPreparing(false);
    setEmailDraftOpened(false);
    submittingRef.current = false;
    whatsAppDraftOpenedRef.current = false;

    const previouslyFocused = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escapeHandler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) {
          event.preventDefault();
          dialogRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', escapeHandler);
    firstInputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', escapeHandler);
      previouslyFocused?.focus();
    };
  }, [open, prefill, onClose]);

  if (!open) return null;

  function updateField<K extends keyof RfqRequestInput>(key: K, value: RfqRequestInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setError(null);
    setNotice(null);
  }

  function validate(): boolean {
    const result = validateRfqRequest(values);
    if (!result.ok) {
      setError(result.error || 'Check the required fields and try again.');
      return false;
    }
    return true;
  }

  function handleEmailSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current || isPreparing || emailDraftOpened || !validate()) return;
    submittingRef.current = true;
    setIsPreparing(true);
    const gmailUrl = buildRfqRequestGmailUrl(values);
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    setNotice(`Gmail compose opened in a new tab. Please send the email to ${SITE_CONFIG.salesEmail}. TurbineSpare has not received your enquiry yet.`);
    setIsPreparing(false);
    setEmailDraftOpened(true);
  }

  function handleWhatsApp() {
    if (submittingRef.current || whatsAppDraftOpenedRef.current || !validate()) return;
    whatsAppDraftOpenedRef.current = true;
    const href = buildRfqWhatsAppUrl(values);
    window.open(href, '_blank', 'noopener,noreferrer');
    setNotice('WhatsApp message prepared. Review and send it in WhatsApp to deliver your enquiry.');
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-secondary/70 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rfq-modal-title"
        className="flex max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden border border-border bg-surface shadow-sm sm:max-h-[92vh] sm:rounded-xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium text-muted">TurbineSpare · Sales / RFQ</p>
            <h2 id="rfq-modal-title" className="mt-1 text-xl font-semibold leading-7 text-primary">
              Request a quotation
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Add the part and equipment details so the requirement can be reviewed
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close request for quotation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:bg-background hover:text-primary"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={handleEmailSubmit} className="min-h-0 overflow-y-auto px-5 py-5 sm:px-6" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Name <span className="text-danger">*</span></span>
              <input ref={firstInputRef} className={INPUT_CLASS} value={values.name} onChange={(e) => updateField('name', e.target.value)} maxLength={100} autoComplete="name" placeholder="Full name" required aria-required="true" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Email <span className="text-danger">*</span></span>
              <input className={INPUT_CLASS} type="email" value={values.email} onChange={(e) => updateField('email', e.target.value)} maxLength={254} autoComplete="email" placeholder="Work email" required aria-required="true" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Phone</span>
              <input className={INPUT_CLASS} type="tel" value={values.phone} onChange={(e) => updateField('phone', e.target.value)} maxLength={32} autoComplete="tel" placeholder="International number" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Company</span>
              <input className={INPUT_CLASS} value={values.company} onChange={(e) => updateField('company', e.target.value)} maxLength={120} autoComplete="organization" placeholder="Company name (optional)" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Product name</span>
              <input className={INPUT_CLASS} value={values.productName} onChange={(e) => updateField('productName', e.target.value)} maxLength={160} placeholder="Product or component" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Model</span>
              <input className={INPUT_CLASS} value={values.model} onChange={(e) => updateField('model', e.target.value)} maxLength={120} placeholder="Equipment model / frame" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Part number</span>
              <input className={INPUT_CLASS} value={values.partNumber} onChange={(e) => updateField('partNumber', e.target.value)} maxLength={100} placeholder="OEM part number" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Quantity <span className="text-danger">*</span></span>
              <input className={INPUT_CLASS} type="number" min="1" max="9999999" step="1" value={values.quantity} onChange={(e) => updateField('quantity', e.target.value)} placeholder="Required quantity" required aria-required="true" />
            </label>
          </div>

          <label className="mt-4 flex flex-col gap-1.5">
            <span className="text-sm font-medium text-primary">Message</span>
            <textarea className={`${INPUT_CLASS} min-h-24 resize-y`} rows={3} value={values.message} onChange={(e) => updateField('message', e.target.value)} maxLength={2000} placeholder="Add drawing revision, supply condition, destination or other requirements" />
          </label>

          {error && <p className="mt-4 rounded-lg border border-danger-border bg-danger-background px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
          {notice && <p className="mt-4 rounded-lg border border-border bg-background px-3 py-2 text-sm leading-6 text-primary" role="status">{notice}</p>}

          <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4">
            <p className="text-xs leading-5 text-muted">
              This will open Gmail in a new tab to send your enquiry to <strong className="font-medium text-primary">{SITE_CONFIG.salesEmail}</strong>. The website does not send the email.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={isPreparing || emailDraftOpened}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Mail size={17} aria-hidden="true" />
                {isPreparing ? 'Preparing email…' : emailDraftOpened ? 'Email draft opened' : 'Send Message'}
              </button>
              <button
                type="button"
                onClick={handleWhatsApp}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-background"
              >
                <WhatsAppIcon size={17} className="text-[#25D366]" />
                Or send via WhatsApp
              </button>
            </div>
            <p className="text-center text-xs text-muted">
              You can close this window and continue browsing at any time
            </p>
          </div>
        </form>
      </section>
    </div>
  );
}
