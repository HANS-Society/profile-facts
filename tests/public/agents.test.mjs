import test from 'node:test';
import assert from 'node:assert/strict';
import { agentOfChoice, standing } from '../../src/agents.js';

const task = (model, at, status = 'accepted') => ({ status, model, at });
const t = (day, hour = 12) => `2026-${day}T${String(hour).padStart(2, '0')}:00:00.000Z`;

test('G10: the example of section 2.1', () => {
  const tasks = [
    task('Claude Fable 5.2', '2026-12-01T10:00:00.000Z'),
    task('claude-fable-5-2', '2026-12-03T09:00:00.000Z'),
    task(' Claude\tFable  5.2 ', '2026-11-20T08:00:00.000Z'),
    task('GPT-6', '2026-12-02T12:00:00.000Z'),
    task('GPT-6', '2026-12-04T12:00:00.000Z', 'open'),
    task(null, '2026-12-04T11:00:00.000Z'),
  ];
  assert.deepEqual(agentOfChoice(tasks), {
    total: 4,
    agents: 2,
    first: { key: 'claude-fable-5-2', name: 'Claude Fable 5.2', tasks: 3, percent: 75 },
    second: { key: 'gpt-6', name: 'GPT-6', tasks: 1, percent: 25 },
  });
});

test('G5: only accepted tasks with a model count', () => {
  const tasks = [task('Codex', t('12-01')), task('Codex', t('12-02'), 'Accepted'), task('Codex', t('12-03'), 'merged'),
    task(null, t('12-04'))];
  assert.deepEqual(agentOfChoice(tasks), {
    total: 1, agents: 1, first: { key: 'codex', name: 'Codex', tasks: 1, percent: 100 }, second: null,
  });
  assert.deepEqual(agentOfChoice([]), { total: 0, agents: 0, first: null, second: null });
});

test('G6: spaces and tabs are cleaned; some models have no cleaned name', () => {
  const answer = agentOfChoice([task('  Gemini \t 3\t\tPro ', t('12-01'))]);
  assert.deepEqual(answer.first, { key: 'gemini-3-pro', name: 'Gemini 3 Pro', tasks: 1, percent: 100 });
  for (const model of ['', '   ', '\t', 'Claude\nFable', 'Clau\u00e9de', 'x'.repeat(41)]) {
    assert.deepEqual(agentOfChoice([task(model, t('12-01'))]).total, 0, JSON.stringify(model));
  }
  assert.equal(agentOfChoice([task(` ${'y'.repeat(40)} `, t('12-01'))]).total, 1, '40 characters once cleaned');
});

test('G7: one key, one agent; an empty key does not count', () => {
  const tasks = [task('Claude Fable 5.2', t('12-01')), task('claude-fable-5-2', t('12-02')),
    task('CLAUDE_FABLE_5.2', t('12-03')), task('...', t('12-04')), task('-- --', t('12-05'))];
  const answer = agentOfChoice(tasks);
  assert.equal(answer.total, 3);
  assert.equal(answer.agents, 1);
  assert.equal(answer.first.key, 'claude-fable-5-2');
});

test('G8: the name is the spelling most used, then the one used last, then the smaller', () => {
  const most = [task('gpt-6', t('12-05')), task('GPT-6', t('12-01')), task('GPT-6', t('12-02'))];
  assert.equal(agentOfChoice(most).first.name, 'GPT-6');
  const later = [task('gpt 6', t('12-02')), task('GPT 6', t('12-03'))];
  assert.equal(agentOfChoice(later).first.name, 'GPT 6');
  const same = [task('gpt 6', t('12-02')), task('GPT 6', t('12-02'))];
  assert.equal(agentOfChoice(same).first.name, 'GPT 6', "'G' comes before 'g'");
});

test('G9: more tasks first, then the one used last, then the smaller key', () => {
  const tasks = [task('B', t('12-01')), task('A', t('12-02')), task('C', t('12-03')), task('C', t('12-04'))];
  const answer = agentOfChoice(tasks);
  assert.deepEqual([answer.first.key, answer.second.key], ['c', 'a']);
  const tie = agentOfChoice([task('zed', t('12-01')), task('Ada', t('12-01'))]);
  assert.deepEqual([tie.first.key, tie.second.key], ['ada', 'zed']);
});

