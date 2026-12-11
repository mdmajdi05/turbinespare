import { redirect } from 'next/navigation';
import { resolveStaticLegacyPath } from '@/lib/catalog/slugs';
import { resolveLegacyProductRedirect } from '@/lib/catalog/store';
import { NotFoundView } from '@/components/sections/NotFoundView';

export const dynamic = 'force-dynamic';

interface LegacyCatchAllProps {
  params: Promise<{ legacy: string[] }>;
}

export default async function LegacyCatchAllPage({ params }: LegacyCatchAllProps) {
  const { legacy } = await params;
  const joined = legacy.join('/');

  const staticDest = resolveStaticLegacyPath(legacy);
  if (staticDest) {
    redirect(staticDest);
  }

  const productDest = resolveLegacyProductRedirect(joined);
  if (productDest) {
    redirect(productDest);
  }

  return <NotFoundView requestedPath={`/${joined}`} />;
}
