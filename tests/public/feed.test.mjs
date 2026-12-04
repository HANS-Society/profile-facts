import test from 'node:test';
import assert from 'node:assert/strict';
import { activity, byDay } from '../../src/feed.js';

const NOW = '2026-12-04T12:00:00.000Z';
const built = (id, at, title = 'CSV rows') => ({ id, source: 'factory', kind: 'passed', role: 'build', task: 'CR-1',
  title, at });
const lines = (answer) => answer.items.map((item) => item.line);

test('E9: the example of section 3.1', () => {
  const events = [
    built('f:1', '2026-12-04T11:58:30.000Z'),
    { id: 'e:7', source: 'earn', kind: 'bounty', amount: 24892, title: 'Post on X', at: '2026-12-04T09:15:00.000Z' },
    { id: 'f:2', source: 'factory', kind: 'found', task: 'RB-1', title: 'Leaderboard ranks',
      at: '2026-12-03T20:00:00.000Z' },
    { id: 'f:3', source: 'factory', kind: 'claimed', amount: 97000, title: 'Tiny text tools',
      at: '2026-11-28T08:00:00.000Z' },
    { id: 'e:8', source: 'earn', kind: 'referral', amount: 1000, at: '2025-12-20T08:00:00.000Z' },
    { id: 'x:1', source: 'hub', kind: 'post', at: '2026-12-04T11:00:00.000Z' },
  ];
  assert.deepEqual(activity(events, { now: NOW, limit: 4 }), {
    items: [
      { id: 'f:1', at: '2026-12-04T11:58:30.000Z', area: 'Factory', line: 'Built CR-1 in CSV rows', amount: null,
        ago: '1 min ago' },
      { id: 'e:7', at: '2026-12-04T09:15:00.000Z', area: 'Earn', line: 'Earned 24,892 UBAI for Post on X',
        amount: 24892, ago: '2 h ago' },
      { id: 'f:2', at: '2026-12-03T20:00:00.000Z', area: 'Factory', line: 'Found a bug in RB-1 of Leaderboard ranks',
        amount: null, ago: '16 h ago' },
      { id: 'f:3', at: '2026-11-28T08:00:00.000Z', area: 'Factory', line: 'Claimed 97,000 UBAI from Tiny text tools',
        amount: 97000, ago: '6 d ago' },
    ],
    more: 1,
  });
});

test('E7: one event of each row', () => {
  const at = '2026-12-04T10:00:00.000Z';
  const events = [
    { id: 'a1', source: 'factory', kind: 'passed', role: 'attack', task: 'PF-A1', title: 'Profile facts', at },
    { id: 'a2', source: 'factory', kind: 'passed', role: 'verify', task: 'PF-V1', title: 'Profile facts', at },
    { id: 'a3', source: 'factory', kind: 'passed', role: 'fix', task: 'PF-F1', title: 'Profile facts', at },
    { id: 'a4', source: 'earn', kind: 'referral', amount: 5, title: 7, at },
  ];
  assert.deepEqual(lines(activity(events, { now: NOW })), ['Attacked PF-A1 in Profile facts',
    'Verified PF-V1 in Profile facts', 'Fixed PF-F1 in Profile facts', 'Earned 5 UBAI as a referral bonus']);
  assert.deepEqual(activity(events, { now: NOW }).items.map((item) => [item.area, item.amount]),
    [['Factory', null], ['Factory', null], ['Factory', null], ['Earn', 5]]);
});

