const { app, BrowserWindow, shell, ipcMain, protocol, net, dialog } = require('electron');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

// Lets the screenshot script run against a throwaway profile.
if (process.env.BRANCHLINE_USER_DATA) app.setPath('userData', process.env.BRANCHLINE_USER_DATA);

// Reference images are copied into the app's own folder and served as bref://img/<file>.
protocol.registerSchemesAsPrivileged([{ scheme: 'bref', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const refsDir = () => path.join(app.getPath('userData'), 'refs');
const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'heic', 'avif']);

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 900,
    minWidth: 420,
    minHeight: 500,
    title: 'Branchline',
    backgroundColor: '#faf8f5',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Open external links in the default browser, never inside the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
  });

  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  return win;
}

ipcMain.handle('refs:save', async (_e, bytes, ext) => {
  ext = String(ext || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!IMAGE_EXT.has(ext)) throw new Error('Not an image');
  if (!(bytes instanceof Uint8Array) || bytes.length > 50 * 1024 * 1024) throw new Error('Image too large');
  await fs.promises.mkdir(refsDir(), { recursive: true });
  const name = crypto.randomUUID() + '.' + ext;
  await fs.promises.writeFile(path.join(refsDir(), name), bytes);
  return 'bref://img/' + name;
});

ipcMain.handle('refs:show', async (_e, src) => {
  const name = path.basename(new URL(src).pathname);
  shell.showItemInFolder(path.join(refsDir(), name));
});

// Backup files: the app's data plus every reference image it points to, in one JSON file.
const REF_RE = /bref:\/\/img\/([0-9a-f-]{36}\.[a-z0-9]{2,5})/g;
const SAFE_NAME = /^[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

async function buildBackup(stateJson) {
  const images = {};
  for (const [, name] of stateJson.matchAll(REF_RE)) {
    if (images[name]) continue;
    try { images[name] = (await fs.promises.readFile(path.join(refsDir(), name))).toString('base64'); } catch { /* missing image: skip */ }
  }
  return { app: 'branchline', format: 1, version: app.getVersion(), exportedAt: new Date().toISOString(), state: JSON.parse(stateJson), images };
}

function readBackup(text) {
  const data = JSON.parse(text);
  if (!data || data.app !== 'branchline' || !data.state || !Array.isArray(data.state.goals)) throw new Error('This is not a Branchline backup.');
  return data;
}

async function restoreImages(images) {
  await fs.promises.mkdir(refsDir(), { recursive: true });
  let n = 0;
  for (const [name, b64] of Object.entries(images || {})) {
    if (!SAFE_NAME.test(name) || !IMAGE_EXT.has(name.split('.').pop()) || typeof b64 !== 'string') continue;
    const file = path.join(refsDir(), name);
    if (!fs.existsSync(file)) await fs.promises.writeFile(file, Buffer.from(b64, 'base64'));
    n++;
  }
  return n;
}

ipcMain.handle('data:export', async (e, stateJson) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const day = new Date().toISOString().slice(0, 10);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Export Branchline backup',
    defaultPath: path.join(app.getPath('documents'), `Branchline backup ${day}.branchline`),
    filters: [{ name: 'Branchline backup', extensions: ['branchline'] }],
  });
  if (canceled || !filePath) return null;
  const backup = await buildBackup(String(stateJson));
  await fs.promises.writeFile(filePath, JSON.stringify(backup));
  return { file: path.basename(filePath), images: Object.keys(backup.images).length };
});

ipcMain.handle('data:import', async e => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const { canceled, filePaths } = await dialog.showOpenDialog(win, {
    title: 'Import Branchline backup',
    properties: ['openFile'],
    filters: [{ name: 'Branchline backup', extensions: ['branchline', 'json'] }],
  });
  if (canceled || !filePaths.length) return null;
  const data = readBackup(await fs.promises.readFile(filePaths[0], 'utf8'));
  const { response } = await dialog.showMessageBox(win, {
    type: 'warning',
    buttons: ['Replace', 'Cancel'],
    defaultId: 1,
    cancelId: 1,
    message: 'Replace everything in Branchline with this backup?',
    detail: `${path.basename(filePaths[0])}, exported ${String(data.exportedAt || '').slice(0, 10) || 'on an unknown date'}. Your current tasks, pillars and settings will be replaced. Export first if you want to keep them.`,
  });
  if (response !== 0) return null;
  const images = await restoreImages(data.images);
  return { state: data.state, images };
});

app.whenReady().then(() => {
  protocol.handle('bref', req => {
    const name = path.basename(new URL(req.url).pathname);
    return net.fetch(pathToFileURL(path.join(refsDir(), name)).toString());
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

module.exports = { createWindow, buildBackup, readBackup, restoreImages };
