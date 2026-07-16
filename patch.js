const fs = require('fs');
let content = fs.readFileSync('main.js', 'utf8').replace(/\r\n/g, '\n');

const search1 = `ipcMain.on('update-titlebar-overlay', (event, options) => {
  if (mainWindow) {
    try {
      mainWindow.setTitleBarOverlay({ color: options.color, symbolColor: options.symbolColor });
    } catch(e) {}
  }
});`;

const replace1 = `let currentThemeObj = null;

ipcMain.on('update-titlebar-overlay', (event, options) => {
  if (mainWindow) {
    try {
      mainWindow.setTitleBarOverlay({ color: options.color, symbolColor: options.symbolColor });
      if (options.themeObj) {
        currentThemeObj = options.themeObj;
        BrowserWindow.getAllWindows().forEach(win => {
          if (win !== mainWindow && win.webContents && !win.webContents.isDestroyed()) {
             win.webContents.send('apply-custom-theme', currentThemeObj);
          }
        });
        if (mainWindow.getBrowserViews) {
           mainWindow.getBrowserViews().forEach(view => {
             if (view.webContents && !view.webContents.isDestroyed()) {
               view.webContents.send('apply-custom-theme', currentThemeObj);
             }
           });
        }
      }
    } catch(e) {}
  }
});`;

if (content.includes(search1)) {
  content = content.replace(search1, replace1);
  console.log("Replaced 1");
}

const search2 = `app.whenReady().then(() => {
  app.setLoginItemSettings({ openAtLogin: true, path: app.getPath('exe') });`;

const replace2 = `app.whenReady().then(() => {
  app.on('web-contents-created', (event, wc) => {
    wc.on('dom-ready', () => {
      try {
        if (!wc.isDestroyed() && currentThemeObj) {
          wc.send('apply-custom-theme', currentThemeObj);
        }
      } catch (e) {}
    });
  });

  app.setLoginItemSettings({ openAtLogin: true, path: app.getPath('exe') });`;

if (content.includes(search2)) {
  content = content.replace(search2, replace2);
  console.log("Replaced 2");
}

// Check if open-theme-customizer is already there to avoid appending twice
if (!content.includes('ipcMain.on(\'open-theme-customizer\'')) {
content += `\n
let themeCustomizerWin = null;
let currentThemeState = { themes: {}, currentTheme: '', isAuto: false };

ipcMain.on('open-theme-customizer', (event, themes, currentTheme, isAutoTheme) => {
  currentThemeState = { themes, currentTheme, isAuto: isAutoTheme };
  
  if (themeCustomizerWin) {
    themeCustomizerWin.focus();
    return;
  }

  themeCustomizerWin = new BrowserWindow({
    width: 600,
    height: 520,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    webPreferences: {
      preload: require('path').join(__dirname, 'preload-theme.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  themeCustomizerWin.loadFile('theme-customizer.html');
  themeCustomizerWin.setMenu(null);
  themeCustomizerWin.on('closed', () => { themeCustomizerWin = null; });
});

ipcMain.on('close-theme-customizer', () => {
  if (themeCustomizerWin) themeCustomizerWin.close();
});

ipcMain.on('apply-custom-theme-live', (event, themeObj, isAuto) => {
  if (mainWindow) {
    mainWindow.webContents.send('theme-menu-selection', themeObj, isAuto);
  }
});

ipcMain.handle('get-current-theme-state', () => {
  return currentThemeState;
});
`;
}

fs.writeFileSync('main.js', content, 'utf8');
console.log('main.js patched successfully');
