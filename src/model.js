// Pure data helpers for Branchline. Loaded by index.html and by the Node tests.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BranchlineModel = api;
})(typeof self !== 'undefined' ? self : this, function () {
  // Shot = already in the archive, not edited yet (existing content).
  const STAGES = ['idea', 'shot', 'edited', 'captioned', 'scheduled', 'posted'];
  const READY_FROM = 2; // edited or later
  // How a piece goes out. Reels are short vertical video; films are longer, usually landscape. Stories and prints are tracked but don't count as weekly feed posts.
  const FORMATS = ['photo', 'carousel', 'reel', 'film', 'story', 'print'];
  const FORMAT_NAMES = { photo: 'Photo', carousel: 'Carousel', reel: 'Reel', film: 'Film', story: 'Story', print: 'Print' };
  const NOT_FEED = new Set(['story', 'print']);
  /** True for things that go on the grid: they use weekly picks and count in pillar balance. */
  const isFeed = n => !NOT_FEED.has(n.format);
  const STAGE_NAMES = { idea: 'Idea', shot: 'Shot', edited: 'Edited', captioned: 'Captioned', scheduled: 'Scheduled', posted: 'Posted' };
  // Pillars are user-editable. Each has a target share of posts (any numbers; they're normalised).
  const PALETTE = ['#6d4bd8', '#1f8a52', '#d9480f', '#0b7285', '#c2255c', '#e67700', '#5c940d', '#495057'];
  const DEFAULT_PILLARS = [
    { id: 'portfolio', name: 'Portfolio', color: '#6d4bd8', target: 60 },
    { id: 'adventure', name: 'Adventure', color: '#1f8a52', target: 40 },
  ];
  function normPillars(list) {
    if (!Array.isArray(list)) return DEFAULT_PILLARS.map(p => ({ ...p }));
    const seen = new Set(), out = [];
    for (const p of list) {
      if (!p || typeof p.id !== 'string' || !p.id || seen.has(p.id)) continue;
      seen.add(p.id);
      out.push({
        id: p.id,
        name: String(p.name || 'Untitled').slice(0, 40),
        color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : PALETTE[out.length % PALETTE.length],
        target: Math.max(0, Math.min(100, Math.round(+p.target || 0))),
      });
    }
    return out;
  }
  /** Moves every task on pillar `from` to pillar `to` ('' for none). Returns how many moved. */
  function movePillar(goals, from, to) {
    let n = 0;
    walk(goals, t => { if (t.pillar === from) { t.pillar = to; n++; } });
    return n;
  }
  function countPillar(goals, id) { let n = 0; walk(goals, t => { if (t.pillar === id) n++; }); return n; }
  const PICKS_PER_WEEK = 3;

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
    if (typeof n.pillar !== 'string') n.pillar = '';
    if (!FORMATS.includes(n.format)) n.format = '';
    if (typeof n.postedAt !== 'string') n.postedAt = '';
    if (!STAGES.includes(n.stage)) n.stage = '';
    if (typeof n.pick !== 'string') n.pick = '';
    if (!Array.isArray(n.refs)) n.refs = [];
    n.sample = !!n.sample;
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
  function step(n, dir = 1, today = '') {
    const i = STAGES.indexOf(n.stage);
    const next = Math.max(0, Math.min(STAGES.length - 1, i + dir));
    n.stage = i < 0 && dir < 0 ? '' : STAGES[next];
    if (n.stage === 'posted') { n.done = true; if (!n.postedAt) n.postedAt = today; }
    else { n.postedAt = ''; if (dir < 0 && n.done) n.done = false; }
    return n.stage;
  }

  /**
   * Quick "is this worth picking" score, 0-3:
   * its pillar is behind its target, it's ready (edited or later), it's timely (due within 14 days or overdue).
   * `behind` is a Set of pillar ids that are behind target (from balance()).
   */
  function score(n, parents, today, behind = new Set()) {
    const reasons = [];
    const pl = pillarOf(n, parents);
    if (pl && behind.has(pl)) reasons.push('behind');
    if (STAGES.indexOf(n.stage) >= READY_FROM) reasons.push('ready');
    if (n.due && daysBetween(today, n.due) <= 14) reasons.push('timely');
    return { score: reasons.length, reasons };
  }

  /** Tasks picked for the week starting `week`. */
  function picks(goals, week) {
    const out = [];
    walk(goals, (n, parents) => { if (n.pick === week) out.push({ n, parents }); });
    return out;
  }

  /**
   * How each pillar is doing. Posts = tasks marked Posted plus this week's picks.
   * share/target are 0-1; deficit > 0 means the pillar is behind its target.
   */
  function balance(goals, pillars, week) {
    const total = pillars.reduce((t, p) => t + p.target, 0);
    const rows = pillars.map(p => ({ ...p, goal: total ? p.target / total : 0, posts: 0, tasks: 0, done: 0 }));
    const by = Object.fromEntries(rows.map(r => [r.id, r]));
    let posts = 0;
    walk(goals, (n, parents) => {
      const r = by[pillarOf(n, parents)];
      if (r) { r.tasks++; if (n.done) r.done++; }
      if (isFeed(n) && (n.stage === 'posted' || (week && n.pick === week))) { posts++; if (r) r.posts++; }
    });
    for (const r of rows) {
      r.share = posts ? r.posts / posts : 0;
      r.deficit = r.goal - r.share;
      r.complete = r.tasks ? r.done / r.tasks : 0;
    }
    return { rows, posts, behind: new Set(rows.filter(r => r.goal > 0 && r.deficit > 0.001).map(r => r.id)) };
  }

  /** Open content (has a stage, not done, not picked this week), best scores first. */
  function suggestions(goals, today, limit = 6, pillars = DEFAULT_PILLARS) {
    const week = weekOf(today), out = [];
    const bal = balance(goals, pillars, week);
    const deficit = id => (bal.rows.find(r => r.id === id) || { deficit: -1 }).deficit;
    walk(goals, (n, parents) => {
      if (n.done || n.pick === week || n.stage === 'posted') return;
      if (!n.stage) return; // only content (things with a pipeline stage)
      if (!isFeed(n)) return; // stories and prints don't take a weekly slot
      if (n.kids.some(k => !k.done)) return; // only leaf-level work, not whole series
      out.push({ n, parents, ...score(n, parents, today, bal.behind), deficit: deficit(pillarOf(n, parents)) });
    });
    out.sort((a, b) => b.score - a.score || b.deficit - a.deficit || (a.n.due || '9999').localeCompare(b.n.due || '9999'));
    return out.slice(0, limit);
  }

  /**
   * Format counts for the week starting `week`: feed posts picked this week, plus stories and prints
   * marked Posted this week (by postedAt).
   */
  function formatMix(goals, week) {
    const end = addDays(week, 7), out = {};
    walk(goals, n => {
      const inWeek = isFeed(n) ? n.pick === week : (n.stage === 'posted' && n.postedAt >= week && n.postedAt < end);
      if (inWeek) { const f = n.format || 'other'; out[f] = (out[f] || 0) + 1; }
    });
    return out;
  }

  /** Tasks grouped by pipeline stage. */
  function pipeline(goals) {
    const cols = Object.fromEntries(STAGES.map(s => [s, []]));
    walk(goals, (n, parents) => { if (n.stage) cols[n.stage].push({ n, parents }); });
    return cols;
  }


  /** Removes untouched example tasks. Keeps any that have your own tasks inside them. */
  function clearSamples(list) {
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      clearSamples(n.kids);
      if (n.sample && n.kids.length === 0) list.splice(i, 1);
      else n.sample = false;
    }
    return list;
  }
  function hasSamples(list) { return list.some(n => n.sample || hasSamples(n.kids)); }

  /** Moves item `id` within `list` to sit before `beforeId` (or to the end when beforeId is null). */
  function reorder(list, id, beforeId) {
    const from = list.findIndex(n => n.id === id);
    if (from < 0 || id === beforeId) return false;
    const [n] = list.splice(from, 1);
    const to = beforeId == null ? list.length : list.findIndex(x => x.id === beforeId);
    list.splice(to < 0 ? list.length : to, 0, n);
    return true;
  }

  /** Builds tasks from a template. `make(title, fields)` creates a node; `due` is the anchor date or ''. */
  function fromTemplate(t, due, make) {
    const build = k => make(k.title, {
      pri: k.pri || 3, desc: k.desc || '', stage: k.stage || '', format: k.format || '',
      due: due && typeof k.at === 'number' ? addDays(due, k.at) : '',
      kids: (k.kids || []).map(build),
    });
    // Subtasks in date order, so the plan reads top to bottom.
    const kids = t.kids.slice().sort((a, b) => (a.at ?? 0) - (b.at ?? 0)).map(build);
    return { pillar: t.pillar || '', format: t.format || '', desc: t.desc || '', kids };
  }

  /** Turns a task back into a template, keeping subtask dates as days from the task's date. */
  function toTemplate(n, name) {
    const strip = k => {
      const o = { title: k.title };
      if (n.due && k.due) o.at = daysBetween(n.due, k.due);
      if (k.pri && k.pri !== 3) o.pri = +k.pri;
      if (k.desc) o.desc = k.desc;
      if (k.stage) o.stage = 'idea';
      if (k.format) o.format = k.format;
      if (k.kids.length) o.kids = k.kids.map(strip);
      return o;
    };
    return { id: 'mine-' + Date.now().toString(36), name, pillar: n.pillar || '', format: n.format || '', desc: n.desc || '', kids: n.kids.map(strip) };
  }

  return {
    STAGES, STAGE_NAMES, READY_FROM, FORMATS, FORMAT_NAMES, isFeed, formatMix, PALETTE, DEFAULT_PILLARS, PICKS_PER_WEEK,
    normPillars, movePillar, countPillar, balance,
    clearSamples, hasSamples, reorder, fromTemplate, toTemplate,
    ymd, parse, addDays, daysBetween, weekOf, migrate, walk, pillarOf, step, score, picks, suggestions, pipeline,
  };
});
