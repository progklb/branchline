const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('branchline', {
  /** Saves image bytes into the app's reference folder. Resolves to a bref:// URL. */
  saveImage: (bytes, ext) => ipcRenderer.invoke('refs:save', bytes, ext),
  /** Reveals a saved reference image in Finder / Explorer. */
  showImage: src => ipcRenderer.invoke('refs:show', src),
  /** Saves a backup file (data plus images). Resolves to {file, images}, or null if cancelled. */
  exportData: stateJson => ipcRenderer.invoke('data:export', stateJson),
  /** Opens a backup file after the user confirms. Resolves to {state, images}, or null if cancelled. */
  importData: () => ipcRenderer.invoke('data:import'),
});
