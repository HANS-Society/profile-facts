import assert from 'node:assert/strict';
import test from 'node:test';
import { earned, ahead } from '../../../src/badges.js';

const blank = {
  tasks: 0, findings: 0, reports: 0, streak: 0, roles: { build: 0, attack: 0, verify: 0, fix: 0 },
  grades: [], factoryRank: null, societyRank: null, hubRank: null, pioneer: null,
};

test('overlapping progress badges move independently and retain catalog order', () => {
  // Each field visits every count from 0 to 106. Different offsets keep the thresholds from moving together.
  for (let i = 0; i < 107; i++) {
    const facts = { ...blank, tasks: i, findings: (i + 13) % 107, reports: (i + 27) % 107, streak: (i + 59) % 107 };
    const goals = [
      ['first-task', 'First task', facts.tasks, [1]], ['first-bug', 'First bug', facts.findings, [1]],
      ['builder', 'Builder', facts.tasks, [10, 50, 100]], ['bug-hunter', 'Bug hunter', facts.findings, [5, 25, 100]],
      ['all-rounder', 'All-rounder', 0, [3]], ['guardian', 'Guardian', facts.reports, [1, 5, 20]],
      ['on-a-roll', 'On a roll', facts.streak, [7, 30, 100]],
    ];
    const owned = [];
    const pending = [];
    for (const [id, name, have, targets] of goals) {
      const nextIndex = targets.findIndex(target => target > have);
      if (nextIndex === 0) {
        pending.push({ id, name, tier: targets.length === 1 ? 0 : 1, need: targets[0], have });
      } else {
        const reached = nextIndex === -1 ? targets.length : nextIndex;
        const tier = targets.length === 1 ? 0 : reached;
        const next = nextIndex === -1 ? null : { tier: tier + 1, need: targets[nextIndex], have };
        owned.push({ id, name, tier, next });
      }
    }
    assert.deepEqual(earned(facts), owned, 'earned at offset ' + i);
    assert.deepEqual(ahead(facts), pending, 'ahead at offset ' + i);
  }
});

test('all eight role combinations count distinct qualifying roles with any fix count', () => {
  for (let mask = 0; mask < 8; mask++) {
    const selected = [1, 2, 4].filter(bit => (mask & bit) !== 0).length;
    for (const fix of [0, Number.MAX_SAFE_INTEGER]) {
      const roles = { build: (mask & 1) * 5, attack: (mask & 2) * 3, verify: (mask & 4) * 2, fix };
      const facts = { ...blank, roles, grades: [99, 100, 0], pioneer: 100, hubRank: 2 };
      const ids = selected === 3 ? ['top-marks', 'all-rounder', 'pioneer', 'hub-voice']
        : ['top-marks', 'pioneer', 'hub-voice'];
      assert.deepEqual(earned(facts).map(badge => badge.id), ids);
      const progress = ahead(facts).filter(badge => badge.id === 'all-rounder');
      assert.deepEqual(progress, selected === 3 ? [] : [
        { id: 'all-rounder', name: 'All-rounder', tier: 0, need: 3, have: selected },
      ]);
    }
  }
});

test('three independent podiums award reversed tiers and never promise progress', () => {
  const places = [null, 1, 2, 3, 4, Number.MAX_SAFE_INTEGER];
  const rewards = [
    ['factoryRank', 'factory-top-3', 'Factory top 3'],
    ['societyRank', 'society-top-3', 'Society top 3'],
    ['hubRank', 'hub-voice', 'Hub voice'],
  ];
  const tiers = new Map([[1, 3], [2, 2], [3, 1]]);
  const baseline = ahead(blank);
  for (const factoryRank of places) {
    for (const societyRank of places) {
      for (const hubRank of places) {
        const facts = { ...blank, factoryRank, societyRank, hubRank };
        const expected = rewards.filter(([field]) => tiers.has(facts[field]))
          .map(([field, id, name]) => ({ id, name, tier: tiers.get(facts[field]), next: null }));
        assert.deepEqual(earned(facts), expected);
        assert.deepEqual(ahead(facts), baseline);
      }
    }
  }
});
