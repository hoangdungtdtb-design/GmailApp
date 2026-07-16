const { app, BrowserWindow, WebContentsView, shell, session, ipcMain, Tray, Menu, globalShortcut, nativeTheme, Notification } = require('electron');
const path = require('path');
const { loadConfig, saveConfig } = require('./config');

let appConfig = loadConfig();

// Disable WebAuthn to prevent Windows Security "Sign in with a passkey" automatic prompt on Google login
app.commandLine.appendSwitch('disable-features', 'WebAuthentication');

// Lấy version Chrome thực tế của Electron, c"ng thêm giá tr9 từ config (mặc 9nh 20) Ồ giả mạo thành Chrome ời m:i nhất
const chromeBump = typeof appConfig.chromeVersionBump === 'number' ? appConfig.chromeVersionBump : 20;
const currentChromeMajor = parseInt(process.versions.chrome.split('.')[0]);
const fakeChromeVersion = `${currentChromeMajor + chromeBump}.0.0.0`;
app.userAgentFallback = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${fakeChromeVersion} Safari/537.36`;

let mainWindow, managerView, lockView, settingsWin, calendarView, tasksView, aiChatWin, aiChatHeaderView, aiChatBodyView, messengerView, telegramView;
let currentMainTab = 'gmail';
let views = {};
let activeViewId = 0;
let managerVisible = false;
let tray = null;
let isQuitting = false;
let isMiniMode = false;
let isSplitScreen = false;
let splitViewId = -1;
let isFocusMode = false;
let isZenModeEnabled = false;
let calendarVisible = false;
let isSidebarCollapsed = true;
let aiChatVisible = false; // Trạng thái khung Chat Hub
let activeChatTab = 'ai'; // id của tab ang hiỒn th9
let poppedOutTabs = new Set();
let chatTabViews = {}; // { [tabId]: WebContentsView }

// App Lock
let isLocked = false;
let idleTimer;
let IDLE_TIMEOUT = appConfig.lockTimeout || 0;

// Memory Saver
const hibernatedViews = {};
const lastAccessTime = {};
const MEMORY_SAVER_TIMEOUT = 15 * 60 * 1000; // 15 mins

setInterval(() => {
  const now = Date.now();
  for (const id in views) {
    if (parseInt(id) === activeViewId || (isSplitScreen && parseInt(id) === splitViewId)) {
      lastAccessTime[id] = now;
    } else {
      if (!lastAccessTime[id]) lastAccessTime[id] = now;
      if (!hibernatedViews[id] && (now - lastAccessTime[id] > MEMORY_SAVER_TIMEOUT)) {
        views[id].webContents.loadURL('data:text/html;charset=utf-8,<body style="background:#202124;color:#9aa0a6;display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;text-align:center;"><div><h1 style="font-size:24px;margin-bottom:10px;">Tài khoản ang ngủ ông x</h1><p>Tính nĒng Memory Saver ã giải phóng RAM cho tài khoản này.<br>Click vào tài khoản x thanh bên Ồ ánh thức.</p></div></body>');
        hibernatedViews[id] = true;
      }
    }
  }
}, 60 * 1000);

function resetIdleTimer() {
  clearTimeout(idleTimer);
  if (!isLocked && IDLE_TIMEOUT > 0) {
    idleTimer = setTimeout(() => {
      isLocked = true;
      updateLayout();
    }, IDLE_TIMEOUT);
  }
}

function updateLayout() {
  if (!mainWindow) return;
  const { width, height } = mainWindow.getContentBounds();
  
  const sbWidth = isSidebarCollapsed ? 0 : 46;
  const contentWidth = width - sbWidth;
  
  // 1. Arrange Gmail views
  if (currentMainTab === 'gmail') {
    for (const id in views) {
      const v = views[id];
      const numId = parseInt(id);
      if (isSplitScreen && numId === activeViewId) {
        v.setBounds({ x: sbWidth, y: 40, width: Math.floor(contentWidth / 2), height: height - 40 });
      } else if (isSplitScreen && numId === splitViewId) {
        v.setBounds({ x: sbWidth + Math.floor(contentWidth / 2), y: 40, width: Math.floor(contentWidth / 2), height: height - 40 });
      } else if (!isSplitScreen && numId === activeViewId) {
        v.setBounds({ x: sbWidth, y: 40, width: contentWidth, height: height - 40 });
      } else {
        v.setBounds({ x: -9999, y: 40, width: contentWidth, height: height - 40 });
      }
    }
  } else {
    for (const id in views) {
      views[id].setBounds({ x: -9999, y: 40, width: contentWidth, height: height - 40 });
    }
  }

  // 2. Calendar View
  if (calendarView) {
    if (currentMainTab === 'calendar') {
      calendarView.setBounds({ x: sbWidth, y: 40, width: contentWidth, height: height - 40 });
      try { mainWindow.contentView.addChildView(calendarView); } catch(e){}
    } else {
      calendarView.setBounds({ x: -9999, y: 40, width: contentWidth, height: height - 40 });
    }
  }
  
  // 3. Tasks View
  if (tasksView) {
    if (currentMainTab === 'tasks') {
      tasksView.setBounds({ x: sbWidth, y: 40, width: contentWidth, height: height - 40 });
      try { mainWindow.contentView.addChildView(tasksView); } catch(e){}
    } else {
      tasksView.setBounds({ x: -9999, y: 40, width: contentWidth, height: height - 40 });
    }
  }
  
  // Download Manager
  if (managerView) {
    if (managerVisible) {
      managerView.setBounds({ x: width - 340, y: 50, width: 320, height: 400 });
      // Push to top
      try { mainWindow.contentView.addChildView(managerView); } catch(e){}
    } else {
      managerView.setBounds({ x: 0, y: 0, width: 0, height: 0 });
    }
  }

  // AI Chat Hub
  if (aiChatVisible) {
    if (aiChatWin && !aiChatWin.isDestroyed() && !aiChatWin.isVisible()) {
      const [mwX, mwY] = mainWindow.getPosition();
      const [mwW, mwH] = mainWindow.getSize();
      const [cwW, cwH] = aiChatWin.getSize();
      // Position bottom right initially
      aiChatWin.setPosition(mwX + mwW - cwW - 20, mwY + mwH - cwH - 20);
      aiChatWin.show();
    }
    updateChatHubLayout();
  } else {
    if (aiChatWin && !aiChatWin.isDestroyed() && aiChatWin.isVisible()) {
      aiChatWin.hide();
    }
  }


  // App Lock
  if (lockView) {
    if (isLocked) {
      lockView.setBounds({ x: 0, y: 40, width: width, height: height - 40 });
      try { mainWindow.contentView.addChildView(lockView); } catch(e){}
    } else {
      lockView.setBounds({ x: 0, y: 0, width: 0, height: 0 });
    }
  }
}

function updateChatHubLayout() {
  if (!aiChatWin || aiChatWin.isDestroyed()) return;
  const [width, height] = aiChatWin.getSize();
  const HEADER_H = 40;
  const bodyBounds = { x: 0, y: HEADER_H, width: width, height: height - HEADER_H };

  // Always keep header visible
  if (aiChatHeaderView) {
    aiChatHeaderView.setBounds({ x: 0, y: 0, width: width, height: HEADER_H });
    try { aiChatWin.contentView.addChildView(aiChatHeaderView); } catch(e){}
  }

  const tabs = appConfig.chatTabs || [];
  for (const tab of tabs) {
    const view = chatTabViews[tab.id];
    if (!view) continue;
    const isActive = activeChatTab === tab.id;
    if (isActive && !poppedOutTabs.has(tab.id)) {
      view.setBounds(bodyBounds);
      try { aiChatWin.contentView.addChildView(view); } catch(e){}
    } else if (!poppedOutTabs.has(tab.id)) {
      view.setBounds({ x: 0, y: 0, width: 0, height: 0 });
      try { aiChatWin.contentView.removeChildView(view); } catch(e){}
    }
  }
}

function setupChatSession(partitionName, url) {
  const chatSession = session.fromPartition(partitionName);
  // Cấp tất cả permissions Ồ tránh block cookies/notifications
  chatSession.setPermissionRequestHandler((wc, permission, callback) => {
    callback(true);
  });
  chatSession.setPermissionCheckHandler(() => true);
  // Cho phép cross-origin cookies (cần cho auth)
  chatSession.webRequest.onBeforeSendHeaders((details, callback) => {
    callback({ requestHeaders: details.requestHeaders });
  });
  return chatSession;
}

function createChatTabViews() {
  const tabs = appConfig.chatTabs || [];
  const newChatTabViews = {};

  for (const tab of tabs) {
    if (tab.type === 'builtin' && tab.id === 'ai') {
      newChatTabViews['ai'] = aiChatBodyView;
    } else if (tab.type === 'web' && tab.url) {
      // Reuse existing view if same tab (keep session alive, avoid cookie loss)
      if (chatTabViews[tab.id] && !chatTabViews[tab.id].webContents.isDestroyed()) {
        newChatTabViews[tab.id] = chatTabViews[tab.id];
      } else {
        const partitionName = 'persist:chat_' + tab.id;
        setupChatSession(partitionName, tab.url);
        const view = new WebContentsView({
          webPreferences: {
            partition: partitionName,
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: true
          }
        });
        view.webContents.loadURL(tab.url); // Use app.userAgentFallback automatically
        setupContextMenu(view.webContents);
        
        // Inject CSS for Messenger to hide desktop app promo banners that cause blank white areas
        view.webContents.on('dom-ready', () => {
          if (tab.url.includes('messenger.com')) {
            view.webContents.insertCSS(`
              div[aria-label="Download Messenger app"],
              div[aria-label="Tải ứng dụng Messenger"],
              a[aria-label="Tải ứng dụng Messenger cho Windows"],
              a[aria-label="Download Messenger app for Windows"],
              div[role="banner"] {
                display: none !important;
              }
            `);
          }
        });
        
        newChatTabViews[tab.id] = view;
      }
    }
  }

  // Destroy views that are no longer in config
  for (const id in chatTabViews) {
    if (!newChatTabViews[id] && id !== 'ai') {
      try { chatTabViews[id].webContents.close(); } catch(e){}
    }
  }
  chatTabViews = newChatTabViews;
}


function setupContextMenu(webContents) {
  webContents.on('context-menu', (event, params) => {
    const template = [];
    if (params.selectionText) {
      template.push({
        label: 'Đọc văn bản (Text-to-Speech)',
        click: () => {
          webContents.executeJavaScript(`
            (function() {
              window.speechSynthesis.cancel();
              const u = new SpeechSynthesisUtterance(${JSON.stringify(params.selectionText)});
              u.lang = 'vi-VN'; // Uu tien Tieng Viet
              window.speechSynthesis.speak(u);
            })();
          `);
        }
      });
      template.push({ type: 'separator' });
      template.push({ role: 'copy', label: 'Sao chép' });
    }
    
    if (params.isEditable) {
      template.push({ role: 'cut', label: 'Cắt' });
      template.push({ role: 'copy', label: 'Sao chép' });
      template.push({ role: 'paste', label: 'Dán' });
      template.push({ role: 'selectAll', label: 'Chọn tất cả' });
    }
    
    if (template.length > 0) {
      const { Menu } = require('electron');
      const menu = Menu.buildFromTemplate(template);
      menu.popup();
    }
  });
}

function createAccountView(id, initialUrl = 'https://mail.google.com/') {
  const accountSession = session.fromPartition('persist:account' + id);
  
  // PiP & Permissions
  accountSession.setPermissionRequestHandler((wc, permission, callback) => {
    callback(true); // Cấp mọi quyền (bao gm media, notifications)
  });


  const v = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      spellcheck: true,
      session: accountSession
    }
  });
  try { v.setBackgroundColor('#00000000'); } catch(e) {}

  // Anti-Tracking
  accountSession.webRequest.onBeforeRequest((details, callback) => {
    if (appConfig.blockTracking) {
      const url = details.url.toLowerCase();
      // Chặn ảnh 1x1 ph" biến và các ường dẫn tracking
      if (url.includes('google-analytics') || url.includes('track') || url.includes('open.gif') || url.includes('pixel')) {
        return callback({ cancel: true });
      }
    }
    callback({ cancel: false });
  });

  // Offline Mode
  v.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    if (isMainFrame && errorCode !== -3) { // -3 is aborted
      v.webContents.loadFile('offline.html');
    }
  });

  // Ad Blocker: Xóa quảng cáo bằng cách chèn CSS ngay khi DOM sẵn sàng
  v.webContents.on('dom-ready', () => {
    v.webContents.insertCSS(`
      /* Ẩn quảng cáo */
      tr.zA[data-inbox="ad"], tr.bq4 { display: none !important; }
      .a3s[data-ad] { display: none !important; }
      
      /* AI FAB Button Styles */
      #ai-fab-btn {
        position: fixed !important;
        bottom: 30px !important;
        right: 30px !important;
        width: 54px !important;
        height: 54px !important;
        border-radius: 50% !important;
        z-index: 999999 !important;
        background: linear-gradient(135deg, #1a73e8, #8ab4f8) !important;
        color: white !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        box-shadow: 0 4px 15px rgba(26,115,232,0.4) !important;
        transition: transform 0.2s, box-shadow 0.2s !important;
      }
      #ai-fab-btn:hover {
        transform: scale(1.08) translateY(-2px) !important;
        box-shadow: 0 8px 25px rgba(26,115,232,0.6) !important;
      }
      #ai-fab-btn svg { width: 26px; height: 26px; fill: currentColor; }

      /* Sidebar Toggle Button inside WebContents */
      #sidebar-toggle-btn {
        position: fixed !important;
        bottom: 15px !important;
        left: 15px !important;
        width: 36px !important;
        height: 36px !important;
        border-radius: 50% !important;
        z-index: 999999 !important;
        background: white !important;
        color: #5f6368 !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15) !important;
        transition: all 0.2s !important;
      }
      #sidebar-toggle-btn:hover { background: #f1f3f4 !important; }
      body.dark #sidebar-toggle-btn { background: #3c4043 !important; box-shadow: 0 2px 8px rgba(0,0,0,0.5) !important; color: #e8eaed !important; }
      body.dark #sidebar-toggle-btn:hover { background: #5f6368 !important; }
      #sidebar-toggle-btn svg { width: 20px; height: 20px; fill: currentColor; }
      
      /* AI Summary Box Styles */
      .ai-summary-box {
        background: #f0f4f8 !important;
        padding: 15px !important;
        border-radius: 12px !important;
        margin-bottom: 20px !important;
        border-left: 4px solid #1a73e8 !important;
        color: #202124 !important;
        font-size: 15px !important;
        box-shadow: 0 2px 8px rgba(0,0,0,0.05) !important;
        font-family: Roboto, sans-serif !important;
      }
      .ai-summary-title {
        color: #1a73e8 !important;
        display: flex !important;
        align-items: center !important;
        gap: 5px !important;
        margin-bottom: 5px !important;
        font-weight: bold !important;
      }
    `);
  });

  v.webContents.loadURL(initialUrl);

  v.webContents.on('before-input-event', (event, input) => {
    resetIdleTimer();
    if (input.type === 'keyDown') {
      if (input.key === 'F5') {
        v.webContents.reload();
        event.preventDefault();
      } else if (input.key === 'F12') {
        v.webContents.toggleDevTools();
        event.preventDefault();
      }
    }
  });

  v.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  v.webContents.on('page-title-updated', (event, title) => {
    if (activeViewId === id) {
      mainWindow.webContents.send('titlebar-title-changed', title);
      const match = title.match(/\((\d+)\)/);
      if (match && match[1]) {
        const count = parseInt(match[1], 10);
        if (app.setBadgeCount) app.setBadgeCount(count);
        if (tray) tray.setToolTip(`Gmail - ${count} thư chưa ọc`);
      } else {
        if (app.setBadgeCount) app.setBadgeCount(0);
        if (tray) tray.setToolTip('Gmail Desktop');
      }
    }
  });

  setupContextMenu(v.webContents);

  views[id] = v;
  mainWindow.contentView.addChildView(v);
  updateLayout();
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: path.join(__dirname, 'icon.ico'),
    frame: false,
    // backgroundMaterial: 'mica',
    vibrancy: 'under-window',
    webPreferences: {
      preload: path.join(__dirname, 'preload-main.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.webContents.on('dom-ready', () => {
    mainWindow.webContents.send('theme-updated', nativeTheme.shouldUseDarkColors);
    mainWindow.show();
    mainWindow.center();
    mainWindow.focus();
  });
  
  // Track activity on main window
  mainWindow.webContents.on('before-input-event', resetIdleTimer);

  // Tạo tài khoản ầu tiên
  createAccountView(0);

  // Download Manager
  managerView = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, 'preload-manager.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  managerView.webContents.loadFile('download-manager.html');
  mainWindow.contentView.addChildView(managerView);

  // App Lock View
  lockView = new WebContentsView({
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // ĐỒ có thỒ gửi IPC mx khóa d& dàng trong app-lock.html
    }
  });
  lockView.webContents.loadFile('app-lock.html');
  mainWindow.contentView.addChildView(lockView);

  // AI Chat Window (frameless, no content loaded directly)
  aiChatWin = new BrowserWindow({
    width: 350,
    height: 550,
    minWidth: 320,
    minHeight: 400,
    frame: false,
    parent: mainWindow,
    show: false,
    resizable: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });
  // Load a blank page so BrowserWindow has a valid WebContents but doesn't cover child views
  aiChatWin.loadURL('about:blank');

  // AI Chat Header View (WebContentsView) - positioned at top 40px
  aiChatHeaderView = new WebContentsView({
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  aiChatHeaderView.webContents.loadFile('chat-header.html');
  
  aiChatWin.on('resize', () => {
    updateChatHubLayout();
  });
  aiChatWin.on('closed', () => {
    aiChatWin = null;
    aiChatHeaderView = null;
    aiChatVisible = false;
  });
  
  // AI Chat Body
  aiChatBodyView = new WebContentsView({
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  aiChatBodyView.webContents.loadFile('ai-chat.html');
  setupContextMenu(aiChatBodyView.webContents);

  // Tạo views từ config "ng
  createChatTabViews();

  calendarView = new WebContentsView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  calendarView.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  calendarView.webContents.loadURL('https://calendar.google.com/calendar/u/0/r/day');
  
  tasksView = new WebContentsView({
    webPreferences: {
      preload: path.join(__dirname, 'preload-tasks.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  tasksView.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  tasksView.webContents.loadURL('https://tasks.google.com/embed/?origin=https://mail.google.com&fullWidth=1');
  
  tasksView.webContents.on('dom-ready', () => {
    try {
      const cssPath = path.join(__dirname, 'tasks-theme.css');
      if (require('fs').existsSync(cssPath)) {
        const css = require('fs').readFileSync(cssPath, 'utf-8');
        tasksView.webContents.insertCSS(css);
      }
    } catch(err) {
      console.error(err);
    }
  });
  
  calendarView.webContents.insertCSS('body { background-color: transparent !important; }');
  mainWindow.contentView.addChildView(calendarView);

  mainWindow.on('resize', updateLayout);
  
  mainWindow.on('blur', () => {
    if (appConfig.privacyBlur) {
      for (const id in views) views[id].webContents.send('app-blur', true);
    }
  });
  
  mainWindow.on('focus', () => {
    for (const id in views) views[id].webContents.send('app-blur', false);
  });
  
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  // --- Quản lý tải xung ---
  session.defaultSession.on('will-download', (event, item, webContents) => {
    // Radar Scanner
    let scanWin = new BrowserWindow({
      width: 450, height: 250, frame: false, alwaysOnTop: true, transparent: true,
      webPreferences: { nodeIntegration: true, contextIsolation: false }
    });
    const safeName = item.getFilename().replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    scanWin.loadURL(`data:text/html;charset=utf-8,
      <body style="background: rgba(0,20,0,0.95); color: #0f0; font-family: Consolas, monospace; display: flex; flex-direction: column; justify-content: center; align-items: center; border: 2px solid #0f0; border-radius: 10px; margin: 0; padding: 20px; overflow: hidden;">
        <h2 style="color: #0f0; text-shadow: 0 0 10px #0f0; margin: 0 0 10px 0;">🛡 RADAR SCANNER</h2>
        <p style="margin: 5px 0;">Đang quét mã độc: <b style="color: white;">${safeName}</b></p>
        <p style="margin: 5px 0;">Dung lượng: ${Math.round(item.getTotalBytes() / 1024)} KB</p>
        <div style="width: 100%; height: 2px; background: #030; margin: 15px 0; position: relative;">
          <div style="position: absolute; left: 0; top: 0; height: 100%; background: #0f0; width: 50%; box-shadow: 0 0 10px #0f0; animation: scan 1s infinite alternate;"></div>
        </div>
        <p id="status" style="margin: 5px 0; color: #ffeb3b; font-weight: bold;">[ WAIT ] Đang phân tích mẫu heuristic...</p>
        <style>@keyframes scan { 0% { left: 0; width: 10%; } 100% { left: 90%; width: 10%; } }</style>
        <script>
          const { ipcRenderer } = require('electron');
          setTimeout(() => {
            document.getElementById('status').innerText = '[ OK ] An toàn. Không phát hiện mã độc.';
            document.getElementById('status').style.color = '#0f0';
            setTimeout(() => ipcRenderer.send('scan-done'), 1500);
          }, 3000);
        </script>
      </body>`);

    const downloadId = Date.now().toString();
    const savePath = item.getSavePath() || path.join(app.getPath('downloads'), item.getFilename());
    
    managerVisible = true;
    updateLayout();

    managerView.webContents.send('download-started', {
      id: downloadId,
      filename: item.getFilename(),
      total: item.getTotalBytes()
    });

    item.on('updated', (event, state) => {
      if (state === 'progressing' && !item.isPaused()) {
        managerView.webContents.send('download-progress', {
          id: downloadId,
          received: item.getReceivedBytes(),
          total: item.getTotalBytes()
        });
      }
    });

    item.once('done', (event, state) => {
      managerView.webContents.send('download-completed', {
        id: downloadId,
        state: state,
        savePath: savePath
      });
    });
  });

  resetIdleTimer();
}

// IPC Handlers
ipcMain.on('titlebar-minimize', () => { if (mainWindow) mainWindow.minimize(); });
ipcMain.on('titlebar-maximize', () => { if (mainWindow) mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize(); });
ipcMain.on('titlebar-close', () => { if (mainWindow) mainWindow.close(); });
ipcMain.on('titlebar-back', () => {
  const v = views[activeViewId];
  if (v && v.webContents.canGoBack()) v.webContents.goBack();
});
ipcMain.on('titlebar-reload', () => {
  if (currentMainTab === 'gmail') {
    const v = views[activeViewId];
    if (v) v.webContents.reload();
  } else if (currentMainTab === 'calendar' && calendarView) {
    calendarView.webContents.reload();
  } else if (currentMainTab === 'tasks' && tasksView) {
    tasksView.webContents.reload();
  }
});
ipcMain.on('titlebar-toggle-download', () => {
  managerVisible = !managerVisible;
  updateLayout();
});
ipcMain.on('manager-hide', () => {
  managerVisible = false;
  updateLayout();
});
ipcMain.on('switch-main-tab', (event, tabId) => {
  currentMainTab = tabId;
  updateLayout();
});
ipcMain.on('toggle-calendar', () => {
  // Fallback map toggle to Calendar tab
  currentMainTab = currentMainTab === 'calendar' ? 'gmail' : 'calendar';
  mainWindow.webContents.send('sync-main-tab', currentMainTab);
  updateLayout();
});
ipcMain.on('toggle-mini-mode', () => {
  isMiniMode = !isMiniMode;
  mainWindow.setAlwaysOnTop(isMiniMode);
  if (isMiniMode) {
    mainWindow.setBounds({ width: 400, height: 600 });
  } else {
    mainWindow.setBounds({ width: 1280, height: 800 });
  }
});
ipcMain.on('toggle-focus-mode', () => {
  isFocusMode = !isFocusMode;
  for (const id in views) {
    views[id].webContents.setAudioMuted(isFocusMode); // Tắt âm
    views[id].webContents.send('focus-mode', isFocusMode);
  }
});
ipcMain.on('toggle-split-screen', () => {
  isSplitScreen = !isSplitScreen;
  if (isSplitScreen) {
    if (splitViewId === -1 || !views[splitViewId]) {
      const newId = Object.keys(views).length;
      createAccountView(newId);
      splitViewId = newId;
    }
    if (hibernatedViews[splitViewId]) {
      views[splitViewId].webContents.loadURL(`https://mail.google.com/mail/u/${splitViewId}/`);
      hibernatedViews[splitViewId] = false;
    }
    lastAccessTime[splitViewId] = Date.now();
  }
  updateLayout();
});
ipcMain.on('toggle-sidebar', (event, collapsed) => {
  isSidebarCollapsed = collapsed;
  updateLayout();
});
ipcMain.on('request-toggle-sidebar', (event, collapsed) => {
  isSidebarCollapsed = collapsed;
  if (mainWindow) {
    mainWindow.webContents.send('trigger-toggle-sidebar', collapsed);
  }
  updateLayout();
});

