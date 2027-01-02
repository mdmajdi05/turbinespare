import { SITE_CONFIG } from '@/config/site';
import { sanitizeSearchText } from '@/lib/security/sanitize';

export interface RfqFormInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface RfqRequestInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  productName?: string;
  model?: string;
  partNumber?: string;
  quantity: string;
  message?: string;
}

export interface GeneralContactInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export interface RfqValidationResult {
  ok: boolean;
  error?: string;
  referenceId?: string;
}

export interface FieldValidationResult {
  ok: boolean;
  error?: string;
}

function clean(value: string | undefined, maxLength: number): string {
  return sanitizeSearchText(value, maxLength).trim();
}

/** Keeps intentional paragraph breaks in free-text messages while removing other control characters. */
function cleanMultiline(value: string | undefined, maxLength: number): string {
  return (value || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/** Normalizes bounded user input before it is composed into an email or WhatsApp draft. */
export function normalizeRfqRequest(input: RfqRequestInput): RfqRequestInput {
  return {
    name: clean(input.name, 100),
    email: clean(input.email, 254).toLowerCase(),
    phone: clean(input.phone, 32),
    company: clean(input.company, 120),
    productName: clean(input.productName, 160),
    model: clean(input.model, 120),
    partNumber: clean(input.partNumber, 100),
    quantity: clean(input.quantity, 8),
    message: cleanMultiline(input.message, 2000),
  };
}

/** Validates required RFQ values and returns a human-readable error for the form. */
export function validateRfqRequest(input: RfqRequestInput): FieldValidationResult {
  const value = normalizeRfqRequest(input);
  if (value.name.length < 2) return { ok: false, error: 'Enter your name (at least 2 characters).' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) return { ok: false, error: 'Enter a valid email address.' };
  if (value.phone) {
    const digits = value.phone.replace(/\D/g, '');
    if (!/^[+\d().\s-]+$/.test(value.phone) || digits.length < 7 || digits.length > 15) {
      return { ok: false, error: 'Enter a valid international phone number.' };
    }
  }
  if (!/^\d{1,7}$/.test(value.quantity) || Number(value.quantity) < 1) {
    return { ok: false, error: 'Enter a quantity greater than zero.' };
  }
  if (value.message && value.message.length > 2000) return { ok: false, error: 'Keep the message under 2,000 characters.' };
  return { ok: true };
}

/** Creates the single plain-text body used by both sales email and WhatsApp RFQs. */
export function buildRfqMessage(input: RfqRequestInput): string {
  const value = normalizeRfqRequest(input);
  return [
    'Hello TurbineSpare,',
    '',
    `Name: ${value.name}`,
    `Email: ${value.email}`,
    `Phone: ${value.phone || 'Not provided'}`,
    `Company: ${value.company || 'Not provided'}`,
    `Product Name: ${value.productName || 'Not provided'}`,
    `Model: ${value.model || 'Not provided'}`,
    `Part Number: ${value.partNumber || 'Not provided'}`,
    `Quantity: ${value.quantity}`,
    `Message: ${value.message || 'Not provided'}`,
    '',
    'Please share quotation.',
  ].join('\n');
}

/** Builds a sales Gmail compose URL with an encoded RFQ subject and the shared enquiry body. */
export function buildRfqRequestGmailUrl(input: RfqRequestInput): string {
  const value = normalizeRfqRequest(input);
  const subject = [
    'RFQ',
    value.productName || 'Industrial Spare Parts',
    value.model || 'Model not specified',
    value.partNumber || 'Part number not specified',
  ].join(' - ');
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.salesEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildRfqMessage(value))}`;
}

/** Builds a sales mailto URL with an encoded RFQ subject and the shared enquiry body. */
export function buildRfqRequestMailto(input: RfqRequestInput): string {
  const value = normalizeRfqRequest(input);
  const subject = [
    'RFQ',
    value.productName || 'Industrial Spare Parts',
    value.model || 'Model not specified',
    value.partNumber || 'Part number not specified',
  ].join(' - ');
  return `mailto:${SITE_CONFIG.salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildRfqMessage(value))}`;
}

/** Builds a WhatsApp deep link using only the company number configured in site.ts. */
export function buildRfqWhatsAppUrl(input: RfqRequestInput): string {
  return `${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent(buildRfqMessage(input))}`;
}

/** Validates the general contact form without treating it as a sales RFQ. */
export function validateGeneralContact(input: GeneralContactInput): FieldValidationResult {
  const name = clean(input.name, 100);
  const email = clean(input.email, 254);
  const phone = clean(input.phone, 32);
  const subject = clean(input.subject, 160);
  const message = cleanMultiline(input.message, 2000);
  if (name.length < 2) return { ok: false, error: 'Enter your name (at least 2 characters).' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!/^[+\d().\s-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      return { ok: false, error: 'Enter a valid international phone number.' };
    }
  }
  if (subject.length < 3) return { ok: false, error: 'Enter an enquiry subject.' };
  if (message.length < 10) return { ok: false, error: 'Add at least 10 characters to your message.' };
  return { ok: true };
}

/** Builds a general-contact Gmail compose URL addressed to the configured contact inbox. */
export function buildGeneralContactGmailUrl(input: GeneralContactInput): string {
  const name = clean(input.name, 100);
  const email = clean(input.email, 254).toLowerCase();
  const phone = clean(input.phone, 32) || 'Not provided';
  const subjectText = clean(input.subject, 160);
  const message = cleanMultiline(input.message, 2000);
  const body = [
    'Hello TurbineSpare,',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Subject: ${subjectText}`,
    `Message: ${message}`,
  ].join('\n');
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.contactEmail)}&su=${encodeURIComponent(`General Enquiry - ${subjectText}`)}&body=${encodeURIComponent(body)}`;
}

/** Builds a general-contact email draft addressed to the configured contact inbox. */
export function buildGeneralContactMailto(input: GeneralContactInput): string {
  const name = clean(input.name, 100);
  const email = clean(input.email, 254).toLowerCase();
  const phone = clean(input.phone, 32) || 'Not provided';
  const subjectText = clean(input.subject, 160);
  const message = cleanMultiline(input.message, 2000);
  const body = [
    'Hello TurbineSpare,',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    `Subject: ${subjectText}`,
    `Message: ${message}`,
  ].join('\n');
  return `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(`General Enquiry - ${subjectText}`)}&body=${encodeURIComponent(body)}`;
}

/** Legacy validation wrapper retained for existing service tests and callers. */
export function validateAndBuildRfq(input: RfqFormInput): RfqValidationResult {
  const name = clean(input.name, 100);
  const email = clean(input.email, 254);
  const phone = clean(input.phone, 32);
  const subject = clean(input.subject, 160);
  const message = cleanMultiline(input.message, 2000);
  if (name.length < 2) return { ok: false, error: 'Please enter your name (at least 2 characters).' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Please provide a valid email address.' };
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!/^[+\d().\s-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      return { ok: false, error: 'Please provide a valid international phone number.' };
    }
  }
  if (subject.length < 3) return { ok: false, error: 'Please include a part number or enquiry subject.' };
  if (message.length < 10) return { ok: false, error: 'Please add at least 10 characters describing your requirement.' };
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  return { ok: true, referenceId: `TS-RFQ-${stamp}` };
}

/** Legacy mailto builder retained for compatibility with existing integrations. */
export function buildRfqMailto(input: RfqFormInput, referenceId: string): string {
  const subject = `[${referenceId}] ${clean(input.subject, 160)}`;
  const body = [
    `RFQ Reference: ${referenceId}`,
    '',
    `Name: ${clean(input.name, 100)}`,
    `Email: ${clean(input.email, 254)}`,
    `Phone: ${clean(input.phone, 32) || 'Not provided'}`,
    `Subject: ${clean(input.subject, 160)}`,
    '',
    'Requirement:',
    clean(input.message, 2000),
  ].join('\n');
  return `mailto:${SITE_CONFIG.salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
