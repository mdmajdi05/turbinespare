import { NextRequest, NextResponse } from 'next/server';
import { executeLiveInstantSearch } from '@/services/searchService';
import { parseBoundedInt, sanitizeSearchText } from '@/lib/security/sanitize';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const q = sanitizeSearchText(sp.get('q'), 160);
  const limit = parseBoundedInt(sp.get('limit'), 8, 1, 24);
  return NextResponse.json(await executeLiveInstantSearch(q, limit));
}
