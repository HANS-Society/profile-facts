import assert from 'node:assert/strict';
import test from 'node:test';
import { byDay } from '../../../src/feed.js';

test('one millisecond across a non-leap century midnight advances the calendar headings', () => {
  const item = (id, at) => ({ id, at });
  const items = [
    item('six', '2100-02-22T23:59:59.999Z'), item('last', '2100-02-28T23:59:59.999Z'),
    item('next', '2100-03-01T00:00:00.000Z'), item('prev', '2100-02-27T23:59:59.999Z'),
    item('epoch', '1970-01-01T00:00:00.000Z'), item('end', '9999-12-31T23:59:59.999Z'),
  ];
  const groups = now => byDay(items, now).map(({ title, items: members }) => [title, members.map(row => row.id)]);
  assert.deepEqual(groups('2100-02-28T23:59:59.999Z'), [
    ['Today', ['last', 'next', 'end']], ['Yesterday', ['prev']], ['This week', ['six']], ['Earlier', ['epoch']],
  ]);
  assert.deepEqual(groups('2100-03-01T00:00:00.000Z'), [
    ['Today', ['next', 'end']], ['Yesterday', ['last']], ['This week', ['prev']], ['Earlier', ['six', 'epoch']],
  ]);
});

test('grouping retains every occurrence even when item IDs and timestamps repeat', () => {
  const now = '2026-01-01T00:00:00.000Z';
  const a = { id: 'same', at: now, line: 'first' };
  const b = { id: 'same', at: now, line: 'second' };
  const old = { id: 'same', at: '2025-12-24T23:59:59.999Z' };
  const sections = byDay([old, b, a, old, a], now);
  assert.deepEqual(sections.map(section => section.title), ['Today', 'Earlier']);
  assert.deepEqual(sections.map(section => section.items.length), [3, 2]);
  const expected = [b, a, a, old, old];
  const grouped = sections.flatMap(section => section.items);
  for (const [index, item] of expected.entries()) assert.equal(grouped[index], item);
});

test('all item types are checked before validating any date, including the reference date', () => {
  const invalidLeap = '2100-02-29T00:00:00.000Z';
  const invalidItem = { at: invalidLeap };
  for (const bad of [[], { at: null }, { at: undefined }]) {
    assert.throws(() => byDay([invalidItem, bad], invalidLeap), TypeError);
  }
  const validNow = '2100-03-01T00:00:00.000Z';
  assert.throws(() => byDay([invalidItem], validNow), RangeError);
  assert.throws(() => byDay([], invalidLeap), RangeError);
});
