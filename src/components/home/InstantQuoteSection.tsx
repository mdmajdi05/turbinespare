'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { openRfqModal } from '@/components/rfq/rfqEvents';

const TRUST_POINTS = [
  'Response within 24 hours guaranteed',
  'Pricing from verified OEM & aftermarket suppliers',
  'No minimum order quantities',
] as const;

/** Dark-surface Quick Quote banner section for instant part number + quantity RFQs. */
export function InstantQuoteSection() {
  const [partNumber, setPartNumber] = useState('');
  const [quantity, setQuantity] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanPart = partNumber.trim();
    const cleanQty = quantity.trim();
    const cleanEmail = email.trim();

    if (!cleanPart) {
      setError('Please enter a part number.');
      return;
    }
    if (!cleanQty) {
      setError('Please enter the required quantity.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    const subject = `Instant Quote Request: ${cleanPart} (Qty: ${cleanQty})`;
    const body = [
      'Hello TurbineSpare,',
      '',
      'Please send pricing and availability for:',
      `Part Number: ${cleanPart}`,
      `Quantity: ${cleanQty}`,
      `Reply-To Email: ${cleanEmail}`,
      '',
      'Delivery Location:',
    ].join('\n');

    const mailtoHref = `mailto:${SITE_CONFIG.salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    let handledByExternalApp = false;
    const markHandled = () => {
      handledByExternalApp = true;
    };

    window.addEventListener('blur', markHandled, { once: true });
    document.addEventListener('visibilitychange', markHandled, { once: true });

    window.location.href = mailtoHref;

    window.setTimeout(() => {
      window.removeEventListener('blur', markHandled);
      document.removeEventListener('visibilitychange', markHandled);

      if (!handledByExternalApp && !document.hidden) {
        openRfqModal({
          to: SITE_CONFIG.salesEmail,
          subject,
          body,
        });
      }
    }, 600);
  }

  return (
    <section className="py-10">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-secondary via-primary to-[#0d3b42] p-8 text-white shadow-lg lg:p-12">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-6">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-widest text-accent-contrast">
                <span className="h-px w-5 bg-accent-contrast" aria-hidden="true" />
                <span>Quick Quote</span>
                <span className="h-px w-5 bg-accent-contrast" aria-hidden="true" />
              </div>
              <h2 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Get an Instant{' '}
                <span className="block text-accent-contrast">Parts Quote</span>
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-300">
                Drop your part number and quantity. We will get back with pricing and availability, usually the same day.
              </p>
              <ul className="mt-2 flex flex-col gap-2.5 text-xs text-slate-200">
                {TRUST_POINTS.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <CheckCircle2 size={15} className="shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md sm:p-7"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-200">
                    Part Number <span className="text-rose-400">*</span>
                  </span>
                  <input
                    type="text"
                    value={partNumber}
                    onChange={(e) => setPartNumber(e.target.value)}
                    placeholder="e.g. 1234-5678-90"
                    className="min-h-11 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-accent-contrast focus:outline-none"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-200">
                    Quantity <span className="text-rose-400">*</span>
                  </span>
                  <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 10"
                    className="min-h-11 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-accent-contrast focus:outline-none"
                    required
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-slate-200">
                    Email Address <span className="text-rose-400">*</span>
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="min-h-11 rounded-lg border border-white/15 bg-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-400 focus:border-accent-contrast focus:outline-none"
                    required
                  />
                </label>

                {error && (
                  <p className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-accent-hover"
                >
                  <span>Request Quote</span>
                  <Send size={15} aria-hidden="true" />
                </button>

                <p className="text-center font-mono text-[11px] text-slate-400">
                  Direct to {SITE_CONFIG.salesEmail} · Traceability &amp; CoC on request
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
