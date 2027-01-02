import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { RfqProvider } from '@/components/rfq/RfqProvider';
import { FloatingActionHub } from '@/components/rfq/FloatingActionHub';
import { CookieConsentBanner } from '@/components/layout/CookieConsentBanner';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';

/** Composes the shared responsive header, page content, global RFQ and WhatsApp actions, and footer. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const { categories, brands } = await getLiveCatalogMeta();

  return (
    <RfqProvider>
      <div id="top" className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <Navbar categories={categories} brands={brands} />
        <main className="min-w-0 flex-1">{children}</main>
        <Footer />
        <FloatingActionHub />
        <CookieConsentBanner />
      </div>
    </RfqProvider>
  );
}