test('E7: an event that fits no row is left out, never an error', () => {
  const at = '2026-12-04T10:00:00.000Z';
  const events = [
    { id: 'n1', source: 'hub', kind: 'passed', role: 'build', task: 'CR-1', title: 'x', at },
    { id: 'n2', source: 'factory', kind: 'passed', role: 'Build', task: 'CR-1', title: 'x', at },
    { id: 'n3', source: 'factory', kind: 'found', task: 'cr-1', title: 'x', at },
    { id: 'n4', source: 'factory', kind: 'claimed', amount: 0, title: 'x', at },
    { id: 'n5', source: 'earn', kind: 'bounty', amount: 1.5, title: 'x', at },
    { id: 'n6', source: 'earn', kind: 'bounty', amount: 10, title: ' \u200b ', at },
    { id: 'n7', source: 'earn', kind: 'bounty', amount: 10, at },
    { id: 'n8', at },
  ];
  assert.deepEqual(activity(events, { now: NOW }), { items: [], more: 0 });
});

test('E7: amounts with a comma between groups of three digits', () => {
  const at = '2026-12-04T10:00:00.000Z';
  const pay = (id, amount) => ({ id, source: 'earn', kind: 'referral', amount, at });
  const answer = activity([pay('p1', 950), pay('p2', 1000), pay('p3', 1000000), pay('p4', 123456789)], { now: NOW });
  assert.deepEqual(lines(answer), ['Earned 950 UBAI as a referral bonus', 'Earned 1,000 UBAI as a referral bonus',
    'Earned 1,000,000 UBAI as a referral bonus', 'Earned 123,456,789 UBAI as a referral bonus']);
});

test('E7: titles are cleaned in order', () => {
  const at = '2026-12-04T10:00:00.000Z';
  const events = [built('c1', at, 'a\tb'), built('c2', at, ' CSV\u00a0\u00a0rows '), built('c3', at, 'x\u200by'),
    built('c4', at, 'line\none'), built('c5', at, 'a \u200b b')];
  assert.deepEqual(lines(activity(events, { now: NOW })), ['Built CR-1 in a b', 'Built CR-1 in CSV rows',
    'Built CR-1 in xy', 'Built CR-1 in line one', 'Built CR-1 in a b']);
});

test('E7: a title longer than 60 code points is cut to 59 and an ellipsis', () => {
  const at = '2026-12-04T10:00:00.000Z';
  const events = [built('l1', at, 'a'.repeat(60)), built('l2', at, 'b'.repeat(61)),
    built('l3', at, '\u{1F600}'.repeat(61))];
  assert.deepEqual(lines(activity(events, { now: NOW })), [`Built CR-1 in ${'a'.repeat(60)}`,
    `Built CR-1 in ${'b'.repeat(59)}\u2026`, `Built CR-1 in ${'\u{1F600}'.repeat(59)}\u2026`]);
});

test('E5: the same id twice: only the first is read', () => {
  const events = [built('d1', '2026-12-04T10:00:00.000Z', 'first'), built('d1', '2026-12-04T11:00:00.000Z', 'second'),
    { id: 'd2', source: 'hub', at: '2026-12-04T10:00:00.000Z' }, built('d2', '2026-12-04T09:00:00.000Z')];
  assert.deepEqual(lines(activity(events, { now: NOW })), ['Built CR-1 in first']);
});

test('E6: up to 60 seconds after now counts as now; later is left out', () => {
  const events = [built('w1', '2026-12-04T12:01:00.000Z'), built('w2', '2026-12-04T12:01:00.001Z')];
  const answer = activity(events, { now: NOW });
  assert.deepEqual(answer.items.map((item) => [item.id, item.at, item.ago]),
    [['w1', '2026-12-04T12:01:00.000Z', 'just now']]);
});

test('E8, E9: the latest first, equal times by id; limit and more', () => {
  const at = '2026-12-04T10:00:00.000Z';
  const events = [built('b', at), built('B', at), built('a', '2026-12-04T09:00:00.000Z'), built('c', at)];
  assert.deepEqual(activity(events, { now: NOW, limit: 3 }).items.map((item) => item.id), ['B', 'b', 'c']);
  assert.equal(activity(events, { now: NOW, limit: 3 }).more, 1);
  const many = Array.from({ length: 25 }, (_, k) => built(`m${k}`, at));
  assert.equal(activity(many, { now: NOW }).items.length, 20);
  assert.equal(activity(many, { now: NOW }).more, 5);
});

