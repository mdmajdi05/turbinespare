import test from 'node:test';
import assert from 'node:assert/strict';
import content from '@/data/page-content.json';

test('structured homepage, About, Contact and Part Number content remains JSON-backed', () => {
  assert.equal(content.home.supportAreas.length, 4);
  assert.equal(content.home.orderingSteps.length, 4);
  assert.equal(content.about.principles.length, 4);
  assert.equal(content.about.supportAreas.length, 4);
  assert.equal(content.contact.rfqSteps.length, 4);
  assert.equal(content.partNumbers.lookupSteps.length, 4);

  const entries = [
    ...content.home.supportAreas,
    ...content.home.orderingSteps,
    ...content.about.principles,
    ...content.about.supportAreas,
    ...content.contact.rfqSteps,
    ...content.partNumbers.lookupSteps,
  ];

  for (const item of entries) {
    const values = Object.values(item);
    assert.ok(values.length > 0, 'content item should not be empty');
    for (const value of values) {
      assert.equal(typeof value, 'string');
      assert.ok(value.trim(), 'content values should not be blank');
      assert.ok(!value.includes('[object Object]'));
      assert.ok(!value.includes('undefined'));
    }
  }
});
