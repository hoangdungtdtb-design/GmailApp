const fs = require('fs');

// The smart theme injection script that:
// 1. Fetches current theme immediately on load
// 2. Also listens for future theme changes
const themeScript = `
<script>
  (function() {
    // Apply theme CSS to document
    function applyThemeObj(t) {
      if (!t || typeof t !== 'object') return;
      let style = document.getElementById('custom-theme-style');
      if (!style) {
        style = document.createElement('style');
        style.id = 'custom-theme-style';
        document.head.appendChild(style);
      }
      const isDark = t.dark !== undefined ? t.dark : (t.bg && parseInt(t.bg.slice(1,3),16) < 80);
      if (isDark) document.body.classList.add('dark');
      else document.body.classList.remove('dark');
      
      // Override ALL CSS variables used by the page
      style.textContent = \`
        :root {
          --bg: \${t.bg} !important;
          --surface: \${t.sidebar} !important;
          --surface2: \${t.sidebar} !important;
          --sidebar: \${t.sidebar} !important;
          --accent: \${t.accent} !important;
          --text: \${t.text} !important;
          --text-muted: \${t.text}99 !important;
          --border: \${t.accent}33 !important;
        }
        body, body.dark {
          background-color: var(--bg) !important;
          color: var(--text) !important;
        }
        #titlebar, .title-bar, header, .header, .toolbar, #toolbar {
          background-color: var(--surface) !important;
          border-color: var(--border) !important;
        }
        #sidebar, nav, .nav, .sidebar {
          background-color: var(--surface) !important;
        }
        .setting-group, .card, .modal, .dialog, .panel, .box,
        .att-card, .download-item, .analytics-card, .chat-message,
        .filter-btn, .preset-btn, .nav-item, #grid-container, .chat-input-area {
          background-color: var(--surface2) !important;
          border-color: var(--border) !important;
          color: var(--text) !important;
        }
        .filter-btn.active, .nav-item.active, .btn-primary,
        .filter-btn:hover, button.btn-save, #btn-send-chat,
        .att-type-badge {
          background-color: var(--accent) !important;
          border-color: var(--accent) !important;
          color: #fff !important;
        }
        input[type="text"], input[type="password"], input[type="email"],
        input[type="search"], textarea, select, #search, #chat-input {
          background-color: var(--bg) !important;
          color: var(--text) !important;
          border-color: var(--border) !important;
        }
        a { color: var(--accent) !important; }
        .progress-bar { background-color: var(--accent) !important; }
        button.close-btn:not(:hover), .close-btn:not(:hover) { color: var(--text) !important; }
        #empty-state h2, h1, h2, h3 { color: var(--text) !important; }
        p, span, label { color: var(--text) !important; }
      \`;
    }

    // Find the right API bridge
    function getApplyFn(apiObj) {
      if (apiObj && apiObj.onApplyCustomTheme) return (cb) => apiObj.onApplyCustomTheme(cb);
      return null;
    }
    function getGetFn(apiObj) {
      if (apiObj && apiObj.getCurrentTheme) return () => apiObj.getCurrentTheme();
      return null;
    }

    const apis = [
      window.electronAPI,
      window.settingsAPI,
      window.analyticsAPI,
      window.attachmentHubAPI
    ];

    let applyFn = null, getFn = null;
    for (const api of apis) {
      if (!applyFn) applyFn = getApplyFn(api);
      if (!getFn) getFn = getGetFn(api);
    }

    // Fallback: direct ipcRenderer for nodeIntegration=true windows
    if (!applyFn && typeof require !== 'undefined') {
      try {
        const { ipcRenderer } = require('electron');
        applyFn = (cb) => ipcRenderer.on('apply-custom-theme', (e, t) => cb(t));
        getFn = () => ipcRenderer.invoke('get-current-theme-state');
      } catch(e) {}
    }

    // 1. Listen for future theme changes
    if (applyFn) {
      applyFn(applyThemeObj);
    }

    // 2. Fetch and apply current theme immediately on load
    if (getFn) {
      getFn().then(state => {
        if (state && state.currentThemeObj) {
          applyThemeObj(state.currentThemeObj);
        }
      }).catch(() => {});
    }
  })();
</script>
</body>
`;

const files = [
  'settings.html',
  'app-lock.html',
  'analytics.html',
  'attachment-hub.html',
  'chat-header.html',
  'download-manager.html',
  'offline.html',
  'theme-customizer.html'
];

files.forEach(file => {
  if (!fs.existsSync(file)) return;
  let content = fs.readFileSync(file, 'utf8');
  
  // Remove previous injections (any previous script block with applyThemeFn or custom-theme-style that we added)
  const oldInjectionRegex = /<script>\s*\(function\(\)\s*\{[\s\S]*?applyThemeObj[\s\S]*?<\/script>\s*<\/body>/g;
  content = content.replace(oldInjectionRegex, '</body>');
  const oldInjection2Regex = /<script>\s*\(function\(\)\s*\{[\s\S]*?applyThemeFn[\s\S]*?<\/script>\s*<\/body>/g;
  content = content.replace(oldInjection2Regex, '</body>');
  const oldInjection3Regex = /<script>\s*if\s*\(window\.electronAPI\s*&&\s*window\.electronAPI\.onApplyCustomTheme[\s\S]*?<\/script>\s*<\/body>/g;
  content = content.replace(oldInjection3Regex, '</body>');
  
  // Inject new script before </body>
  content = content.replace('</body>', themeScript);
  fs.writeFileSync(file, content, 'utf8');
  console.log('Updated: ' + file);
});