test('E10: ago at its edges', () => {
  const cases = [['2026-12-04T11:59:00.001Z', 'just now'], ['2026-12-04T11:59:00.000Z', '1 min ago'],
    ['2026-12-04T11:00:00.001Z', '59 min ago'], ['2026-12-04T11:00:00.000Z', '1 h ago'],
    ['2026-12-03T12:00:00.001Z', '23 h ago'], ['2026-12-03T12:00:00.000Z', '1 d ago'],
    ['2026-11-27T12:00:00.001Z', '6 d ago'], ['2026-11-27T12:00:00.000Z', '27 Nov'],
    ['2026-01-01T00:00:00.000Z', '1 Jan'], ['2025-12-31T23:59:59.999Z', '31 Dec 2025']];
  const events = cases.map(([at], k) => built(`t${k}`, at));
  const answer = activity(events, { now: NOW, limit: 100 });
  assert.deepEqual(answer.items.map((item) => [item.at, item.ago]), cases);
});

test('E1 to E4: the wrong kind of argument', () => {
  assert.throws(() => activity({}, { now: NOW }), TypeError);
  assert.throws(() => activity([], NOW), TypeError);
  assert.throws(() => activity([], { now: Date.parse(NOW) }), TypeError);
  assert.throws(() => activity([], { now: NOW, limit: '5' }), TypeError);
  assert.throws(() => activity([], { now: '2026-12-04T12:00:00Z' }), RangeError);
  assert.throws(() => activity([], { now: NOW, limit: 0 }), RangeError);
  assert.throws(() => activity([], { now: NOW, limit: 101 }), RangeError);
  assert.throws(() => activity([{ id: 1, at: NOW }], { now: NOW }), TypeError);
  assert.throws(() => activity([{ id: 'a b', at: NOW }], { now: NOW }), RangeError);
  assert.throws(() => activity([{ id: 'ab', at: '2026-12-04' }], { now: NOW }), RangeError);
});

test('Y3, Y4: sections by UTC day, items in their order', () => {
  const item = (id, at) => ({ id, at });
  const items = [item('n', '2026-12-05T00:00:30.000Z'), item('t', '2026-12-04T00:00:00.000Z'),
    item('y', '2026-12-03T23:59:59.999Z'), item('w2', '2026-12-02T08:00:00.000Z'),
    item('w6', '2026-11-28T00:00:00.000Z'), item('e', '2026-11-27T23:59:59.999Z')];
  const answer = byDay(items, '2026-12-04T00:01:00.000Z');
  assert.deepEqual(answer.map((section) => [section.title, section.items.map((x) => x.id)]),
    [['Today', ['n', 't']], ['Yesterday', ['y']], ['This week', ['w2', 'w6']], ['Earlier', ['e']]]);
});

test('Y4, Y5: empty sections are left out; the items are the records given', () => {
  const items = [{ at: '2026-12-01T10:00:00.000Z', line: 'x' }, { at: '2026-12-01T09:00:00.000Z' }];
  const answer = byDay(items, NOW);
  assert.deepEqual(answer.map((section) => section.title), ['This week']);
  assert.equal(answer[0].items[0], items[0]);
  assert.equal(answer[0].items[1], items[1]);
  assert.notEqual(answer[0].items, items);
  assert.deepEqual(byDay([], NOW), []);
});

test('Y1, Y2: the wrong kind of argument', () => {
  assert.throws(() => byDay('x', NOW), TypeError);
  assert.throws(() => byDay([], 5), TypeError);
  assert.throws(() => byDay([{ at: 5 }], NOW), TypeError);
  assert.throws(() => byDay([], '2026-12-04'), RangeError);
  assert.throws(() => byDay([{ at: '2026-13-01T00:00:00.000Z' }], NOW), RangeError);
});
