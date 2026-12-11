'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { WHATSAPP_CONTEXT_EVENT, type RfqPrefill } from '@/components/rfq/rfqEvents';

/** Adds a compact, page-aware WhatsApp enquiry shortcut throughout the site. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  const [context, setContext] = useState<RfqPrefill>({});

  useEffect(() => {
    setContext({});
  }, [pathname]);

  useEffect(() => {
    function handleContext(event: Event) {
      const customEvent = event as CustomEvent<RfqPrefill>;
      setContext(customEvent.detail || {});
    }
    window.addEventListener(WHATSAPP_CONTEXT_EVENT, handleContext);
    return () => window.removeEventListener(WHATSAPP_CONTEXT_EVENT, handleContext);
  }, []);

  const lines = [
    'Hello TurbineSpare, I want to enquire about spare parts.',
    context.productName ? `Product Name: ${context.productName}` : '',
    context.model ? `Model: ${context.model}` : '',
    context.partNumber ? `Part Number: ${context.partNumber}` : '',
  ].filter(Boolean);
  const href = `${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire with TurbineSpare on WhatsApp"
      className="fixed bottom-5 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon size={26} />
    </a>
  );
}
