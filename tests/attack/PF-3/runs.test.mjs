import assert from 'node:assert/strict';
import test from 'node:test';
import { heat, streak } from '../../../src/streak.js';

test('all activity patterns in a leap-week window retain exactly the final run or its one-day grace', () => {
  const calendar = [
    '2000-02-25', '2000-02-26', '2000-02-27', '2000-02-28', '2000-02-29',
    '2000-03-01', '2000-03-02', '2000-03-03', '2000-03-04',
  ];
  for (let mask = 0; mask < 2 ** calendar.length; mask++) {
    const flags = calendar.map((_, i) => (mask >> i) & 1);
    const days = calendar.filter((_, i) => flags[i]);
    const input = Object.freeze([...days, ...days].reverse());
    for (const [i, today] of calendar.entries()) {
      const seen = flags.slice(0, i + 1).join('');
      const runs = (seen.match(/1+/g) ?? []).map(run => run.length);
      const trailing = /1+(?=0?$)/.exec(seen);
      const last = seen.lastIndexOf('1');
      assert.deepEqual(streak(input, today), {
        current: trailing?.[0].length ?? 0, longest: Math.max(0, ...runs), active: flags[i] === 1,
        last: last < 0 ? null : calendar[last],
      });
    }
  }
});

test('a 10000-day run has a one-day grace even when it spans leap days and decades', () => {
  const date = offset => new Date(Date.UTC(1970, 0, 1 + offset)).toISOString().slice(0, 10);
  const days = Array.from({ length: 10_000 }, (_, index) => date(index)).reverse();
  const last = days[0];
  assert.deepEqual(streak(days, last), { current: 10_000, longest: 10_000, active: true, last });
  assert.deepEqual(streak(days, date(10_000)), { current: 10_000, longest: 10_000, active: false, last });
  assert.deepEqual(streak(days, date(10_001)), { current: 0, longest: 10_000, active: false, last });
});

test('future contributions still undergo date and type validation in both functions', () => {
  for (const summarize of [streak, heat]) {
    const today = '1970-01-01';
    assert.throws(() => summarize(['9999-02-29'], today), RangeError);
    assert.throws(() => summarize(['9999-02-29', null], today), TypeError);
  }
});
