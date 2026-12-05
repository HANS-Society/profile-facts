import assert from 'node:assert/strict';
import test from 'node:test';
import { heat } from '../../../src/streak.js';

test('each weekday reveals exactly one new cell across the New Year', () => {
  const week = ['2024-12-30', '2024-12-31', '2025-01-01', '2025-01-02', '2025-01-03', '2025-01-04', '2025-01-05'];
  const counts = [7, 5, 5, 8, 0, 3, 8];
  const levels = [4, 3, 3, 4, 0, 2, 4];
  const days = week.flatMap((day, index) => Array(counts[index]).fill(day)).reverse();
  days.push('2024-12-29', '2025-01-06');
  const totals = [7, 12, 17, 25, 25, 28, 36];
  for (const [weekday, today] of week.entries()) {
    const answer = heat(days, today, 1);
    const visible = week.map((day, index) =>
      index > weekday ? null : { day, count: counts[index], level: levels[index] });
    assert.deepEqual(answer.columns, [visible]);
    assert.equal(answer.total, totals[weekday]);
    const bestDay = weekday < 3 ? 0 : 3;
    assert.deepEqual(answer.best, { day: week[bestDay], count: counts[bestDay] });
  }
});

test('across all 53 window sizes, a tied Monday enters only when its column becomes visible', () => {
  const mondays = ['2024-01-01', '2024-01-08', '2024-07-01', '2024-12-30'];
  const weeksBeforeToday = [52, 51, 26, 0];
  const today = mondays[3];
  const days = [
    ...Array(15).fill('2023-12-31'), ...Array(15).fill('2024-12-31'),
    ...mondays.flatMap(day => Array(9).fill(day)),
  ].reverse();
  for (let weeks = 1; weeks <= 53; weeks++) {
    const answer = heat(days, today, weeks);
    const firstBest = weeksBeforeToday.findIndex(age => age < weeks);
    assert.equal(answer.columns.length, weeks);
    assert.equal(answer.total, 9 * (mondays.length - firstBest));
    assert.deepEqual(answer.best, { day: mondays[firstBest], count: 9 });
    assert.deepEqual(answer.columns.at(-1), [{ day: today, count: 9, level: 4 }, null, null, null, null, null, null]);
  }
});