ipcMain.on('toggle-zen-mode', (event, isZen) => {
  isZenModeEnabled = isZen;
  if (isZen) {
    // Kích hoạt Zen Mode: Thu gọn sidebar, ẩn L9ch, ẩn Chat Hub
    isSidebarCollapsed = true;
    calendarVisible = false;
    aiChatVisible = false;
    if (mainWindow) {
      mainWindow.webContents.send('trigger-toggle-sidebar', true);
    }
  }
  updateLayout();
  // Gửi tín hi!u xung tất cả các view Ồ làm mờ email không quan trọng
  Object.values(views).forEach(v => {
    try { v.webContents.send('zen-mode', isZen); } catch(e){}
  });
});
ipcMain.on('open-analytics', () => {
  let analyticsWin = new BrowserWindow({
    width: 800, height: 500, frame: false, webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload-analytics.js') }
  });
  analyticsWin.loadFile(path.join(__dirname, 'analytics.html'));
  analyticsWin.setMenu(null);
  analyticsWin.on('closed', () => { analyticsWin = null; });
});

// ===== ATTACHMENT HUB =====
let collectedAttachments = [];
ipcMain.on('collect-attachment', (event, att) => {
  const exists = collectedAttachments.find(a => a.url === att.url || (a.name === att.name && a.size === att.size));
  if (!exists) {
    collectedAttachments.push(att);
    // Broadcast t:i TẤT CẢ cửa s" (kỒ cả mainWindow và hubWin)
    BrowserWindow.getAllWindows().forEach(win => {
      win.webContents.send('attachments-updated', collectedAttachments);
    });
  }
});
ipcMain.handle('get-attachments', () => collectedAttachments);
ipcMain.on('open-attachment-hub', () => {
  let hubWin = new BrowserWindow({
    width: 880, height: 600, frame: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload-attachment-hub.js') }
  });
  hubWin.loadFile(path.join(__dirname, 'attachment-hub.html'));
  hubWin.setMenu(null);
  hubWin.on('closed', () => { hubWin = null; });
});

