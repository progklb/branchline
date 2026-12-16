// Pure data helpers for Branchline. Loaded by index.html and by the Node tests.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BranchlineModel = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const STAGES = ['idea', 'edited', 'captioned', 'scheduled', 'posted'];
  const STAGE_NAMES = { idea: 'Idea', edited: 'Edited', captioned: 'Captioned', scheduled: 'Scheduled', posted: 'Posted' };
  const PILLARS = ['portfolio', 'adventure'];
  const PILLAR_NAMES = { portfolio: 'Portfolio', adventure: 'Adventure' };
  const PICKS_PER_WEEK = 3;
  const TARGET_PORTFOLIO = 0.6;

  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

  /** The Monday that starts the week containing `day` (YYYY-MM-DD), as YYYY-MM-DD. */
  function weekOf(day) {
    const d = parse(day);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return ymd(d);
  }
  function addDays(day, n) { const d = parse(day); d.setDate(d.getDate() + n); return ymd(d); }

  /** Fills in fields added after v0.1 so older saved roadmaps keep working. */
  function migrate(n) {
    if (!PILLARS.includes(n.pillar)) n.pillar = '';
    if (!STAGES.includes(n.stage)) n.stage = '';
    if (typeof n.pick !== 'string') n.pick = '';
    if (!Array.isArray(n.kids)) n.kids = [];
    n.kids.forEach(migrate);
    return n;
  }

  function walk(list, fn, parents = []) {
    for (const n of list) { fn(n, parents); walk(n.kids, fn, [...parents, n]); }
  }

  /** A task's own pillar, or the nearest ancestor's. */
  function pillarOf(n, parents) {
    if (n.pillar) return n.pillar;
    for (let i = parents.length - 1; i >= 0; i--) if (parents[i].pillar) return parents[i].pillar;
    return '';
  }

  /** Moves a task one stage forward (or back with dir = -1). Posting it marks it done. */
  function step(n, dir = 1) {
    const i = STAGES.indexOf(n.stage);
    const next = Math.max(0, Math.min(STAGES.length - 1, i + dir));
    n.stage = i < 0 && dir < 0 ? '' : STAGES[next];
    if (n.stage === 'posted') n.done = true;
    else if (dir < 0 && n.done) n.done = false;
    return n.stage;
  }

  /**
   * Quick "is this worth picking" score, 0-3:
   * shows paid-gig skills (Portfolio), is ready (edited or later), is timely (due within 14 days or overdue).
   */
  function score(n, parents, today) {
    const reasons = [];
    if (pillarOf(n, parents) === 'portfolio') reasons.push('portfolio');
    if (STAGES.indexOf(n.stage) >= 1) reasons.push('ready');
    if (n.due && daysBetween(today, n.due) <= 14) reasons.push('timely');
    return { score: reasons.length, reasons };
  }

  /** Tasks picked for the week starting `week`. */
  function picks(goals, week) {
    const out = [];
    walk(goals, (n, parents) => { if (n.pick === week) out.push({ n, parents }); });
    return out;
  }

  /** Open content (has a stage, not done, not picked this week), best scores first. */
  function suggestions(goals, today, limit = 6) {
    const week = weekOf(today), out = [];
    walk(goals, (n, parents) => {
      if (n.done || n.pick === week || n.stage === 'posted') return;
      if (!n.stage) return; // only content (things with a pipeline stage)
      if (n.kids.some(k => !k.done)) return; // only leaf-level work, not whole series
      out.push({ n, parents, ...score(n, parents, today) });
    });
    out.sort((a, b) => b.score - a.score || (a.n.due || '9999').localeCompare(b.n.due || '9999'));
    return out.slice(0, limit);
  }

  /** Portfolio vs Adventure split of a list of {n, parents}. */
  function mix(items) {
    let p = 0, a = 0;
    for (const { n, parents } of items) {
      const pl = pillarOf(n, parents);
      if (pl === 'portfolio') p++; else if (pl === 'adventure') a++;
    }
    return { portfolio: p, adventure: a, share: p + a ? p / (p + a) : null };
  }

  /** Tasks grouped by pipeline stage. */
  function pipeline(goals) {
    const cols = Object.fromEntries(STAGES.map(s => [s, []]));
    walk(goals, (n, parents) => { if (n.stage) cols[n.stage].push({ n, parents }); });
    return cols;
  }

  return {
    STAGES, STAGE_NAMES, PILLARS, PILLAR_NAMES, PICKS_PER_WEEK, TARGET_PORTFOLIO,
    ymd, parse, addDays, daysBetween, weekOf, migrate, walk, pillarOf, step, score, picks, suggestions, mix, pipeline,
  };
});