test('G10: percent is rounded down', () => {
  const tasks = [task('A', t('12-01')), task('A', t('12-02')), task('B', t('12-03'))];
  const answer = agentOfChoice(tasks);
  assert.deepEqual([answer.first.percent, answer.second.percent], [66, 33]);
});

test('G1 to G4: the wrong kind of argument', () => {
  assert.throws(() => agentOfChoice({}), TypeError);
  assert.throws(() => agentOfChoice(Array.from({ length: 10001 }, () => task('A', t('12-01')))), RangeError);
  assert.throws(() => agentOfChoice([null]), TypeError);
  assert.throws(() => agentOfChoice([{ status: 'accepted', at: t('12-01') }]), TypeError, 'model missing');
  assert.throws(() => agentOfChoice([task(5, t('12-01'))]), TypeError);
  assert.throws(() => agentOfChoice([task('A', '2026-12-01')]), RangeError);
  assert.throws(() => agentOfChoice([task('A', '2026-02-29T12:00:00.000Z')]), RangeError);
});

test('B1, B2: the first broken rule decides; the arguments are left as they were', () => {
  assert.throws(() => agentOfChoice([task('A', 'soon'), { status: 1 }]), TypeError, 'G3 for every entry before G4');
  const tasks = Object.freeze([Object.freeze(task('A', t('12-01')))]);
  assert.equal(agentOfChoice(tasks).total, 1);
});

const board = [{ who: 'ann', total: 900 }, { who: 'bob', total: 700 }, { who: 'cal', total: 700 },
  { who: 'cyd', total: 700 }, { who: 'dee', total: 650 }, { who: 'eve', total: 100 }, { who: 'fox', total: 50 },
  { who: 'gus', total: 0 }];

test('S8: the example of section 2.2', () => {
  assert.deepEqual(standing(board, 'ann'), { rank: 1, of: 8, tied: 0, top3: true, percent: 13, ahead: null });
  assert.deepEqual(standing(board, 'bob'),
    { rank: 2, of: 8, tied: 2, top3: true, percent: 25, ahead: { who: 'ann', gap: 200 } });
  assert.deepEqual(standing(board, 'dee'),
    { rank: 5, of: 8, tied: 0, top3: false, percent: 63, ahead: { who: 'bob', gap: 50 } });
  assert.deepEqual(standing(board, 'gus'),
    { rank: 8, of: 8, tied: 0, top3: false, percent: 100, ahead: { who: 'fox', gap: 50 } });
});

test('S6, S7: equal totals share a place; a member on no row', () => {
  const rows = [{ who: 'dan', total: 5 }, { who: 'amy', total: 9 }, { who: 'bea', total: 5 }, { who: 'cat', total: 1 }];
  assert.equal(standing(rows, 'bea').rank, 2);
  assert.equal(standing(rows, 'dan').rank, 2);
  assert.equal(standing(rows, 'cat').rank, 4);
  assert.equal(standing(rows, 'zoe'), null);
  assert.equal(standing([], 'zoe'), null);
});

test('S8: ahead is the smallest total above, then the smallest name', () => {
  const rows = [{ who: 'top', total: 50 }, { who: 'mid_b', total: 20 }, { who: 'mid_a', total: 20 },
    { who: 'me_', total: 3 }];
  assert.deepEqual(standing(rows, 'me_').ahead, { who: 'mid_a', gap: 17 });
  assert.equal(standing(rows, 'top').ahead, null);
});

test('S1 to S5: the wrong kind of argument', () => {
  assert.throws(() => standing('ann', 'ann'), TypeError);
  assert.throws(() => standing(board, 5), TypeError);
  assert.throws(() => standing(board, 'Ann'), RangeError);
  assert.throws(() => standing([{ who: 'ann', total: '5' }], 'ann'), TypeError);
  assert.throws(() => standing([{ who: 'ann', total: 1.5 }], 'ann'), RangeError);
  assert.throws(() => standing([{ who: 'ann', total: -1 }], 'ann'), RangeError);
  assert.throws(() => standing([{ who: 'ann', total: 1 }, { who: 'ann', total: 2 }], 'ann'), RangeError);
});