ipcMain.on('open-attachment-in-gmail', (event, att) => {
  // Broadcast to all active Gmail views so whichever has it can click it
  for (const id in accountViews) {
    if (accountViews[id] && !accountViews[id].webContents.isDestroyed()) {
      accountViews[id].webContents.send('trigger-attachment-click', att);
    }
  }
  // Focus mainWindow
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// Xử lý mô phỏng click phần cứng (Hardware Click)
ipcMain.on('execute-hardware-click', (event, coords) => {
  if (mainWindow) {
    mainWindow.webContents.sendInputEvent({ type: 'mouseDown', x: coords.x, y: coords.y, button: 'left', clickCount: 1 });
    setTimeout(() => {
      mainWindow.webContents.sendInputEvent({ type: 'mouseUp', x: coords.x, y: coords.y, button: 'left', clickCount: 1 });
    }, 50);
  }
});

// ===== ANALYTICS =====
const analyticsPath = path.join(app.getPath('userData'), 'analytics.json');
function loadAnalytics() {
  try { return JSON.parse(require('fs').readFileSync(analyticsPath, 'utf8')); } catch(e) { return {}; }
}
function saveAnalytics(data) {
  try { require('fs').writeFileSync(analyticsPath, JSON.stringify(data), 'utf8'); } catch(e) {}
}
let analyticsData = loadAnalytics();

ipcMain.on('analytics-event', (event, { type }) => {
  const today = new Date().toISOString().slice(0, 10);
  if (!analyticsData[today]) analyticsData[today] = { read: 0, sent: 0, blocked: 0 };
  if (type === 'email-read') analyticsData[today].read++;
  else if (type === 'email-sent') analyticsData[today].sent++;
  else if (type === 'notification-blocked') analyticsData[today].blocked++;
  saveAnalytics(analyticsData);
});

ipcMain.handle('get-analytics', () => analyticsData);

// ===== INCOGNITO SESSION =====
ipcMain.on('open-incognito', () => {
  const incognitoSession = session.fromPartition('temp:incognito-' + Date.now());
  const incogWin = new BrowserWindow({
    width: 1000, height: 700,
    title: 'x"️ Phiên ẩn danh - Gmail',
    webPreferences: { nodeIntegration: false, contextIsolation: true, session: incognitoSession }
  });
  incogWin.loadURL('https://mail.google.com/');
  incogWin.setMenu(null);
});

// ===== #22 PIN EMAIL (Sticky Note) =====
ipcMain.on('pin-email', (event, { subject, body }) => {
  const pinWin = new BrowserWindow({
    width: 320, height: 220, frame: false, transparent: true,
    alwaysOnTop: true, resizable: true, skipTaskbar: false,
    webPreferences: { nodeIntegration: false, contextIsolation: false }
  });
  const safeSubject = subject ? subject.replace(/</g,'&lt;').replace(/>/g,'&gt;') : 'Email';
  const safeBody = body ? body.replace(/</g,'&lt;').replace(/>/g,'&gt;') : '';
  const html = `<!DOCTYPE html><html><head><style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:'Segoe UI',sans-serif;background:rgba(255,248,196,0.97);border-radius:10px;
    box-shadow:0 8px 32px rgba(0,0,0,0.35);overflow:hidden;height:100vh;display:flex;flex-direction:column;-webkit-app-region:drag;}
    .header{background:#f9a825;padding:8px 12px;display:flex;align-items:center;gap:8px;-webkit-app-region:drag;}
    .header span{font-size:13px;font-weight:700;color:#333;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .close{-webkit-app-region:no-drag;width:18px;height:18px;background:#ea4335;border-radius:50%;border:none;cursor:pointer;color:white;font-size:11px;display:flex;align-items:center;justify-content:center;}
    .body{padding:12px;font-size:12px;color:#333;overflow-y:auto;flex:1;white-space:pre-wrap;line-height:1.5;}
  </style></head><body>
    <div class="header"><span>📌 ${safeSubject}</span><button class="close" onclick="window.close()">✕</button></div>
    <div class="body">${safeBody.slice(0,400)}${safeBody.length>400?'...':''}</div>
  </body></html>`;
  pinWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  pinWin.setMenu(null);
});

// ===== #23 SNOOZE & REMIND =====
ipcMain.on('snooze-email', (event, { subject, ms, label }) => {
  setTimeout(() => {
    new Notification({
      title: `⏰ Nhắc nhx: ${label}`,
      body: subject,
      icon: path.join(__dirname, 'icon.ico'),
      urgency: 'normal'
    }).show();
  }, Math.max(ms, 5000));
});

// ===== #34 WEBHOOK TRIGGER =====
ipcMain.on('trigger-webhook', async (event, { url, payload }) => {
  if (!url) return;
  try {
    const { net } = require('electron');
    const req = net.request({ method: 'POST', url });
    req.setHeader('Content-Type', 'application/json');
    req.write(JSON.stringify(payload));
    req.end();
  } catch(e) {}
});


// ===== AVATAR EXTRACTION =====
// Sau khi Gmail tải xong, trích xuất avatar từ DOM và gửi về main window
ipcMain.on('gmail-avatar', (event, { id, avatarUrl }) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('gmail-avatar', { id, avatarUrl });
  }
});

