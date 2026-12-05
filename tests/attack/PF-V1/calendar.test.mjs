import assert from 'node:assert/strict';
import test from 'node:test';
import { heat, streak } from '../../../src/streak.js';
import { earned } from '../../../src/badges.js';

const base = {
  tasks: 0, findings: 0, reports: 0, roles: { build: 0, attack: 0, verify: 0, fix: 0 },
  grades: [], factoryRank: null, societyRank: null, hubRank: null, pioneer: null,
};

function checkCalendar(days, today, weeks, expectedRun, expectedCount, expectedTier) {
  const run = streak(days, today);
  assert.deepEqual(run, expectedRun);
  const grid = heat(days, today, weeks);
  const visible = grid.columns.flat().filter(cell => cell !== null);
  const count = days.filter(day => visible[0].day <= day && day <= today).length;
  assert.equal(grid.total, count);
  assert.equal(visible.reduce((sum, cell) => sum + cell.count, 0), count);
  const todayCell = visible.at(-1);
  assert.equal(todayCell.day, today);
  assert.equal(todayCell.count, expectedCount);
  assert.equal(run.active, todayCell.count > 0);
  const badges = earned({ ...base, streak: run.longest });
  const badge = badges.find(entry => entry.id === 'on-a-roll');
  assert.equal(Boolean(badge), run.longest >= 7);
  assert.equal(badge?.tier, expectedTier);
}

test('a past streak outside this week sets the badge tier while recent activity sets the heat', () => {
  const start = Date.UTC(2023, 11, 1);
  const dates = Array.from({ length: 100 }, (_, i) => new Date(start + 86400000 * i).toISOString().slice(0, 10));
  for (const [length, tier] of [[6, undefined], [7, 1], [29, 1], [30, 2], [99, 2], [100, 3]]) {
    const past = dates.slice(0, length);
    const days = [dates[0], ...past, '2024-05-27', '2024-05-27', '2024-05-29'].reverse();
    for (const weeks of [1, 12, 53]) {
      checkCalendar(days, '2024-05-28', weeks,
        { current: 1, longest: length, active: false, last: '2024-05-27' }, 0, tier);
      checkCalendar(days, '2024-05-29', weeks,
        { current: 1, longest: length, active: true, last: '2024-05-29' }, 1, tier);
    }
  }
});

test('both ends of the supported calendar count repeated contributions without inflating a streak', () => {
  const first = '1970-01-01';
  const last = '9999-12-31';
  const days = [last, first, last, first, '9999-12-30', last, '9999-12-29'];
  for (const weeks of [1, 53]) {
    checkCalendar(days, first, weeks, { current: 1, longest: 1, active: true, last: first }, 2, undefined);
    checkCalendar(days, last, weeks, { current: 3, longest: 3, active: true, last }, 3, undefined);
  }
});
