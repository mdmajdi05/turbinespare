import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_CONFIG } from '@/config/site';
import {
  buildGeneralContactMailto,
  buildRfqRequestMailto,
  buildRfqWhatsAppUrl,
  validateGeneralContact,
  validateRfqRequest,
} from '../rfqService';

test('RFQ mailto uses the configured Sales inbox and encodes subject and multiline body', () => {
  const input = {
    name: 'Alex & Co',
    email: 'sales@turbinespare.com',
    phone: '+91 98765 43210',
    company: 'A&B / Projects',
    productName: 'Control valve #4',
    model: 'Frame 9 + Rev A',
    partNumber: 'CV-10% / 22',
    quantity: '2',
    message: 'Need review & quote.\nPlease confirm # and % characters.',
  };
  assert.equal(validateRfqRequest(input).ok, true);
  const mailto = buildRfqRequestMailto(input);
  assert.ok(mailto.startsWith(`mailto:${SITE_CONFIG.salesEmail}?`));
  const url = new URL(mailto);
  assert.equal(url.pathname, SITE_CONFIG.salesEmail);
  assert.equal(url.searchParams.get('subject'), 'RFQ - Control valve #4 - Frame 9 + Rev A - CV-10% / 22');
  const body = url.searchParams.get('body') || '';
  assert.match(body, /Name: Alex & Co/);
  assert.match(body, /Email: sales@turbinespare\.com/);
  assert.match(body, /Company: A&B \/ Projects/);
  assert.match(body, /Message: Need review & quote\.\nPlease confirm # and % characters\./);
  assert.match(body, /Please share quotation\./);
});

test('RFQ validation blocks missing, malformed and excessive values', () => {
  assert.equal(validateRfqRequest({ name: '', email: 'bad', quantity: '0' }).ok, false);
  assert.equal(validateRfqRequest({ name: 'AB', email: 'contact@turbinespare.com', quantity: '1', phone: '123' }).ok, false);
  assert.equal(validateRfqRequest({ name: 'AB', email: 'contact@turbinespare.com', quantity: '1' }).ok, true);
  assert.equal(validateRfqRequest({ name: 'AB', email: 'contact@turbinespare.com', quantity: '12345678' }).ok, false);
});

test('General contact mailto uses the configured Contact inbox and preserves separate body lines', () => {
  const input = {
    name: 'Sam Buyer',
    email: 'contact@turbinespare.com',
    phone: '+1 (212) 555-0100',
    subject: 'General enquiry & documentation',
    message: 'Please share the process.\nI can provide the BOM.',
  };
  assert.equal(validateGeneralContact(input).ok, true);
  const mailto = buildGeneralContactMailto(input);
  assert.ok(mailto.startsWith(`mailto:${SITE_CONFIG.contactEmail}?`));
  const url = new URL(mailto);
  assert.equal(url.pathname, SITE_CONFIG.contactEmail);
  assert.equal(url.searchParams.get('subject'), 'General Enquiry - General enquiry & documentation');
  assert.match(url.searchParams.get('body') || '', /Name: Sam Buyer\nEmail: contact@turbinespare\.com\nPhone: \+1 \(212\) 555-0100/);
  assert.match(url.searchParams.get('body') || '', /Message: Please share the process\.\nI can provide the BOM\./);
});

test('WhatsApp RFQ URL encodes the shared RFQ text', () => {
  const href = buildRfqWhatsAppUrl({ name: 'Alex', email: 'sales@turbinespare.com', quantity: '1', message: 'A&B + C' });
  assert.ok(href.startsWith(`${SITE_CONFIG.whatsappHref}?text=`));
  const url = new URL(href);
  assert.match(url.searchParams.get('text') || '', /Message: A&B \+ C/);
});