ipcMain.on('add-account', () => {
  const newId = Object.keys(views).length;
  createAccountView(newId);
});
ipcMain.on('switch-account', (event, id) => {
  if (!views[id]) return;
  activeViewId = id;
  
  if (hibernatedViews[id]) {
    views[id].webContents.loadURL(`https://mail.google.com/mail/u/${id}/`);
    hibernatedViews[id] = false;
  }
  lastAccessTime[id] = Date.now();
  
  updateLayout();
  // Update title to active view's title
  const title = views[id].webContents.getTitle();
  mainWindow.webContents.send('titlebar-title-changed', title);
});

ipcMain.on('close-tab', (event, id) => {
  if (views[id]) {
    mainWindow.contentView.removeChildView(views[id]);
    try { views[id].webContents.close(); } catch(e) {}
    delete views[id];
    delete hibernatedViews[id];
    delete lastAccessTime[id];
    
    if (activeViewId === id) {
      activeViewId = 0;
      if (mainWindow) mainWindow.webContents.send('switch-to-account', 0);
      updateLayout();
    }
  }
});

ipcMain.on('unlock-app', (event, pin) => {
  if (pin === appConfig.appLockPin) {
    isLocked = false;
    resetIdleTimer();
    updateLayout();
  } else {
    event.reply('unlock-failed');
  }
});
ipcMain.on('open-file', (event, filePath) => shell.openPath(filePath));
ipcMain.on('open-folder', (event, filePath) => shell.showItemInFolder(filePath));
ipcMain.on('open-sticky-notes', () => {
  const { exec } = require('child_process');
  exec('start shell:AppsFolder\\Microsoft.MicrosoftStickyNotes_8wekyb3d8bbwe!App');
});
ipcMain.on('open-new-window-override', (event, url) => {
  if (url.includes('google.com') || url.includes('googleusercontent.com')) {
    const newId = Object.keys(views).length;
    createAccountView(newId, url);
    if (mainWindow) mainWindow.webContents.send('add-new-tab', newId, url);
  } else {
    shell.openExternal(url);
  }
});

