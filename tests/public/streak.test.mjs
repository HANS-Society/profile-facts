import test from 'node:test';
import assert from 'node:assert/strict';
import { heat, streak } from '../../src/streak.js';

const TODAY = '2026-12-04';

test('R2: the examples of section 4.1', () => {
  assert.deepEqual(streak([], TODAY), { current: 0, longest: 0, active: false, last: null });
  assert.deepEqual(streak(['2026-12-04', '2026-12-03', '2026-12-03'], TODAY),
    { current: 2, longest: 2, active: true, last: '2026-12-04' });
  assert.deepEqual(streak(['2026-12-03', '2026-12-02'], TODAY),
    { current: 2, longest: 2, active: false, last: '2026-12-03' });
  assert.deepEqual(streak(['2026-12-02', '2026-11-28', '2026-11-29'], TODAY),
    { current: 0, longest: 2, active: false, last: '2026-12-02' });
  assert.deepEqual(streak(['2026-12-05'], TODAY), { current: 0, longest: 0, active: false, last: null });
});

test('R1: a run goes on across a month end, a year end and a leap day', () => {
  assert.equal(streak(['2026-11-30', '2026-12-01', '2026-12-02'], '2026-12-02').current, 3);
  assert.equal(streak(['2026-12-31', '2027-01-01'], '2027-01-01').current, 2);
  assert.equal(streak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01').longest, 3);
  assert.equal(streak(['2027-02-28', '2027-03-01'], '2027-03-01').longest, 2);
});

test('R2: the longest of several runs; a repeated day counts once', () => {
  const days = ['2026-10-01', '2026-10-02', '2026-10-03', '2026-10-03', '2026-10-03', '2026-11-01', '2026-11-02'];
  assert.deepEqual(streak(days, TODAY), { current: 0, longest: 3, active: false, last: '2026-11-02' });
});

test('R2, D3: today and the day before; days after today do not count', () => {
  assert.equal(streak(['2026-12-04'], TODAY).current, 1);
  assert.equal(streak(['2026-12-03'], TODAY).current, 1);
  assert.equal(streak(['2026-12-02'], TODAY).current, 0);
  assert.deepEqual(streak(['2026-12-03', '2026-12-05', '2026-12-06'], TODAY),
    { current: 1, longest: 1, active: false, last: '2026-12-03' });
});

test('H1 to H3: the example of section 4.2', () => {
  const days = ['2026-12-03', '2026-12-03', '2026-11-30', '2026-11-01', '2026-12-05'];
  assert.deepEqual(heat(days, TODAY, 1), {
    columns: [[
      { day: '2026-11-30', count: 1, level: 1 }, { day: '2026-12-01', count: 0, level: 0 },
      { day: '2026-12-02', count: 0, level: 0 }, { day: '2026-12-03', count: 2, level: 2 },
      { day: '2026-12-04', count: 0, level: 0 }, null, null,
    ]],
    total: 3,
    best: { day: '2026-12-03', count: 2 },
  });
});

test('H1: 12 weeks when weeks is left out, the oldest first, from Monday', () => {
  const answer = heat([], TODAY);
  assert.equal(answer.columns.length, 12);
  assert.ok(answer.columns.every((column) => column.length === 7));
  assert.equal(answer.columns[0][0].day, '2026-09-14');
  assert.equal(answer.columns[11][0].day, '2026-11-30');
  assert.deepEqual(answer.columns[11].slice(5), [null, null]);
  assert.equal(heat([], TODAY, undefined).columns.length, 12);
});

test('H1: today on a Monday, and on a Sunday', () => {
  const monday = heat([], '2026-12-07', 1).columns[0];
  assert.equal(monday[0].day, '2026-12-07');
  assert.deepEqual(monday.slice(1), [null, null, null, null, null, null]);
  const sunday = heat([], '2026-12-06', 2).columns;
  assert.deepEqual(sunday.map((column) => [column[0].day, column[6].day]),
    [['2026-11-23', '2026-11-29'], ['2026-11-30', '2026-12-06']]);
});

test('H2: levels at their edges', () => {
  const days = [];
  const counts = [0, 1, 2, 3, 4, 6, 7];
  counts.forEach((count, k) => {
    for (let i = 0; i < count; i += 1) days.push(`2026-11-${String(30 - (6 - k) - 1).padStart(2, '0')}`);
  });
  const answer = heat(days, '2026-11-29', 1);
  assert.deepEqual(answer.columns[0].map((cell) => [cell.count, cell.level]),
    [[0, 0], [1, 1], [2, 2], [3, 2], [4, 3], [6, 3], [7, 4]]);
});

test('H3: best is the earliest of the largest; null when nothing counts', () => {
  const days = ['2026-12-01', '2026-12-03', '2026-12-03', '2026-12-02', '2026-12-02', '2026-11-01'];
  const answer = heat(days, TODAY, 1);
  assert.equal(answer.total, 5);
  assert.deepEqual(answer.best, { day: '2026-12-02', count: 2 });
  assert.equal(heat(['2026-11-01', '2026-12-05'], TODAY, 1).best, null);
  assert.equal(heat(['2026-11-01', '2026-12-05'], TODAY, 1).total, 0);
});

test('D1, D2: the wrong kind of argument', () => {
  assert.throws(() => streak('2026-12-04', TODAY), TypeError);
  assert.throws(() => streak([], 20261204), TypeError);
  assert.throws(() => streak([20261204], TODAY), TypeError);
  assert.throws(() => streak([], '2026-12-4'), RangeError);
  assert.throws(() => streak(['2026-02-29'], TODAY), RangeError);
  assert.throws(() => streak(['2026-12-04T00:00:00.000Z'], TODAY), RangeError);
});

test('D1, D2: weeks', () => {
  assert.throws(() => heat([], TODAY, '12'), TypeError);
  assert.throws(() => heat([], TODAY, null), TypeError);
  assert.throws(() => heat([], TODAY, 0), RangeError);
  assert.throws(() => heat([], TODAY, 54), RangeError);
  assert.throws(() => heat([], TODAY, 2.5), RangeError);
  assert.equal(heat([], TODAY, 53).columns.length, 53);
});

test('B1, B2: the first broken rule decides; the arguments are left as they were', () => {
  assert.throws(() => streak([...Array(10001).fill(TODAY), 5], TODAY), TypeError, 'an entry type before too long');
  assert.throws(() => streak(Array(10001).fill(TODAY), TODAY), RangeError);
  assert.throws(() => heat(['x'], TODAY, 'x'), TypeError, 'weeks before the entries');
  const days = Object.freeze(['2026-12-03', '2026-12-04']);
  assert.equal(streak(days, TODAY).current, 2);
  assert.equal(heat(days, TODAY, 1).total, 2);
});
