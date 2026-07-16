const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('settingsAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  saveConfig: (config) => ipcRenderer.send('save-config', config),
  verifyAiKey: (model, apiKey) => ipcRenderer.invoke('verify-ai-key', model, apiKey),
  onThemeUpdated: (callback) => ipcRenderer.on('theme-updated', callback),
  onApplyCustomTheme: (callback) => ipcRenderer.on('apply-custom-theme', (e, themeObj) => callback(themeObj)),
  getCurrentTheme: () => ipcRenderer.invoke('get-current-theme-state'),
  closeSettings: () => ipcRenderer.send('close-settings'),
  maximizeSettings: () => ipcRenderer.send('maximize-settings'),
  minimizeSettings: () => ipcRenderer.send('minimize-settings'),
  getChatTabs: () => ipcRenderer.invoke('get-chat-tabs'),
  saveChatTabs: (tabs) => ipcRenderer.invoke('save-chat-tabs', tabs),
});
