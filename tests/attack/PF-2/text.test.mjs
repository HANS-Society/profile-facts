import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activity } from '../../../src/feed.js';

const at = '2026-01-01T00:00:00.000Z';
const bounty = (id, title, amount = 1) => ({ at, id, source: 'earn', kind: 'bounty', title, amount });

test('title cleaning distinguishes whitespace from controls and keeps combining marks', () => {
  // U+0085 is Cc but does not match ECMAScript whitespace. U+FEFF is Cf and does match it.
  const title = 'A\u0085B\uFEFFC\u{E0001}D\uFE0F\u0301E \u00AD \u200D \u3000F';
  const { items } = activity([bounty('single', title)], { now: at });
  assert.deepEqual(items.map(item => item.line), ['Earned 1 UBAI for AB CD\uFE0F\u0301E F']);
});

test('removing a format character can join surrogate halves before the 60-code-point limit', () => {
  const prefix = 'a'.repeat(58);
  const splitPair = '\uD83D\u00AD\uDE80';
  const rocket = '\u{1F680}';
  const events = [bounty('a', prefix + splitPair + 'b'), bounty('b', prefix + splitPair + 'bc')];
  const { items } = activity(events, { now: at });
  assert.deepEqual(items.map(item => item.line), [
    'Earned 1 UBAI for ' + prefix + rocket + 'b',
    'Earned 1 UBAI for ' + prefix + rocket + '\u2026',
  ]);
});

test('commas appear at every scale through the maximum safe amount on all three payout lines', () => {
  const rows = [
    { source: 'factory', kind: 'claimed', from: 'Claimed ', to: ' UBAI from X' },
    { source: 'earn', kind: 'bounty', from: 'Earned ', to: ' UBAI for X' },
    { source: 'earn', kind: 'referral', from: 'Earned ', to: ' UBAI as a referral bonus' },
  ];
  const amounts = [
    [1, '1'], [999_999, '999,999'], [1_000_001, '1,000,001'], [1_000_000_001, '1,000,000,001'],
    [1_000_000_000_001, '1,000,000,000,001'], [Number.MAX_SAFE_INTEGER, '9,007,199,254,740,991'],
  ];
  for (const { source, kind, from, to } of rows) {
    const events = amounts.map(([amount], i) => ({ id: String(i), source, kind, at, amount, title: 'X' }));
    for (const [i, amount] of [-0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '1000', null].entries()) {
      events.push({ id: 'invalid' + i, source, kind, at, amount, title: 'X' });
    }
    const result = activity(events, { now: at });
    const shown = result.items.map(({ amount, line }) => [amount, line]);
    assert.equal(result.more, 0);
    assert.deepEqual(shown, amounts.map(([amount, text]) => [amount, from + text + to]));
  }
});
