const test = require('node:test');
const assert = require('node:assert');
const M = require('../src/model.js');

const mk = (title, o = {}) => M.migrate({ id: title, title, pri: 3, due: '', desc: '', kids: [], done: false, ...o });

test('weekOf returns the Monday of the week', () => {
  assert.strictEqual(M.weekOf('2026-12-16'), '2026-12-14'); // Wednesday
  assert.strictEqual(M.weekOf('2026-12-14'), '2026-12-14'); // Monday
  assert.strictEqual(M.weekOf('2026-12-20'), '2026-12-14'); // Sunday
  assert.strictEqual(M.weekOf('2027-01-01'), '2026-12-28'); // across a year
});

test('migrate fills new fields on v0.1 data', () => {
  const n = M.migrate({ id: 'a', title: 'Old', kids: [{ id: 'b', title: 'Kid', kids: [] }] });
  assert.deepStrictEqual([n.pillar, n.stage, n.pick], ['', '', '']);
  assert.strictEqual(n.kids[0].stage, '');
});

test('pillar is inherited from the nearest ancestor', () => {
  const kid = mk('kid');
  const mid = mk('mid', { kids: [kid] });
  const top = mk('top', { pillar: 'adventure', kids: [mid] });
  assert.strictEqual(M.pillarOf(kid, [top, mid]), 'adventure');
  mid.pillar = 'portfolio';
  assert.strictEqual(M.pillarOf(kid, [top, mid]), 'portfolio');
});

test('step moves through the pipeline and posting marks done', () => {
  const n = mk('post');
  assert.strictEqual(M.step(n), 'idea');
  M.step(n); M.step(n); M.step(n);
  assert.strictEqual(n.stage, 'scheduled');
  assert.strictEqual(n.done, false);
  assert.strictEqual(M.step(n), 'posted');
  assert.strictEqual(n.done, true);
  assert.strictEqual(M.step(n), 'posted'); // stays at the end
  assert.strictEqual(M.step(n, -1), 'scheduled');
  assert.strictEqual(n.done, false);
});

test('score counts portfolio, ready and timely', () => {
  const today = '2026-12-16';
  assert.strictEqual(M.score(mk('a'), [], today).score, 0);
  const b = mk('b', { pillar: 'portfolio', stage: 'edited', due: '2026-12-20' });
  assert.deepStrictEqual(M.score(b, [], today).reasons, ['portfolio', 'ready', 'timely']);
  assert.strictEqual(M.score(mk('c', { stage: 'idea', due: '2027-03-01' }), [], today).score, 0);
});

test('suggestions skip done, picked and series with open subtasks, best first', () => {
  const today = '2026-12-16', week = M.weekOf(today);
  const goals = [
    mk('series', { pillar: 'adventure', kids: [mk('ep1', { stage: 'idea' }), mk('ep2', { stage: 'edited' })] }),
    mk('done', { pillar: 'portfolio', stage: 'edited', done: true }),
    mk('picked', { pillar: 'portfolio', stage: 'edited', pick: week }),
    mk('best', { pillar: 'portfolio', stage: 'captioned', due: '2026-12-18' }),
    mk('plain'),
  ];
  const s = M.suggestions(goals, today).map(x => x.n.title);
  assert.deepStrictEqual(s, ['best', 'ep2', 'ep1']);
  assert.deepStrictEqual(M.picks(goals, week).map(x => x.n.title), ['picked']);
});

test('mix reports the portfolio share', () => {
  const items = [mk('a', { pillar: 'portfolio' }), mk('b', { pillar: 'portfolio' }), mk('c', { pillar: 'adventure' }), mk('d')]
    .map(n => ({ n, parents: [] }));
  const m = M.mix(items);
  assert.deepStrictEqual([m.portfolio, m.adventure], [2, 1]);
  assert.ok(Math.abs(m.share - 2 / 3) < 1e-9);
  assert.strictEqual(M.mix([]).share, null);
});

test('pipeline groups by stage', () => {
  const goals = [mk('g', { stage: 'idea', kids: [mk('k', { stage: 'posted' })] }), mk('none')];
  const p = M.pipeline(goals);
  assert.deepStrictEqual(p.idea.map(x => x.n.title), ['g']);
  assert.deepStrictEqual(p.posted.map(x => x.n.title), ['k']);
});
