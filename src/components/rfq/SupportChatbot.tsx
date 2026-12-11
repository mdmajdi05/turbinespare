'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ClipboardList,
  FileText,
  Mail,
  Phone,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { CATEGORY_IMAGE_MAP, PLATFORMS } from '@/lib/catalog/product-content';
import { toSlug } from '@/lib/catalog/slugs';
import { RfqTrigger } from '@/components/rfq/RfqTrigger';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import FAQS from '@/data/faqs.json';

interface ChatLink {
  label: string;
  href: string;
}

interface ChatMessage {
  id: string;
  role: 'bot' | 'user';
  text: string;
  timestamp: string;
  links?: ChatLink[];
  showContactActions?: boolean;
  quotePartPrefill?: string;
}

const QUICK_ACTIONS = [
  { label: 'Search Parts', query: 'Search parts & categories', icon: Search, iconColor: 'text-accent' },
  { label: 'Request Quote', query: 'How to request a quote?', icon: ClipboardList, iconColor: 'text-primary' },
  { label: 'Contact Info', query: 'Contact & HQ address', icon: Phone, iconColor: 'text-accent' },
  { label: 'Documentation', query: 'Documentation & CoC', icon: FileText, iconColor: 'text-primary' },
  { label: 'Shipping Info', query: 'Shipping & export', icon: Truck, iconColor: 'text-accent' },
  { label: 'Urgent Requirement', query: 'Urgent AOG requirement', icon: Zap, iconColor: 'text-amber-600' },
] as const;

function formatTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'bot',
    text: `Hello! Welcome to ${SITE_CONFIG.brandName}. Ask me about any OEM part number, turbine platform, brand, or quote request.`,
    timestamp: formatTime(),
  };
}

