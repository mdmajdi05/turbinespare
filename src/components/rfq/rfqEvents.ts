export interface RfqPrefill {
  productName?: string;
  model?: string;
  partNumber?: string;
  to?: string;
  subject?: string;
  body?: string;
}

export const RFQ_OPEN_EVENT = 'turbinespare:open-rfq';
export const WHATSAPP_CONTEXT_EVENT = 'turbinespare:whatsapp-context';

/** Opens the global RFQ dialog without navigating away from the current page. */
export function openRfqModal(prefill: RfqPrefill = {}) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<RfqPrefill>(RFQ_OPEN_EVENT, { detail: prefill }));
}

/** Publishes or clears the active product context used by the floating WhatsApp action. */
export function updateWhatsAppContext(prefill: RfqPrefill) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<RfqPrefill>(WHATSAPP_CONTEXT_EVENT, { detail: prefill }));
}
