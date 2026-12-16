const view = v => `document.querySelector('.views [data-v="${v}"]').click();`;
const sleep = ms => `await new Promise(r=>setTimeout(r,${ms}));`;

// Every shot starts from a fresh profile, so the welcome screen shows first.
module.exports = [
  { name: 'welcome', theme: 'light', skipWelcome: true },
  { name: 'roadmap-light', theme: 'light' },
  { name: 'roadmap-dark', theme: 'dark' },
  { name: 'backlog', theme: 'light', run: view('backlog') },
  { name: 'menu', theme: 'light', run: `${view('backlog')} ${sleep(900)} document.querySelectorAll('#bl .more')[0].click();` },
  { name: 'filters', theme: 'light', run: `document.querySelector('#fbtn').click(); document.querySelector('#pills .chip').click();` },
  { name: 'this-week', theme: 'light', run: view('week'), height: 1000 },
  { name: 'this-week-dark', theme: 'dark', run: view('week'), height: 1000 },
  { name: 'pipeline', theme: 'light', run: view('pipe'), height: 800 },
  {
    name: 'new-from-template', theme: 'light', height: 1000,
    run: `document.querySelector('#newg').click(); ${sleep(300)} const s=document.querySelector('#ftpl'); s.value='landscape-hike'; s.dispatchEvent(new Event('change')); document.querySelector('#ft').value='Waterfall trail at sunrise'; document.querySelector('#flink').value='instagram.com/p/example'; document.querySelector('#flinkb').click();`,
  },
];
