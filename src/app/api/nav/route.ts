import { NextResponse } from 'next/server';
import { getNavData } from '@/lib/catalog/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getNavData());
}
