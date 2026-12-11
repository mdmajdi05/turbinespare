import test from 'node:test';
import assert from 'node:assert/strict';
import { getPartDescription } from '../catalog/presentation';

test('getPartDescription returns the exact supplied description when present', () => {
  const description = 'Industrial filter element for the listed assembly.';
  assert.equal(
    getPartDescription({ description, title: 'Filter', part: 'F-100', oem: 'AAF', cat: 'Filters' }),
    description
  );
});

test('getPartDescription creates a neutral source-field summary when source description is blank', () => {
  const summary = getPartDescription({ description: '  ', title: 'Air Filter Element', part: 'F-100', oem: 'AAF', cat: 'Seals & Filters' });
  assert.match(summary, /Air Filter Element/);
  assert.match(summary, /F-100/);
  assert.match(summary, /AAF/);
  assert.match(summary, /Seals & Filters/);
  assert.match(summary, /Confirm equipment application/);
});
