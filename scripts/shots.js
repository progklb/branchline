const view = v => `document.querySelector('.views [data-v="${v}"]').click();`;
const sleep = ms => `await new Promise(r=>setTimeout(r,${ms}));`;

// Every shot starts from a fresh profile, so the welcome screen shows first.
module.exports = [
  { name: 'welcome', theme: 'light', skipWelcome: true },
  { name: 'header-open', theme: 'light', run: `document.querySelector('#hdrt').click();` },
  { name: 'roadmap-light', theme: 'light' },
  { name: 'roadmap-dark', theme: 'dark' },
  { name: 'backlog', theme: 'light', run: view('backlog') },
  { name: 'sort', theme: 'light', height: 800, run: `${view('backlog')} ${sleep(300)} document.querySelector('[data-a=sortopen]').click(); ${sleep(100)} document.querySelector('[data-sk=pillar]').click(); ${sleep(100)} document.querySelector('[data-sk=pri]').click();` },
  { name: 'menu', theme: 'light', run: `${view('backlog')} ${sleep(900)} document.querySelectorAll('#bl .more')[0].click();` },
  { name: 'filters', theme: 'light', run: `document.querySelector('#fbtn').click(); document.querySelector('#pills .chip').click(); document.querySelector('#fmts [data-f=carousel]').click();` },
  { name: 'edit-post', theme: 'light', height: 1000, run: `${view('week')} ${sleep(300)} document.querySelector('.slot').getAttribute('data-id'); const id=document.querySelector('.slot').dataset.id; document.querySelector('.views [data-v=tree]').click(); ${sleep(300)} document.querySelector('.nd[data-id="'+id+'"] .bd').click(); ${sleep(300)} document.querySelector('#fm').scrollTop=420;` },
  { name: 'this-week', theme: 'light', run: view('week'), height: 1000 },
  { name: 'this-week-dark', theme: 'dark', run: view('week'), height: 1000 },
  { name: 'pillar-balance', theme: 'light', run: `${view('week')} ${sleep(300)} document.querySelector('.bal').scrollIntoView({block:'center'});`, height: 900 },
  {
    name: 'pillars', theme: 'light', height: 900,
    run: `document.querySelector('#fpiledit').click(); ${sleep(200)} const n=document.querySelector('#plist [data-i="0"] [data-k=name]'); n.value='Client work'; n.dispatchEvent(new Event('input',{bubbles:true})); document.querySelector('#padd').click(); const m=document.querySelector('#plist li:last-child [data-k=name]'); m.value='Personal'; m.dispatchEvent(new Event('input',{bubbles:true})); const t=document.querySelector('#plist li:last-child [data-k=target]'); t.value='20'; t.dispatchEvent(new Event('input',{bubbles:true})); for (const [i,v] of [[0,50],[1,30]]) { const x=document.querySelector('#plist [data-i="'+i+'"] [data-k=target]'); x.value=v; x.dispatchEvent(new Event('input',{bubbles:true})); }`,
  },
  { name: 'pipeline', theme: 'light', run: view('pipe'), height: 800 },
  { name: 'footer', theme: 'light', height: 700, run: `${view('pipe')} ${sleep(300)} window.scrollTo(0, document.body.scrollHeight);` },
  {
    name: 'new-from-template', theme: 'light', height: 1000,
    run: `document.querySelector('#newg').click(); ${sleep(300)} const s=document.querySelector('#ftpl'); s.value='hike'; s.dispatchEvent(new Event('change')); document.querySelector('#ft').value='Waterfall trail at sunrise'; document.querySelector('#flink').value='instagram.com/p/example'; document.querySelector('#flinkb').click();`,
  },
];
