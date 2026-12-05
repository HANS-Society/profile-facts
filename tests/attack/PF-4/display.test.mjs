import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shown } from '../../../src/badges.js';

const priority = [
  'society-top-3', 'factory-top-3', 'hub-voice', 'top-marks', 'guardian', 'bug-hunter',
  'builder', 'on-a-roll', 'all-rounder', 'pioneer', 'first-bug', 'first-task',
];
const tiers = index => index < 8 ? [1, 2, 3] : [0];

test('every pair of badge types keeps the same winner in both input orders at every tier', () => {
  for (let high = 0; high < priority.length; high += 1) {
    for (let low = high + 1; low < priority.length; low += 1) {
      for (const highTier of tiers(high)) {
        for (const lowTier of tiers(low)) {
          const first = { id: priority[high], tier: highTier };
          const second = { id: priority[low], tier: lowTier };
          const winner = Math.max(1, highTier) >= Math.max(1, lowTier) ? first : second;
          assert.deepEqual(shown([first, second], 1), [winner]);
          assert.deepEqual(shown([second, first], 1), [winner]);
        }
      }
    }
  }
});

test('every legal display limit takes its prefix after resolving mixed and tied tiers', () => {
  const ranked = [
    ['hub-voice', 3], ['guardian', 3], ['on-a-roll', 3],
    ['factory-top-3', 2], ['bug-hunter', 2], ['builder', 2],
    ['society-top-3', 1], ['top-marks', 1], ['all-rounder', 0], ['pioneer', 0], ['first-bug', 0], ['first-task', 0],
  ].map(([id, tier]) => ({ id, tier }));
  for (let rotation = 0; rotation < ranked.length; rotation += 1) {
    const input = Object.freeze(ranked.slice(rotation).concat(ranked.slice(0, rotation)).reverse()
      .map(badge => Object.freeze({ ...badge, name: 'extra' })));
    for (let limit = 0; limit <= 12; limit += 1) {
      assert.deepEqual(shown(input, limit), ranked.slice(0, limit));
    }
  }
});
