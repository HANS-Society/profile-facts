import test from 'node:test';
import assert from 'node:assert/strict';
import { ahead, earned, shown } from '../../src/badges.js';

const NONE = { tasks: 0, findings: 0, reports: 0, streak: 0, roles: { build: 0, attack: 0, verify: 0, fix: 0 },
  grades: [], factoryRank: null, societyRank: null, hubRank: null, pioneer: null };
const facts = (more = {}) => ({ ...NONE, ...more, roles: { ...NONE.roles, ...more.roles } });
const EXAMPLE = facts({ tasks: 12, findings: 3, reports: 0, streak: 8, roles: { build: 9, attack: 3 },
  grades: [92, 99], factoryRank: 2, societyRank: 14, pioneer: 41 });
const tierOf = (answer, id) => answer.find((badge) => badge.id === id)?.tier;

test('N1 to N3: earned, the example of section 5.2', () => {
  assert.deepEqual(earned(EXAMPLE), [
    { id: 'first-task', name: 'First task', tier: 0, next: null },
    { id: 'first-bug', name: 'First bug', tier: 0, next: null },
    { id: 'top-marks', name: 'Top marks', tier: 2, next: null },
    { id: 'builder', name: 'Builder', tier: 1, next: { tier: 2, need: 50, have: 12 } },
    { id: 'on-a-roll', name: 'On a roll', tier: 1, next: { tier: 2, need: 30, have: 8 } },
    { id: 'pioneer', name: 'Pioneer', tier: 0, next: null },
    { id: 'factory-top-3', name: 'Factory top 3', tier: 2, next: null },
  ]);
});

test('P1: ahead, the example of section 5.2', () => {
  assert.deepEqual(ahead(EXAMPLE), [
    { id: 'bug-hunter', name: 'Bug hunter', tier: 1, need: 5, have: 3 },
    { id: 'all-rounder', name: 'All-rounder', tier: 0, need: 3, have: 2 },
    { id: 'guardian', name: 'Guardian', tier: 1, need: 1, have: 0 },
  ]);
});

test('N1, P1: a new member has earned nothing, and all seven are ahead', () => {
  assert.deepEqual(earned(NONE), []);
  assert.deepEqual(ahead(NONE).map((badge) => [badge.id, badge.tier, badge.need, badge.have]), [
    ['first-task', 0, 1, 0], ['first-bug', 0, 1, 0], ['builder', 1, 10, 0], ['bug-hunter', 1, 5, 0],
    ['all-rounder', 0, 3, 0], ['guardian', 1, 1, 0], ['on-a-roll', 1, 7, 0],
  ]);
});

test('N2: each tier starts at its number exactly', () => {
  const cases = [[9, undefined], [10, 1], [49, 1], [50, 2], [99, 2], [100, 3], [5000, 3]];
  for (const [tasks, tier] of cases) assert.equal(tierOf(earned(facts({ tasks })), 'builder'), tier, `${tasks} tasks`);
  assert.equal(tierOf(earned(facts({ reports: 4 })), 'guardian'), 1);
  assert.equal(tierOf(earned(facts({ reports: 5 })), 'guardian'), 2);
  assert.equal(tierOf(earned(facts({ streak: 30 })), 'on-a-roll'), 2);
  assert.equal(tierOf(earned(facts({ findings: 25 })), 'bug-hunter'), 2);
});

test('N2: top marks counts the best grade', () => {
  const cases = [[[], undefined], [[96], undefined], [[97], 1], [[98, 12], 1], [[99], 2], [[50, 100, 97], 3]];
  for (const [grades, tier] of cases) {
    assert.equal(tierOf(earned(facts({ grades })), 'top-marks'), tier, JSON.stringify(grades));
  }
});

test('N2: places: first place is tier 3, third place tier 1, fourth place nothing', () => {
  const answer = earned(facts({ factoryRank: 3, societyRank: 1, hubRank: 2 }));
  assert.deepEqual(answer.map((badge) => [badge.id, badge.tier]),
    [['factory-top-3', 1], ['society-top-3', 3], ['hub-voice', 2]]);
  assert.deepEqual(earned(facts({ factoryRank: 4, societyRank: 100, hubRank: 1000 })), []);
});

