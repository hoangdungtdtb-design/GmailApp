const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onApplyCustomTheme: (callback) => ipcRenderer.on('apply-custom-theme', (e, t) => callback(t)),
  closeThemeCustomizer: () => ipcRenderer.send('close-theme-customizer'),
  applyCustomTheme: (themeObj) => ipcRenderer.send('apply-custom-theme-live', themeObj),
  toggleAutoTheme: (isAuto) => ipcRenderer.send('toggle-auto-theme-main', isAuto),
  getCurrentTheme: () => ipcRenderer.invoke('get-current-theme-state')
});
