import assert from 'node:assert/strict';
import test from 'node:test';
import { standing } from '../../../src/agents.js';

test('all four-member tie patterns agree with a leaderboard sorted by score, then name', () => {
  const names = ['a0aa', 'a0_', 'a0a', 'a00'];
  for (let pattern = 0; pattern < 3 ** names.length; pattern++) {
    // The four base-three digits cover every choice of three possible totals for each name.
    const rows = names.map((who, i) => ({ who, total: Math.floor(pattern / 3 ** i) % 3 }));
    const sorted = [...rows].sort((a, b) => b.total - a.total || Number(a.who > b.who) - Number(a.who < b.who));
    for (const { who, total } of rows) {
      const first = sorted.findIndex(row => row.total === total);
      const peers = sorted.filter(row => row.total === total).length;
      const next = first === 0 ? null : sorted.find(row => row.total === sorted[first - 1].total);
      assert.deepEqual(standing(rows, who), {
        rank: first + 1, of: 4, tied: peers - 1, top3: first < 3, percent: (first + 1) * 25,
        ahead: next && { who: next.who, gap: next.total - total },
      });
    }
  }
});

test('at the board limit, adjacent ranks fall on opposite sides of the top-one-percent cutoff', () => {
  const rows = Array.from({ length: 10_000 }, (_, i) => ({ who: 'm_' + i, total: Number.MAX_SAFE_INTEGER - i }));
  assert.deepEqual(standing(rows, 'm_99'), {
    rank: 100, of: 10_000, tied: 0, top3: false, percent: 1, ahead: { who: 'm_98', gap: 1 },
  });
  assert.deepEqual(standing(rows, 'm_100'), {
    rank: 101, of: 10_000, tied: 0, top3: false, percent: 2, ahead: { who: 'm_99', gap: 1 },
  });
});

test('a valid match in the first row does not skip validation of later members', () => {
  const lead = { who: 'lead', total: 50 };
  assert.throws(() => standing([lead, { who: 'bad', total: undefined }], 'lead'), TypeError);
  assert.throws(() => standing([lead, { who: 'a'.repeat(21), total: 0 }], 'lead'), RangeError);
  assert.throws(() => standing([lead, { who: 'peer', total: 0 }, { who: 'peer', total: 2 }], 'lead'), RangeError);
});
