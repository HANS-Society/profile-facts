import assert from 'node:assert/strict';
import test from 'node:test';
import { ahead, earned, shown } from '../../../src/badges.js';

const base = {
  tasks: 0, findings: 0, reports: 0, streak: 0, roles: { build: 0, attack: 0, verify: 0, fix: 0 },
  grades: [], factoryRank: null, societyRank: null, hubRank: null, pioneer: null,
};

test('every count and place enforces its own numeric domain, also when a badge would not be earned', () => {
  const fields = ['tasks', 'findings', 'reports', 'streak', 'build', 'attack', 'verify', 'fix',
    'factoryRank', 'societyRank', 'hubRank', 'pioneer'];
  for (const fn of [earned, ahead]) {
    for (const field of fields) {
      const input = value => Object.hasOwn(base.roles, field)
        ? { ...base, roles: { ...base.roles, [field]: value } }
        : { ...base, [field]: value };
      const isPlace = base[field] === null;
      for (const value of [NaN, -Infinity, Infinity, 1.5, -1, Number.MAX_SAFE_INTEGER + 1]) {
        assert.throws(() => fn(input(value)), RangeError, field);
      }
      for (const value of [undefined, false, '1']) assert.throws(() => fn(input(value)), TypeError, field);
      assert.doesNotThrow(() => fn(input(Number.MAX_SAFE_INTEGER)), field);
      if (isPlace) {
        assert.throws(() => fn(input(-0)), RangeError, field);
        assert.doesNotThrow(() => fn(input(null)), field);
      } else {
        assert.doesNotThrow(() => fn(input(-0)), field);
        assert.throws(() => fn(input(null)), TypeError, field);
      }
    }
  }
});

test('any malformed place wins over every earlier numeric range error', () => {
  const invalid = { ...base, findings: -1, roles: { ...base.roles, fix: 1.5 }, grades: Array(10_001).fill(101) };
  for (const fn of [ahead, earned]) {
    assert.throws(() => fn(invalid), RangeError);
    for (const field of ['factoryRank', 'societyRank', 'hubRank', 'pioneer']) {
      assert.throws(() => fn({ ...invalid, [field]: undefined }), TypeError, field);
    }
  }
});

test('each badge rejects tiers outside its catalog even beyond the visible limit', () => {
  const plain = ['first-task', 'first-bug', 'all-rounder', 'pioneer'];
  const tiered = ['top-marks', 'builder', 'bug-hunter', 'guardian', 'on-a-roll', 'factory-top-3',
    'society-top-3', 'hub-voice'];
  for (const id of [...plain, ...tiered]) {
    for (const tier of [...(plain.includes(id) ? [1, 2, 3] : [0]), NaN, Infinity, -1, 1.5, 4]) {
      assert.throws(() => shown([{ id, tier }], 0), RangeError, id);
      assert.throws(() => shown([{ id, tier }, { id, tier: null }], 0), TypeError, id);
    }
  }
});
