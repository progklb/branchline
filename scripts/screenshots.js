// Captures the README / release-notes screenshots into docs/screenshots/.
// Run with: npm run screenshots   (on Linux CI or headless: xvfb-run -a npm run screenshots)
// Uses a throwaway profile, so only the built-in invented sample data appears.
const { app, BrowserWindow, nativeTheme } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'docs', 'screenshots');
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'branchline-shots-')));
app.disableHardwareAcceleration();

// Each shot: file name, theme, window size, and an optional script run before capture.
const shots = require('./shots');

const wait = ms => new Promise(r => setTimeout(r, ms));

async function capture(shot) {
  nativeTheme.themeSource = shot.theme || 'light';
  const win = new BrowserWindow({
    width: shot.width || 1100, height: shot.height || 900, show: true, x: 0, y: 0,
    backgroundColor: shot.theme === 'dark' ? '#141215' : '#faf8f5',
    // In-memory partition: every shot starts from the built-in sample data.
    webPreferences: { contextIsolation: true, sandbox: true, partition: 'shot-' + shot.name, preload: path.join(root, 'preload.js') },
  });
  win.webContents.on('console-message', e => { if (e.level === 'error' || e.level === 'warning') console.error(`[${shot.name}] page ${e.level}: ${e.message}`); });
  await win.loadFile(path.join(root, 'src', 'index.html'));
  await win.webContents.executeJavaScript('document.fonts.ready.then(()=>1)');
  if (!shot.skipWelcome) await win.webContents.executeJavaScript(`document.querySelector('#welcome[open] #wex')?.click(); 1`);
  if (shot.run) await win.webContents.executeJavaScript(`(async()=>{${shot.run}})()`);
  await wait(shot.settle || 2200);
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(outDir, shot.name + '.png'), img.toPNG());
  console.log('saved', shot.name + '.png', img.getSize());
  win.destroy();
}

app.on('window-all-closed', () => {}); // keep running between shots

app.whenReady().then(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  try { for (const s of shots) await capture(s); }
  catch (e) { console.error(e); process.exitCode = 1; }
  app.quit();
});
