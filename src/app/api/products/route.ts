import { NextRequest, NextResponse } from 'next/server';
import { queryLiveCatalogProducts } from '@/lib/catalog/remote-store';
import {
  parseBoundedInt,
  sanitizeFilterList,
  sanitizeSearchText,
} from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sanitizeSearchText(sp.get('q'), 160);
  const startsWith = sanitizeSearchText(sp.get('startsWith'), 8);
  const page = parseBoundedInt(sp.get('page'), 1, 1, 10000);
  const limit = parseBoundedInt(sp.get('limit'), 50, 1, 60);

  const categories = sanitizeFilterList(sp.get('categories'), 20, 80);
  const brands = sanitizeFilterList(sp.get('brands'), 20, 80);
  const typeKeywords = sanitizeFilterList(sp.get('typeKeywords'), 20, 60);

  const result = await queryLiveCatalogProducts({
    q,
    categories,
    brands,
    startsWith,
    typeKeywords,
    page,
    limit,
  });

  return NextResponse.json(result);
}
