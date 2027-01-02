import { NextResponse } from 'next/server';
import { getLiveCatalogMeta } from '@/lib/catalog/remote-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const meta = await getLiveCatalogMeta();
  return NextResponse.json({
    total: meta.totalProducts,
    totalCategories: meta.totalCategories ?? meta.categories.length,
    totalBrands: meta.totalBrands ?? meta.brands.length,
    categories: meta.categories,
    brands: meta.brands,
    groups: meta.groups,
  });
}
