import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activity, byDay } from '../../../src/feed.js';

const event = (id, at, amount = 1) => Object.freeze({ id, at, amount, source: 'earn', kind: 'referral' });

test('every feed prefix across four UTC headings keeps the same records as the sorted activity page', () => {
  const now = '2024-02-29T23:59:30.000Z';
  // The two March events are still Today relative to the leap-day page.
  const fixtures = [
    ['-first', '2024-03-01T00:00:30.000Z', 'Today'],
    ['A', '2024-03-01T00:00:30.000Z', 'Today'],
    ['a', '2024-02-29T23:59:30.000Z', 'Today'],
    ['prev', '2024-02-28T00:00:00.000Z', 'Yesterday'],
    ['six', '2024-02-23T00:00:00.000Z', 'This week'],
    ['seven', '2024-02-22T23:59:59.999Z', 'Earlier'],
  ];
  const events = fixtures.map(([id, at]) => event(id, at));
  events.push(event('late', '2024-03-01T00:00:30.001Z'));
  for (let start = 0; start < events.length; start += 1) {
    const order = Object.freeze([...events.slice(start), ...events.slice(0, start)].reverse());
    for (let limit = 1; limit <= fixtures.length + 1; limit += 1) {
      const { items, more } = activity(order, { now, limit });
      const expected = fixtures.slice(0, limit);
      assert.equal(more, fixtures.length - expected.length);
      assert.deepEqual(items.map(item => item.id), expected.map(([id]) => id));
      const sections = byDay(Object.freeze(items), now);
      assert.deepEqual(sections.map(s => s.title), [...new Set(expected.map(row => row[2]))]);
      const flattened = sections.flatMap(s => s.items);
      assert.equal(flattened.length, items.length);
      flattened.forEach((item, i) => assert.equal(item, items[i]));
      for (const section of sections) {
        assert.deepEqual(section.items.map(item => item.id), expected.filter(row => row[2] === section.title)
          .map(([id]) => id));
      }
    }
  }
});

test('changing which duplicate is first changes the section before the display limit is applied', () => {
  const now = '2073-01-01T12:00:00.000Z';
  const morning = event('same', '2073-01-01T10:00:00.000Z', 1);
  const future = event('same', '2073-01-01T12:01:00.000Z', 2);
  const older = event('same', '2072-12-31T23:59:59.999Z', 3);
  const invalid = event('same', '2073-01-01T12:00:01.000Z', 0);
  const anchor = event('anchor', '2072-12-25T12:00:00.000Z');
  for (const [first, heading] of [[morning, 'Today'], [future, 'Today'], [older, 'Yesterday'], [invalid, null]]) {
    const entries = [first, anchor, morning, future, older, invalid];
    const { items, more } = activity(entries, { now, limit: 1 });
    const [section] = byDay(items, now);
    assert.equal(section.title, heading ?? 'Earlier');
    assert.equal(section.items.length, 1);
    assert.equal(section.items[0], items[0]);
    assert.equal(items[0].id, heading ? 'same' : 'anchor');
    assert.equal(items[0].at, heading ? first.at : anchor.at);
    assert.equal(items[0].amount, heading ? first.amount : anchor.amount);
    assert.equal(more, heading ? 1 : 0);
  }
});
