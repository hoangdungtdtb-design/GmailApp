const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  hideManager: () => ipcRenderer.send('manager-hide'),
  openFile: (filePath) => ipcRenderer.send('open-file', filePath),
  openFolder: (filePath) => ipcRenderer.send('open-folder', filePath),
  onDownloadStarted: (callback) => ipcRenderer.on('download-started', callback),
  onDownloadProgress: (callback) => ipcRenderer.on('download-progress', callback),
  onDownloadCompleted: (callback) => ipcRenderer.on('download-completed', callback)
});
