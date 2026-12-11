'use client';

import { useState, type FormEvent } from 'react';
import { Mail, Phone } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { openRfqModal } from '@/components/rfq/rfqEvents';
import { buildGeneralContactMailto, validateGeneralContact } from '@/services/rfqService';

interface ContactFormClientProps {
  initialPart?: string;
  initialOem?: string;
}

/** Collects a general enquiry and opens a prefilled email to the configured contact inbox. */
export function ContactFormClient({ initialPart, initialOem }: ContactFormClientProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(
    [initialOem, initialPart].filter(Boolean).join(' — ') || ''
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function buildContactDraft() {
    const cleanSubject = subject.trim();
    const cleanBody = [
      'Hello TurbineSpare,',
      '',
      `Name: ${name.trim()}`,
      `Email: ${email.trim().toLowerCase()}`,
      `Phone: ${phone.trim() || 'Not provided'}`,
      `Subject: ${cleanSubject}`,
      `Message: ${message.trim()}`,
    ].join('\n');

    return {
      to: SITE_CONFIG.contactEmail,
      subject: `General Enquiry - ${cleanSubject}`,
      body: cleanBody,
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateGeneralContact({ name, email, phone, subject, message });
    if (!result.ok) {
      setError(result.error || 'Check the required fields and try again.');
      setNotice(null);
      return;
    }
    setError(null);

    const draft = buildContactDraft();
    let handledByExternalApp = false;
    const markHandled = () => {
      handledByExternalApp = true;
    };

    window.addEventListener('blur', markHandled, { once: true });
    document.addEventListener('visibilitychange', markHandled, { once: true });

    window.location.href = buildGeneralContactMailto({ name, email, phone, subject, message });
    setNotice(`Opening email draft to ${SITE_CONFIG.contactEmail}...`);

    window.setTimeout(() => {
      window.removeEventListener('blur', markHandled);
      document.removeEventListener('visibilitychange', markHandled);

      if (!handledByExternalApp && !document.hidden) {
        openRfqModal(draft);
      }
    }, 600);
  }

  return (
    <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-8 px-4 py-8 pb-14 sm:px-6 lg:grid-cols-12 lg:px-8">
      <section className="flex flex-col gap-6 lg:col-span-7">
        <div>
          <p className="text-sm font-medium text-accent">General enquiries</p>
          <h1 className="mt-2 text-3xl font-medium leading-[1.4] text-primary sm:text-4xl">Contact TurbineSpare</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Use this form for company, website and general procurement questions. For a part-specific request, include the OEM reference, equipment model and quantity, or open the RFQ form from any page.
          </p>
        </div>

        <section aria-label="Direct answer" className="border border-border bg-surface px-5 py-4">
          <p className="mb-1 text-xs font-semibold text-accent">About contacting TurbineSpare</p>
          <p className="text-sm leading-6 text-foreground">TurbineSpare is a B2B supplier of gas turbine and industrial spare parts, with a searchable catalogue covering OEM references, manufacturers, categories and platforms. Use this page for general company enquiries. For a specific item, open the RFQ form and include its part number, required quantity and equipment details.</p>
        </section>

        <div className="border border-border bg-surface p-5 sm:p-6">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-primary">Name <span className="text-danger">*</span></span>
                <input className="min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" required />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-primary">Email <span className="text-danger">*</span></span>
                <input type="email" className="min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} autoComplete="email" required />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-primary">Phone</span>
                <input type="tel" className="min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={32} autoComplete="tel" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-primary">Subject <span className="text-danger">*</span></span>
                <input className="min-h-11 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={160} required />
              </label>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-primary">Message <span className="text-danger">*</span></span>
              <textarea className="min-h-32 resize-y rounded-lg border border-border bg-background px-3 py-2 text-sm leading-6 text-foreground focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} rows={5} required />
            </label>
            {error && <p className="rounded-lg border border-danger-border bg-danger-background px-3 py-2 text-sm text-danger" role="alert">{error}</p>}
            {notice && <p className="rounded-lg border border-border bg-background px-3 py-2 text-sm leading-6 text-primary" role="status">{notice}</p>}
            <p className="text-xs leading-5 text-muted">
              This form opens your email application with a prefilled draft to {SITE_CONFIG.contactEmail}. It does not send the message from the website.
            </p>
            <button type="submit" className="inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
              <Mail size={16} aria-hidden="true" /> Send enquiry via email
            </button>
          </form>
        </div>
      </section>

      <aside className="flex flex-col gap-5 lg:col-span-5">
        <div className="border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-medium text-primary">Contact details</h2>
          <div className="mt-5 flex flex-col gap-4 text-sm">
            <div>
              <p className="text-xs text-muted">Sales / RFQ</p>
              <a href={`mailto:${SITE_CONFIG.salesEmail}`} className="mt-1 inline-block break-all font-medium text-primary hover:text-accent">{SITE_CONFIG.salesEmail}</a>
            </div>
            <div>
              <p className="text-xs text-muted">General Contact</p>
              <a href={`mailto:${SITE_CONFIG.contactEmail}`} className="mt-1 inline-block break-all font-medium text-primary hover:text-accent">{SITE_CONFIG.contactEmail}</a>
            </div>
            <div className="border-t border-border pt-4">
              <p className="text-xs text-muted">Phone</p>
              <a href={SITE_CONFIG.phoneHref} className="mt-1 inline-flex items-center gap-2 font-medium text-primary hover:text-accent"><Phone size={15} aria-hidden="true" /> {SITE_CONFIG.phone}</a>
            </div>
            <div>
              <p className="text-xs text-muted">Office address</p>
              <address className="mt-1 not-italic leading-6 text-foreground">{SITE_CONFIG.address}</address>
            </div>
          </div>
          <a
            href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent('Hello TurbineSpare, I want to enquire about spare parts.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-background"
          >
            <WhatsAppIcon size={17} className="text-[#25D366]" /> Message on WhatsApp
          </a>
        </div>
        <div className="border border-border bg-surface p-5 sm:p-6">
          <h2 className="text-base font-medium text-primary">Find the office location</h2>
          <iframe
            title="TurbineSpare office location map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(SITE_CONFIG.address)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="mt-3 h-56 w-full border-0"
          />
        </div>
        <div className="border border-border bg-background p-5 sm:p-6">
          <h2 className="text-base font-medium text-primary">Part-specific enquiry</h2>
          <p className="mt-2 text-sm leading-6 text-muted">For a quotation, use the RFQ window so product, model, part number and quantity can be included in the prepared message.</p>
          <p className="mt-3 text-xs leading-5 text-muted">Prices and delivery timelines are confirmed by quotation for the requested item.</p>
        </div>
      </aside>
    </div>
  );
}
