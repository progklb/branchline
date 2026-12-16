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
  assert.strictEqual(M.step(n), 'shot');
  M.step(n); M.step(n); M.step(n);
  assert.strictEqual(n.stage, 'scheduled');
  assert.strictEqual(n.done, false);
  assert.strictEqual(M.step(n), 'posted');
  assert.strictEqual(n.done, true);
  assert.strictEqual(M.step(n), 'posted'); // stays at the end
  assert.strictEqual(M.step(n, -1), 'scheduled');
  assert.strictEqual(n.done, false);
});

test('score counts behind-target pillar, ready and timely', () => {
  const today = '2026-12-16';
  assert.strictEqual(M.score(mk('a'), [], today).score, 0);
  const b = mk('b', { pillar: 'portfolio', stage: 'edited', due: '2026-12-20' });
  assert.deepStrictEqual(M.score(b, [], today, new Set(['portfolio'])).reasons, ['behind', 'ready', 'timely']);
  assert.deepStrictEqual(M.score(b, [], today, new Set(['adventure'])).reasons, ['ready', 'timely']);
  assert.strictEqual(M.score(mk('c', { stage: 'shot', due: '2027-03-01' }), [], today).score, 0); // shot is not ready yet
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
  // The pick this week is portfolio, so adventure is behind its target and its posts move up.
  assert.deepStrictEqual(s, ['ep2', 'best', 'ep1']);
  assert.deepStrictEqual(M.picks(goals, week).map(x => x.n.title), ['picked']);
});

test('balance compares each pillar with its target', () => {
  const pillars = [{ id: 'c', name: 'Client', color: '#000000', target: 50 }, { id: 'a', name: 'Adventure', color: '#000000', target: 30 }, { id: 'p', name: 'Personal', color: '#000000', target: 20 }];
  const goals = [
    mk('c1', { pillar: 'c', stage: 'posted', done: true }), mk('c2', { pillar: 'c', stage: 'posted', done: true }),
    mk('c3', { pillar: 'c', stage: 'posted', done: true }), mk('a1', { pillar: 'a', stage: 'posted', done: true }),
    mk('trip', { pillar: 'a', kids: [mk('a2', { stage: 'idea' })] }),
  ];
  const b = M.balance(goals, pillars, '2026-12-14');
  const r = Object.fromEntries(b.rows.map(x => [x.id, x]));
  assert.strictEqual(b.posts, 4);
  assert.strictEqual(r.c.share, 0.75);
  assert.ok(r.c.deficit < 0 && r.a.deficit > 0 && r.p.deficit > 0);
  assert.deepStrictEqual([...b.behind].sort(), ['a', 'p']);
  assert.deepStrictEqual([r.a.tasks, r.a.done], [3, 1]); // trip + its kid inherit 'a'
  // Targets are normalised, and a 0% pillar is never "behind".
  const b2 = M.balance([], [{ ...pillars[0], target: 3 }, { ...pillars[1], target: 1 }, { ...pillars[2], target: 0 }], '');
  assert.strictEqual(b2.rows[0].goal, 0.75);
  assert.deepStrictEqual([...b2.behind].sort(), ['a', 'c']);
});

test('normPillars fixes bad input and defaults when missing', () => {
  assert.deepStrictEqual(M.normPillars(undefined).map(p => p.id), ['portfolio', 'adventure']);
  const n = M.normPillars([{ id: 'x', name: '', color: 'red', target: 140 }, { id: 'x' }, null, { id: 'y', name: 'Y', color: '#112233', target: -5 }]);
  assert.deepStrictEqual(n.map(p => [p.id, p.name, p.target]), [['x', 'Untitled', 100], ['y', 'Y', 0]]);
  assert.match(n[0].color, /^#[0-9a-f]{6}$/i);
  assert.strictEqual(n[1].color, '#112233');
});

test('movePillar reassigns tasks', () => {
  const goals = [mk('g', { pillar: 'old', kids: [mk('k', { pillar: 'old' }), mk('k2')] })];
  assert.strictEqual(M.countPillar(goals, 'old'), 2);
  assert.strictEqual(M.movePillar(goals, 'old', 'new'), 2);
  assert.strictEqual(M.countPillar(goals, 'new'), 2);
});

test('pipeline groups by stage', () => {
  const goals = [mk('g', { stage: 'idea', kids: [mk('k', { stage: 'posted' })] }), mk('none')];
  const p = M.pipeline(goals);
  assert.deepStrictEqual(p.idea.map(x => x.n.title), ['g']);
  assert.deepStrictEqual(p.posted.map(x => x.n.title), ['k']);
});