test('N2: pioneer up to 100; all-rounder needs build, attack and verify', () => {
  assert.equal(tierOf(earned(facts({ pioneer: 100 })), 'pioneer'), 0);
  assert.equal(tierOf(earned(facts({ pioneer: 101 })), 'pioneer'), undefined);
  assert.equal(tierOf(earned(facts({ roles: { build: 1, attack: 1, verify: 1 } })), 'all-rounder'), 0);
  const fixOnly = facts({ roles: { build: 1, attack: 1, fix: 4 } });
  assert.equal(tierOf(earned(fixOnly), 'all-rounder'), undefined);
  assert.deepEqual(ahead(fixOnly).find((badge) => badge.id === 'all-rounder').have, 2);
});

test('N3: next below tier 3 only', () => {
  const answer = earned(facts({ tasks: 100, reports: 19, findings: 99, streak: 365 }));
  const next = Object.fromEntries(answer.map((badge) => [badge.id, badge.next]));
  assert.equal(next.builder, null);
  assert.deepEqual(next.guardian, { tier: 3, need: 20, have: 19 });
  assert.deepEqual(next['bug-hunter'], { tier: 3, need: 100, have: 99 });
  assert.equal(next['on-a-roll'], null);
});

test('K3, K4: the example of section 5.3', () => {
  assert.deepEqual(shown(earned(EXAMPLE)), [{ id: 'factory-top-3', tier: 2 }, { id: 'top-marks', tier: 2 }]);
  assert.deepEqual(shown(earned(EXAMPLE), 12).map((badge) => badge.id), ['factory-top-3', 'top-marks', 'builder',
    'on-a-roll', 'pioneer', 'first-bug', 'first-task']);
});

test('K3: the higher tier first; a badge without tiers counts as tier 1', () => {
  const badges = [{ id: 'first-task', tier: 0 }, { id: 'builder', tier: 1 }, { id: 'guardian', tier: 3 },
    { id: 'all-rounder', tier: 0 }, { id: 'hub-voice', tier: 1, name: 'ignored' }];
  assert.deepEqual(shown(badges, 5), [{ id: 'guardian', tier: 3 }, { id: 'hub-voice', tier: 1 },
    { id: 'builder', tier: 1 }, { id: 'all-rounder', tier: 0 }, { id: 'first-task', tier: 0 }]);
  assert.deepEqual(shown(badges, 0), []);
  assert.deepEqual(shown([]), []);
});

test('K1, K2: the wrong kind of argument', () => {
  assert.throws(() => shown('builder'), TypeError);
  assert.throws(() => shown([], '2'), TypeError);
  assert.throws(() => shown([{ id: 'builder', tier: '1' }]), TypeError);
  assert.throws(() => shown([{ id: 'helper', tier: 1 }]), RangeError);
  assert.throws(() => shown([{ id: 'builder', tier: 0 }]), RangeError);
  assert.throws(() => shown([{ id: 'pioneer', tier: 1 }]), RangeError);
  assert.throws(() => shown([{ id: 'builder', tier: 1 }, { id: 'builder', tier: 2 }]), RangeError);
  assert.throws(() => shown([], 13), RangeError);
  assert.throws(() => shown([], 1.5), RangeError);
});

test('F2, F3: the wrong kind of facts', () => {
  for (const fn of [earned, ahead]) {
    assert.throws(() => fn(null), TypeError);
    assert.throws(() => fn(facts({ tasks: '3' })), TypeError);
    assert.throws(() => fn({ ...NONE, roles: [] }), TypeError);
    assert.throws(() => fn(facts({ grades: ['97'] })), TypeError);
    assert.throws(() => fn(facts({ hubRank: '1' })), TypeError);
    assert.throws(() => fn(facts({ streak: -1 })), RangeError);
    assert.throws(() => fn(facts({ grades: [101] })), RangeError);
    assert.throws(() => fn(facts({ pioneer: 0 })), RangeError);
  }
});

test('B1, B2: type rules before range rules; the arguments are left as they were', () => {
  assert.throws(() => earned(facts({ tasks: -1, pioneer: '1' })), TypeError);
  assert.throws(() => shown([{ id: 'nope', tier: 1 }, 5]), TypeError);
  const frozen = Object.freeze({ ...EXAMPLE, roles: Object.freeze({ ...EXAMPLE.roles }),
    grades: Object.freeze([...EXAMPLE.grades]) });
  assert.equal(earned(frozen).length, 7);
  assert.equal(ahead(frozen).length, 3);
});