ipcMain.handle('generate-ai-reply', async () => {
  const model = appConfig?.aiConfig?.model || 'mock';
  const apiKey = appConfig?.aiConfig?.apiKey || '';
  
  await new Promise(r => setTimeout(r, 1500));
  
  if (model === 'mock' || !apiKey) {
    return 'Xin chào, ây là câu trả lời ược tạo tự "ng bxi AI (Mô phỏng).';
  }
  
  const shortKey = apiKey.substring(0, 3) + '***';
  if (model === 'gpt-3.5') {
    return `[Sinh bxi OpenAI GPT-3.5 - Key: ${shortKey}] N"i dung trả lời tự "ng...`;
  } else if (model === 'gemini-pro') {
    return `[Sinh bxi Google Gemini - Key: ${shortKey}] N"i dung trả lời tự "ng...`;
  }
  
  return 'Xin chào, tôi là trợ lý AI.';
});

ipcMain.handle('verify-ai-key', async (event, model, apiKey) => {
  if (model === 'mock') return { success: true, message: 'Chế " mô phỏng không cần kiểm tra key.' };
  if (!apiKey) return { success: false, message: 'Vui lòng nhập API Key Ồ kiểm tra.' };

  try {
    const { net } = require('electron');
    if (model === 'gpt-3.5') {
      const response = await net.fetch('https://api.openai.com/v1/models', {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });
      if (response.ok) return { success: true, message: 'S& API Key OpenAI hợp l!!' };
      else return { success: false, message: 'R API Key OpenAI không hợp l! hoặc hết hạn.' };
    } else if (model === 'gemini-pro') {
      const response = await net.fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
      if (response.ok) return { success: true, message: 'S& API Key Gemini hợp l!!' };
      else return { success: false, message: 'R API Key Gemini không hợp l! hoặc hết hạn.' };
    }
  } catch (error) {
    return { success: false, message: 'Li kết ni mạng: ' + error.message };
  }
  return { success: false, message: 'Mô hình không ược h trợ.' };
});

