'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Mail, Phone, Plus } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { WHATSAPP_CONTEXT_EVENT, type RfqPrefill } from '@/components/rfq/rfqEvents';
import { BotMascot, SupportChatbot } from '@/components/rfq/SupportChatbot';

/**
 * Floating bottom-right action hub combining:
 * 1. The TurbineSpare Support Assistant chatbot mascot & drawer
 * 2. A "+" speed-dial button expanding Call, WhatsApp, and Email pills
 */
export function FloatingActionHub() {
  const pathname = usePathname();
  const [context, setContext] = useState<RfqPrefill>({});
  const [actionsOpen, setActionsOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    setContext({});
    setActionsOpen(false);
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

  const whatsAppHref = `${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent(lines.join('\n'))}`;

  function toggleActions() {
    setActionsOpen((prev) => {
      const next = !prev;
      if (next) setChatOpen(false);
      return next;
    });
  }

  function toggleChat() {
    setChatOpen((prev) => {
      const next = !prev;
      if (next) setActionsOpen(false);
      return next;
    });
  }

  return (
    <>
      <SupportChatbot open={chatOpen} onClose={() => setChatOpen(false)} />

      <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-5 sm:bottom-6 sm:right-6">
        {!actionsOpen && !chatOpen && (
          <button
            type="button"
            onClick={toggleChat}
            aria-label="Open TurbineSpare Support Assistant"
            className="group relative flex items-center justify-center rounded-full border border-border bg-surface p-2 shadow-xl transition-transform duration-300 hover:scale-110 animate-[bounce_3.5s_ease-in-out_infinite] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <BotMascot className="h-14 w-14" />
          </button>
        )}

        {actionsOpen && (
          <div className="flex flex-col items-end gap-2.5">
            <a
              href={SITE_CONFIG.phoneHref}
              onClick={() => setActionsOpen(false)}
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-primary px-5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-[1.02]"
            >
              <Phone size={16} aria-hidden="true" />
              <span className="tabular-nums">Call {SITE_CONFIG.phone}</span>
            </a>

            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setActionsOpen(false)}
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-[#25D366] px-5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-[1.02]"
            >
              <WhatsAppIcon size={17} />
              <span>WhatsApp</span>
            </a>

            <RfqTrigger
              prefill={context}
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-accent px-5 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-accent-hover"
            >
              <Mail size={16} aria-hidden="true" />
              <span>Send Email</span>
            </RfqTrigger>
          </div>
        )}

        <button
          type="button"
          onClick={toggleActions}
          aria-label={actionsOpen ? 'Close quick contact actions' : 'Open quick contact actions'}
          aria-expanded={actionsOpen}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-xl transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <Plus
            size={24}
            aria-hidden="true"
            className={`transition-transform duration-200 ${actionsOpen ? 'rotate-45' : ''}`}
          />
        </button>
      </div>
    </>
  );
}
