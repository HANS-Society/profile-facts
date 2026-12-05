import assert from 'node:assert/strict';
import test from 'node:test';
import { agentOfChoice, standing } from '../../../src/agents.js';
import { earned, shown } from '../../../src/badges.js';

test('T5: toggling acceptance counts each usable declaration once, even when aliases collide', () => {
  const models = [' A.1 ', 'a-1', 'B', '...!', null, 'X'.repeat(41), 'a\nb', '\tB\t'];
  const usable = [true, true, true, false, false, false, false, true];
  const otherStates = ['Accepted', 'accepted ', 'pending', 'open'];
  for (let mask = 0; mask < 2 ** models.length; mask++) {
    const tasks = models.map((model, index) => ({
      model, at: '2000-02-29T23:59:59.999Z',
      status: mask & (1 << index) ? 'accepted' : otherStates[index % otherStates.length],
    }));
    const accepted = tasks.filter(task => task.status === 'accepted').length;
    const eligible = tasks.filter((task, index) => task.status === 'accepted' && usable[index]).length;
    const choice = agentOfChoice(tasks);
    assert.equal(choice.total, eligible, 'acceptance mask ' + mask);
    assert.ok(choice.total <= accepted);
    assert.equal((choice.first?.tasks ?? 0) + (choice.second?.tasks ?? 0), eligible);
  }
});

test('shared and skipped leaderboard places map to badge tiers and passport display order', () => {
  const names = ['ada', 'bob', 'cyy', 'dee'];
  const board = totals => totals.map((total, index) => ({ who: names[index], total }));
  const factory = board([9, 9, 8, 7]);
  const society = board([8, 7, 7, 6]);
  const hub = board([5, 9, 7, 7]);
  const noContributions = {
    tasks: 0, findings: 0, reports: 0, grades: [], roles: { build: 0, verify: 0, attack: 0, fix: 0 },
    pioneer: null, streak: 0,
  };
  const cases = [
    ['ada', [['society-top-3', 3], ['factory-top-3', 3]]],
    ['bob', [['factory-top-3', 3], ['hub-voice', 3], ['society-top-3', 2]]],
    ['cyy', [['society-top-3', 2], ['hub-voice', 2], ['factory-top-3', 1]]],
    ['dee', [['hub-voice', 2]]],
    ['absent', []],
  ];
  for (const [who, expected] of cases) {
    const place = rows => standing(rows, who)?.rank ?? null;
    const badges = earned({
      ...noContributions, factoryRank: place(factory), societyRank: place(society), hubRank: place(hub),
    });
    assert.equal(badges.length, expected.length);
    assert.deepEqual(shown(badges, 12), expected.map(([id, tier]) => ({ id, tier })), who);
  }
});
