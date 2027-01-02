import { NextRequest, NextResponse } from 'next/server';
import { queryLiveBrands } from '@/lib/catalog/remote-store';
import { parseBoundedInt, sanitizeSearchText } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const page = parseBoundedInt(sp.get('page'), 1, 1, 10000);
  const limit = parseBoundedInt(sp.get('limit'), 48, 1, 100);
  const q = sanitizeSearchText(sp.get('q'), 80);

  const result = await queryLiveBrands({
    page,
    limit,
    q: q || undefined,
  });

  return NextResponse.json(result);
}
