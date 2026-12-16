const test = require('node:test');
const assert = require('node:assert');
const M = require('../src/model.js');
const TEMPLATES = require('../src/templates.js');

let seq = 0;
const mk = (title, o = {}) => M.migrate({ id: o.id || 'n' + (++seq), title, pri: 3, due: '', desc: '', kids: [], done: false, ...o });

test('clearSamples removes untouched examples and keeps your own work', () => {
  const goals = [
    mk('example goal', { sample: true, kids: [mk('example kid', { sample: true })] }),
    mk('example with mine', { sample: true, kids: [mk('example kid 2', { sample: true }), mk('my kid')] }),
    mk('edited example', { sample: false }),
    mk('mine'),
  ];
  assert.ok(M.hasSamples(goals));
  M.clearSamples(goals);
  assert.deepStrictEqual(goals.map(g => g.title), ['example with mine', 'edited example', 'mine']);
  assert.deepStrictEqual(goals[0].kids.map(k => k.title), ['my kid']);
  assert.ok(!M.hasSamples(goals));
});

test('reorder moves an item before another or to the end', () => {
  const list = ['a', 'b', 'c', 'd'].map(id => mk(id, { id }));
  M.reorder(list, 'd', 'b');
  assert.deepStrictEqual(list.map(n => n.id), ['a', 'd', 'b', 'c']);
  M.reorder(list, 'a', null);
  assert.deepStrictEqual(list.map(n => n.id), ['d', 'b', 'c', 'a']);
  assert.strictEqual(M.reorder(list, 'zz', 'a'), false);
});

test('templates are well formed', () => {
  assert.ok(TEMPLATES.length >= 5);
  for (const t of TEMPLATES) {
    assert.ok(t.name && t.kids.length, t.name);
    assert.ok(['portfolio', 'adventure'].includes(t.pillar), t.name);
    for (const k of t.kids) assert.strictEqual(typeof k.at, 'number', `${t.name}: ${k.title}`);
  }
  assert.strictEqual(new Set(TEMPLATES.map(t => t.id)).size, TEMPLATES.length);
});

test('fromTemplate dates subtasks from the anchor, sorted by date', () => {
  const t = TEMPLATES.find(x => x.name === 'Landscape hike');
  const make = (title, f) => mk(title, f);
  const r = M.fromTemplate(t, '2027-01-10', make);
  assert.strictEqual(r.pillar, 'adventure');
  assert.strictEqual(r.kids[0].due, '2027-01-03');
  const dues = r.kids.map(k => k.due);
  assert.deepStrictEqual(dues, dues.slice().sort());
  assert.ok(r.kids.some(k => k.stage === 'idea'));
  const undated = M.fromTemplate(t, '', make);
  assert.ok(undated.kids.every(k => k.due === ''));
});

test('toTemplate keeps relative dates and round-trips', () => {
  const n = mk('Trip', { due: '2027-02-01', pillar: 'adventure', kids: [mk('Pack', { due: '2027-01-30' }), mk('Post', { stage: 'posted', done: true })] });
  const t = M.toTemplate(n, 'My trip');
  assert.deepStrictEqual(t.kids, [{ title: 'Pack', at: -2 }, { title: 'Post', stage: 'idea' }]);
  const r = M.fromTemplate({ ...t, kids: t.kids.map(k => ({ at: 0, ...k })) }, '2027-03-01', (title, f) => mk(title, f));
  assert.strictEqual(r.kids[0].due, '2027-02-27');
});

test('migrate adds refs and the sample flag', () => {
  const n = M.migrate({ id: 'x', title: 'x', kids: [] });
  assert.deepStrictEqual(n.refs, []);
  assert.strictEqual(n.sample, false);
});
