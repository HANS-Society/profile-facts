import assert from 'node:assert/strict';
import test from 'node:test';
import { activity } from '../../../src/feed.js';

const now = '1999-12-31T23:59:30.000Z';
const referral = (id, at, amount = 1) => ({ id, at, amount, source: 'earn', kind: 'referral' });

test('crossing midnight into a new year still allows only the first 60000 future milliseconds', () => {
  const events = [
    referral('excluded', '2000-01-01T00:00:30.001Z'), referral('excluded', now),
    referral('edge', '2000-01-01T00:00:30.000Z'), referral('after', '2000-01-01T00:00:00.000Z'),
    referral('before', '1999-12-31T23:59:59.999Z'), referral('current', now),
  ];
  const result = activity(events, { now, limit: 3 });
  assert.deepEqual(result.items.map(item => [item.id, item.at, item.ago]), [
    ['edge', '2000-01-01T00:00:30.000Z', 'just now'],
    ['after', '2000-01-01T00:00:00.000Z', 'just now'],
    ['before', '1999-12-31T23:59:59.999Z', 'just now'],
  ]);
  assert.equal(result.more, 1);
});

test('the first occurrence owns its ID across sources, including when its event kind is unknown', () => {
  const bonus = referral('shared', now, 1234);
  const build = { id: 'shared', at: now, source: 'factory', kind: 'passed', role: 'build', task: 'QA-1', title: 'QA' };
  const unknown = { id: 'shared', at: now, source: 'new-area', kind: 'new-kind' };
  for (const [first, remaining, expected] of [
    [bonus, [build, unknown], ['Earned 1,234 UBAI as a referral bonus']],
    [build, [unknown, bonus], ['Built QA-1 in QA']],
    [unknown, [bonus, build], []],
  ]) {
    const result = activity([first, ...remaining], { now, limit: 1 });
    assert.deepEqual(result.items.map(item => item.line), expected);
    assert.equal(result.more, 0);
  }
});

test('all calendar month labels include the year only when it differs from the feed year', () => {
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (const year of [1970, 9999]) {
    const events = labels.map((_, i) => referral('m' + i,
      String(year) + '-' + String(i + 1).padStart(2, '0') + '-01T00:00:00.000Z'));
    const { items, more } = activity(events, { now: '9999-12-31T23:59:59.999Z' });
    assert.equal(more, 0);
    assert.deepEqual(items.map(item => item.ago), [...labels].reverse().map(month =>
      '1 ' + month + (year === 1970 ? ' 1970' : '')));
  }
});
