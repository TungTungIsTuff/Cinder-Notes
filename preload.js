const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('noteFile', {
  load: () => ipcRenderer.sendSync('notes:load'),
  edit: json => ipcRenderer.send('notes:edit', String(json)),
  save: json => ipcRenderer.sendSync('notes:save', String(json)),
});
