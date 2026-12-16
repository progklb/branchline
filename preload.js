const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('branchline', {
  /** Saves image bytes into the app's reference folder. Resolves to a bref:// URL. */
  saveImage: (bytes, ext) => ipcRenderer.invoke('refs:save', bytes, ext),
  /** Reveals a saved reference image in Finder / Explorer. */
  showImage: src => ipcRenderer.invoke('refs:show', src),
});
