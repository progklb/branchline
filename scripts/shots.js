module.exports = [
  { name: 'roadmap-light', theme: 'light' },
  { name: 'roadmap-dark', theme: 'dark' },
  {
    name: 'goal-open', theme: 'light',
    run: `document.querySelector('.goal .bd').click();`,
  },
  {
    name: 'new-goal', theme: 'light',
    run: `document.querySelector('#newg').click(); await new Promise(r=>setTimeout(r,400)); document.querySelector('#ft').value='Coastal cliffs sunrise shoot';`,
  },
];