/** Extracts the core search term from natural-language user questions. */
function extractSearchTerm(raw: string): string {
  return raw
    .replace(
      /\b(please|search|find|lookup|look up|check|do you have|looking for|need|want|price of|price for|quote for|quote|parts for|spares for|availability of|tell me about)\b/gi,
      ' '
    )
    .replace(/[?!.,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Custom friendly robot mascot matching TurbineSpare's navy & teal palette. */
export function BotMascot({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="8" r="3" fill="#5EEAD4" />
      <rect x="30.5" y="10" width="3" height="6" rx="1.5" fill="#CBD5E1" />
      <rect x="14" y="16" width="36" height="28" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="9" y="25" width="5" height="10" rx="2.5" fill="#0F766E" />
      <rect x="50" y="25" width="5" height="10" rx="2.5" fill="#0F766E" />
      <rect x="20" y="23" width="24" height="12" rx="6" fill="#0B192C" />
      <circle cx="27" cy="29" r="2.2" fill="#5EEAD4" />
      <circle cx="37" cy="29" r="2.2" fill="#5EEAD4" />
      <path d="M26 39C28 41 36 41 38 39" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
      <rect x="20" y="46" width="24" height="12" rx="6" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="28" cy="52" r="2" fill="#0F766E" />
      <circle cx="36" cy="52" r="2" fill="#0B192C" />
    </svg>
  );
}

interface SearchApiResponse {
  products?: { title: string; part: string; oem: string; slug: string }[];
  brands?: { name: string; slug: string; count: number }[];
  categories?: { name: string; slug: string; count: number }[];
}

interface SupportChatbotProps {
  open: boolean;
  onClose: () => void;
}

/** Interactive assistant powered by TurbineSpare's catalogue search API, platforms, FAQs, and contact data. */
export function SupportChatbot({ open, onClose }: SupportChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  function resetConversation() {
    setMessages([createWelcomeMessage()]);
    setInput('');
    setIsTyping(false);
    inputRef.current?.focus();
  }

  async function generateBotReply(rawQuery: string): Promise<ChatMessage> {
    const q = rawQuery.trim();
    const lower = q.toLowerCase();
    const id = `bot-${Date.now()}`;
    const timestamp = formatTime();

    if (/^(hi|hello|hey|namaste|good morning|good afternoon|good evening)[!.\s]*$/i.test(lower)) {
      return {
        id,
        role: 'bot',
        timestamp,
        text: `Hello! Type any part number (e.g. IS200, 3500, 9907), OEM brand (GE, Siemens, Alstom, Woodward), or choose an option below.`,
      };
    }

    if (/(urgent|aog|emergency|fast|immediate)/i.test(lower)) {
      return {
        id,
        role: 'bot',
        timestamp,
        text: `For urgent AOG or outage requirements, contact our sourcing desk immediately:\n• Phone / WhatsApp: ${SITE_CONFIG.phone}\n• Sales Email: ${SITE_CONFIG.salesEmail}\nShare the OEM part number, quantity, and destination port.`,
        showContactActions: true,
      };
    }

    if (/(contact|email|phone|call|whatsapp|address|location|office|hq|where|india|delhi)/i.test(lower)) {
      return {
        id,
        role: 'bot',
        timestamp,
        text: `${SITE_CONFIG.legalName}\n• Address: ${SITE_CONFIG.shortAddress}\n• Sales / RFQ: ${SITE_CONFIG.salesEmail}\n• Phone / WhatsApp: ${SITE_CONFIG.phone}\n• Global Export: ${SITE_CONFIG.countriesServed} countries`,
        showContactActions: true,
      };
    }

    if (/(shipping|delivery|export|country|countries|documentation|coc|warranty|condition)/i.test(lower)) {
      const docFaq = FAQS.products?.[0]?.answer || FAQS.home?.[1]?.answer;
      return {
        id,
        role: 'bot',
        timestamp,
        text:
          docFaq ||
          `We export to ${SITE_CONFIG.countriesServed} countries. Supply condition, Certificate of Conformance (CoC), traceability records, and air/sea freight lead times are confirmed per quotation.`,
        showContactActions: true,
      };
    }

    if (/(platform|frame\s*[5679]|lm\s*2500|lm\s*6000|lm\s*5000|lm\s*1600|sgt|alstom|gt26|gt13|mark\s*vi)/i.test(lower)) {
      const matchedPlatforms = PLATFORMS.filter(
        (p) =>
          lower.includes(p.tag.toLowerCase()) ||
          lower.includes(p.enquiryOem.toLowerCase()) ||
          p.models.some((m) => lower.includes(m.toLowerCase().split(' ')[0]))
      );
      const list = matchedPlatforms.length > 0 ? matchedPlatforms : PLATFORMS;
      return {
        id,
        role: 'bot',
        timestamp,
        text: `We support ${list.length} matching turbine & control platform families (${list.map((p) => p.tag).join(', ')}):`,
        links: list.slice(0, 4).map((p) => ({
          label: `${p.tag}: ${p.title}`,
          href: `/platforms/${p.slug}`,
        })),
        showContactActions: true,
      };
    }

    if (/(search parts|categor|what do you sell|spare parts|inventory|products list|all products)/i.test(lower)) {
      const cats = Object.keys(CATEGORY_IMAGE_MAP);
      return {
        id,
        role: 'bot',
        timestamp,
        text: `Our catalogue spans ${cats.length} industrial categories. You can browse by category or type any part number directly here:`,
        links: [
          ...cats.slice(0, 4).map((c) => ({
            label: c,
            href: `/categories/${toSlug(c)}`,
          })),
          { label: 'View All Categories & Products', href: '/products' },
        ],
      };
    }

    if (/^(how to request a quote\??|request quote|quote|rfq|get quote)$/i.test(lower)) {
      const faqMatch = FAQS.home?.[0]?.answer;
      return {
        id,
        role: 'bot',
        timestamp,
        text:
          faqMatch ||
          `Type any part number here to look it up, or send your requirement directly to ${SITE_CONFIG.salesEmail} or WhatsApp with the part number, quantity, and delivery location.`,
        showContactActions: true,
      };
    }

    // Live catalogue search via /api/search with cleaned term
    const searchTerm = extractSearchTerm(q) || q;
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
      if (res.ok) {
        const data = (await res.json()) as SearchApiResponse;
        const products = data.products || [];
        const brands = data.brands || [];
        const categories = data.categories || [];

        if (products.length > 0 || brands.length > 0 || categories.length > 0) {
          const links: ChatLink[] = [
            ...products.slice(0, 3).map((p) => ({
              label: `${p.oem} ${p.part} — ${p.title}`,
              href: `/products/${encodeURIComponent(p.slug)}`,
            })),
            ...brands.slice(0, 2).map((b) => ({
              label: `OEM Brand: ${b.name} (${b.count} parts)`,
              href: `/brands/${b.slug}`,
            })),
            ...categories.slice(0, 1).map((c) => ({
              label: `Category: ${c.name}`,
              href: `/categories/${c.slug}`,
            })),
          ];

          return {
            id,
            role: 'bot',
            timestamp,
            text: `Found ${products.length > 0 ? `${products.length}+ parts` : 'matching catalogue entries'} for "${searchTerm}":`,
            links,
            showContactActions: true,
            quotePartPrefill: products[0]?.part || searchTerm,
          };
        }
      }
    } catch {
      // Fallback below if offline or API unavailable
    }

    return {
      id,
      role: 'bot',
      timestamp,
      text: `No exact indexed hit for "${searchTerm}", but we source custom and obsolete OEM part numbers across ${SITE_CONFIG.countriesServed} countries. Send "${searchTerm}" to our sales desk:`,
      links: [
        { label: 'Browse Product Catalogue', href: '/products' },
        { label: 'Part Number Index (A–Z)', href: '/part-numbers' },
      ],
      showContactActions: true,
      quotePartPrefill: searchTerm,
    };
  }

  async function sendQuery(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const reply = await generateBotReply(trimmed);
    setMessages((prev) => [...prev, reply]);
    setIsTyping(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuery(input);
  }

  if (!open) return null;

  return (
    <section
      aria-label="TurbineSpare Support Assistant"
      className="fixed bottom-24 right-4 z-50 flex h-[520px] max-h-[80vh] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl sm:right-6"
    >
      <header className="flex items-center justify-between gap-3 bg-gradient-to-r from-primary via-[#0c273a] to-accent px-4 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <BotMascot className="h-9 w-9" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold">Support Assistant</h2>
              <Sparkles size={13} className="text-accent-contrast" aria-hidden="true" />
            </div>
            <p className="flex items-center gap-1.5 text-[11px] text-white/85">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>Online · Parts Assistant</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={resetConversation}
            aria-label="Reset conversation"
            title="New chat"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto overflow-x-hidden bg-background p-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className={`flex max-w-[94%] items-start gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {msg.role === 'bot' && (
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface shadow-xs">
                  <BotMascot className="h-7 w-7" />
                </div>
              )}
              <div
                className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-5 shadow-xs ${
                  msg.role === 'user'
                    ? 'rounded-tr-sm bg-accent text-white'
                    : 'rounded-tl-sm border border-border bg-surface text-foreground'
                }`}
              >
                <p>{msg.text}</p>
                <p
                  className={`mt-1 text-[10px] ${
                    msg.role === 'user' ? 'text-white/75' : 'text-muted'
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
            </div>

            {msg.links && msg.links.length > 0 && (
              <div className="mt-2 flex w-[90%] flex-col gap-1.5 pl-10">
                {msg.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-primary transition-colors hover:border-accent hover:text-accent"
                  >
                    <span className="truncate">{link.label}</span>
                    <ArrowRight size={13} className="shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}

            {msg.showContactActions && (
              <div className="mt-2 flex flex-wrap gap-1.5 pl-10">
                <RfqTrigger
                  prefill={msg.quotePartPrefill ? { partNumber: msg.quotePartPrefill } : undefined}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  <Mail size={12} aria-hidden="true" />
                  {msg.quotePartPrefill ? `Quote "${msg.quotePartPrefill}"` : 'Email Sales'}
                </RfqTrigger>
                <a
                  href={`${SITE_CONFIG.whatsappHref}?text=${encodeURIComponent(
                    msg.quotePartPrefill
                      ? `Hello TurbineSpare, I need a quote for: ${msg.quotePartPrefill}`
                      : 'Hello TurbineSpare, I need help with spare parts.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] px-2.5 py-1.5 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                >
                  <WhatsAppIcon size={12} /> WhatsApp
                </a>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[11px] font-medium text-primary transition-colors hover:border-primary"
                >
                  <Phone size={12} aria-hidden="true" /> Call
                </a>
              </div>
            )}
          </div>
        ))}

        {messages.length === 1 && !isTyping && (
          <div className="flex flex-wrap gap-2 pt-1">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => void sendQuery(action.query)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-medium text-primary shadow-2xs transition-colors hover:border-accent hover:text-accent"
                >
                  <Icon size={12} className={action.iconColor} aria-hidden="true" />
                  <span>{action.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {isTyping && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface shadow-xs">
              <BotMascot className="h-7 w-7" />
            </div>
            <div className="rounded-2xl rounded-tl-sm border border-border bg-surface px-3.5 py-2 text-xs text-muted">
              Searching catalogue...
            </div>
          </div>
        )}
        <div ref={endOfMessagesRef} />
      </div>

      <div className="border-t border-border bg-surface px-3 pb-3 pt-2">
        <p className="mb-2 flex items-center justify-center gap-1 text-[10px] text-muted">
          <Zap size={10} className="text-accent" aria-hidden="true" />
          <span>Powered by</span>
          <span className="font-semibold text-primary">{SITE_CONFIG.brandName} Assistant</span>
        </p>
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask part number, brand, or quote..."
            className="min-h-10 flex-1 rounded-full border border-border bg-background px-4 py-2 text-xs text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-40"
          >
            <Send size={14} aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}
