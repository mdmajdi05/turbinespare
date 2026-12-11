import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBrandBySlug,
  getCatalogMeta,
  getCategoryBySlug,
  getNavData,
  getProductBySlugOrPart,
  queryCatalogProducts,
  resolveLegacyProductRedirect,
} from '../catalog/store';
import { resolveStaticLegacyPath, toSlug } from '../catalog/slugs';

test('catalog store loads all 4 JSON files into 53,778 unique parts, 9 categories, 33 brands', () => {
  const meta = getCatalogMeta();
  assert.equal(meta.totalProducts, 53778);
  assert.equal(meta.featuredTotal, 1312);
  assert.equal(meta.categories.length, 9);
  assert.equal(meta.brands.length, 33);
  assert.equal(meta.groups.length, 6);
  for (const b of meta.brands) {
    assert.equal(b.description.includes('AGO Aviation'), false);
  }
  for (const g of meta.groups) {
    assert.ok(g.description.length > 10);
  }

  const newFeaturedPart = getProductBySlugOrPart('GE-G61B06');
  assert.equal(newFeaturedPart?.part, 'G61B06');
  assert.equal(newFeaturedPart?.oem, 'GE');
});

test('nav.json integration preserves 1,312 featured SKUs, 9 categories, 27 nav brands, and 6 groups', () => {
  const nav = getNavData();
  const meta = getCatalogMeta();
  assert.equal(nav.total, 1312);
  assert.equal(nav.categories.length, 9);
  assert.equal(nav.brands.length, 27);
  assert.equal(nav.groups.length, 6);

  const turbineCat = meta.categories.find((c) => c.slug === 'turbine-parts');
  assert.equal(turbineCat?.featuredCount, 10);

  const ametek = meta.brands.find((b) => b.name === 'AMETEK');
  assert.equal(ametek?.featuredCount, 565);

  const ge = meta.brands.find((b) => b.name === 'GE');
  assert.equal(ge?.listedCount, 37106);
  assert.equal(ge?.categories.length, 9);

  const flender = meta.brands.find((b) => b.name === 'Flender');
  assert.equal(flender?.listedCount, 4563);
  assert.equal(flender?.group, 'Rotating Equipment');
});

test('slug lookups resolve brands, categories, products, and legacy .html URLs', () => {
  const cat = getCategoryBySlug('turbine-parts');
  assert.equal(cat?.name, 'Turbine Parts');

  const brand = getBrandBySlug('bently-nevada');
  assert.equal(brand?.name, 'Bently Nevada');

  const part = getProductBySlugOrPart('Aerodyne-Controls-SE50171-X');
  assert.equal(part?.part, 'SE50171-X');
  assert.equal(part?.oem, 'Aerodyne Controls');

  assert.equal(
    resolveLegacyProductRedirect('Aerodyne-Controls-SE50171-X.html'),
    '/products/Aerodyne-Controls-SE50171-X'
  );
  assert.equal(resolveStaticLegacyPath(['category-turbine-parts.html']), '/categories/turbine-parts');
  assert.equal(toSlug('Mechanical Power Transmission'), 'mechanical-power-transmission');
});

test('queryCatalogProducts handles subtype keywords and prefix filters', () => {
  const res = queryCatalogProducts({
    categories: ['turbine-parts'],
    typeKeywords: ['nozzle', 'blade'],
    limit: 10,
  });
  assert.ok(res.total > 0);
  for (const item of res.items) {
    assert.equal(item.catSlug, 'turbine-parts');
  }
});
