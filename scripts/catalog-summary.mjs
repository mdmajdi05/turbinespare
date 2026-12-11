#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'public', 'data');
const nav = JSON.parse(fs.readFileSync(path.join(dataDir, 'nav.json'), 'utf8'));
const brands = JSON.parse(fs.readFileSync(path.join(dataDir, 'brands.json'), 'utf8'));
const featured = JSON.parse(fs.readFileSync(path.join(dataDir, 'products.json'), 'utf8'));
const legacy = JSON.parse(fs.readFileSync(path.join(dataDir, 'legacy-catalog.json'), 'utf8'));
const catalogContent = JSON.parse(
  fs.readFileSync(path.join(root, 'src', 'data', 'catalog-content.json'), 'utf8')
);
const curated = catalogContent.CURATED_PARTS_SEED || [];

function identity(record) {
  const part = String(record.part || record.name || 'UNKNOWN').trim().toLowerCase();
  const brand = String(record.oem || record.brand || 'OEM').trim().toLowerCase();
  return `${brand}::${part}`;
}

const uniqueParts = new Set(
  [...curated, ...featured, ...legacy].map(identity)
);

console.log(
  JSON.stringify(
    {
      uniqueCatalogueRecords: uniqueParts.size,
      categories: nav.categories.length,
      brands: brands.length,
      featuredProducts: featured.length,
      legacyProducts: legacy.length,
      curatedSeedRecords: curated.length,
    },
    null,
    2
  )
);
