const fs = require('fs');
const path = require('path');
const { app } = require('electron');

const configPath = path.join(app.getPath('userData'), 'config.json');

const defaultConfig = {
  appLockPin: '1234',
  // Lock timeout in milliseconds (default 15 minutes)
  lockTimeout: 15 * 60 * 1000,
  blockTracking: true,
  liveWallpaper: true,
  privacyBlur: false,
  chromeVersionBump: 20,
  aiConfig: { enabled: false, model: 'mock', apiKey: '' },
  hotkeys: {
    quickCompose: 'CommandOrControl+Shift+C',
    spotlight: 'CommandOrControl+K'
  },
  quickFilters: [
    { id: '1', name: 'Thư Sếp', query: 'from:boss', icon: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z', color: '#ea4335' },
    { id: '2', name: 'Có Đính kèm', query: 'has:attachment', icon: 'M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5a2.5 2.5 0 015 0v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5a2.5 2.5 0 005 0V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z', color: '#fbbc05' },
    { id: '3', name: 'Thư Chưa đọc', query: 'is:unread', icon: 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z', color: '#34a853' }
  ],
  chatTabs: [
    { id: 'ai',        name: 'AI',        icon: '✨',  type: 'builtin' },
    { id: 'messenger', name: 'Messenger', icon: '💬',  type: 'web', url: 'https://www.messenger.com/' },
    { id: 'zalo',  name: 'Zalo',  icon: '💭', type: 'web', url: 'https://chat.zalo.me/' }
  ],
  dnd: {
    enabled: false,
    startHour: 22,   // Bắt đầu DND lúc 10 tối
    endHour: 7       // Kết thúc DND lúc 7 sáng
  }
};

function loadConfig() {
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8');
      const parsed = JSON.parse(data);
      const merged = { ...defaultConfig, ...parsed };

      // Backwards compatibility / key normalization
      if (typeof parsed.idleTimeout !== 'undefined' && typeof parsed.lockTimeout === 'undefined') {
        // old value was in minutes
        merged.lockTimeout = parsed.idleTimeout * 60000;
      }
      if (typeof parsed.antiTracking !== 'undefined' && typeof parsed.blockTracking === 'undefined') {
        merged.blockTracking = parsed.antiTracking;
      }
      if (typeof parsed.dynamicWallpaper !== 'undefined' && typeof parsed.liveWallpaper === 'undefined') {
        merged.liveWallpaper = parsed.dynamicWallpaper;
      }
      if (parsed.hotkeys) {
        merged.hotkeys = merged.hotkeys || {};
        if (typeof parsed.hotkeys.compose !== 'undefined' && typeof parsed.hotkeys.quickCompose === 'undefined') {
          merged.hotkeys.quickCompose = parsed.hotkeys.compose;
        }
        if (typeof parsed.hotkeys.spotlight !== 'undefined') {
          merged.hotkeys.spotlight = parsed.hotkeys.spotlight;
        }
      }

      return merged;
    }
  } catch (e) {
    console.error('Lỗi khi đọc file config:', e);
  }
  return defaultConfig;
}

function saveConfig(config) {
  try {
    // Normalize keys before saving to keep canonical shape
    const out = { ...config };
    if (typeof out.idleTimeout !== 'undefined' && typeof out.lockTimeout === 'undefined') {
      out.lockTimeout = out.idleTimeout * 60000;
      delete out.idleTimeout;
    }
    if (typeof out.antiTracking !== 'undefined') {
      out.blockTracking = out.antiTracking;
      delete out.antiTracking;
    }
    if (typeof out.dynamicWallpaper !== 'undefined') {
      out.liveWallpaper = out.dynamicWallpaper;
      delete out.dynamicWallpaper;
    }
    if (out.hotkeys && typeof out.hotkeys.compose !== 'undefined') {
      out.hotkeys.quickCompose = out.hotkeys.compose;
      delete out.hotkeys.compose;
    }

    fs.writeFileSync(configPath, JSON.stringify(out, null, 2));
  } catch (e) {
    console.error('Lỗi khi ghi file config:', e);
  }
}

module.exports = {
  loadConfig,
  saveConfig
};
