import assert from 'node:assert/strict';
import test from 'node:test';
import { agentOfChoice } from '../../../src/agents.js';

const epoch = '1970-01-01T00:00:00.000Z';
const latest = '9999-12-31T23:59:59.999Z';
const task = (model, at = epoch, status = 'accepted') => ({ model, at, status });

test('every ASCII code unit has the specified effect on a name and its grouping key', () => {
  const lettersAndDigits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let code = 0; code <= 127; code += 1) {
    const char = String.fromCharCode(code);
    const result = agentOfChoice([task('A' + char + '1')]);
    if (code !== 9 && (code < 32 || code > 126)) {
      assert.deepEqual(result, { total: 0, agents: 0, first: null, second: null }, 'ASCII ' + code);
      continue;
    }
    const name = 'A' + (code === 9 ? ' ' : char) + '1';
    const key = 'a' + (lettersAndDigits.includes(char) ? char.toLowerCase() : '-') + '1';
    assert.deepEqual(result, { total: 1, agents: 1, first: { name, key, tasks: 1, percent: 100 }, second: null });
  }
});

test('the 40-character limit applies after whitespace cleanup and before punctuation removal', () => {
  const prefix = 'X'.repeat(38);
  const accepted = prefix + ' Y';
  const padded = '\t ' + prefix + '\t'.repeat(100) + 'Y  ';
  const result = agentOfChoice([task(padded), task(accepted), task(accepted + '!'), task('!' + accepted)]);
  assert.deepEqual(result, {
    total: 2, agents: 1,
    first: { key: prefix.toLowerCase() + '-y', name: accepted, tasks: 2, percent: 100 }, second: null,
  });
});

test('agent recency includes every spelling while spelling ties use code units at equal timestamps', () => {
  const middle = '2000-02-29T23:59:59.999Z';
  const beforeLatest = '9999-12-31T23:59:59.998Z';
  const tasks = [
    task('Z.1', epoch), task('Z.1', middle), task('z-1', latest),
    task('A@2', middle), task('a-2', beforeLatest), task('A.2', beforeLatest),
    task('C', middle), task('C', middle), task('C', middle), task('C', latest, 'pending'),
  ];
  const expected = {
    total: 9, agents: 3, first: { key: 'z-1', name: 'Z.1', tasks: 3, percent: 33 },
    second: { key: 'a-2', name: 'A.2', tasks: 3, percent: 33 },
  };
  for (const order of [tasks, [...tasks].reverse(), [...tasks.slice(4), ...tasks.slice(0, 4)]]) {
    assert.deepEqual(agentOfChoice(order), expected);
  }
});

test('an uncounted entry must have a real UTC instant, but shape errors in later entries take priority', () => {
  const invalid = task(null, '2100-02-29T00:00:00.000Z', 'open');
  assert.throws(() => agentOfChoice([invalid]), RangeError);
  assert.throws(() => agentOfChoice([invalid, { status: 'open', at: epoch }]), TypeError);
  assert.doesNotThrow(() => agentOfChoice([task(null, '2000-02-29T00:00:00.000Z', 'open')]));
});
