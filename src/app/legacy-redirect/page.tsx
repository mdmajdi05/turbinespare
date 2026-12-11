import { redirect } from 'next/navigation';
import { resolveStaticLegacyPath } from '@/lib/catalog/slugs';
import { resolveLegacyProductRedirect } from '@/lib/catalog/store';
import { sanitizeInternalRedirectPath, sanitizeSearchText } from '@/lib/security/sanitize';
import { NotFoundView } from '@/components/sections/NotFoundView';

export const dynamic = 'force-dynamic';

interface LegacyRedirectPageProps {
  searchParams: Promise<{
    to?: string;
    url?: string;
  }>;
}

export default async function LegacyRedirectPage({ searchParams }: LegacyRedirectPageProps) {
  const params = await searchParams;
  const rawTarget = sanitizeSearchText(params.url || params.to, 512);

  if (rawTarget) {
    const clean = rawTarget.replace(/^\/+/, '');
    const staticDest = sanitizeInternalRedirectPath(resolveStaticLegacyPath(clean.split('/')));
    if (staticDest) {
      redirect(staticDest);
    }
    const productDest = sanitizeInternalRedirectPath(resolveLegacyProductRedirect(clean));
    if (productDest) {
      redirect(productDest);
    }
  }

  return <NotFoundView requestedPath={rawTarget ? sanitizeSearchText(rawTarget, 160) : undefined} />;
}