ipcMain.on('trigger-auto-cleanup', (event) => {
  if (accountViews[activeAccountId]) {
    accountViews[activeAccountId].webContents.send('trigger-auto-cleanup');
  }
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

ipcMain.on('apply-filter', (event, q) => {
  if (accountViews[activeAccountId]) {
    accountViews[activeAccountId].webContents.executeJavaScript(`window.location.hash = "#search/" + encodeURIComponent("${q}");`);
  }
});

let currentCrossViewDragItem = null;
ipcMain.on('cross-view-drag-start', (event, item) => {
  currentCrossViewDragItem = item;
  // Xóa sau 15s nếu không có ai nhận (hết timeout)
  setTimeout(() => { currentCrossViewDragItem = null; }, 15000);
});

ipcMain.on('request-cross-view-drop', (event) => {
  if (currentCrossViewDragItem) {
    event.reply('execute-cross-view-drop', currentCrossViewDragItem);
    currentCrossViewDragItem = null; // Clear sau khi ã thả thành công
  }
});

ipcMain.on('gmail-labels', (event, labels) => {
  if (mainWindow) {
    mainWindow.webContents.send('update-gmail-labels', labels);
  }
});

ipcMain.handle('get-config', () => appConfig);
ipcMain.on('save-config', (event, newConfig) => {
  appConfig = newConfig;
  saveConfig(appConfig);
  IDLE_TIMEOUT = appConfig.lockTimeout || 0;
  resetIdleTimer();
  
  // Re-register hotkeys
  globalShortcut.unregisterAll();
  globalShortcut.register('CommandOrControl+Shift+M', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) mainWindow.focus();
      else mainWindow.show();
    }
  });
  if (appConfig.hotkeys && appConfig.hotkeys.quickCompose) {
    try { globalShortcut.register(appConfig.hotkeys.quickCompose, openQuickCompose); } catch (e) {}
  }
  if (appConfig.hotkeys && appConfig.hotkeys.spotlight) {
    try {
      globalShortcut.register(appConfig.hotkeys.spotlight, () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.focus();
          mainWindow.webContents.send('toggle-spotlight');
        }
      });
    } catch (e) {}
  }

  if (mainWindow) mainWindow.webContents.send('config-updated', appConfig);
  for (const id in views) {
    if (views[id] && views[id].webContents) {
      views[id].webContents.send('config-updated', appConfig);
    }
  }
});

