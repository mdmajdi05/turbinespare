import { SITE_CONFIG } from '@/config/site';
import type { RfqPrefill } from '@/components/rfq/rfqEvents';

export interface QuoteEmailDraft {
  to: string;
  subject: string;
  body: string;
}

/** Builds the pre-filled email subject and body for a quote request or general contact. */
export function buildQuoteEmailDraft(prefill?: RfqPrefill): QuoteEmailDraft {
  if (prefill?.to || prefill?.subject || prefill?.body) {
    return {
      to: prefill.to || SITE_CONFIG.salesEmail,
      subject: prefill.subject || 'Enquiry - TurbineSpare',
      body: prefill.body || '',
    };
  }

  const details = [
    prefill?.productName ? `Product: ${prefill.productName}` : null,
    prefill?.partNumber ? `Part Number: ${prefill.partNumber}` : null,
    prefill?.model ? `Model: ${prefill.model}` : null,
  ].filter(Boolean);

  const subject = prefill?.partNumber
    ? `RFQ: ${prefill.partNumber}${prefill.productName ? ` - ${prefill.productName}` : ''}`
    : prefill?.productName
      ? `RFQ: ${prefill.productName}`
      : 'Request for Quotation - TurbineSpare';

  const body =
    details.length > 0
      ? `Hello TurbineSpare,\n\nI would like to request a quote for:\n${details.join('\n')}\n\nQuantity:\nDelivery Location:\n`
      : 'Hello TurbineSpare,\n\nI would like to request a quote for spare parts.\n\nPart Number / Description:\nQuantity:\nDelivery Location:\n';

  return {
    to: SITE_CONFIG.salesEmail,
    subject,
    body,
  };
}

export function buildMailtoHref(prefill?: RfqPrefill): string {
  const { to, subject, body } = buildQuoteEmailDraft(prefill);
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildDirectGmailUrl(to: string, subject?: string, body?: string): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to });
  if (subject) params.set('su', subject);
  if (body) params.set('body', body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function buildGmailComposeUrl(prefill?: RfqPrefill): string {
  const { to, subject, body } = buildQuoteEmailDraft(prefill);
  return buildDirectGmailUrl(to, subject, body);
}

export function buildOutlookComposeUrl(prefill?: RfqPrefill): string {
  const { to, subject, body } = buildQuoteEmailDraft(prefill);
  return `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(to)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildYahooComposeUrl(prefill?: RfqPrefill): string {
  const { to, subject, body } = buildQuoteEmailDraft(prefill);
  return `https://compose.mail.yahoo.com/?to=${encodeURIComponent(to)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppQuoteUrl(prefill?: RfqPrefill): string {
  const { body } = buildQuoteEmailDraft(prefill);
  return `${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent(body)}`;
}
