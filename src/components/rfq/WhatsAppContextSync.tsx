'use client';

import { useEffect } from 'react';
import { WHATSAPP_CONTEXT_EVENT, type RfqPrefill } from '@/components/rfq/rfqEvents';

/** Registers product context so the floating WhatsApp action can prefill an enquiry. */
export function WhatsAppContextSync({
  productName,
  model,
  partNumber,
}: RfqPrefill) {
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent<RfqPrefill>(WHATSAPP_CONTEXT_EVENT, {
        detail: { productName, model, partNumber },
      })
    );
    return () => {
      window.dispatchEvent(new CustomEvent<RfqPrefill>(WHATSAPP_CONTEXT_EVENT, { detail: {} }));
    };
  }, [productName, model, partNumber]);
  return null;
}
