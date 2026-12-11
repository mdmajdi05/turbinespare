import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeXml,
  parseBoundedInt,
  sanitizeFilterList,
  sanitizeHttpBaseUrl,
  sanitizeInternalRedirectPath,
  sanitizeSearchText,
  serializeSafeJsonLd,
} from '../security/sanitize';
import { resolveStaticLegacyPath } from '../catalog/slugs';

test('serializeSafeJsonLd prevents </script> breakout payloads', () => {
  const serialized = serializeSafeJsonLd({
    name: '</script><img src=x onerror=alert(1)>',
    note: 'A & B',
  });
  assert.equal(serialized.includes('</script>'), false);
  assert.equal(serialized.includes('<img'), false);
  assert.ok(serialized.includes('\\u003c/script\\u003e'));
});

test('sanitizeInternalRedirectPath blocks open redirects and traversal paths', () => {
  assert.equal(sanitizeInternalRedirectPath('/products/GE-G61B06'), '/products/GE-G61B06');
  assert.equal(sanitizeInternalRedirectPath('//evil.example/phish'), null);
  assert.equal(sanitizeInternalRedirectPath('https://evil.example'), null);
  assert.equal(sanitizeInternalRedirectPath('/categories/../admin'), null);
  assert.equal(sanitizeInternalRedirectPath('/\\evil.example'), null);
});

test('resolveStaticLegacyPath rejects malformed category or brand slugs', () => {
  assert.equal(resolveStaticLegacyPath(['category-turbine-parts.html']), '/categories/turbine-parts');
  assert.equal(resolveStaticLegacyPath(['category-..%2fevil.html']), null);
  assert.equal(resolveStaticLegacyPath(['brand-..//evil.html']), null);
});

test('XML escaping and HTTP base URL validation neutralize unsafe values', () => {
  assert.equal(escapeXml('https://example.com/?a=1&b=<2>'), 'https://example.com/?a=1&amp;b=&lt;2&gt;');
  assert.equal(sanitizeHttpBaseUrl('javascript:alert(1)', 'https://turbinespare.com'), 'https://turbinespare.com');
  assert.equal(sanitizeHttpBaseUrl('https://turbinespare.com/path/', 'https://turbinespare.com'), 'https://turbinespare.com');
});

test('parseBoundedInt and filter sanitizers enforce strict bounds', () => {
  assert.equal(parseBoundedInt('Infinity', 1, 1, 100), 1);
  assert.equal(parseBoundedInt('9999', 24, 1, 60), 60);
  assert.equal(parseBoundedInt('-5', 1, 1, 100), 1);
  assert.equal(sanitizeSearchText('a'.repeat(500), 160).length, 160);
  assert.equal(sanitizeFilterList('a,b,c,d,e', 3).length, 3);
});
