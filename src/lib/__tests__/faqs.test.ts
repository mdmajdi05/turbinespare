import test from 'node:test';
import assert from 'node:assert/strict';
import faqs from '@/data/faqs.json';

test('each page FAQ dataset contains exactly five complete entries', () => {
  for (const [page, questions] of Object.entries(faqs)) {
    assert.equal(questions.length, 5, `${page} should have five FAQs`);
    for (const item of questions) {
      assert.ok(item.question.trim(), `${page} has a blank question`);
      assert.ok(item.answer.trim(), `${page} has a blank answer`);
    }
  }
});
