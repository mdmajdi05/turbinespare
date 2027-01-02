import { NextResponse } from 'next/server';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getLiveCatalogMeta());
}
