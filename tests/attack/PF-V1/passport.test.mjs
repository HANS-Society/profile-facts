import assert from 'node:assert/strict';
import test from 'node:test';
import { ahead, earned, shown } from '../../../src/badges.js';

const names = new Map([
  ['first-task', 'First task'], ['first-bug', 'First bug'], ['top-marks', 'Top marks'],
  ['builder', 'Builder'], ['bug-hunter', 'Bug hunter'], ['all-rounder', 'All-rounder'],
  ['guardian', 'Guardian'], ['on-a-roll', 'On a roll'], ['pioneer', 'Pioneer'],
  ['factory-top-3', 'Factory top 3'], ['society-top-3', 'Society top 3'], ['hub-voice', 'Hub voice'],
]);

const progress = new Set(['first-task', 'first-bug', 'builder', 'bug-hunter', 'all-rounder', 'guardian', 'on-a-roll']);
const priority = ['society-top-3', 'factory-top-3', 'hub-voice', 'top-marks', 'guardian', 'bug-hunter',
  'builder', 'on-a-roll', 'all-rounder', 'pioneer', 'first-bug', 'first-task'];

test('earned, ahead and every passport view agree on the same catalog and tier', () => {
  const taskCounts = [0, 1, 10, 50, 100];
  const findingCounts = [0, 1, 5, 25, 100];
  const grades = [96, 97, 99, 100];
  const ranks = [null, 1, 2, 3, 4];
  const seenEarned = new Set();
  const seenAhead = new Set();
  for (const [i, tasks] of taskCounts.entries()) {
    for (const [j, findings] of findingCounts.entries()) {
      for (const [k, grade] of grades.entries()) {
        const facts = {
          tasks, findings, reports: [0, 1, 5, 20][(i + k) % 4], streak: [6, 7, 30, 100][(j + k) % 4],
          roles: { build: tasks, attack: findings, verify: k, fix: 17 }, grades: [0, grade],
          pioneer: k % 2 ? 100 : 101, factoryRank: ranks[i], societyRank: ranks[j], hubRank: ranks[(i + j + k) % 5],
        };
        const badges = earned(facts);
        const waiting = ahead(facts);
        const ids = badges.map(b => b.id);
        const upcoming = waiting.map(b => b.id);
        for (const { id, name } of [...badges, ...waiting]) {
          assert.ok(names.has(id));
          assert.equal(name, names.get(id));
        }
        assert.deepEqual(ids, [...names.keys()].filter(id => ids.includes(id)));
        assert.deepEqual(upcoming, [...names.keys()].filter(id => progress.has(id) && !ids.includes(id)));
        for (const id of ids) seenEarned.add(id);
        for (const id of upcoming) seenAhead.add(id);

        const expected = [];
        for (const level of [3, 2, 1]) {
          for (const id of priority) {
            const badge = badges.find(b => b.id === id);
            if (badge && (badge.tier || 1) === level) expected.push({ id, tier: badge.tier });
          }
        }
        for (let limit = 0; limit <= 12; limit++) {
          const view = shown(badges, limit);
          assert.deepEqual(view, expected.slice(0, limit));
          for (const row of view) assert.ok(!badges.includes(row));
        }
      }
    }
  }
  assert.deepEqual(seenEarned, new Set(names.keys()));
  assert.deepEqual(seenAhead, progress);
});
