'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { RfqEmailFallbackModal } from '@/components/rfq/RfqEmailFallbackModal';
import { RFQ_OPEN_EVENT, type RfqPrefill } from '@/components/rfq/rfqEvents';

/** Hosts one global RFQ dialog so quote actions never require page navigation. */
export function RfqProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState<RfqPrefill>({});
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    function handleOpen(event: Event) {
      const customEvent = event as CustomEvent<RfqPrefill>;
      setPrefill(customEvent.detail || {});
      setOpen(true);
    }
    window.addEventListener(RFQ_OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(RFQ_OPEN_EVENT, handleOpen);
  }, []);

  return (
    <>
      {children}
      <RfqEmailFallbackModal open={open} prefill={prefill} onClose={close} />
    </>
  );
}
