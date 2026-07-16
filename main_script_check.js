



    let appConfig = {};



    // Ẩn Download Manager khi click ra ngoài



    document.addEventListener('mousedown', (e) => {



      if (!e.target.closest('#btn-download')) {



        window.electronAPI.hideManager && window.electronAPI.hideManager();



      }



    });







    // Cập nhật Sng hS



    setInterval(() => {



      const clockEl = document.getElementById('titlebar-clock');



      if (clockEl) {



        const now = new Date();



        clockEl.textContent = now.toLocaleString('vi-VN', { 



          day: '2-digit', month: '2-digit', year: 'numeric', 



          hour: '2-digit', minute: '2-digit', second: '2-digit'



        });



      }



    }, 1000);







    // Các nút trên Title Bar



    document.getElementById('btn-back').addEventListener('click', () => {



      window.electronAPI.goBack();



    });



    document.getElementById('btn-reload').addEventListener('click', () => {



      window.electronAPI.reload();



    });



    document.getElementById('btn-download').addEventListener('click', function() {



      this.style.background = '#e8eaed';



      setTimeout(() => this.style.background = '', 200);



      window.electronAPI.toggleDownload();



    });



    document.getElementById('btn-compose').addEventListener('click', () => {



      window.electronAPI.openQuickCompose();



    });



    document.getElementById('btn-calendar').addEventListener('click', () => {



      window.electronAPI.toggleCalendar();



    });



    document.getElementById('btn-analytics').addEventListener('click', () => {



      window.electronAPI.openAnalytics();



    });







    // macOS window controls



    const btnMinimize = document.getElementById('btn-minimize');



    if (btnMinimize) btnMinimize.addEventListener('click', () => window.electronAPI.minimizeApp());



    const btnMaximize = document.getElementById('btn-maximize');



    if (btnMaximize) btnMaximize.addEventListener('click', () => window.electronAPI.maximizeApp());



    const btnClose = document.getElementById('btn-close');



    if (btnClose) btnClose.addEventListener('click', () => window.electronAPI.closeApp());







    document.getElementById('btn-cleanup').addEventListener('click', () => {



      if (confirm('Tự ng quét và chn tất cả Th  Quảng Cáo / Mạng Xã Hi  bạn xóa hàng loạt.\n\nThực hi⬡n ngay?')) {



        window.electronAPI.triggerAutoCleanup();



      }



    });







    document.getElementById('btn-focus').addEventListener('click', function() {



      this.style.color = this.style.color === 'rgb(234, 67, 53)' ? '' : '#ea4335';



      window.electronAPI.toggleFocusMode();



    });







    // ===== ADVANCED SEARCH BUILDER =====



    document.getElementById('btn-search-builder').addEventListener('click', () => {



      document.getElementById('search-builder-overlay')?.remove();



      



      const overlay = document.createElement('div');



      overlay.id = 'search-builder-overlay';



      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99998;display:flex;align-items:flex-start;justify-content:center;padding-top:60px;backdrop-filter:blur(4px);';



      



      const box = document.createElement('div');



      box.style.cssText = 'background:#1c1e26;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:24px;width:520px;box-shadow:0 20px 60px rgba(0,0,0,0.7);';



      



      const conditions = [



        { label: 'Từ ng i gửi', op: 'from:', placeholder: 'vd: boss@company.com' },



        { label: 'Gửi ến', op: 'to:', placeholder: 'vd: me@gmail.com' },



        { label: 'Tiêu  chứa', op: 'subject:', placeholder: 'vd: Báo cáo tuần' },



        { label: 'Có từ khóa', op: '', placeholder: 'vd: hợp Sng' },



        { label: 'Có ính kèm', op: 'has:attachment', placeholder: '', fixed: true },



        { label: 'Ch a c', op: 'is:unread', placeholder: '', fixed: true },



        { label: 'Có gắn sao', op: 'is:starred', placeholder: '', fixed: true },



        { label: 'Trong khoảng thi gian', op: 'newer_than:', placeholder: 'vd: 7d, 1m, 1y' },



        { label: 'Kích th ⬺c h n (MB)', op: 'larger:', placeholder: 'vd: 5m' },



      ];



      



      let activeFilters = {};



      



      box.innerHTML = `



        <div style="font-size:16px;font-weight:700;color:#e8eaed;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">



          <span>👍 Bộ lọc tìm kiếm nâng cao</span>



          <span style="cursor:pointer;color:#9aa0a6;font-size:20px;" id="sb-close">⬢</span>



        </div>



        <div id="sb-conditions" style="display:grid;gap:8px;margin-bottom:16px;"></div>



        <div style="background:rgba(255,255,255,0.04);border-radius:10px;padding:10px 14px;margin-bottom:16px;">



          <div style="font-size:10px;color:#9aa0a6;margin-bottom:4px;">Câu lệnh tìm kiếm:</div>



          <div id="sb-preview" style="font-size:13px;color:#8ab4f8;font-family:monospace;word-break:break-all;">Chọn điều kiện phía trên...</div>



        </div>



        <div style="display:flex;gap:10px;">



          <button id="sb-search-btn" style="flex:1;background:linear-gradient(135deg,#1a73e8,#0d47a1);color:white;border:none;padding:10px;border-radius:10px;cursor:pointer;font-size:14px;font-weight:700;">👍 Tìm kiếm</button>



          <button id="sb-clear-btn" style="background:rgba(255,255,255,0.05);color:#9aa0a6;border:1px solid rgba(255,255,255,0.1);padding:10px 16px;border-radius:10px;cursor:pointer;font-size:14px;">Xóa tất cả</button>



        </div>



      `;



      



      const conditionsEl = box.querySelector('#sb-conditions');



      const previewEl = box.querySelector('#sb-preview');



      



      function buildQuery() {



        const parts = [];



        conditions.forEach((c, idx) => {



          if (c.fixed) {



            if (activeFilters[idx]) parts.push(c.op);



          } else {



            const val = activeFilters[idx];



            if (val) parts.push(c.op + val);



          }



        });



        return parts.join(' ');



      }



      



      function renderConditions() {



        conditionsEl.innerHTML = '';



        conditions.forEach((c, idx) => {



          const row = document.createElement('div');



          row.style.cssText = 'display:flex;align-items:center;gap:10px;';



          



          if (c.fixed) {



            const label = document.createElement('label');



            label.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;color:#e8eaed;font-size:13px;background:rgba(255,255,255,0.04);padding:8px 12px;border-radius:8px;width:100%;';



            const cb = document.createElement('input');



            cb.type = 'checkbox';



            cb.checked = !!activeFilters[idx];



            cb.style.accentColor = '#1a73e8';



            cb.addEventListener('change', () => {



              activeFilters[idx] = cb.checked ? true : null;



              previewEl.textContent = buildQuery() || 'Chọn điều kiện phía trên...';



            });



            label.appendChild(cb);



            label.appendChild(document.createTextNode(c.label));



            row.appendChild(label);



          } else {



            const lbl = document.createElement('div');



            lbl.textContent = c.label;



            lbl.style.cssText = 'font-size:12px;color:#9aa0a6;width:130px;flex-shrink:0;';



            const inp = document.createElement('input');



            inp.type = 'text';



            inp.placeholder = c.placeholder;



            inp.value = activeFilters[idx] || '';



            inp.style.cssText = 'flex:1;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#e8eaed;padding:7px 12px;border-radius:8px;font-size:13px;outline:none;';



            inp.addEventListener('input', () => {



              activeFilters[idx] = inp.value.trim() || null;



              previewEl.textContent = buildQuery() || 'Chọn điều kiện phía trên...';



            });



            inp.addEventListener('focus', () => inp.style.borderColor = '#1a73e8');



            inp.addEventListener('blur', () => inp.style.borderColor = 'rgba(255,255,255,0.1)');



            row.appendChild(lbl);



            row.appendChild(inp);



          }



          conditionsEl.appendChild(row);



        });



      }



      



      renderConditions();



      



      box.querySelector('#sb-close').onclick = () => overlay.remove();



      box.querySelector('#sb-search-btn').onclick = () => {



        const q = buildQuery();



        if (q) { window.electronAPI.applyFilter(q); overlay.remove(); }



        else alert('Vui lòng chn ít nhất mt iu ki⬡n!');



      };



      box.querySelector('#sb-clear-btn').onclick = () => {



        activeFilters = {};



        previewEl.textContent = 'Chọn điều kiện phía trên...';



        renderConditions();



      };



      



      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };



      overlay.appendChild(box);



      document.body.appendChild(overlay);



    });







    // ===== INBOX ZERO TRACKER =====



    function updateInboxZero(unreadCount) {



      const countEl = document.getElementById('inbox-zero-count');



      const barEl = document.getElementById('inbox-zero-bar');



      const iconEl = document.getElementById('inbox-zero-icon');



      if (!countEl || !barEl) return;



      



      const DAILY_GOAL = 20; // Mục tiêu Inbox Zero: xử lý ⬰ 20 th 



      const progress = Math.min(100, Math.max(0, ((DAILY_GOAL - unreadCount) / DAILY_GOAL) * 100));



      



      countEl.textContent = unreadCount > 0 ? `${unreadCount} ch a c` : '🎉 Inbox Zero!';



      barEl.style.width = progress + '%';



      



      if (unreadCount === 0) {



        iconEl.textContent = '⬠';



        document.getElementById('inbox-zero-widget').style.borderColor = '#34a853';



        document.getElementById('inbox-zero-widget').style.color = '#34a853';



      } else if (unreadCount <= 5) {



        iconEl.textContent = '👍';



        document.getElementById('inbox-zero-widget').style.borderColor = '#fbbc04';



        document.getElementById('inbox-zero-widget').style.color = '#fbbc04';



      } else {



        iconEl.textContent = 'S';



        document.getElementById('inbox-zero-widget').style.borderColor = 'rgba(26,115,232,0.2)';



        document.getElementById('inbox-zero-widget').style.color = '#1a73e8';



      }



    }



    



    // Lắng nghe title thay ⬢i  extract s th  ch a c



    window.electronAPI.onTitleChanged((event, title) => {



      document.querySelector('.window-title').textContent = title;



      const match = title.match(/\((\d+)\)/);



      if (match) {



        updateInboxZero(parseInt(match[1]));



      } else if (title.includes('Gmail')) {



        updateInboxZero(0);



      }



    });



    document.getElementById('btn-mini').addEventListener('click', () => {



      window.electronAPI.toggleMiniMode();



    });



    const toggleBtn = document.getElementById('titlebar-sidebar-toggle');



    if (toggleBtn) {



      toggleBtn.addEventListener('click', () => {



        const sidebar = document.getElementById('sidebar');



        const icon = document.getElementById('sidebar-toggle-icon');



        if (sidebar.classList.contains('collapsed')) {



          sidebar.classList.remove('collapsed');



          icon.setAttribute('d', 'M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z'); // Left arrow



          window.electronAPI.toggleSidebar(false);



        } else {



          sidebar.classList.add('collapsed');



          icon.setAttribute('d', 'M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z'); // Right arrow



          window.electronAPI.toggleSidebar(true);



        }



      });



    }







    const aiBubble = document.getElementById('ai-bubble');



    if (aiBubble) {



      aiBubble.addEventListener('click', () => {



        window.electronAPI.triggerAi();



      });



    }



    



    if (window.electronAPI.onTriggerToggleSidebar) {



      window.electronAPI.onTriggerToggleSidebar((event, collapsed) => {



        const sidebar = document.getElementById('sidebar');



        if (collapsed) {



          sidebar.classList.add('collapsed');



        } else {



          sidebar.classList.remove('collapsed');



        }



      });



    }







    // Settings



    document.getElementById('btn-settings').addEventListener('click', () => {



      window.electronAPI.openSettings();



    });







    // ===== MUSIC PLAYER =====



    function playMusic(btn) {



      document.querySelectorAll('.music-track-btn').forEach(b => b.classList.remove('playing'));



      btn.classList.add('playing');



      const iframe = document.getElementById('music-iframe');



      iframe.src = btn.dataset.src;



    }



    function stopMusic() {



      document.querySelectorAll('.music-track-btn').forEach(b => b.classList.remove('playing'));



      document.getElementById('music-iframe').src = '';



      document.getElementById('music-player').classList.remove('visible');



    }



    // Music button toggle
    document.getElementById('btn-music').addEventListener('click', (e) => {
      e.stopPropagation();
      const mp = document.getElementById('music-player');
      if (mp) mp.classList.toggle('visible');
    });

    // Theme button toggle
    document.getElementById('btn-theme')?.addEventListener('click', () => {
      const themePanel = document.getElementById('theme-panel');
      if (themePanel) themePanel.classList.toggle('visible');
    });

    // Close music player when clicking outside



    document.addEventListener('mousedown', (e) => {



      const mp = document.getElementById('music-player');



      if (mp && !e.target.closest('#music-player') && !e.target.closest('#btn-music')) {



        mp.classList.remove('visible');



      }



    });







    // ===== WEATHER WIDGET =====



    const WEATHER_ICONS = {'01d':'☀️','01n':'🌙','02d':'⛅','02n':'⛅','03d':'☁️','03n':'☁️','04d':'☁️','04n':'☁️','09d':'🌧️','09n':'🌧️','10d':'🌦️','10n':'🌦️','11d':'⛈️','11n':'⛈️','13d':'❄️','13n':'❄️','50d':'🌫️','50n':'🌫️'};



    async function loadWeather() {



      try {



        // Lấy v⬹ trí từ IP (free, không cần API key)



        const geo = await fetch('https://ipapi.co/json/').then(r=>r.json());



        const lat = geo.latitude, lon = geo.longitude, city = geo.city;



        // Open-Meteo: free weather API, không cần API key



        const weather = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`).then(r=>r.json());



        const wc = weather.current_weather?.weathercode;



        const temp = Math.round(weather.current_weather?.temperature);



        const WMO_ICONS = {0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌧️',53:'🌧️',55:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',71:'❄️',73:'❄️',75:'❄️',80:'🌧️',81:'🌧️',82:'⛈️',95:'⛈️'};



        const icon = WMO_ICONS[wc] || '';



        document.getElementById('weather-icon').textContent = icon;



        document.getElementById('weather-temp').textContent = `${temp}C`;



        document.getElementById('weather-city').textContent = city || '';



        document.getElementById('weather-widget').style.display = 'flex';



      } catch(e) {



        // Weather loading failed silently



      }



    }



    loadWeather();



    setInterval(loadWeather, 10 * 60 * 1000); // Refresh every 10 minutes







    // ===== AVATAR FROM GMAIL =====



    if (window.electronAPI && window.electronAPI.onGmailAvatar) {



      window.electronAPI.onGmailAvatar((event, { id, avatarUrl }) => {



        const btn = document.getElementById('acc-' + id);



        if (btn && avatarUrl) {



          btn.style.backgroundImage = `url('${avatarUrl}')`;



          btn.style.backgroundSize = 'cover';



          btn.style.backgroundPosition = 'center';



          btn.textContent = '';



          btn.style.border = '2px solid #1a73e8';



        }



      });



    }











    const colors = ['#1a73e8', '#ea4335', '#fbbc04', '#34a853', '#673ab7', '#3f51b5', '#00bcd4', '#e91e63'];



    function renderGmailLabels(labels) {



      if (!labels) return;



      const rs = document.getElementById('sidebar');



      // Xóa các filter c& (có class filter-icon-btn)



      document.querySelectorAll('.filter-icon-btn').forEach(el => el.remove());



      



      labels.forEach((f, i) => {



        const btn = document.createElement('div');



        btn.className = 'filter-icon-btn';



        btn.style.backgroundColor = colors[i % colors.length];



        btn.title = 'Nhãn: ' + f.name;



        btn.textContent = f.name.charAt(0).toUpperCase();



        btn.style.fontWeight = 'bold';



        btn.style.fontSize = '18px';



        btn.onclick = () => window.electronAPI.applyFilter(f.query);



        rs.insertBefore(btn, document.getElementById('btn-split'));



      });



    }







    if (window.electronAPI.onUpdateGmailLabels) {



      window.electronAPI.onUpdateGmailLabels((event, labels) => renderGmailLabels(labels));



    }







    document.getElementById('btn-split').addEventListener('click', function() {



      this.style.borderColor = this.style.borderColor ? '' : '#1a73e8';



      window.electronAPI.toggleSplitScreen();



    });







    document.getElementById('btn-sticky-notes').addEventListener('click', () => {



      window.electronAPI.openStickyNotes();



    });







    window.electronAPI.getConfig().then(config => {



      // Load settings and apply live wallpaper



      if (config.liveWallpaper !== false) {



        document.body.classList.add('live-wallpaper');



      } else {



        document.body.classList.remove('live-wallpaper');



      }



      



      // Khởi tạo Custom Quick Filters



      const filtersContainer = document.getElementById('custom-filters');



      if(filtersContainer && config.quickFilters) {



          config.quickFilters.forEach(f => {



            const btn = document.createElement('div');



            btn.className = 'icon-btn';



            btn.style.color = f.color;



            btn.title = f.name;



            btn.innerHTML = `<svg viewBox="0 0 24 24"><path d="${f.icon}"/></svg>`;



            btn.onclick = () => window.electronAPI.applyFilter(f.query);



            filtersContainer.appendChild(btn);



          });



      }



    });







    // Các nút a tài khoản



    const sidebar = document.getElementById('sidebar');



    const btnAddAcc = document.getElementById('btn-add-acc');



    let accountCount = 1;







    sidebar.addEventListener('click', (e) => {



      const btn = e.target.closest('.account-btn');



      if (!btn) return; // FIX: Click ra ngoài khoảng trống không b⬹ li



      if (btn.id === 'btn-split') return; // B qua nút split



      if (btn.id === 'btn-attachment-hub') {



        window.electronAPI.openAttachmentHub();



        return;



      }



      if (btn.id === 'btn-music') {



        document.getElementById('music-player').classList.toggle('visible');



        return;



      }



      if (btn.id === 'btn-theme') {



        openThemePicker();



        return;



      }



      if (btn.id === 'btn-incognito') {



        window.electronAPI.openIncognito();



        return;



      }



      if (btn.id === 'btn-zen-mode') {



        const isZen = btn.classList.toggle('zen-active');



        btn.style.backgroundColor = isZen ? '#ea4335' : '';



        btn.style.color = isZen ? 'white' : '';



        window.electronAPI.toggleZenMode(isZen);



        return;



      }







      if (btn.id === 'btn-add-acc') {



        // Thêm tài khoản m⬺i



        const id = accountCount++;



        const newBtn = document.createElement('div');



        newBtn.className = 'account-btn ' + (document.getElementById('ws-work').classList.contains('active') ? 'ws-work-acc' : 'ws-personal-acc');



        newBtn.id = `acc-${id}`;



        newBtn.title = `Tài khoản ${id + 1}`;



        newBtn.textContent = id + 1;



        sidebar.insertBefore(newBtn, btnAddAcc);



        



        window.electronAPI.addAccount();



        switchAccount(newBtn, id);



      } else {



        // Chuyn ⬢i tài khoản



        const idStr = btn.id.replace('acc-', '');



        switchAccount(btn, parseInt(idStr));



      }



    });







    function switchAccount(btn, id) {



      document.querySelectorAll('.account-btn').forEach(b => b.classList.remove('active'));



      document.querySelectorAll('.app-tab').forEach(t => t.classList.remove('active'));



      btn.classList.add('active');



      const mainTab = document.getElementById('main-gmail-tab');



      if (mainTab) mainTab.classList.add('active');



      window.electronAPI.switchAccount(id);



    }



    



    document.getElementById('main-gmail-tab').addEventListener('click', () => {



       let activeSidebar = document.querySelector('.account-btn.active:not(#btn-add-acc)');



       if (!activeSidebar) activeSidebar = document.querySelector('.ws-work-acc') || document.getElementById('acc-0');



       if (activeSidebar) {



         const id = activeSidebar.id.replace('acc-', '');



         switchAccount(activeSidebar, parseInt(id));



       }



    });







    // Workspace logic



    const wsWork = document.getElementById('ws-work');



    const wsPersonal = document.getElementById('ws-personal');



    wsWork.addEventListener('click', () => {



      wsWork.classList.add('active'); wsPersonal.classList.remove('active');



      document.querySelectorAll('.ws-personal-acc').forEach(b => b.style.display = 'none');



      document.querySelectorAll('.ws-work-acc').forEach(b => b.style.display = 'flex');



    });



    wsPersonal.addEventListener('click', () => {



      wsPersonal.classList.add('active'); wsWork.classList.remove('active');



      document.querySelectorAll('.ws-work-acc').forEach(b => b.style.display = 'none');



      document.querySelectorAll('.ws-personal-acc').forEach(b => b.style.display = 'flex');



    });







    // Nhận thông i⬡p (title  ợc xử lý ở updateInboxZero bên trên)







    window.electronAPI.onThemeUpdated((event, isDark) => {



      if (isDark) {



        document.body.classList.add('dark');



      } else {



        document.body.classList.remove('dark');



      }



    });







    window.electronAPI.onConfigUpdated((config) => {



      if (config.liveWallpaper !== false) {



        document.body.classList.add('live-wallpaper');



      } else {



        document.body.classList.remove('live-wallpaper');



      }



      const filtersContainer = document.getElementById('custom-filters');



      if(filtersContainer) {



          filtersContainer.innerHTML = '';



          config.quickFilters.forEach(filter => {



            //...



            // Tạm reload nhanh html  áp dụng (có th thay vì reload ch⬰ thêm DOM)



          });



      }



      location.reload(); // Cách nhanh nhất  apply các thay ⬢i DOM Filters



    });







    window.electronAPI.onAddNewTab((event, id, url) => {



      const container = document.getElementById('extra-tabs-container');



      const newTab = document.createElement('div');



      newTab.className = 'app-tab';



      newTab.id = `extratab-${id}`;



      



      let domain = '';



      try { domain = new URL(url).hostname.replace('www.', ''); } catch(e) { domain = 'Trang m⬺i'; }



      



      newTab.innerHTML = `



        <span class="tab-title" title="${domain}">${domain}</span>



        <div class="tab-close" title="Đóng">



          <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>



        </div>



      `;



      



      newTab.addEventListener('click', (e) => {



        if (e.target.closest('.tab-close')) {



          window.electronAPI.closeTab(id);



          newTab.remove();



        } else {



          switchExtraTab(id, newTab);



        }



      });



      



      container.appendChild(newTab);



      switchExtraTab(id, newTab);



    });







    function switchExtraTab(id, tabEl) {



      document.querySelectorAll('.app-tab').forEach(t => t.classList.remove('active'));



      document.querySelectorAll('.account-btn').forEach(b => b.classList.remove('active'));



      if (tabEl) tabEl.classList.add('active');



      window.electronAPI.switchAccount(id);



    }







    if (window.electronAPI.onSwitchToAccount) {



      window.electronAPI.onSwitchToAccount((event, id) => {



        const btn = document.getElementById(`acc-${id}`);



        if (btn) switchAccount(btn, id);



      });



    }



    // SPOTLIGHT SEARCH LOGIC



    let spotlightOverlay = document.getElementById('spotlight-overlay');



    let spotlightInput = document.getElementById('spotlight-input');



    



    function toggleSpotlight(force) {



      const isShowing = force !== undefined ? force : !spotlightOverlay.classList.contains('show');



      if (isShowing) {



        spotlightOverlay.style.display = 'flex';



        // force reflow



        void spotlightOverlay.offsetWidth;



        spotlightOverlay.classList.add('show');



        setTimeout(() => spotlightInput.focus(), 50);



      } else {



        spotlightOverlay.classList.remove('show');



        setTimeout(() => {



          if (!spotlightOverlay.classList.contains('show')) spotlightOverlay.style.display = 'none';



        }, 200);



        spotlightInput.value = '';



      }



    }







    // Listen from main.js (which receives from preload.js in WebContents)



    window.electronAPI.onToggleSpotlight(() => {



      toggleSpotlight();



    });







    // Listen locally in index.html (in case user focuses here)



    document.addEventListener('keydown', (e) => {



      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {



        e.preventDefault();



        toggleSpotlight();



      }



      if (e.key === 'Escape' && spotlightOverlay.classList.contains('show')) {



        toggleSpotlight(false);



      }



    });







    spotlightInput.addEventListener('keydown', (e) => {



      if (e.key === 'Enter') {



        const query = spotlightInput.value.trim();



        if (query) {



          window.electronAPI.applyFilter(query);



          toggleSpotlight(false);



        }



      }



    });



    



    spotlightOverlay.addEventListener('mousedown', (e) => {



      if (e.target === spotlightOverlay) toggleSpotlight(false);



    });







    // QUICK NOTES LOGIC



    const quickNotes = document.getElementById('quick-notes');



    const btnCloseNotes = document.getElementById('btn-close-notes');



    const notesTextarea = document.getElementById('notes-textarea');



    



    notesTextarea.value = localStorage.getItem('quick-notes-data') || '';



    notesTextarea.addEventListener('input', () => {



      localStorage.setItem('quick-notes-data', notesTextarea.value);



    });



    



    // Quick Notes now toggled via another way or removed, but keeping close logic



    if (btnCloseNotes) {



      btnCloseNotes.addEventListener('click', () => {



        quickNotes.classList.remove('show');



      });



    }







    // ===================================================================



    // #26 THEME ENGINE - 10 Preset Themes



    // ===================================================================



    const THEMES = {



      default:    { name: ' Default Dark',   bg: '#202124', sidebar: '#1c1e26', accent: '#1a73e8', text: '#e8eaed' },



      cyberpunk:  { name: '⚡ Cyberpunk',       bg: '#0d0d1a', sidebar: '#1a0a2e', accent: '#ff00ff', text: '#00ffff' },



      sakura:     { name: ' Sakura',          bg: '#1a0a12', sidebar: '#2d1020', accent: '#ff6b9d', text: '#fce4ec' },



      ocean:      { name: ' Ocean Deep',      bg: '#0a1628', sidebar: '#0d1f3c', accent: '#00b4d8', text: '#caf0f8' },



      midnight:   { name: ' Midnight',        bg: '#000000', sidebar: '#0d0d0d', accent: '#6200ea', text: '#e0e0e0' },



      solarized:  { name: 'S Solarized',       bg: '#002b36', sidebar: '#073642', accent: '#2aa198', text: '#839496' },



      forest:     { name: ' Forest',          bg: '#0d1b0f', sidebar: '#162616', accent: '#4caf50', text: '#c8e6c9' },



      sunset:     { name: '⬦ Sunset',          bg: '#1a0a00', sidebar: '#2d1500', accent: '#ff6d00', text: '#fff3e0' },



      amethyst:   { name: '" Amethyst',        bg: '#12001a', sidebar: '#1e0033', accent: '#9c27b0', text: '#e1bee7' },



      light:      { name: 'S Light Mode',      bg: '#f1f3f4', sidebar: '#ffffff', accent: '#1a73e8', text: '#202124' },



    };







    let currentTheme = localStorage.getItem('app-theme') || 'default';



    const themeStyle = document.createElement('style');



    themeStyle.id = 'theme-override';



    document.head.appendChild(themeStyle);







    function applyTheme(key) {



      const t = THEMES[key] || THEMES.default;



      currentTheme = key;



      localStorage.setItem('app-theme', key);



      themeStyle.textContent = `



        :root { --theme-bg: ${t.bg}; --theme-sidebar: ${t.sidebar}; --theme-accent: ${t.accent}; --theme-text: ${t.text}; }



        body { background: ${t.bg} !important; color: ${t.text} !important; }



        #sidebar { background: ${t.sidebar} !important; }



        #title-bar { background: ${t.sidebar} !important; }



        .account-btn.active, .icon-btn:hover { background: ${t.accent}22 !important; }



        #weather-widget { color: ${t.text}88 !important; }



        .app-tab.active { background: ${t.accent}22 !important; }



      `;



      // Cập nhật nút theme picker nếu ang mở



      window.electronAPI.updateTitleBarOverlay({ color: t.sidebar, symbolColor: t.text });



        document.querySelectorAll('.theme-option').forEach(opt => {



        opt.style.border = opt.dataset.theme === key ? `2px solid ${t.accent}` : '2px solid transparent';



      });



    }







    function openThemePicker() {



      document.getElementById('theme-picker')?.remove();



      const picker = document.createElement('div');



      picker.id = 'theme-picker';



      picker.style.cssText = 'position:fixed;bottom:80px;left:70px;background:#1c1e26;border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:14px;z-index:9999;box-shadow:0 12px 40px rgba(0,0,0,0.6);min-width:220px;';



      



      const title = document.createElement('div');



      title.textContent = '🎨 Chn Giao di⬡n';



      title.style.cssText = 'font-size:13px;font-weight:700;color:#e8eaed;margin-bottom:10px;';



      picker.appendChild(title);







      const grid = document.createElement('div');



      grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;';



      Object.entries(THEMES).forEach(([key, t]) => {



        const btn = document.createElement('div');



        btn.className = 'theme-option';



        btn.dataset.theme = key;



        btn.title = t.name;



        btn.style.cssText = `background:${t.bg};border:2px solid ${key===currentTheme?t.accent:'transparent'};border-radius:10px;padding:8px 10px;cursor:pointer;transition:all 0.2s;`;



        btn.innerHTML = `<div style="width:100%;height:6px;background:${t.accent};border-radius:3px;margin-bottom:5px;"></div><div style="font-size:10px;color:${t.text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.name}</div>`;



        btn.onclick = () => { applyTheme(key); window.electronAPI.updateTitleBarOverlay({ color: t.sidebar, symbolColor: t.text });



        document.querySelectorAll('.theme-option').forEach(o => o.style.border = `2px solid ${o.dataset.theme===key?t.accent:'transparent'}`); };



        grid.appendChild(btn);



      });



      picker.appendChild(grid);



      document.body.appendChild(picker);



      setTimeout(() => document.addEventListener('click', (e) => { if (!e.target.closest('#theme-picker') && !e.target.closest('#btn-theme')) picker.remove(); }, { once: true }), 100);



    }



    // p dụng theme ã l u khi khởi ng



    applyTheme(currentTheme);







    // ===================================================================



    // #27 LIVE WALLPAPER - Gradient ng



    // ===================================================================



    const liveWallpaperStyle = document.createElement('style');



    liveWallpaperStyle.id = 'live-wallpaper-style';



    liveWallpaperStyle.textContent = `



      @keyframes gradientShift {



        0%   { background-position: 0% 50%; }



        50%  { background-position: 100% 50%; }



        100% { background-position: 0% 50%; }



      }



      body.live-wallpaper {



        background: linear-gradient(-45deg, #2c3e50, #3498db, #8e44ad, #e74c3c) !important;



        background-size: 400% 400% !important;



        animation: gradientShift 15s ease infinite !important;



      }



      /* Theme ti có màu trầm h n */



      body.theme-dark.live-wallpaper {



        background: linear-gradient(-45deg, #0d1117, #1a1e3c, #0d2a1a, #1a0d24) !important;



        background-size: 400% 400% !important;



      }



    `;



    document.head.appendChild(liveWallpaperStyle);







    // Xóa overlay c& nếu có







    // ===== POMODORO TIMER =====



    let pomodoroInterval = null;



    let pomodoroSeconds = 25 * 60;



    let pomodoroRunning = false;



    let pomodoroMode = 'work'; // 'work' | 'break'



    



    function formatPomo(secs) {



      const m = Math.floor(secs / 60).toString().padStart(2, '0');



      const s = (secs % 60).toString().padStart(2, '0');



      return `${m}:${s}`;



    }



    



    function openPomodoro() {



      document.getElementById('pomodoro-panel')?.remove();



      const panel = document.createElement('div');



      panel.id = 'pomodoro-panel';



      panel.style.cssText = 'position:fixed;bottom:80px;left:70px;background:#1c1e26;border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:20px;z-index:9999;box-shadow:0 12px 40px rgba(0,0,0,0.6);width:220px;text-align:center;';



      



      function render() {



        const modeLabel = pomodoroMode === 'work' ? '⬦ Tập trung' : 'S⬢ Ngh⬰ giải lao';



        const modeColor = pomodoroMode === 'work' ? '#ea4335' : '#34a853';



        panel.innerHTML = `



          <div style="font-size:12px;color:${modeColor};font-weight:700;margin-bottom:8px;">${modeLabel}</div>



          <div id="pomo-display" style="font-size:40px;font-weight:700;color:#e8eaed;font-variant-numeric:tabular-nums;letter-spacing:2px;margin-bottom:16px;">${formatPomo(pomodoroSeconds)}</div>



          <div style="display:flex;gap:8px;justify-content:center;margin-bottom:14px;">



            <button id="pomo-start-stop" style="background:${pomodoroRunning ? 'rgba(234,67,53,0.2)' : 'rgba(52,168,83,0.2)'};border:1px solid ${pomodoroRunning ? '#ea4335':'#34a853'};color:${pomodoroRunning?'#ea4335':'#34a853'};padding:6px 16px;border-radius:20px;cursor:pointer;font-weight:700;font-size:13px;">${pomodoroRunning ? '⏹️ Dừng' : '▶️ Bắt đầu'}</button>



            <button id="pomo-reset" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#9aa0a6;padding:6px 12px;border-radius:20px;cursor:pointer;font-size:13px;">🔄</button>



          </div>



          <div style="display:flex;gap:8px;justify-content:center;">



            <button data-mins="25" class="pomo-preset" style="background:rgba(234,67,53,0.1);border:1px solid rgba(234,67,53,0.3);color:#ea4335;padding:4px 10px;border-radius:10px;cursor:pointer;font-size:11px;">25 phút</button>



            <button data-mins="5" class="pomo-preset" style="background:rgba(52,168,83,0.1);border:1px solid rgba(52,168,83,0.3);color:#34a853;padding:4px 10px;border-radius:10px;cursor:pointer;font-size:11px;">5 phút</button>



            <button data-mins="15" class="pomo-preset" style="background:rgba(251,188,5,0.1);border:1px solid rgba(251,188,5,0.3);color:#fbbc04;padding:4px 10px;border-radius:10px;cursor:pointer;font-size:11px;">15 phút</button>



          </div>



        `;



        



        panel.querySelector('#pomo-start-stop').onclick = () => {



          pomodoroRunning = !pomodoroRunning;



          if (pomodoroRunning) {



            pomodoroInterval = setInterval(() => {



              pomodoroSeconds--;



              if (pomodoroSeconds <= 0) {



                clearInterval(pomodoroInterval);



                pomodoroRunning = false;



                const wasWork = pomodoroMode === 'work';



                pomodoroMode = wasWork ? 'break' : 'work';



                pomodoroSeconds = wasWork ? 5 * 60 : 25 * 60;



                // Notification



                const n = new window.Notification(wasWork ? '\u2615 Ngh⬰ giải lao!' : '\ud83c\udf45 Bắt ầu lại!', {



                  body: wasWork ? 'Bạn ã tập trung 25 phút. Hãy ngh⬰ ng i nhé!' : 'Hết gi ngh⬰. Quay lại làm vi⬡c nào!'



                });



                setTimeout(() => n.close && n.close(), 5000);



              }



              const disp = document.getElementById('pomo-display');



              if (disp) disp.textContent = formatPomo(pomodoroSeconds);



            }, 1000);



          } else {



            clearInterval(pomodoroInterval);



          }



          render();



        };



        



        panel.querySelector('#pomo-reset').onclick = () => {



          clearInterval(pomodoroInterval);



          pomodoroRunning = false;



          pomodoroSeconds = 25 * 60;



          pomodoroMode = 'work';



          render();



        };



        



        panel.querySelectorAll('.pomo-preset').forEach(btn => {



          btn.onclick = () => {



            clearInterval(pomodoroInterval);



            pomodoroRunning = false;



            pomodoroSeconds = parseInt(btn.dataset.mins) * 60;



            pomodoroMode = btn.dataset.mins === '5' || btn.dataset.mins === '15' ? 'break' : 'work';



            render();



          };



        });



      }



      render();



      document.body.appendChild(panel);



      setTimeout(() => document.addEventListener('click', (e) => { if (!e.target.closest('#pomodoro-panel') && !e.target.closest('#btn-pomodoro')) { document.getElementById('pomodoro-panel')?.remove(); } }, { once: true }), 100);



    }







    // Hook pomodoro and bookmark buttons



    document.getElementById('btn-pomodoro')?.addEventListener('click', openPomodoro);



    document.getElementById('btn-bookmark')?.addEventListener('click', () => {



      window.electronAPI.showBookmarks && window.electronAPI.showBookmarks();



    });







    // ===== AUTO THEME SCHEDULER =====



    // Nhận tín hi⬡u từ main.js  tự ng ⬢i theme



    if (window.electronAPI.onAutoThemeApply) {



      window.electronAPI.onAutoThemeApply((themeName) => {



        if (themeName && typeof applyTheme === 'function') {



          applyTheme(themeName);



          // Toast thông báo



          const toast = document.createElement('div');



          toast.textContent = `🎨 Auto Theme: ã chuyn sang ${THEMES[themeName]?.name || themeName}`;



          toast.style.cssText = 'position:fixed;bottom:20px;right:20px;background:#1c1e26;border:1px solid rgba(255,255,255,0.12);color:#e8eaed;padding:8px 16px;border-radius:10px;z-index:99999;font-size:12px;box-shadow:0 4px 16px rgba(0,0,0,0.4);';



          document.body.appendChild(toast);



          setTimeout(() => toast.remove(), 3000);



        }



      });



    }







    // Thêm nút bật Auto Theme vào Theme Picker



    const origOpenThemePicker = openThemePicker;



    openThemePicker = function() {



      origOpenThemePicker();



      setTimeout(() => {



        const picker = document.getElementById('theme-picker');



        if (!picker) return;



        const autoDiv = document.createElement('div');



        const isAutoOn = localStorage.getItem('gmail-auto-theme') === 'on';



        autoDiv.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:space-between;';



        autoDiv.innerHTML = `



          <div>



            <div style="font-size:12px;color:#e8eaed;font-weight:600;">⬢ Tự động theo giờ</div>



            <div style="font-size:10px;color:#9aa0a6;">Sáng/Chiều/Tối/Đêm tự chuyển theme</div>



          </div>



          <label style="position:relative;display:inline-block;width:36px;height:20px;cursor:pointer;">



            <input type="checkbox" id="auto-theme-toggle" ${isAutoOn ? 'checked' : ''} style="opacity:0;width:0;height:0;position:absolute;">



            <span style="position:absolute;inset:0;background:${isAutoOn ? '#1a73e8' : 'rgba(255,255,255,0.1)'};border-radius:20px;transition:background 0.2s;">



              <span style="position:absolute;left:${isAutoOn ? '18px' : '2px'};top:2px;width:16px;height:16px;background:white;border-radius:50%;transition:left 0.2s;box-shadow:0 1px 3px rgba(0,0,0,0.3);"></span>



            </span>



          </label>



        `;



        picker.appendChild(autoDiv);



        picker.querySelector('#auto-theme-toggle').addEventListener('change', function() {



          localStorage.setItem('gmail-auto-theme', this.checked ? 'on' : 'off');



          // Kích hoạt ngay cho Gmail view hi⬡n tại



          window.electronAPI.toggleAutoTheme && window.electronAPI.toggleAutoTheme(this.checked);



        });



      }, 50);



    };







    // ===== SHORTCUTS CHEAT SHEET =====



    function toggleShortcutsSheet() {



      const existing = document.getElementById('shortcuts-sheet');



      if (existing) {



        existing.remove();



        return;



      }



      



      const overlay = document.createElement('div');



      overlay.id = 'shortcuts-sheet';



      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:999999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(10px);';



      



      const box = document.createElement('div');



      box.style.cssText = 'background:#1c1e26;border:1px solid rgba(255,255,255,0.12);border-radius:24px;padding:32px;width:700px;max-width:90vw;box-shadow:0 24px 80px rgba(0,0,0,0.8);color:#e8eaed;';



      



      const shortcuts = [



        { cat: 'Quản lý Ứng dụng', items: [



          { k: 'Ctrl + K', d: 'Mở Thanh Spotlight / L⬡nh nhanh' },



          { k: 'Shift + ?', d: 'Hi⬡n / Ẩn bảng phím tắt này' },



          { k: 'Ctrl + Shift + C', d: 'Mở cửa s⬢ Soạn thư nhanh' },



          { k: 'Alt + S', d: 'Mở/Đóng Sidebar (Thanh bên)' },



          { k: 'F11', d: 'Bật/Tắt Toàn màn hình' }



        ]},



        { cat: 'Chế  & Ti⬡n ích', items: [



          { k: 'Ctrl + M', d: 'Bật Mini Mode (Luôn nổi)' },



          { k: 'Ctrl + D', d: 'Bật Chế  Không làm phin (DND)' },



          { k: 'Ctrl + Z', d: 'Bật Zen Mode (Tập trung toàn di⬡n)' }



        ]},



        { cat: 'Tính nng Gmail (Khi ở trong email)', items: [



          { k: 'C', d: 'Soạn th  m⬺i' },



          { k: 'R / A', d: 'Trả li / Trả li tất cả' },



          { k: 'F', d: 'Chuyn tiếp (Forward)' },



          { k: 'E / #', d: 'L u trữ (Archive) / Xóa th ' },



          { k: 'J / K', d: 'Di chuyn th  Tr ⬺c / Sau' },



          { k: 'Shift + I', d: 'ánh dấu ã c' }



        ]}



      ];



      



      let html = `



        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;">



          <h2 style="margin:0;font-size:22px;font-weight:800;background:linear-gradient(90deg,#8ab4f8,#1a73e8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">Phím tắt Antigravity Gmail</h2>



          <span style="cursor:pointer;font-size:24px;color:#9aa0a6;padding:4px;line-height:1;" onclick="document.getElementById('shortcuts-sheet').remove()">⬢</span>



        </div>



        <div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;">



      `;



      



      let col1 = '<div>', col2 = '<div>';



      shortcuts.forEach((grp, i) => {



        let grpHtml = `<div style="margin-bottom:20px;">



          <div style="color:#8ab4f8;font-size:13px;font-weight:700;margin-bottom:12px;text-transform:uppercase;letter-spacing:1px;">${grp.cat}</div>



          <div style="display:flex;flex-direction:column;gap:10px;">



        `;



        grp.items.forEach(item => {



          const keys = item.k.split('+').map(k => `<kbd style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:6px;padding:3px 8px;font-size:11px;font-family:monospace;color:#fff;box-shadow:0 2px 0 rgba(255,255,255,0.1);">${k.trim()}</kbd>`).join(' <span style="color:#9aa0a6;font-size:10px;">+</span> ');



          grpHtml += `<div style="display:flex;justify-content:space-between;align-items:center;">



            <span style="font-size:13px;color:#bdc1c6;">${item.d}</span>



            <div style="display:flex;align-items:center;gap:4px;">${keys}</div>



          </div>`;



        });



        grpHtml += `</div></div>`;



        



        if (i === 2) col2 += grpHtml; else col1 += grpHtml;



      });



      



      html += col1 + '</div>' + col2 + '</div></div>';



      box.innerHTML = html;



      overlay.appendChild(box);



      overlay.onclick = (e) => { if(e.target === overlay) overlay.remove(); };



      document.body.appendChild(overlay);



    }



    



    // Lắng nghe Shift + ?



    window.addEventListener('keydown', (e) => {



      if (e.key === '?' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {



        toggleShortcutsSheet();



      }



    });







  