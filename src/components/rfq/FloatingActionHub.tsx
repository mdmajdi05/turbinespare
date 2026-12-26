'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Headset, Mail, Phone, X } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { WHATSAPP_CONTEXT_EVENT, type RfqPrefill } from '@/components/rfq/rfqEvents';
import { BotMascot, SupportChatbot } from '@/components/rfq/SupportChatbot';

/**
 * Floating bottom-right action hub combining:
 * 1. The TurbineSpare Support Assistant chatbot mascot & drawer
 * 2. A floating "Contact Us" dock expanding Call, WhatsApp, and Email actions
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
          <div className="w-[min(19rem,calc(100vw-2rem))] origin-bottom-right animate-[contact-pop_180ms_ease-out] overflow-hidden rounded-2xl border border-border/80 bg-surface/95 p-2 shadow-[0_24px_60px_-16px_rgba(11,25,44,0.4)] backdrop-blur-xl">
            <div className="flex items-center gap-2.5 px-2.5 pb-2 pt-1.5">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <div>
                <p className="text-xs font-semibold text-primary">Quick Contact</p>
                <p className="text-[10px] text-muted">Usually replies within minutes</p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <a
                href={SITE_CONFIG.phoneHref}
                onClick={() => setActionsOpen(false)}
                className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-background"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm transition-transform group-hover:scale-105">
                  <Phone size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-primary">Call us</span>
                  <span className="block truncate text-[11px] tabular-nums text-muted">{SITE_CONFIG.phone}</span>
                </span>
              </a>

              <a
                href={whatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setActionsOpen(false)}
                className="group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-background"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-sm transition-transform group-hover:scale-105">
                  <WhatsAppIcon size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-primary">WhatsApp</span>
                  <span className="block text-[11px] text-muted">Chat with our sourcing desk</span>
                </span>
              </a>

              <RfqTrigger
                prefill={context}
                className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-background"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm transition-transform group-hover:scale-105">
                  <Mail size={16} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold text-primary">Email / RFQ</span>
                  <span className="block text-[11px] text-muted">Send part numbers &amp; get a quote</span>
                </span>
              </RfqTrigger>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={toggleActions}
          aria-label={actionsOpen ? 'Close quick contact actions' : 'Contact us'}
          aria-expanded={actionsOpen}
          className="group relative inline-flex animate-[contact-float_4.5s_ease-in-out_infinite] items-center gap-3 rounded-full border border-white/15 bg-gradient-to-r from-primary via-[#0d3345] to-accent py-2 pl-2 pr-5 text-white shadow-[0_18px_40px_-12px_rgba(15,118,110,0.7)] transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_46px_-12px_rgba(15,118,110,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span
            className="pointer-events-none absolute -inset-1 -z-10 rounded-full bg-accent/30 blur-xl transition-opacity duration-300 group-hover:opacity-100 opacity-70"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/20"
            aria-hidden="true"
          />
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-sm">
            {actionsOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Headset size={20} aria-hidden="true" />
            )}
            <span
              className="absolute -right-0.5 -top-0.5 flex h-3 w-3"
              aria-hidden="true"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-primary bg-emerald-400" />
            </span>
          </span>
          <span className="flex flex-col items-start leading-tight">
            <span className="text-[13px] font-semibold tracking-wide">
              {actionsOpen ? 'Close' : 'Contact Us'}
            </span>
            <span className="text-[10px] font-medium text-emerald-200">
              {actionsOpen ? 'Hide options' : '24/7 Support'}
            </span>
          </span>
        </button>
      </div>
    </>
  );
}
