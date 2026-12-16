const { app, BrowserWindow, shell, ipcMain, protocol, net } = require('electron');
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

app.whenReady().then(() => {
  protocol.handle('bref', req => {
    const name = path.basename(new URL(req.url).pathname);
    return net.fetch(pathToFileURL(path.join(refsDir(), name)).toString());
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

module.exports = { createWindow };