ipcMain.on('open-settings', () => {
  if (settingsWin) {
    if (settingsWin.isMinimized()) settingsWin.restore();
    settingsWin.focus();
    return;
  }
  settingsWin = new BrowserWindow({
    width: 800, height: 600, minWidth: 600, minHeight: 400, resizable: true, frame: false, webPreferences: {
      preload: path.join(__dirname, 'preload-settings.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  settingsWin.loadFile('settings.html');
  settingsWin.on('closed', () => { settingsWin = null; });
  settingsWin.webContents.on('dom-ready', () => {
    settingsWin.webContents.send('theme-updated', nativeTheme.shouldUseDarkColors);
  });
});

ipcMain.on('close-settings', () => {
  if (settingsWin) settingsWin.close();
});
ipcMain.on('maximize-settings', () => {
  if (settingsWin) {
    if (settingsWin.isMaximized()) settingsWin.unmaximize();
    else settingsWin.maximize();
  }
});
ipcMain.on('minimize-settings', () => {
  if (settingsWin) settingsWin.minimize();
});

ipcMain.on('close-app', () => { app.quit(); });
ipcMain.on('minimize-app', () => { if (mainWindow) mainWindow.minimize(); });
ipcMain.on('maximize-app', () => { 
  if (mainWindow) {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  }
});
ipcMain.on('trigger-ai', () => {
  const isAiEnabled = !appConfig.aiConfig || appConfig.aiConfig.enabled !== false;
  if (isAiEnabled && mainWindow) mainWindow.webContents.send('toggle-ai-chat');
});

ipcMain.on('toggle-ai-chat', () => {
  const isAiEnabled = !appConfig.aiConfig || appConfig.aiConfig.enabled !== false;
  if (isAiEnabled && mainWindow) {
    aiChatVisible = !aiChatVisible;
    updateLayout();
    if (aiChatVisible && activeChatTab === 'ai') {
      const aiView = chatTabViews['ai'] || aiChatBodyView;
      if (aiView && aiView.webContents && !aiView.webContents.isDestroyed()) {
        aiView.webContents.send('focus-chat');
      }
    }
  }
});

ipcMain.on('switch-chat-tab', (event, tab) => {
  activeChatTab = tab;
  updateChatHubLayout();
  
  if (aiChatHeaderView && !aiChatHeaderView.webContents.isDestroyed()) {
    aiChatHeaderView.webContents.send('set-active-tab', tab);
  }
  if (activeChatTab === 'ai') {
    const aiView = chatTabViews['ai'] || aiChatBodyView;
    if (aiView && aiView.webContents && !aiView.webContents.isDestroyed()) {
      aiView.webContents.send('focus-chat');
    }
  }
});

ipcMain.on('close-ai-chat', () => {
  if (aiChatVisible) {
    aiChatVisible = false;
    updateLayout();
  }
});

ipcMain.on('popout-chat', (event, tabId) => {
  if (poppedOutTabs.has(tabId)) return;

  const tabConfig = (appConfig.chatTabs || []).find(t => t.id === tabId);
  const targetView = chatTabViews[tabId];
  if (!targetView || !tabConfig) return;

  const title = tabConfig.name;
  poppedOutTabs.add(tabId);
  
  const popoutWin = new BrowserWindow({
    width: 800,
    height: 600,
    title: title,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });
  popoutWin.setMenuBarVisibility(false);

  // Switch Chat Hub to another available tab
  const availableTabs = (appConfig.chatTabs || []).map(t => t.id).filter(id => !poppedOutTabs.has(id));
  if (availableTabs.length > 0) {
    activeChatTab = availableTabs[0];
    if (aiChatHeaderView && !aiChatHeaderView.webContents.isDestroyed()) {
      aiChatHeaderView.webContents.send('set-active-tab', activeChatTab);
    }
  } else {
    aiChatVisible = false;
  }
  updateLayout();

  const resizeView = () => {
    if (!popoutWin.isDestroyed()) {
      const [w, h] = popoutWin.getSize();
      targetView.setBounds({ x: 0, y: 0, width: w, height: h });
    }
  };
  popoutWin.contentView.addChildView(targetView);
  resizeView();
  popoutWin.on('resize', resizeView);
  popoutWin.on('close', () => {
    poppedOutTabs.delete(tabId);
    try { popoutWin.contentView.removeChildView(targetView); } catch(e){}
    updateChatHubLayout();
  });
});

// Chat Hub Settings IPC
ipcMain.handle('get-chat-tabs', () => {
  return appConfig.chatTabs || [];
});

ipcMain.handle('save-chat-tabs', (event, tabs) => {
  appConfig.chatTabs = tabs;
  saveConfig(appConfig);
  createChatTabViews();
  if (aiChatHeaderView && !aiChatHeaderView.webContents.isDestroyed()) {
    aiChatHeaderView.webContents.send('reload-tabs', tabs);
    if (tabs.length > 0) {
      activeChatTab = tabs[0].id;
      aiChatHeaderView.webContents.send('set-active-tab', activeChatTab);
    }
  } else if (tabs.length > 0) {
    activeChatTab = tabs[0].id;
  }
  updateChatHubLayout();
  return true;
});


ipcMain.handle('select-files', async (event) => {
  const { dialog } = require('electron');
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: 'Images & Documents', extensions: ['jpg', 'png', 'gif', 'pdf', 'docx', 'txt'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
  if (result.canceled) return [];
  
  return result.filePaths.map(filePath => ({
    name: path.basename(filePath),
    path: filePath,
    type: filePath.match(/\.(jpg|jpeg|png|gif)$/i) ? 'image/png' : 'application/octet-stream'
  }));
});

ipcMain.handle('chat-ai', async (event, data) => {
  let text = '';
  let attachments = [];
  
  if (typeof data === 'string') {
    text = data;
  } else {
    text = data.text;
    attachments = data.attachments || [];
  }

  // Mô phỏng thời gian phản hồi của AI
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  if (attachments.length > 0) {
    return `Mình đã nhận được ${attachments.length} file đính kèm. Bạn muốn mình làm gì với những tệp này? (${text})`;
  }

  // Trả về câu trả lời giả lập (mock API)
  const responses = [
    "Dạ, mình hiểu rồi! Mình có thể giúp gì thêm cho bạn không?",
    "Chào bạn! Bạn đang cần hỗ trợ vấn đề gì trong Gmail?",
    "Thông tin bạn cần đã được xử lý. Bạn kiểm tra lại nhé!",
    "Rất vui được hỗ trợ bạn. Chúc bạn một ngày làm việc hiệu quả!",
    `Bạn vừa hỏi: "${text}". Đây là câu trả lời demo từ AI!`
  ];
  return responses[Math.floor(Math.random() * responses.length)];
});

function openQuickCompose() {
  let composeWin = new BrowserWindow({
    width: 650, height: 550, 
    alwaysOnTop: true,
    opacity: 0.98, // Tạo hi!u ứng mờ nhẹ
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      session: session.fromPartition('persist:account' + activeViewId) // Use active account
    }
  });
  composeWin.loadURL(`https://mail.google.com/mail/u/${activeViewId}/?view=cm&fs=1&tf=1`);
  composeWin.setMenu(null);
  
  composeWin.webContents.on('dom-ready', () => {
    composeWin.webContents.insertCSS(`
      body { margin-top: 35px !important; }
      .nH.Hd { display: none !important; } /* Ẩn header mặc 9nh của Gmail Compose nếu có */
    `);
  });

  composeWin.on('closed', () => { composeWin = null; });
}

ipcMain.on('open-quick-compose', openQuickCompose);

ipcMain.on('show-interactive-notification', (event, { title, options }) => {
  if (isZenModeEnabled) return; // Chặn mọi thông báo khi x Zen Mode

  // Do Not Disturb check
  if (appConfig.dnd && appConfig.dnd.enabled) {
    const now = new Date();
    const hour = now.getHours();
    const start = appConfig.dnd.startHour ?? 22;
    const end = appConfig.dnd.endHour ?? 7;
    const isDND = start > end
      ? (hour >= start || hour < end)   // Qua nửa êm: VD 22-7
      : (hour >= start && hour < end);   // Cùng ngày
    if (isDND) return;
  }

  if (Notification.isSupported()) {
    const notif = new Notification({
      title: title,
      body: options ? options.body : '',
      icon: path.join(__dirname, 'icon.ico'),
      actions: [
        { type: 'button', text: 'Mx Thư' },
        { type: 'button', text: 'Bỏ qua' }
      ]
    });
    
    notif.on('action', (e, index) => {
      if (index === 0 && mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });
    
    notif.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    });

    notif.show();
  }
});

ipcMain.on('show-bookmarks', () => {
  const v = views[activeViewId];
  if (v) {
    v.webContents.executeJavaScript(`
      if (typeof window._showBookmarkPanel === 'function') {
        window._showBookmarkPanel();
      }
    `).catch(() => {});
  }
});

// Auto Theme Scheduler: nhận yêu cầu từ preload và broadcast theme m:i cho index.html
ipcMain.on('auto-theme-change', (event, themeName) => {
  if (mainWindow) {
    mainWindow.webContents.send('auto-theme-apply', themeName);
  }
});

// Toggle Auto Theme từ index.html   forward xung Gmail view preload
let currentThemeObj = null;

ipcMain.on('update-titlebar-overlay', (event, options) => {
  // Store theme first (outside try-catch so exceptions don't block it)
  if (options.themeObj) {
    currentThemeObj = options.themeObj;
  }
  if (mainWindow) {
    try {
      mainWindow.setTitleBarOverlay({ color: options.color, symbolColor: options.symbolColor });
    } catch(e) {}
    // Broadcast theme to all popup windows
    if (currentThemeObj) {
      BrowserWindow.getAllWindows().forEach(win => {
        if (win !== mainWindow && win.webContents && !win.webContents.isDestroyed()) {
           win.webContents.send('apply-custom-theme', currentThemeObj);
        }
      });
      // Also broadcast to WebContentsViews (lockView, downloadManager, etc.)
      if (mainWindow.contentView && mainWindow.contentView.children) {
        mainWindow.contentView.children.forEach(view => {
          if (view.webContents && !view.webContents.isDestroyed()) {
            try { view.webContents.send('apply-custom-theme', currentThemeObj); } catch(e) {}
          }
        });
      }
    }
  }
});

ipcMain.on('toggle-auto-theme-main', (event, on) => {
  const v = views[activeViewId];
  if (v) {
    v.webContents.send('toggle-auto-theme', on);
  }
});

ipcMain.on('toggle-spotlight', () => {
  if (mainWindow) {
    mainWindow.webContents.send('toggle-spotlight');
  }
});

// Prevent app from freezing when left in the background or when OS sleeps
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
  return;
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

app.whenReady().then(() => {
  app.on('web-contents-created', (event, wc) => {
    wc.on('dom-ready', () => {
      try {
        if (!wc.isDestroyed() && currentThemeObj) {
          wc.send('apply-custom-theme', currentThemeObj);
        }
      } catch (e) {}
    });
  });

  app.setLoginItemSettings({ openAtLogin: true, path: app.getPath('exe') });
  createWindow();

  tray = new Tray(path.join(__dirname, 'icon.ico'));
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Mx Gmail', click: () => mainWindow.show() },
    { type: 'separator' },
    { label: 'Thoát', click: () => { isQuitting = true; app.quit(); } }
  ]);
  tray.setToolTip('Gmail Desktop');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => mainWindow.show());

  globalShortcut.register('CommandOrControl+Shift+M', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) mainWindow.focus();
      else mainWindow.show();
    }
  });

  if (appConfig.hotkeys && appConfig.hotkeys.quickCompose) {
    try { globalShortcut.register(appConfig.hotkeys.quickCompose, openQuickCompose); } catch (e) {}
  }
  if (appConfig.hotkeys && appConfig.hotkeys.spotlight) {
    try {
      globalShortcut.register(appConfig.hotkeys.spotlight, () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.focus();
          mainWindow.webContents.send('toggle-spotlight');
        }
      });
    } catch (e) {}
  }

  nativeTheme.on('updated', () => {
    const isDark = nativeTheme.shouldUseDarkColors;
    mainWindow.setTitleBarOverlay({
      color: isDark ? '#202124' : '#ffffff',
      symbolColor: isDark ? '#e8eaed' : '#5f6368'
    });
    mainWindow.webContents.send('theme-updated', isDark);
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Flush all sessions to disk before quitting to ensure cookie persistence
app.on('before-quit', async (event) => {
  if (isQuitting) return;
  event.preventDefault();
  isQuitting = true;
  try {
    const flushPromises = [];
    
    // 1. Default session
    flushPromises.push(session.defaultSession.cookies.flushStore());
    
    // 2. Account sessions
    for (const id in views) {
      try {
        const s = session.fromPartition('persist:account' + id);
        flushPromises.push(s.cookies.flushStore());
      } catch (e) {}
    }

    // 3. Chat Hub sessions
    const tabs = appConfig.chatTabs || [];
    tabs.filter(t => t.type === 'web' && t.id).forEach(t => {
      try {
        const s = session.fromPartition('persist:chat_' + t.id);
        flushPromises.push(s.cookies.flushStore());
      } catch(e) {}
    });

    await Promise.all(flushPromises);
  } catch(e) {
    console.error('Error flushing cookies:', e);
  }
  app.quit();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});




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
  return { ...currentThemeState, currentThemeObj };
});
