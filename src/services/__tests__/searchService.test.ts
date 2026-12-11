import test from 'node:test';
import assert from 'node:assert/strict';
import { executeInstantSearch, queryPartNumberDirectory } from '../searchService';
import { validateAndBuildRfq } from '../rfqService';

test('executeInstantSearch returns products, brands, and categories for OEM queries', () => {
  const res = executeInstantSearch('Bently', 5);
  assert.ok(res.products.length > 0);
  assert.ok(res.brands.some((b) => b.name === 'Bently Nevada'));

  const partSearch = executeInstantSearch('3500/42M-01-00', 5);
  assert.equal(partSearch.products[0]?.part, '3500/42M-01-00');
});

test('queryPartNumberDirectory filters by prefix character', () => {
  const res = queryPartNumberDirectory({ prefix: '0-9', limit: 12 });
  assert.ok(res.total > 0);
  for (const item of res.items) {
    assert.match(item.part, /^[0-9]/);
  }
});

test('validateAndBuildRfq validates required fields and emits a reference ID', () => {
  const invalid = validateAndBuildRfq({
    name: 'Alex',
    email: 'not-an-email',
    subject: '3500',
    message: 'Need 2 units',
  });
  assert.equal(invalid.ok, false);

  const valid = validateAndBuildRfq({
    name: 'Alex Chen',
    email: 'sales@turbinespare.com',
    subject: 'Enquiry: 3500/42M-01-00',
    message: 'Requesting availability and CoC lead time for 2 modules.',
  });
  assert.equal(valid.ok, true);
  assert.match(valid.referenceId || '', /^TS-RFQ-/);
});
