const view = v => `document.querySelector('.views [data-v="${v}"]').click();`;

module.exports = [
  { name: 'roadmap-light', theme: 'light' },
  { name: 'roadmap-dark', theme: 'dark' },
  { name: 'goal-open', theme: 'light', run: `document.querySelector('.goal .bd').click();` },
  { name: 'this-week', theme: 'light', run: view('week'), height: 1000 },
  { name: 'this-week-dark', theme: 'dark', run: view('week'), height: 1000 },
  { name: 'pipeline', theme: 'light', run: view('pipe'), width: 1280, height: 760 },
  {
    name: 'new-goal', theme: 'light',
    run: `document.querySelector('#newg').click(); await new Promise(r=>setTimeout(r,400)); document.querySelector('#ft').value='Coastal cliffs sunrise shoot'; document.querySelector('[name=pil][value=adventure]').click(); document.querySelector('#fst').value='idea';`,
    height: 1000,
  },
];
