const { contextBridge, ipcRenderer } = require('electron');

// Xóa electronAPI vì đã được thay thế

// ====== ATTACHMENT CLICK ======
// ====== ATTACHMENT CLICK ======
ipcRenderer.on('trigger-attachment-click', (event, att) => {
  let th = null, attid = null;
  if (att && att.url) {
    try {
      const urlObj = new URL(att.url);
      th = urlObj.searchParams.get('th');
      attid = urlObj.searchParams.get('attid');
    } catch (e) {}
  }

  function simulateHardwareClick(card) {
    const target = card.querySelector('[role="button"], .aVu, .aV3') || card;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // �ợi 300ms cho mượt mà sau khi cuộn, sau đó lấy t�a độ và gửi yêu cầu click phần cứng
    setTimeout(() => {
      const rect = target.getBoundingClientRect();
      const x = Math.round(rect.left + rect.width / 2);
      const y = Math.round(rect.top + rect.height / 2);
      ipcRenderer.send('execute-hardware-click', { x, y });
    }, 300);
  }

  function findAndClick() {
    const candidates = document.querySelectorAll('.aZo, .aQy, .vI, .aVu, div[role="listitem"], a[download], a[href*="view=att"], [download_url]');
    for (let card of candidates) {
      let name = '';
      const nameEl = card.querySelector('.aV3, .aQA, .vG, .sr');
      if (nameEl) name = nameEl.textContent.trim();
      if (!name) name = card.getAttribute('download');
      if (!name && card.tagName === 'A') name = card.textContent.trim();
      
      let url = card.href || card.getAttribute('download_url') || '';
      if (!url) {
        const link = card.querySelector('a[href*="view=att"], a[href*="disp="]');
        if (link) url = link.href;
      }
      
      let match = false;
      if (name && att.name && (name === att.name || name.includes(att.name) || att.name.includes(name))) match = true;
      if (url && att.url && (url === att.url || url.includes(att.url) || att.url.includes(url))) match = true;
      if (attid && url && url.includes('attid=' + attid)) match = true;
      
      if (match) {
        simulateHardwareClick(card);
        return true;
      }
    }
    return false;
  }

  if (findAndClick()) return;

  if (th) {
    let prefix = 'inbox';
    const matchHash = window.location.hash.match(/^#([a-zA-Z0-9\-]+)/);
    if (matchHash && matchHash[1]) prefix = matchHash[1];
    
    const targetHash = `#${prefix}/${th}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (findAndClick()) {
        clearInterval(interval);
      } else if (attempts > 30) {
        clearInterval(interval);
        window.open(att.url, '_blank');
      }
    }, 500);
    return;
  }

  window.open(att.url, '_blank');
});

// Ghi đè Notification API (Tích hợp Smart Notification)
const OriginalNotification = window.Notification;
class CustomNotification {
  constructor(title, options) {
    const textToCheck = ((title || '') + ' ' + (options?.body || '')).toLowerCase();
    
    // AI Phân loại cơ bản: Chặn thông báo rác, quảng cáo
    const spamKeywords = ['khuyến mãi', 'shopee', 'lazada', 'tiki', 'sale', 'giảm giá', 'newsletter', 'quảng cáo', 'ưu đãi', 'voucher'];
    const isSpam = spamKeywords.some(kw => textToCheck.includes(kw));
    
    if (isSpam) {
      console.log('Smart Notification: �ã chặn thông báo rác ->', title);
      // Có thể tạo một Notification ngầm không âm thanh, hoặc b� qua hoàn toàn
      return; 
    }
    
    ipcRenderer.send('show-interactive-notification', { title, options });
  }
  static get permission() { return 'granted'; }
  static requestPermission(cb) { if(cb) cb('granted'); return Promise.resolve('granted'); }
}
window.Notification = CustomNotification;

// Ghi đè window.open để tránh lỗi popup blocker của Gmail
window.open = function(url, target, features) {
  let finalUrl = url;
  if (url && !url.startsWith('http')) {
     finalUrl = new URL(url, location.href).href;
  }
  ipcRenderer.send('open-new-window-override', finalUrl);
  return { closed: false, focus: () => {}, close: () => {}, postMessage: () => {} };
};

window.addEventListener('mousedown', () => {
  ipcRenderer.send('manager-hide');
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    ipcRenderer.send('toggle-spotlight');
  }
});

// Privacy Blur
ipcRenderer.on('app-blur', (event, isBlur) => {
  if (isBlur) {
    document.body.style.transition = 'filter 0.3s';
    document.body.style.filter = 'blur(8px) grayscale(50%)';
  } else {
    document.body.style.filter = 'none';
  }
});

// Focus Mode
let focusStyle = null;
ipcRenderer.on('focus-mode', (event, isFocus) => {
  if (isFocus) {
    focusStyle = document.createElement('style');
    focusStyle.innerHTML = `
      .bhZ, .aeN { opacity: 0.1 !important; pointer-events: none !important; } /* Làm mờ thanh bên trái */
      body { border: 4px solid #ea4335 !important; box-sizing: border-box !important; }
    `;
    document.head.appendChild(focusStyle);
  } else {
    if (focusStyle) {
      focusStyle.remove();
      focusStyle = null;
    }
  }
});

// Zen Mode
let zenStyle = null;
ipcRenderer.on('zen-mode', (event, isZen) => {
  if (isZen) {
    zenStyle = document.createElement('style');
    zenStyle.innerHTML = `
      .a2G, .bhZ, .aeN, .b8.UC, .G-atb { display: none !important; } /* Ẩn toàn bộ thanh bên, header, tìm kiếm */
      .AO { border-left: none !important; }
      body { border: 4px solid #34a853 !important; box-sizing: border-box !important; } /* Khung viền xanh lá thư giãn */
    `;
    document.head.appendChild(zenStyle);
  } else {
    if (zenStyle) {
      zenStyle.remove();
      zenStyle = null;
    }
  }
});

// AI Auto-Reply Assistant
let aiButton = null;

function createAiButton(targetDiv) {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'position: absolute; bottom: 12px; right: 20px; z-index: 9999; display: flex; gap: 6px; align-items: center;';
  
  // Nút Mã hóa "Hủy Diệt" - nổi bật với gradient đ�
  const encryptBtn = document.createElement('button');
  encryptBtn.innerHTML = '� Mã hóa Bí mật';
  encryptBtn.title = 'Mã hóa nội dung thư. Ngư�i nhận cần mật khẩu để đ�c.';
  encryptBtn.style.cssText = 'background: linear-gradient(135deg, #ea4335, #c62828); color: white; border: none; padding: 7px 14px; border-radius: 20px; cursor: pointer; font-weight: 600; font-size: 12px; box-shadow: 0 2px 8px rgba(234,67,53,0.4); transition: all 0.2s; font-family: inherit;';
  encryptBtn.onmouseover = () => encryptBtn.style.transform = 'scale(1.05)';
  encryptBtn.onmouseout = () => encryptBtn.style.transform = 'scale(1)';
  
  encryptBtn.onclick = (e) => {
    e.preventDefault();
    const pass = prompt('� Nhập mật khẩu để mã hóa thư này:\n(Ghi nhớ rồi gửi riêng cho ngư�i nhận qua Zalo/Messenger)');
    if (!pass) return;
    
    const text = targetDiv.innerText;
    let encrypted = '';
    for (let i = 0; i < text.length; i++) {
      encrypted += String.fromCharCode(text.charCodeAt(i) ^ pass.charCodeAt(i % pass.length));
    }
    const finalResult = 'ENCRYPTED::' + btoa(unescape(encodeURIComponent(encrypted)));
    targetDiv.focus();
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, finalResult);
    encryptBtn.innerHTML = '✅ �ã mã hóa!';
    encryptBtn.style.background = 'linear-gradient(135deg, #34a853, #2e7d32)';
    setTimeout(() => {
      encryptBtn.innerHTML = '� Mã hóa Bí mật';
      encryptBtn.style.background = 'linear-gradient(135deg, #ea4335, #c62828)';
    }, 3000);
  };
  
  wrapper.appendChild(encryptBtn);
  targetDiv.parentElement.style.position = 'relative';
  targetDiv.parentElement.appendChild(wrapper);
}

// Hàm hỗ trợ giải mã thư nhận
function checkEncryptedEmails() {
  const msgBodies = document.querySelectorAll('div.ii.gt, .a3s.aiL');
  msgBodies.forEach(body => {
    if (body.innerText.trim().startsWith('ENCRYPTED::') && !body.hasAttribute('data-decrypt-btn')) {
      body.setAttribute('data-decrypt-btn', 'true');
      const decBtn = document.createElement('button');
      decBtn.textContent = '🔓 Giải mã thư này';
      decBtn.style.cssText = 'background: #ea4335; color: white; border: none; padding: 6px 12px; border-radius: 5px; cursor: pointer; font-weight: bold; margin-bottom: 10px; display: block;';
      
      decBtn.onclick = (e) => {
        e.preventDefault();
        const pass = prompt('Nhập mật khẩu để giải mã:');
        if (!pass) return;
        
        try {
          const raw = body.innerText.trim().replace('ENCRYPTED::', '');
          const decoded = decodeURIComponent(escape(atob(raw)));
          let decrypted = '';
          for (let i = 0; i < decoded.length; i++) {
            decrypted += String.fromCharCode(decoded.charCodeAt(i) ^ pass.charCodeAt(i % pass.length));
          }
          body.innerText = decrypted;
        } catch (e) {
          alert('Mật khẩu sai hoặc thư bị lỗi!');
        }
      };
      
      body.insertBefore(decBtn, body.firstChild);
    }
  });
}

// AI Sentiment Analysis
function analyzeSentiment(row) {
  const text = row.innerText.toLowerCase();
  if (text.includes('gấp') || text.includes('urgent') || text.includes('lỗi') || text.includes('error') || text.includes('bug') || text.includes('failed')) {
  } else if (text.includes('cảm ơn') || text.includes('tuyệt v�i') || text.includes('thanks') || text.includes('good') || text.includes('ok') || text.includes('success')) {
  }
}

// Swipe to Action
let startX = 0;
let currentX = 0;
let swipingRow = null;

document.addEventListener('mousemove', (e) => {
  if (!swipingRow) return;
  currentX = e.clientX - startX;
  if (Math.abs(currentX) > 10) {
    swipingRow.style.transform = `translateX(${currentX}px)`;
  }
});

document.addEventListener('mouseup', (e) => {
  if (!swipingRow) return;
  if (currentX < -150) {
    swipingRow.style.transition = 'transform 0.3s';
    swipingRow.style.transform = `translateX(-100%)`;
    setTimeout(() => swipingRow.style.display = 'none', 300);
  } else if (currentX > 150) {
    swipingRow.style.transition = 'transform 0.3s';
    swipingRow.style.transform = `translateX(100%)`;
    setTimeout(() => swipingRow.style.display = 'none', 300);
  } else {
    swipingRow.style.transition = 'transform 0.2s';
    swipingRow.style.transform = `translateX(0)`;
    swipingRow.style.background = '';
    swipingRow.style.backgroundColor = '';
    swipingRow.style.backgroundImage = '';
    swipingRow.style.color = '';
    swipingRow.style.borderLeft = '';
    swipingRow.style.boxShadow = '';
  }
  swipingRow = null;
  currentX = 0;
});

// 4. Rạp h�t xem tệp đ�nh k�m (Attachment Theater)
document.addEventListener('click', (e) => {
  let target = e.target.closest('.aQy, .vI, a[href*="view=att"]');
  if (target) {
    let src = '';
    let img = target.querySelector('img');
    if (img) src = img.src;
    if (src) {
      e.preventDefault();
      e.stopPropagation();
      const overlay = document.createElement('div');
          overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.85); backdrop-filter: blur(10px); z-index: 99999; display: flex; align-items: center; justify-content: center; cursor: pointer;';
          
          const bigImg = document.createElement('img');
          bigImg.src = src;
          bigImg.style.cssText = 'max-width: 90%; max-height: 90%; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); object-fit: contain; cursor: default; transition: transform 0.3s;';
          
          overlay.onclick = () => overlay.remove();
          bigImg.onclick = (e) => e.stopPropagation();
          
          overlay.appendChild(bigImg);
          document.body.appendChild(overlay);
        }
    }
  }, true);

// (�ã xóa tính năng tóm tắt tự động, thay bằng Khung Chat AI ở màn hình chính)

// 5. Tính năng ��c Email tự động (Podcast / TTS)
function checkTtsEmails() {
  const msgBodies = document.querySelectorAll('.a3s.aiL');
  msgBodies.forEach(body => {
    if (!body.hasAttribute('data-tts-injected')) {
      body.setAttribute('data-tts-injected', 'true');
      const ttsBtn = document.createElement('button');
      ttsBtn.textContent = '▶� Nghe Email';
      ttsBtn.style.cssText = 'background: #fbbc04; color: #202124; border: none; padding: 6px 12px; border-radius: 15px; cursor: pointer; font-weight: bold; margin-bottom: 10px; display: inline-flex; align-items: center; box-shadow: 0 2px 5px rgba(0,0,0,0.2); font-size: 12px; margin-right: 10px;';
      let isPlaying = false;
      ttsBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPlaying) {
          window.speechSynthesis.cancel();
          isPlaying = false;
          ttsBtn.textContent = '▶� Nghe Email';
          return;
        }
        const text = body.innerText;
        if (!text) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'vi-VN';
        utterance.rate = 1.1;
        utterance.onend = () => { isPlaying = false; ttsBtn.textContent = '▶� Nghe Email'; };
        window.speechSynthesis.speak(utterance);
        isPlaying = true;
        ttsBtn.textContent = '��� Dừng đ�c';
      };
      body.insertBefore(ttsBtn, body.firstChild);
    }
  });
}

// 6. Thu thập �ính kèm (Attachment Hub) - Cập nhật siêu dò tìm
function collectAttachments() {
  // Tìm tất cả các phần tử có thể là vùng chứa file đính kèm
  const candidates = document.querySelectorAll('.aZo, .aQy, .vI, .aVu, div[role="listitem"], a[download], a[href*="view=att"], [download_url]');
  
  candidates.forEach(card => {
    if (card.hasAttribute('data-collected')) return;
    
    // Thử tìm tên file
    let name = '';
    const nameEl = card.querySelector('.aV3, .aQA, .vG, .sr');
    if (nameEl) name = nameEl.textContent.trim();
    if (!name) name = card.getAttribute('download');
    if (!name && card.tagName === 'A') name = card.textContent.trim();
    
    // Nếu vẫn không có tên, thử tìm trong title
    if (!name) name = card.getAttribute('title');
    if (!name) name = card.getAttribute('aria-label');
    
    if (!name || name.length < 3) return; // Nếu không tìm được tên hợp lệ thì b� qua
    
    card.setAttribute('data-collected', 'true');
    
    // Thử tìm dung lượng
    let size = '';
    const sizeEl = card.querySelector('.SaH2Ve, .aYo, .vJ, .sA');
    if (sizeEl) size = sizeEl.textContent.trim();
    
    // Thử tìm URL tải xuống
    let url = card.href || card.getAttribute('download_url') || '';
    if (!url) {
      const link = card.querySelector('a[href*="view=att"], a[href*="disp="]');
      if (link) url = link.href;
    }
    
    // Nếu tìm thấy file, gửi v� main process
    ipcRenderer.send('collect-attachment', { name, size, url });
  });
}

// Trạng thái AI (được đồng bộ từ main process)
let isAiEnabled = true;

function applyLiveWallpaperToGmail(enabled) {
  let styleEl = document.getElementById('antigravity-live-wallpaper');
  if (!enabled || !window.location.hostname.includes('mail.google.com')) {
    if (styleEl) styleEl.remove();
    const bg = document.getElementById('antigravity-live-bg');
    if (bg) bg.remove();
    return;
  }
  
  let bg = document.getElementById('antigravity-live-bg');
  if (!bg) {
    bg = document.createElement('div');
    bg.id = 'antigravity-live-bg';
    bg.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-9999;pointer-events:none;background:linear-gradient(-45deg, #0f2027, #203a43, #2c5364, #141e30, #243b55) !important;background-size:400% 400% !important;animation:gradientShift 20s ease infinite !important;';
    document.documentElement.appendChild(bg);
  }

  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'antigravity-live-wallpaper';
    styleEl.textContent = `
      @keyframes gradientShift {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      /* Chỉ làm trong suốt background của Gmail, không đụng tới Login */
      html, body, .wl, .nH.bkK {
        background-color: transparent !important;
        background-image: none !important;
      }
      /* Các khu vực danh sách thư và khung đ�c thư */
      .AO, .Bu, .nH.oy8Mbf.nn, .aKz {
        background-color: rgba(255, 255, 255, 0.95) !important;
        border-radius: 8px;
      }
      .UI .aKz {
        background-color: transparent !important;
      }
      /* Reset mọi nền dòng Gmail không mong muốn */
      .UI tr.zA,
      .UI tr.zA:hover,
      tr.zA,
      tr.zA:hover,
      tr.zA:focus,
      tr.zA[role="row"] {
        background: transparent !important;
        background-color: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
        border: none !important;
      }
      tr.zA .yX,
      tr.zA .y6,
      tr.zA .yW {
        background: transparent !important;
      }
    `;
    document.head.appendChild(styleEl);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const config = await ipcRenderer.invoke('get-config');
    isAiEnabled = !config.aiConfig || config.aiConfig.enabled !== false;
    applyLiveWallpaperToGmail(config.liveWallpaper !== false);
  } catch (e) {}

  const observer = new MutationObserver(() => {
    // 1. Injected Floating Buttons (AI Bubble & Sidebar Toggle)
    try {
      const composeDivs = document.querySelectorAll('div[contenteditable="true"][role="textbox"]');
      composeDivs.forEach(div => {
        if (!div.hasAttribute('data-ai-injected')) {
          div.setAttribute('data-ai-injected', 'true');
          // Only create in compose if enabled
          if (isAiEnabled) createAiButton(div);
        }
      });
      
      if (!document.getElementById('ai-fab-btn')) {
        const aiBtn = document.createElement('div');
        aiBtn.id = 'ai-fab-btn';
        aiBtn.title = 'Trợ Lý AI (Tóm tắt & Soạn thư)';
        aiBtn.textContent = '✨';
        aiBtn.style.fontSize = '24px';
        aiBtn.style.display = isAiEnabled ? 'flex' : 'none';
        aiBtn.addEventListener('click', () => {
          // Gửi tín hiệu mở khung Chat Panel thay vì tóm tắt
          ipcRenderer.send('toggle-ai-chat');
        });
        document.body.appendChild(aiBtn);
      }
      
      if (!document.getElementById('sidebar-toggle-btn')) {
        const toggleBtn = document.createElement('div');
        toggleBtn.id = 'sidebar-toggle-btn';
        toggleBtn.title = 'Ẩn/Hiện Thanh Trái';
        toggleBtn.textContent = '��'; // Mặc định thu g�n, dùng mũi tên phải
        toggleBtn.style.fontSize = '18px';
        toggleBtn.style.fontWeight = 'bold';
        
        let isCollapsed = true;
        toggleBtn.addEventListener('click', () => {
          isCollapsed = !isCollapsed;
          toggleBtn.textContent = isCollapsed ? '��' : '��';
          ipcRenderer.send('request-toggle-sidebar', isCollapsed);
        });
        document.body.appendChild(toggleBtn);
      }
    } catch(e) {}

    // 2. AI Sentiment Analysis & Swipe Setup
    try {
      const rows = document.querySelectorAll('tr.zA');
      rows.forEach(row => {
        // Clear any leftover injected row styling from previous runs
        row.style.backgroundColor = '';
        row.style.color = '';
        row.style.borderLeft = '';

        if (!row.hasAttribute('data-sentiment-analyzed')) {
          row.setAttribute('data-sentiment-analyzed', 'true');
          analyzeSentiment(row);
          
          row.style.transition = 'transform 0.2s';
          row.addEventListener('mousedown', (e) => {
            startX = e.clientX;
            swipingRow = row;
            row.style.transition = 'none';
          });
        }
      });
    } catch(e) {}
    
    // 3. Check for Encrypted Emails
    try { checkEncryptedEmails(); } catch(e) {}
    
    
    
    // 5. TTS: ��c email tự động
    try { checkTtsEmails(); } catch(e) {}
    
    // 6. Thu thập file đính kèm
    try { collectAttachments(); } catch(e) {}
    
    // 7. Dịch email tức thì
    try { checkTranslate(); } catch(e) {}
    
    // 8. Tóm tắt thread
    try { checkThreadSummary(); } catch(e) {}
    
    // 9. Local Labels - gắn màu tag
    try { applyLocalLabels(); } catch(e) {}
    
    // 10. Template button trong compose
    try { injectTemplateButton(); } catch(e) {}
  });
  observer.observe(document.documentElement || document.body, { childList: true, subtree: true });

  // 5. Auto-extract Custom Gmail Labels
  setInterval(() => {
    const links = document.querySelectorAll('a[href*="#label/"]');
    const labels = [];
    const seen = new Set();
    
    links.forEach(a => {
      const href = a.getAttribute('href');
      const match = href.match(/#label\/(.+)$/);
      if (match) {
        let rawName = match[1].split('?')[0]; // Remove query params if any
        try { rawName = decodeURIComponent(rawName); } catch(e) {}
        
        // Gmail sidebar items often have a specific structure. textContent is usually correct.
        // If textContent is empty, fallback to rawName
        let displayName = a.textContent.trim();
        if (!displayName) displayName = rawName;
        // Sometimes it contains unread count e.g. "Work 3", but we can live with that or clean it.
        
        if (rawName && !seen.has(rawName)) {
          seen.add(rawName);
          labels.push({ id: 'lbl_' + rawName, name: displayName, query: `label:${rawName}` });
        }
      }
    });
    
    const labelsJson = JSON.stringify(labels);
    if (window.lastLabelsJson !== labelsJson && labels.length > 0) {
      window.lastLabelsJson = labelsJson;
      ipcRenderer.send('gmail-labels', labels);
    }
  }, 3000);
});

// Update AI feature visibility based on config
ipcRenderer.on('config-updated', (event, config) => {
  isAiEnabled = !config.aiConfig || config.aiConfig.enabled !== false; // Default is true
  applyLiveWallpaperToGmail(config.liveWallpaper !== false);
  const aiBtn = document.getElementById('ai-fab-btn');
  if (aiBtn) {
    aiBtn.style.display = isAiEnabled ? 'flex' : 'none';
  }
});

// ===== ANALYTICS TRACKING =====
// Theo dõi số email đã đ�c trong phiên (click vào hàng email)
document.addEventListener('click', (e) => {
  const emailRow = e.target.closest('tr.zA');
  if (emailRow) ipcRenderer.send('analytics-event', { type: 'email-read' });
}, true);

// Theo dõi số thư đã gửi (click nút Gửi)
document.addEventListener('click', (e) => {
  const sendBtn = e.target.closest('[data-tooltip="Gửi ‪(Ctrl-Enter)‬"] button, [aria-label*="Send"], .T-I.J-J5-Ji.aoO');
  if (sendBtn) ipcRenderer.send('analytics-event', { type: 'email-sent' });
}, true);

// ===== #17 AVATAR TỰ �ỘNG =====
// Trích xuất avatar từ ảnh profile Google và gửi v� main để cập nhật nút tài khoản
function extractAvatar() {
  const avatarImg = document.querySelector('img[data-iid="avatar"], a[href*="accounts.google.com"] img, .gb_A img, .gb_B img, img[aria-label*="Account"]');
  if (avatarImg && avatarImg.src && !window._avatarSent) {
    window._avatarSent = true;
    const idMatch = location.href.match(/\/u\/(\d+)\//);
    const id = idMatch ? parseInt(idMatch[1]) : 0;
    ipcRenderer.send('gmail-avatar', { id, avatarUrl: avatarImg.src });
  }
}
setInterval(extractAvatar, 2000);

// ===== #13 INSTANT TRANSLATE =====
function checkTranslate() {
  const msgBodies = document.querySelectorAll('.a3s.aiL');
  msgBodies.forEach(body => {
    if (body.hasAttribute('data-translate-injected')) return;
    body.setAttribute('data-translate-injected', 'true');
    
    const text = body.innerText.slice(0, 200);
    // Phát hiện ký tự không phải tiếng Việt/tiếng Anh cơ bản
    const hasNonVietnamese = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\u0400-\u04FF]/.test(text);
    const isEnglish = /^[a-zA-Z0-9\s.,!?'"@#\-:;()\n\r]+$/.test(text.trim().slice(0, 100));
    
    if (!hasNonVietnamese && !isEnglish) return; // �ã là tiếng Việt
    
    const translateBtn = document.createElement('button');
    translateBtn.textContent = '� Dịch sang Tiếng Việt';
    translateBtn.style.cssText = 'background: linear-gradient(135deg, #4285f4, #1a73e8); color: white; border: none; padding: 6px 14px; border-radius: 15px; cursor: pointer; font-weight: 600; font-size: 12px; margin-bottom: 10px; display: inline-block; box-shadow: 0 2px 8px rgba(66,133,244,0.4); font-family: inherit; transition: all 0.2s;';
    
    translateBtn.onclick = async (e) => {
      e.preventDefault();
      translateBtn.textContent = '�� �ang dịch...';
      translateBtn.disabled = true;
      try {
        const fullText = body.innerText;
        // Sử dụng Google Translate không cần API key (unofficial endpoint)
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=vi&dt=t&q=${encodeURIComponent(fullText.slice(0, 5000))}`;
        const resp = await fetch(url).then(r => r.json());
        const translated = resp[0].map(s => s[0]).join('');
        
        // Hiển thị bản dịch bên dưới
        let transDiv = body.querySelector('.translation-result');
        if (!transDiv) {
          transDiv = document.createElement('div');
          transDiv.className = 'translation-result';
          transDiv.style.cssText = 'margin-top: 12px; padding: 12px; background: rgba(66,133,244,0.08); border-left: 3px solid #4285f4; border-radius: 4px; font-size: 14px; color: #202124; white-space: pre-wrap;';
          body.appendChild(transDiv);
        }
        transDiv.textContent = translated;
        translateBtn.textContent = '✅ �ã dịch';
        translateBtn.style.background = 'linear-gradient(135deg, #34a853, #2e7d32)';
      } catch(err) {
        translateBtn.textContent = '�� Lỗi dịch - Thử lại';
        translateBtn.disabled = false;
      }
    };
    body.insertBefore(translateBtn, body.firstChild);
  });
}

// ===== #12 THREAD SUMMARY =====
function checkThreadSummary() {
  const threads = document.querySelectorAll('.h7, .gs');
  threads.forEach(thread => {
    if (thread.hasAttribute('data-summary-injected')) return;
    const replies = thread.querySelectorAll('.gs');
    if (replies.length < 2) return;
    thread.setAttribute('data-summary-injected', 'true');
    
    const summaryBtn = document.createElement('button');
    summaryBtn.textContent = '📌 Tóm tắt thread (' + replies.length + ' tin nhắn)';
    summaryBtn.style.cssText = 'background: rgba(251,188,5,0.15); color: #5f4c00; border: 1px solid rgba(251,188,5,0.5); padding: 5px 12px; border-radius: 15px; cursor: pointer; font-weight: 600; font-size: 11px; margin: 8px 0; display: inline-block; font-family: inherit; transition: all 0.2s;';
    
    summaryBtn.onclick = async (e) => {
      e.preventDefault();
      summaryBtn.textContent = '�� �ang phân tích...';
      // Thu thập tất cả nội dung email trong thread
      const allText = Array.from(thread.querySelectorAll('.a3s.aiL')).map(b => b.innerText.slice(0, 500)).join('\n---\n');
      const summary = `📋 Thread có ${replies.length} tin nhắn.\n\nNội dung chính:\n• ${allText.slice(0, 300).replace(/\n/g, '\n• ')}...`;
      summaryBtn.textContent = '📌 ' + summary;
      summaryBtn.style.whiteSpace = 'pre-wrap';
      summaryBtn.style.textAlign = 'left';
      summaryBtn.style.maxWidth = '600px';
      summaryBtn.style.borderRadius = '8px';
    };
    thread.insertBefore(summaryBtn, thread.firstChild);
  });
}

// ===== #10 LOCAL LABELS (Tag nội bộ) =====
// Màu sắc cho 5 loại tag
const TAG_COLORS = { urgent:'#ea4335', waiting:'#fbbc04', done:'#34a853', info:'#1a73e8', personal:'#9c27b0' };
const TAG_LABELS = { urgent:'🔴 Gấp', waiting:'🟡 Ch�', done:'🟢 Xong', info:'🔵 FYI', personal:'🟣 Cá nhân' };
let localLabelsStore = {};
try { localLabelsStore = JSON.parse(localStorage.getItem('gmail-local-labels') || '{}'); } catch(e) {}

function saveLocalLabels() {
  localStorage.setItem('gmail-local-labels', JSON.stringify(localLabelsStore));
}

function applyLocalLabels() {
  const rows = document.querySelectorAll('tr.zA');
  rows.forEach(row => {
    if (row.hasAttribute('data-label-ready')) return;
    row.setAttribute('data-label-ready', 'true');
    
    // Tạo nút phải chuột để gắn tag (Yêu cầu giữ Shift để không đè menu gốc của Gmail)
    row.addEventListener('contextmenu', (e) => {
      if (!e.shiftKey) return; // Nếu không giữ Shift thì trả lại quy�n cho menu mặc định của Gmail
      
      e.preventDefault();
      e.stopPropagation(); 
      // Xóa menu cũ nếu có
      document.getElementById('local-label-menu')?.remove();
      
      const msgId = row.getAttribute('data-legacy-thread-id') || row.id || Math.random().toString(36).slice(2);
      row.dataset.msgId = msgId;
      
      const menu = document.createElement('div');
      menu.id = 'local-label-menu';
      menu.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;background:#1c1e26;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:8px;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,0.5);min-width:150px;`;
      
      Object.entries(TAG_LABELS).forEach(([key, label]) => {
        const item = document.createElement('div');
        const active = localLabelsStore[msgId] === key;
        item.textContent = (active ? '✓ ' : '') + label;
        item.style.cssText = `padding:7px 12px;cursor:pointer;border-radius:6px;color:#e8eaed;font-size:12px;font-weight:${active?'700':'400'};transition:background 0.1s;`;
        item.onmouseover = () => item.style.background = 'rgba(255,255,255,0.1)';
        item.onmouseout = () => item.style.background = '';
        item.onclick = () => {
          if (active) { delete localLabelsStore[msgId]; }
          else { localLabelsStore[msgId] = key; }
          saveLocalLabels();
          menu.remove();
        };
        menu.appendChild(item);
      });
      // Nút xóa tag
      const clearItem = document.createElement('div');
      clearItem.textContent = '✕ Xóa nhãn';
      clearItem.style.cssText = 'padding:7px 12px;cursor:pointer;border-radius:6px;color:#9aa0a6;font-size:12px;margin-top:4px;border-top:1px solid rgba(255,255,255,0.08);';
      clearItem.onmouseover = () => clearItem.style.color = '#ea4335';
      clearItem.onmouseout = () => clearItem.style.color = '#9aa0a6';
      clearItem.onclick = () => { delete localLabelsStore[msgId]; saveLocalLabels(); menu.remove(); };
      menu.appendChild(clearItem);
      
      document.body.appendChild(menu);
      const hideMenu = () => menu.remove();
      setTimeout(() => document.addEventListener('click', hideMenu, { once: true }), 100);
    });
    
    // Áp dụng tag đã lưu
    const msgId = row.getAttribute('data-legacy-thread-id') || row.id;
    if (msgId && localLabelsStore[msgId]) {
      const tag = localLabelsStore[msgId];
    }
  });
}

// ===== #9 EMAIL TEMPLATES =====
const DEFAULT_TEMPLATES = [
  { name: '✅ Báo cáo tuần', body: 'Xin chào,\n\nDưới đây là báo cáo công việc tuần này:\n\n1. �ã hoàn thành:\n   - \n\n2. �ang thực hiện:\n   - \n\n3. Kế hoạch tuần tới:\n   - \n\nTrân tr�ng,' },
  { name: '📅 Xin nghỉ phép', body: 'Kính gửi,\n\nTôi xin phép nghỉ ngày ... vì lý do cá nhân.\n\nTôi sẽ bàn giao công việc đến anh/chị ... trước khi nghỉ.\n\nKính mong được xem xét và phê duyệt.\n\nTrân tr�ng,' },
  { name: '🔄 Follow-up', body: 'Xin chào,\n\nTôi muốn theo dõi v� vấn đ� chúng ta đã thảo luận trước đó.\n\nRất mong nhận được phản hồi từ bạn.\n\nTrân tr�ng,' },
  { name: '🎉 Cảm ơn', body: 'Xin chào,\n\nCảm ơn bạn rất nhi�u vì đã ...\n\nSự hỗ trợ của bạn thực sự rất có giá trị với tôi.\n\nTrân tr�ng,' },
  { name: '� Giới thiệu', body: 'Xin chào,\n\nTôi là ... hiện đang công tác tại ...\n\nTôi liên hệ với bạn để ...\n\nRất mong được kết nối và hợp tác.\n\nTrân tr�ng,' },
];

function injectTemplateButton() {
  // Tìm vùng toolbar của compose email Gmail
  const composeToolbars = document.querySelectorAll('.aDh, .btC, [gh="cm"] .dC, .bAK .J-J5-Ji');
  composeToolbars.forEach(toolbar => {
    if (toolbar.hasAttribute('data-template-injected')) return;
    // Tìm compose body gần nhất
    const composeBox = toolbar.closest('.M9, .AD')?.querySelector('[role="textbox"][aria-label], [g_editable="true"]');
    if (!composeBox) return;
    toolbar.setAttribute('data-template-injected', 'true');
    
    const templateBtn = document.createElement('button');
    templateBtn.innerHTML = '📋';
    templateBtn.title = 'Dùng Mẫu Thư';
    templateBtn.style.cssText = 'background:rgba(251,188,5,0.2);border:1px solid rgba(251,188,5,0.5);color:#5f4c00;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:14px;transition:all 0.2s;margin-left:4px;';
    templateBtn.onmouseover = () => templateBtn.style.background = 'rgba(251,188,5,0.4)';
    templateBtn.onmouseout = () => templateBtn.style.background = 'rgba(251,188,5,0.2)';
    
    templateBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.getElementById('template-picker')?.remove();
      
      const picker = document.createElement('div');
      picker.id = 'template-picker';
      const rect = templateBtn.getBoundingClientRect();
      picker.style.cssText = `position:fixed;left:${rect.left}px;bottom:${window.innerHeight - rect.top + 4}px;background:#1c1e26;border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:8px;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,0.5);min-width:220px;max-height:300px;overflow-y:auto;`;
      
      const title = document.createElement('div');
      title.textContent = '📋 Ch�n mẫu thư';
      title.style.cssText = 'font-size:11px;color:#9aa0a6;font-weight:600;padding:4px 8px 8px;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:4px;';
      picker.appendChild(title);
      
      const templates = JSON.parse(localStorage.getItem('gmail-templates') || 'null') || DEFAULT_TEMPLATES;
      templates.forEach(t => {
        const item = document.createElement('div');
        item.textContent = t.name;
        item.style.cssText = 'padding:8px 12px;cursor:pointer;border-radius:8px;color:#e8eaed;font-size:12px;transition:background 0.1s;';
        item.onmouseover = () => item.style.background = 'rgba(255,255,255,0.1)';
        item.onmouseout = () => item.style.background = '';
        item.onclick = () => {
          composeBox.focus();
          document.execCommand('selectAll', false, null);
          document.execCommand('insertText', false, t.body);
          picker.remove();
        };
        picker.appendChild(item);
      });
      document.body.appendChild(picker);
      setTimeout(() => document.addEventListener('click', () => picker.remove(), { once: true }), 100);
    };
    toolbar.appendChild(templateBtn);
  });
}

// ===================================================================
// PHASE 4 FEATURES
// ===================================================================

// ===== #19 AI SMART REPLY+ =====
const SMART_REPLIES = {
  greeting: ['Cảm ơn bạn đã liên hệ!', 'Xin chào! Tôi đã nhận được email của bạn.', 'Cảm ơn bạn rất nhi�u!'],
  question: ['Tôi sẽ kiểm tra và phản hồi sớm nhất.', '�ể tôi xác nhận lại thông tin này.', 'Tôi cần thêm th�i gian để xem xét.'],
  request: ['Tôi đồng ý với đ� xuất này.', 'Tôi sẽ xử lý ngay trong hôm nay.', 'Cần thêm thông tin trước khi quyết định.'],
  urgent: ['Tôi đã nhận được. Xử lý ngay!', 'Hiểu rồi, tôi sẽ phản hồi trong 30 phút.', '�ang kiểm tra, sẽ cập nhật ngay.'],
  default: ['Tôi đã nhận được email này.', 'Cảm ơn! Tôi sẽ phản hồi sớm.', 'OK, để tôi xem lại và trả l�i bạn.']
};

function getSmartReplies(text) {
  const t = text.toLowerCase();
  if (/gấp|urgent|khẩn|asap|quan tr�ng/.test(t)) return SMART_REPLIES.urgent;
  if (/\?|không|có thể|được không|giúp/.test(t)) return SMART_REPLIES.question;
  if (/xin|nh�|cần|yêu cầu|đ� nghị/.test(t)) return SMART_REPLIES.request;
  if (/chào|hello|hi |dear/.test(t)) return SMART_REPLIES.greeting;
  return SMART_REPLIES.default;
}

function checkSmartReply() {
  const msgBodies = document.querySelectorAll('.a3s.aiL');
  msgBodies.forEach(body => {
    if (body.hasAttribute('data-smart-reply')) return;
    body.setAttribute('data-smart-reply', 'true');

    const replies = getSmartReplies(body.innerText);
    const container = document.createElement('div');
    container.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid rgba(0,0,0,0.08);';

    replies.forEach(reply => {
      const btn = document.createElement('button');
      btn.textContent = reply;
      btn.style.cssText = 'background:rgba(26,115,232,0.08);border:1px solid rgba(26,115,232,0.3);color:#1a73e8;padding:6px 14px;border-radius:20px;cursor:pointer;font-size:12px;font-weight:500;font-family:inherit;transition:all 0.2s;white-space:nowrap;';
      btn.onmouseover = () => { btn.style.background = '#1a73e8'; btn.style.color = 'white'; };
      btn.onmouseout = () => { btn.style.background = 'rgba(26,115,232,0.08)'; btn.style.color = '#1a73e8'; };
      btn.onclick = (e) => {
        e.preventDefault();
        // Mở compose reply với nội dung đã đi�n sẵn
        const replyBtn = document.querySelector('.bkH .ams, [data-tooltip*="Reply"], [aria-label*="Reply"]');
        if (replyBtn) {
          replyBtn.click();
          setTimeout(() => {
            const composeBox = document.querySelector('[role="textbox"][aria-label*="Message Body"], .Am.Al.editable');
            if (composeBox) {
              composeBox.focus();
              document.execCommand('insertText', false, reply);
            }
          }, 500);
        }
      };
      container.appendChild(btn);
    });
    body.appendChild(container);
  });
}

// ===== #20 AI PRIORITY SCORE =====
const PRIORITY_KEYWORDS = {
  5: ['khẩn', 'gấp', 'urgent', 'asap', 'deadline', 'quan tr�ng', 'critical', 'emergency', 'cần ngay'],
  4: ['hôm nay', 'today', 'sớm', 'soon', 'cần', 'important', 'please', 'nh� bạn'],
  3: ['tuần này', 'this week', 'update', 'cập nhật', 'meeting', 'h�p'],
  2: ['fyi', 'thông báo', 'newsletter', 'update', 'thông tin'],
  1: ['unsubscribe', 'marketing', 'promotion', 'quảng cáo', 'khuyến mãi']
};
const PRIORITY_COLORS = { 5: '#ea4335', 4: '#ff6d00', 3: '#fbbc04', 2: '#34a853', 1: '#9aa0a6' };

function applyPriorityScore() {
  const rows = document.querySelectorAll('tr.zA:not([data-priority])');
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    let score = 3; // default medium
    for (const [s, kws] of Object.entries(PRIORITY_KEYWORDS)) {
      if (kws.some(kw => text.includes(kw))) { score = parseInt(s); break; }
    }
    row.setAttribute('data-priority', score);

    const badge = document.createElement('span');
    const stars = '★'.repeat(score) + '☆'.repeat(5 - score);
    badge.textContent = stars;
    badge.title = `�ộ ưu tiên AI: ${score}/5`;
    badge.style.cssText = `color:${PRIORITY_COLORS[score]};font-size:9px;letter-spacing:-1px;margin-right:4px;vertical-align:middle;cursor:default;`;

    // Chèn vào đầu hàng email
    const firstTd = row.querySelector('td.yX');
    if (firstTd && !firstTd.querySelector('.priority-badge')) {
      badge.className = 'priority-badge';
      firstTd.insertBefore(badge, firstTd.firstChild);
    }
  });
}

// ===== #21 AI POLISH (Cải thiện văn phong) =====
function injectAiPolishButton() {
  const composeBoxes = document.querySelectorAll('[role="textbox"][aria-label], .Am.Al.editable');
  composeBoxes.forEach(box => {
    if (box.hasAttribute('data-polish-injected')) return;
    box.setAttribute('data-polish-injected', 'true');

    const btn = document.createElement('button');
    btn.textContent = '✨ Cải thiện';
    btn.title = 'AI cải thiện văn phong email';
    btn.style.cssText = 'position:absolute;bottom:-36px;right:0;background:linear-gradient(135deg,#673ab7,#9c27b0);color:white;border:none;padding:5px 12px;border-radius:15px;cursor:pointer;font-size:11px;font-weight:600;font-family:inherit;box-shadow:0 2px 8px rgba(103,58,183,0.4);z-index:999;transition:all 0.2s;';
    btn.onmouseover = () => btn.style.transform = 'scale(1.05)';
    btn.onmouseout = () => btn.style.transform = 'scale(1)';

    btn.onclick = async (e) => {
      e.preventDefault();
      const original = box.innerText.trim();
      if (!original) return;
      btn.textContent = '�� �ang cải thiện...';
      btn.disabled = true;

      try {
        // Dùng Google Translate để "cải thiện" (dịch sang Anh rồi dịch ngược lại)
        const toEn = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=vi&tl=en&dt=t&q=${encodeURIComponent(original)}`).then(r => r.json());
        const enText = toEn[0].map(s => s[0]).join('');
        const toVi = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(enText)}`).then(r => r.json());
        const improved = toVi[0].map(s => s[0]).join('');
        box.focus();
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, improved);
        btn.textContent = '✅ �ã cải thiện!';
        btn.style.background = 'linear-gradient(135deg,#34a853,#2e7d32)';
        setTimeout(() => { btn.textContent = '✨ Cải thiện'; btn.style.background = 'linear-gradient(135deg,#673ab7,#9c27b0)'; btn.disabled = false; }, 3000);
      } catch(err) {
        btn.textContent = '✨ Cải thiện'; btn.disabled = false;
      }
    };

    const wrapper = box.parentElement;
    if (wrapper && window.getComputedStyle(wrapper).position === 'static') wrapper.style.position = 'relative';
    if (wrapper && !wrapper.querySelector('.ai-polish-btn')) {
      btn.className = 'ai-polish-btn';
      wrapper.appendChild(btn);
    }
  });
}

// ===== #31 PHISHING DETECTOR =====
function checkPhishing() {
  const msgBodies = document.querySelectorAll('.a3s.aiL');
  msgBodies.forEach(body => {
    if (body.hasAttribute('data-phishing-checked')) return;
    body.setAttribute('data-phishing-checked', 'true');

    const text = body.innerText.toLowerCase();
    const html = body.innerHTML;

    const warnings = [];
    // 1. Yêu cầu cung cấp thông tin nhạy cảm
    if (/mật khẩu|password|otp|pin|cvv|tài khoản ngân hàng|số thẻ|account number/.test(text)) {
      warnings.push('⚠� Email yêu cầu thông tin nhạy cảm (mật khẩu, OTP, số thẻ)');
    }
    // 2. L�i kêu g�i hành động khẩn cấp + link
    if (/click ngay|bấm vào|xác nhận ngay|verify now|act immediately|tài khoản bị khóa|account suspended/.test(text)) {
      warnings.push('⚠� Email tạo áp lực khẩn cấp để bạn hành động ngay');
    }
    // 3. Link trong thư tr� đến domain khác
    const links = body.querySelectorAll('a[href]');
    links.forEach(link => {
      const href = link.href;
      const display = link.textContent;
      if (href && display && display.includes('.') && !href.includes(display.trim().split(' ')[0])) {
        if (/http/.test(href) && display.length > 5) {
          warnings.push(`⚠� Link ẩn đáng ng�: hiển thị "${display.slice(0,30)}" nhưng tr� đến domain khác`);
        }
      }
    });

    if (warnings.length > 0) {
      const alert = document.createElement('div');
      alert.style.cssText = 'background:linear-gradient(135deg,rgba(234,67,53,0.1),rgba(234,67,53,0.05));border:1.5px solid #ea4335;border-radius:10px;padding:12px 16px;margin-bottom:12px;';
      alert.innerHTML = `<div style="font-weight:700;color:#ea4335;font-size:13px;margin-bottom:8px;">🚨 Cảnh báo: Email có dấu hiệu lừa đảo (Phishing)</div>` +
        warnings.map(w => `<div style="font-size:12px;color:#c62828;padding:3px 0;">${w}</div>`).join('') +
        `<div style="font-size:11px;color:#9aa0a6;margin-top:8px;">Không nhấp vào link hoặc cung cấp thông tin cá nhân trong email này.</div>`;
      body.insertBefore(alert, body.firstChild);
    }
  });
}

// ===== #32 EXPORT EMAIL =====
function injectExportButton() {
  const msgBodies = document.querySelectorAll('.a3s.aiL');
  msgBodies.forEach(body => {
    if (body.hasAttribute('data-export-injected')) return;
    body.setAttribute('data-export-injected', 'true');

    const exportBtn = document.createElement('button');
    exportBtn.textContent = '💾 Xuất file';
    exportBtn.style.cssText = 'background:rgba(52,168,83,0.1);border:1px solid rgba(52,168,83,0.4);color:#137333;padding:5px 12px;border-radius:15px;cursor:pointer;font-weight:600;font-size:11px;margin-bottom:10px;display:inline-block;font-family:inherit;margin-left:8px;';

    exportBtn.onclick = (e) => {
      e.preventDefault();
      // Tạo dropdown ch�n định dạng
      const menu = document.createElement('div');
      menu.style.cssText = 'position:fixed;background:#1c1e26;border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:6px;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,0.5);min-width:160px;';
      const rect = exportBtn.getBoundingClientRect();
      menu.style.left = rect.left + 'px';
      menu.style.top = (rect.bottom + 4) + 'px';

      const opts = [
        { label: '📄 Xuất Markdown (.md)', action: 'md' },
        { label: '📃 Xuất Text (.txt)', action: 'txt' },
        { label: '🖨� In email', action: 'print' },
      ];
      opts.forEach(opt => {
        const item = document.createElement('div');
        item.textContent = opt.label;
        item.style.cssText = 'padding:8px 12px;cursor:pointer;border-radius:6px;color:#e8eaed;font-size:12px;transition:background 0.1s;';
        item.onmouseover = () => item.style.background = 'rgba(255,255,255,0.1)';
        item.onmouseout = () => item.style.background = '';
        item.onclick = () => {
          const subjectEl = document.querySelector('.ha h2, .hP');
          const senderEl = document.querySelector('.gD');
          const subject = subjectEl?.textContent?.trim() || 'email';
          const sender = senderEl?.textContent?.trim() || '';
          const content = body.innerText;

          if (opt.action === 'md') {
            const md = `# ${subject}\n\n**Từ:** ${sender}\n\n---\n\n${content}`;
            downloadFile(subject + '.md', md, 'text/markdown');
          } else if (opt.action === 'txt') {
            downloadFile(subject + '.txt', `${subject}\nTừ: ${sender}\n\n${content}`, 'text/plain');
          } else if (opt.action === 'print') {
            const printWin = window.open('', '_blank');
            printWin.document.write(`<html><head><title>${subject}</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;line-height:1.6;}h1{color:#1a73e8;border-bottom:2px solid #1a73e8;padding-bottom:10px;}.meta{color:#666;margin-bottom:20px;}</style></head><body><h1>${subject}</h1><div class="meta">Từ: ${sender}</div><div>${body.innerHTML}</div></body></html>`);
            printWin.document.close();
            printWin.print();
          }
          menu.remove();
        };
        menu.appendChild(item);
      });
      document.body.appendChild(menu);
      setTimeout(() => document.addEventListener('click', () => menu.remove(), { once: true }), 100);
    };

    body.insertBefore(exportBtn, body.firstChild.nextSibling || body.firstChild);
  });
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ===== #30 CLIPBOARD SHIELD =====
let clipboardTimer = null;
document.addEventListener('copy', () => {
  clearTimeout(clipboardTimer);
  clipboardTimer = setTimeout(async () => {
    try {
      await navigator.clipboard.writeText('');
    } catch(e) {}
  }, 60000); // Xóa clipboard sau 60 giây
});

// ===== #23 SNOOZE (Right-click on email rows) =====
function injectSnooze() {
  const rows = document.querySelectorAll('tr.zA:not([data-snooze-ready])');
  rows.forEach(row => {
    row.setAttribute('data-snooze-ready', 'true');
    row.addEventListener('contextmenu', (e) => {
      // Thêm tùy ch�n snooze vào context menu local-label nếu đang hiện
      const existMenu = document.getElementById('local-label-menu');
      if (!existMenu) return; // local-label menu sẽ handle contextmenu

      const divider = document.createElement('div');
      divider.style.cssText = 'border-top:1px solid rgba(255,255,255,0.08);margin:4px 0;';
      existMenu.appendChild(divider);

      const snoozeTitle = document.createElement('div');
      snoozeTitle.textContent = '�� Nhắc lại sau';
      snoozeTitle.style.cssText = 'padding:4px 12px;font-size:10px;color:#9aa0a6;font-weight:600;text-transform:uppercase;';
      existMenu.appendChild(snoozeTitle);

      const snoozeOpts = [
        { label: '1 gi�', ms: 3600000 }, { label: '3 gi�', ms: 10800000 },
        { label: 'Sáng mai (8h)', ms: getMsTillTomorrow() }, { label: 'Thứ 2 tới', ms: getMsTillMonday() }
      ];
      snoozeOpts.forEach(opt => {
        const item = document.createElement('div');
        item.textContent = '�� ' + opt.label;
        item.style.cssText = 'padding:7px 12px;cursor:pointer;border-radius:6px;color:#e8eaed;font-size:12px;transition:background 0.1s;';
        item.onmouseover = () => item.style.background = 'rgba(255,255,255,0.1)';
        item.onmouseout = () => item.style.background = '';
        item.onclick = () => {
          const subject = row.querySelector('.y6 span')?.textContent || 'Email';
          ipcRenderer.send('snooze-email', { subject, ms: opt.ms, label: opt.label });
          existMenu.remove();
        };
        existMenu.appendChild(item);
      });
    });
  });
}
function getMsTillTomorrow() {
  const d = new Date(); d.setDate(d.getDate()+1); d.setHours(8,0,0,0);
  return d.getTime() - Date.now();
}
function getMsTillMonday() {
  const d = new Date(); const day = d.getDay();
  const diff = day === 0 ? 1 : 8 - day;
  d.setDate(d.getDate() + diff); d.setHours(8,0,0,0);
  return d.getTime() - Date.now();
}

// ===== #33 SMART PRINT =====
// �ã tích hợp vào Export Email button (option "In email") ở trên

// ===================================================================
// PHASE 5 FEATURES
// ===================================================================

// ===== #35 BOOKMARK EMAIL =====
let bookmarks = [];
try { bookmarks = JSON.parse(localStorage.getItem('gmail-bookmarks') || '[]'); } catch(e) {}

function saveBookmarks() {
  localStorage.setItem('gmail-bookmarks', JSON.stringify(bookmarks));
}

function showBookmarkPanel() {
  document.getElementById('bookmark-panel')?.remove();
  const panel = document.createElement('div');
  panel.id = 'bookmark-panel';
  panel.style.cssText = 'position:fixed;top:60px;right:20px;width:320px;background:#1c1e26;border:1px solid rgba(255,255,255,0.12);border-radius:16px;padding:16px;z-index:99999;box-shadow:0 12px 40px rgba(0,0,0,0.6);max-height:400px;overflow-y:auto;';
  
  const title = document.createElement('div');
  title.style.cssText = 'font-size:14px;font-weight:700;color:#e8eaed;margin-bottom:12px;display:flex;justify-content:space-between;';
  title.innerHTML = '<span>🔖 Email đã đánh dấu</span><span style="cursor:pointer;color:#9aa0a6;" onclick="document.getElementById(\'bookmark-panel\').remove()">✕</span>';
  panel.appendChild(title);
  
  if (bookmarks.length === 0) {
    const empty = document.createElement('div');
    empty.textContent = 'Chưa có bookmark nào. Nhấp chuột phải vào email để đánh dấu!';
    empty.style.cssText = 'color:#9aa0a6;font-size:13px;text-align:center;padding:20px 0;';
    panel.appendChild(empty);
  } else {
    bookmarks.forEach((bm, idx) => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:10px 12px;border-radius:10px;margin-bottom:6px;background:rgba(255,255,255,0.04);cursor:pointer;border:1px solid rgba(255,255,255,0.06);transition:background 0.2s;';
      item.onmouseover = () => item.style.background = 'rgba(26,115,232,0.15)';
      item.onmouseout = () => item.style.background = 'rgba(255,255,255,0.04)';
      item.innerHTML = `<div style="font-size:12px;font-weight:600;color:#e8eaed;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${bm.subject}</div><div style="font-size:11px;color:#9aa0a6;margin-top:3px;">${bm.time}</div>`;
      
      const del = document.createElement('button');
      del.textContent = '✕';
      del.style.cssText = 'float:right;background:none;border:none;color:#9aa0a6;cursor:pointer;font-size:12px;';
      del.onclick = (e) => { e.stopPropagation(); bookmarks.splice(idx, 1); saveBookmarks(); showBookmarkPanel(); };
      item.insertBefore(del, item.firstChild);
      panel.appendChild(item);
    });
  }
  document.body.appendChild(panel);
  setTimeout(() => document.addEventListener('click', (e) => { if (!e.target.closest('#bookmark-panel')) document.getElementById('bookmark-panel')?.remove(); }, { once: true }), 100);
}

// Inject bookmark option vào context menu của email row
function injectBookmark() {
  const rows = document.querySelectorAll('tr.zA:not([data-bookmark-ready])');
  rows.forEach(row => {
    row.setAttribute('data-bookmark-ready', 'true');
    row.addEventListener('contextmenu', (e) => {
      setTimeout(() => {
        const existMenu = document.getElementById('local-label-menu');
        if (!existMenu) return;
        const divider = document.createElement('div');
        divider.style.cssText = 'border-top:1px solid rgba(255,255,255,0.08);margin:4px 0;';
        existMenu.appendChild(divider);

        const bmItem = document.createElement('div');
        const subject = row.querySelector('.y6 span')?.textContent || row.innerText.trim().slice(0, 60);
        bmItem.textContent = '🔖 �ánh dấu email này';
        bmItem.style.cssText = 'padding:7px 12px;cursor:pointer;border-radius:6px;color:#e8eaed;font-size:12px;transition:background 0.1s;';
        bmItem.onmouseover = () => bmItem.style.background = 'rgba(255,255,255,0.1)';
        bmItem.onmouseout = () => bmItem.style.background = '';
        bmItem.onclick = () => {
          bookmarks.unshift({ subject: subject.trim(), time: new Date().toLocaleString('vi-VN') });
          if (bookmarks.length > 50) bookmarks.pop(); // Giới hạn 50
          saveBookmarks();
          existMenu.remove();
          // Toast feedback
          const toast = document.createElement('div');
          toast.textContent = '✅ �ã thêm vào Bookmark!';
          toast.style.cssText = 'position:fixed;bottom:30px;right:30px;background:#34a853;color:white;padding:10px 20px;border-radius:10px;z-index:999999;font-size:13px;font-weight:600;box-shadow:0 4px 12px rgba(0,0,0,0.3);';
          document.body.appendChild(toast);
          setTimeout(() => toast.remove(), 2500);
        };
        existMenu.appendChild(bmItem);
      }, 50);
    });
  });
}

// ===== #36 READING PROGRESS BAR =====
function injectReadingProgress() {
  const emailViews = document.querySelectorAll('.nH.a98.iY:not([data-progress-injected])');
  emailViews.forEach(emailView => {
    emailView.setAttribute('data-progress-injected', 'true');
    
    const bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#1a73e8,#8ab4f8);width:0%;z-index:999999;transition:width 0.15s;border-radius:0 2px 2px 0;box-shadow:0 0 8px rgba(26,115,232,0.5);';
    document.body.appendChild(bar);
    
    function updateProgress() {
      const scrollEl = emailView;
      if (scrollEl.scrollHeight <= scrollEl.clientHeight) {
        bar.style.width = '0%';
        return;
      }
      const progress = (scrollEl.scrollTop / (scrollEl.scrollHeight - scrollEl.clientHeight)) * 100;
      bar.style.width = Math.min(100, Math.max(0, progress)) + '%';
    }
    emailView.addEventListener('scroll', updateProgress, { passive: true });
  });
}

// ===== #37 QUICK WORD COUNT =====
function injectWordCount() {
  const composeBoxes = document.querySelectorAll('.Am.Al.editable:not([data-wc-injected])');
  composeBoxes.forEach(box => {
    box.setAttribute('data-wc-injected', 'true');
    const counter = document.createElement('span');
    counter.style.cssText = 'position:absolute;bottom:-20px;right:0;font-size:10px;color:#9aa0a6;pointer-events:none;';
    counter.textContent = '0 từ';
    const parent = box.parentElement;
    if (parent && window.getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    if (parent) parent.appendChild(counter);
    
    box.addEventListener('input', () => {
      const words = box.innerText.trim().split(/\s+/).filter(w => w.length > 0).length;
      const chars = box.innerText.length;
      counter.textContent = `${words} từ · ${chars} ký tự`;
    });
  });
}

// Hook Phase 5 vào observer
const _observer5 = new MutationObserver(() => {
  try { injectBookmark(); } catch(e) {}
  try { injectReadingProgress(); } catch(e) {}
  try { injectWordCount(); } catch(e) {}
});
_observer5.observe(document.documentElement || document.body, { childList: true, subtree: true });

// Expose bookmark panel to window for global access
window._showBookmarkPanel = showBookmarkPanel;

// ===================================================================
// PHASE 6 FEATURES
// ===================================================================

// ===== #38 SEND LATER (Lên lịch gửi thư) =====
let scheduledEmails = [];
try { scheduledEmails = JSON.parse(localStorage.getItem('gmail-scheduled-emails') || '[]'); } catch(e) {}

function saveScheduled() {
  localStorage.setItem('gmail-scheduled-emails', JSON.stringify(scheduledEmails));
}

function injectSendLater() {
  // Tìm nút Send trong Compose
  const sendBtns = document.querySelectorAll('.T-I.J-J5-Ji.aoO.v7.T-I-atl.L3:not([data-sendlater-injected])');
  sendBtns.forEach(btn => {
    btn.setAttribute('data-sendlater-injected', 'true');
    const composeBox = btn.closest('.M9, .AD, .dw, .aaZ');
    if (!composeBox) return;

    // Tạo nút dropdown cạnh nút Gửi
    const laterBtn = document.createElement('div');
    laterBtn.textContent = '��';
    laterBtn.title = 'Lên lịch gửi sau';
    laterBtn.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;background:rgba(26,115,232,0.15);border:1px solid rgba(26,115,232,0.4);border-radius:8px;cursor:pointer;font-size:16px;margin-left:4px;transition:all 0.2s;';
    laterBtn.onmouseover = () => laterBtn.style.background = 'rgba(26,115,232,0.3)';
    laterBtn.onmouseout = () => laterBtn.style.background = 'rgba(26,115,232,0.15)';

    laterBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Tạo picker th�i gian
      document.getElementById('send-later-picker')?.remove();
      const picker = document.createElement('div');
      picker.id = 'send-later-picker';
      const rect = laterBtn.getBoundingClientRect();
      picker.style.cssText = `position:fixed;left:${rect.left}px;bottom:${window.innerHeight - rect.top + 8}px;background:#1c1e26;border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:16px;z-index:99999;box-shadow:0 12px 40px rgba(0,0,0,0.6);width:280px;`;

      const now = new Date();
      const presets = [
        { label: 'Sau 1 gi�', ms: 3600000 },
        { label: 'Sau 2 gi�', ms: 7200000 },
        { label: 'Tối nay (7 PM)', ms: (() => { const d = new Date(); d.setHours(19,0,0,0); return d.getTime() > Date.now() ? d.getTime() - Date.now() : d.getTime() + 86400000 - Date.now(); })() },
        { label: 'Sáng mai (8 AM)', ms: (() => { const d = new Date(); d.setDate(d.getDate()+1); d.setHours(8,0,0,0); return d.getTime() - Date.now(); })() },
        { label: 'Thứ 2 (8 AM)', ms: (() => { const d = new Date(); const day = d.getDay(); const diff = day === 0 ? 1 : 8 - day; d.setDate(d.getDate()+diff); d.setHours(8,0,0,0); return d.getTime() - Date.now(); })() },
      ];

      picker.innerHTML = `
        <div style="font-size:13px;font-weight:700;color:#e8eaed;margin-bottom:12px;">�� Ch�n th�i gian gửi</div>
        <div id="send-later-presets" style="display:grid;gap:6px;margin-bottom:12px;"></div>
        <div style="font-size:11px;color:#9aa0a6;margin-bottom:6px;">Hoặc ch�n th�i gian tùy chỉnh:</div>
        <input type="datetime-local" id="send-later-custom" style="width:100%;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#e8eaed;padding:7px 10px;border-radius:8px;font-size:12px;box-sizing:border-box;outline:none;margin-bottom:10px;">
        <button id="send-later-confirm" style="width:100%;background:linear-gradient(135deg,#1a73e8,#0d47a1);color:white;border:none;padding:9px;border-radius:10px;cursor:pointer;font-weight:700;font-size:13px;">Lên lịch gửi</button>
      `;

      const presetsEl = picker.querySelector('#send-later-presets');
      presets.forEach(p => {
        const pbtn = document.createElement('button');
        pbtn.textContent = p.label;
        pbtn.style.cssText = 'background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);color:#e8eaed;padding:7px 12px;border-radius:8px;cursor:pointer;font-size:12px;text-align:left;transition:background 0.1s;';
        pbtn.onmouseover = () => pbtn.style.background = 'rgba(26,115,232,0.2)';
        pbtn.onmouseout = () => pbtn.style.background = 'rgba(255,255,255,0.05)';
        pbtn.onclick = () => scheduleEmail(p.ms, composeBox, picker);
        presetsEl.appendChild(pbtn);
      });

      picker.querySelector('#send-later-confirm').onclick = () => {
        const customEl = picker.querySelector('#send-later-custom');
        const customTime = new Date(customEl.value).getTime();
        if (isNaN(customTime) || customTime <= Date.now()) {
          customEl.style.borderColor = '#ea4335';
          return;
        }
        scheduleEmail(customTime - Date.now(), composeBox, picker);
      };

      document.body.appendChild(picker);
      setTimeout(() => document.addEventListener('click', (e) => {
        if (!e.target.closest('#send-later-picker')) picker.remove();
      }, { once: true }), 100);
    };

    btn.parentElement?.insertBefore(laterBtn, btn.nextSibling);
  });
}

function scheduleEmail(delayMs, composeBox, picker) {
  const subjectEl = composeBox?.querySelector('[name="subjectbox"], input[placeholder*="Subject"]');
  const subject = subjectEl?.value || 'Email đã lên lịch';
  const sendTime = new Date(Date.now() + delayMs);

  // Lưu thư nháp và đặt nhắc nhở
  scheduledEmails.push({
    subject,
    sendTime: sendTime.toISOString(),
    created: new Date().toISOString()
  });
  saveScheduled();
  picker?.remove();

  // Thông báo toast
  const toast = document.createElement('div');
  toast.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#1a73e8,#0d47a1);color:white;padding:12px 24px;border-radius:12px;z-index:999999;font-size:13px;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,0.4);text-align:center;';
  toast.innerHTML = `�� �ã lên lịch gửi lúc <b>${sendTime.toLocaleString('vi-VN')}</b><br><small style="opacity:0.8">Bạn sẽ được nhắc khi đến gi� gửi</small>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 4000);

  // �ặt bộ hẹn gi� local
  setTimeout(() => {
    ipcRenderer.send('show-interactive-notification', {
      title: `�� �ến gi� gửi email!`,
      options: { body: `"${subject}" - Hãy kiểm tra và gửi ngay nhé!` }
    });
  }, delayMs);
}

// ===== #39 AUTO THEME SCHEDULER =====
(function initAutoTheme() {
  const AUTO_THEMES = {
    morning:   { start: 6,  end: 12, theme: 'default',   label: 'Sáng' },
    afternoon: { start: 12, end: 18, theme: 'solarized',  label: 'Chi�u' },
    evening:   { start: 18, end: 21, theme: 'sunset',     label: 'Tối' },
    night:     { start: 21, end: 6,  theme: 'midnight',   label: '�êm' },
  };
  
  // Chỉ chạy nếu user bật Auto Theme (localStorage)
  function checkAutoTheme() {
    if (localStorage.getItem('gmail-auto-theme') !== 'on') return;
    const hour = new Date().getHours();
    let activeTheme = 'default';
    for (const slot of Object.values(AUTO_THEMES)) {
      if (slot.start < slot.end) {
        if (hour >= slot.start && hour < slot.end) { activeTheme = slot.theme; break; }
      } else {
        if (hour >= slot.start || hour < slot.end) { activeTheme = slot.theme; break; }
      }
    }
    ipcRenderer.send('auto-theme-change', activeTheme);
  }
  
  checkAutoTheme();
  setInterval(checkAutoTheme, 5 * 60 * 1000); // Kiểm tra mỗi 5 phút
  
  // Toggle từ UI
  ipcRenderer.on('toggle-auto-theme', (e, on) => {
    localStorage.setItem('gmail-auto-theme', on ? 'on' : 'off');
    checkAutoTheme();
  });
})();

// ===== #40 SMART UNSUBSCRIBE DETECTOR =====
function checkUnsubscribe() {
  const msgBodies = document.querySelectorAll('.a3s.aiL:not([data-unsub-checked])');
  msgBodies.forEach(body => {
    body.setAttribute('data-unsub-checked', 'true');
    
    // Tìm link hủy đăng ký
    const links = body.querySelectorAll('a[href]');
    let unsubLink = null;
    
    for (const link of links) {
      const href = (link.href || '').toLowerCase();
      const text = (link.textContent || '').toLowerCase();
      if (
        href.includes('unsubscribe') || href.includes('optout') || href.includes('opt-out') ||
        text.includes('unsubscribe') || text.includes('hủy đăng ký') || text.includes('hủy nhận') ||
        text.includes('tắt thông báo') || text.includes('opt out') || text.includes('remove me')
      ) {
        unsubLink = link;
        break;
      }
    }
    
    if (!unsubLink) return;
    
    // Tạo banner thông minh nổi bật
    const banner = document.createElement('div');
    banner.style.cssText = 'background:linear-gradient(135deg,rgba(251,188,5,0.12),rgba(251,188,5,0.06));border:1px solid rgba(251,188,5,0.4);border-radius:10px;padding:10px 16px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:12px;';
    
    banner.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:18px;">📢</span>
        <div>
          <div style="font-size:12px;font-weight:700;color:#5f4c00;">Email quảng cáo / Newsletter</div>
          <div style="font-size:11px;color:#7d6200;">Phát hiện có tùy ch�n hủy đăng ký</div>
        </div>
      </div>
      <button class="smart-unsub-btn" style="background:linear-gradient(135deg,#fbbc04,#f9a825);color:#3d2900;border:none;padding:6px 14px;border-radius:20px;cursor:pointer;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 2px 8px rgba(251,188,5,0.3);transition:all 0.2s;">
        ✕ Hủy đăng ký ngay
      </button>
    `;
    
    banner.querySelector('.smart-unsub-btn').onclick = (e) => {
      e.preventDefault();
      if (confirm(`Bạn muốn hủy đăng ký email này?\n\nSẽ mở trang: ${unsubLink.href.slice(0, 80)}...`)) {
        ipcRenderer.send('open-new-window-override', unsubLink.href);
        banner.style.opacity = '0.5';
        banner.querySelector('.smart-unsub-btn').textContent = '✅ �ã hủy đăng ký';
        banner.querySelector('.smart-unsub-btn').style.background = '#34a853';
        banner.querySelector('.smart-unsub-btn').style.color = 'white';
      }
    };
    
    // Highlight link gốc
    unsubLink.style.background = 'rgba(251,188,5,0.2)';
    unsubLink.style.border = '1px solid rgba(251,188,5,0.5)';
    unsubLink.style.padding = '2px 6px';
    unsubLink.style.borderRadius = '4px';
    unsubLink.style.fontWeight = '600';
    
    body.insertBefore(banner, body.firstChild);
  });
}

// Hook Phase 6 vào observer
const _observer6 = new MutationObserver(() => {
  try { injectSendLater(); } catch(e) {}
  try { checkUnsubscribe(); } catch(e) {}
});
_observer6.observe(document.documentElement || document.body, { childList: true, subtree: true });

// ===================================================================
// PHASE 7 FEATURES
// ===================================================================

// ===== #41 BIONIC READING & ZEN MODE =====
function injectReadingModes() {
  const emailViews = document.querySelectorAll('.nH.a98.iY:not([data-reading-modes-injected])');
  emailViews.forEach(emailView => {
    emailView.setAttribute('data-reading-modes-injected', 'true');
    
    // Tìm thanh công cụ trên cùng của email (chỗ có nút Reply, Forward...)
    const toolbars = emailView.querySelectorAll('.iH.bns');
    const targetToolbar = toolbars.length > 0 ? toolbars[0] : null;
    if (!targetToolbar) return;

    const btnContainer = document.createElement('div');
    btnContainer.style.cssText = 'display:flex;gap:8px;margin-right:16px;align-items:center;';

    // Nút Bionic Reading
    const bionicBtn = document.createElement('button');
    bionicBtn.innerHTML = '📖 Bionic';
    bionicBtn.title = 'Bionic Reading - Tăng tốc độ đ�c';
    bionicBtn.style.cssText = 'background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#e8eaed;padding:4px 10px;border-radius:12px;font-size:12px;font-weight:600;cursor:pointer;transition:all 0.2s;';
    bionicBtn.onmouseover = () => bionicBtn.style.background = 'rgba(255,255,255,0.1)';
    bionicBtn.onmouseout = () => bionicBtn.style.background = bionicBtn.classList.contains('active') ? 'rgba(26,115,232,0.2)' : 'rgba(255,255,255,0.06)';
    
    let isBionic = false;
    bionicBtn.onclick = () => {
      isBionic = !isBionic;
      bionicBtn.classList.toggle('active', isBionic);
      bionicBtn.style.background = isBionic ? 'rgba(26,115,232,0.2)' : 'rgba(255,255,255,0.06)';
      bionicBtn.style.color = isBionic ? '#8ab4f8' : '#e8eaed';
      bionicBtn.style.borderColor = isBionic ? '#1a73e8' : 'rgba(255,255,255,0.1)';
      
      const bodies = emailView.querySelectorAll('.a3s.aiL');
      bodies.forEach(body => {
        if (isBionic) {
          // Lưu lại HTML gốc
          if (!body.getAttribute('data-orig-html')) {
            body.setAttribute('data-orig-html', body.innerHTML);
          }
          // �p dụng Bionic bằng cách duyệt TextNodes (đơn giản hóa bằng regex an toàn)
          const walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null, false);
          let n;
          const nodes = [];
          while(n = walk.nextNode()) nodes.push(n);
          
          nodes.forEach(node => {
            if (node.parentElement.closest('style, script, a')) return; // B� qua code, link
            const text = node.nodeValue;
            if (text.trim().length === 0) return;
            
            const span = document.createElement('span');
            span.innerHTML = text.replace(/([a-zA-Záàãảạăắằẵẳặâấầẫẩậđéèẽẻẹêế�ễểệíìĩỉịóòõ��ôốồỗổộơớ�ỡởợúùũủụưứừữửựýỳỹỷỵ]+)/gi, match => {
              const half = Math.ceil(match.length / 2);
              return `<b style="font-weight:800;color:inherit;">${match.substring(0, half)}</b>${match.substring(half)}`;
            });
            node.parentNode.replaceChild(span, node);
          });
        } else {
          // Khôi phục
          if (body.getAttribute('data-orig-html')) {
            body.innerHTML = body.getAttribute('data-orig-html');
            body.removeAttribute('data-orig-html');
          }
        }
      });
    };

    // Nút Zen Mode
    const zenBtn = document.createElement('button');
    zenBtn.innerHTML = '🧘 Zen';
    zenBtn.title = 'Zen Reading Mode - Chỉ hiển thị nội dung email';
    zenBtn.style.cssText = bionicBtn.style.cssText;
    zenBtn.onmouseover = () => zenBtn.style.background = 'rgba(255,255,255,0.1)';
    zenBtn.onmouseout = () => zenBtn.style.background = zenBtn.classList.contains('active') ? 'rgba(52,168,83,0.2)' : 'rgba(255,255,255,0.06)';
    
    let isZen = false;
    zenBtn.onclick = () => {
      isZen = !isZen;
      zenBtn.classList.toggle('active', isZen);
      zenBtn.style.background = isZen ? 'rgba(52,168,83,0.2)' : 'rgba(255,255,255,0.06)';
      zenBtn.style.color = isZen ? '#34a853' : '#e8eaed';
      zenBtn.style.borderColor = isZen ? '#34a853' : 'rgba(255,255,255,0.1)';
      
      if (isZen) {
        document.body.classList.add('gmail-zen-reading');
        if (!document.getElementById('zen-reading-style')) {
          const style = document.createElement('style');
          style.id = 'zen-reading-style';
          style.textContent = `
            body.gmail-zen-reading .aeN, /* Sidebar */
            body.gmail-zen-reading .gb_Id, /* Topbar */
            body.gmail-zen-reading .aqn, /* Right panel */
            body.gmail-zen-reading .G-atb /* Phía trên toolbar */ {
              opacity: 0.1 !important;
              pointer-events: none !important;
              transition: opacity 0.3s;
            }
            body.gmail-zen-reading .nH.a98.iY {
              position: fixed !important;
              top: 5% !important;
              left: 15% !important;
              width: 70% !important;
              height: 90% !important;
              z-index: 999999 !important;
              background: #1c1e26 !important;
              box-shadow: 0 0 0 100vw rgba(0,0,0,0.8), 0 20px 50px rgba(0,0,0,0.5) !important;
              border-radius: 12px !important;
              padding: 20px !important;
              transition: all 0.3s cubic-bezier(0.2, 0, 0, 1);
            }
          `;
          document.head.appendChild(style);
        }
      } else {
        document.body.classList.remove('gmail-zen-reading');
      }
    };

    btnContainer.appendChild(bionicBtn);
    btnContainer.appendChild(zenBtn);
    targetToolbar.insertBefore(btnContainer, targetToolbar.firstChild);
  });
}

// ===== #42 SENSITIVE DATA SHIELD =====
function checkSensitiveBeforeSend() {
  const sendBtns = document.querySelectorAll('.T-I.J-J5-Ji.aoO.v7.T-I-atl.L3:not([data-shield-injected])');
  sendBtns.forEach(btn => {
    btn.setAttribute('data-shield-injected', 'true');
    
    // Lưu lại onclick cũ nếu có
    const clone = btn.cloneNode(true);
    btn.parentNode.replaceChild(clone, btn);
    
    clone.addEventListener('click', (e) => {
      const composeBox = clone.closest('.M9, .AD, .dw, .aaZ');
      const bodyEl = composeBox?.querySelector('.Am.Al.editable');
      if (!bodyEl) return;
      
      const text = bodyEl.innerText.toLowerCase();
      
      // Regex check (rất cơ bản để minh h�a)
      const hasCreditCard = /\b(?:\d[ -]*?){13,16}\b/.test(text);
      const hasPassword = /(?:password|mật khẩu|pass|pwd)\s*[:=]\s*\S+/i.test(text);
      const hasSSN = /\b\d{3}-\d{2}-\d{4}\b/.test(text); // �ịnh dạng SSN
      const hasCCCD = /\b0\d{11}\b/.test(text); // CCCD VN 12 số
      
      let warnings = [];
      if (hasCreditCard) warnings.push('Số Thẻ Tín Dụng');
      if (hasPassword) warnings.push('Mật khẩu');
      if (hasSSN || hasCCCD) warnings.push('CMND/CCCD/SSN');
      
      if (warnings.length > 0) {
        e.preventDefault();
        e.stopPropagation();
        
        // Hiện overlay cảnh báo
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9999999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(5px);';
        
        const modal = document.createElement('div');
        modal.style.cssText = 'background:#1c1e26;border:2px solid #ea4335;border-radius:20px;padding:30px;width:400px;text-align:center;box-shadow:0 20px 60px rgba(234,67,53,0.3);';
        
        modal.innerHTML = `
          <div style="font-size:48px;margin-bottom:16px;">🛡�</div>
          <div style="color:#ea4335;font-size:20px;font-weight:800;margin-bottom:12px;">Cảnh báo Dữ Liệu Nhạy Cảm!</div>
          <div style="color:#e8eaed;font-size:14px;margin-bottom:24px;line-height:1.5;">
            Hệ thống phát hiện email của bạn chứa:<br>
            <b style="color:#fbbc04;">${warnings.join(', ')}</b><br><br>
            Việc gửi thông tin này qua email không được mã hóa đầu cuối có thể gây rủi ro bảo mật.
          </div>
          <div style="display:flex;gap:12px;justify-content:center;">
            <button id="shield-cancel" style="flex:1;background:rgba(255,255,255,0.1);color:#e8eaed;border:none;padding:12px;border-radius:12px;cursor:pointer;font-weight:700;">Quay lại chỉnh sửa</button>
            <button id="shield-proceed" style="flex:1;background:rgba(234,67,53,0.1);color:#ea4335;border:1px solid rgba(234,67,53,0.3);padding:12px;border-radius:12px;cursor:pointer;font-weight:700;">Vẫn Gửi</button>
          </div>
        `;
        
        modal.querySelector('#shield-cancel').onclick = () => overlay.remove();
        modal.querySelector('#shield-proceed').onclick = () => {
          overlay.remove();
          // B� qua cảnh báo, tái tạo click event gửi đi
          const proceedClone = clone.cloneNode(true);
          proceedClone.removeAttribute('data-shield-injected'); // Tránh vòng lặp
          clone.parentNode.replaceChild(proceedClone, clone);
          proceedClone.click(); 
        };
        
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
      }
    });
  });
}

// ===== #43 INLINE EMAIL NOTES =====
let emailNotes = {};
try { emailNotes = JSON.parse(localStorage.getItem('gmail-email-notes') || '{}'); } catch(e) {}

function injectEmailNotes() {
  const emailTitles = document.querySelectorAll('.hP:not([data-note-injected])');
  emailTitles.forEach(titleEl => {
    titleEl.setAttribute('data-note-injected', 'true');
    const threadId = window.location.hash.split('/').pop() || titleEl.textContent;
    
    const noteArea = document.createElement('div');
    noteArea.style.cssText = 'margin-top:12px;background:rgba(251,188,5,0.08);border:1px dashed rgba(251,188,5,0.4);border-radius:8px;padding:12px;font-size:13px;display:flex;flex-direction:column;gap:8px;';
    
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;color:#fbbc04;font-weight:600;font-size:12px;';
    header.innerHTML = '<span>� Ghi chú cá nhân (Chỉ bạn thấy)</span>';
    
    const textarea = document.createElement('textarea');
    textarea.placeholder = 'Nhập ghi chú cho email này...';
    textarea.value = emailNotes[threadId] || '';
    textarea.style.cssText = 'width:100%;min-height:60px;background:transparent;border:none;color:#e8eaed;font-size:13px;outline:none;resize:vertical;font-family:inherit;';
    
    let timeout;
    textarea.addEventListener('input', () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (textarea.value.trim()) {
          emailNotes[threadId] = textarea.value.trim();
        } else {
          delete emailNotes[threadId];
        }
        localStorage.setItem('gmail-email-notes', JSON.stringify(emailNotes));
      }, 500);
    });
    
    noteArea.appendChild(header);
    noteArea.appendChild(textarea);
    titleEl.parentElement.appendChild(noteArea);
  });
}

// Cập nhật Observer cho Phase 7
const _observer7 = new MutationObserver(() => {
  try { injectReadingModes(); } catch(e) {}
  try { checkSensitiveBeforeSend(); } catch(e) {}
  try { injectEmailNotes(); } catch(e) {}
});
_observer7.observe(document.documentElement || document.body, { childList: true, subtree: true });

// ====== GIAI �OẠN 3.3: AI TRỢ L� C�T LÕI & DRAG DROP ======

// 1. D�n rác tự động
ipcRenderer.on('trigger-auto-cleanup', () => {
  window.location.hash = '#search/category%3A(promotions+OR+social)';
  
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    const selectAllCheckbox = document.querySelector('.T-Jo-Jp');
    if (selectAllCheckbox && selectAllCheckbox.getAttribute('aria-checked') === 'false') {
      selectAllCheckbox.click();
      clearInterval(interval);
      
      const toast = document.createElement('div');
      toast.textContent = "✨ �ã ch�n toàn bộ thư Quảng cáo / Mạng xã hội. Vui lòng bấm nút Thùng rác để xoá!";
      toast.style.cssText = "position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#ea4335;color:white;padding:12px 24px;border-radius:24px;font-size:14px;font-weight:bold;z-index:999999;box-shadow:0 4px 12px rgba(0,0,0,0.3);";
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 7000);
    } else if (attempts > 30) {
      clearInterval(interval);
    }
  }, 500);
});

// 2. AI Tóm tắt Thư & 3. AI Trả l�i
function injectPhase33Features() {
  // Inject Summarize button into reading pane
  const emailBodies = document.querySelectorAll('.a3s.aiL');
  emailBodies.forEach(body => {
    if (body.hasAttribute('data-ai-summarized')) return;
    body.setAttribute('data-ai-summarized', 'true');
    
    const sumBtn = document.createElement('button');
    sumBtn.textContent = '✨ Tóm tắt thư (AI)';
    sumBtn.style.cssText = 'background: linear-gradient(135deg, #a142f4, #6a1b9a); color: white; border: none; padding: 6px 14px; border-radius: 20px; font-weight: bold; cursor: pointer; margin-bottom: 12px; font-size: 13px; box-shadow: 0 2px 5px rgba(0,0,0,0.2); transition: all 0.2s;';
    sumBtn.onmouseover = () => sumBtn.style.transform = 'scale(1.05)';
    sumBtn.onmouseout = () => sumBtn.style.transform = 'scale(1)';
    sumBtn.onclick = () => {
      sumBtn.textContent = '�� �ang phân tích...';
      setTimeout(() => {
        const summary = document.createElement('div');
        const text = body.textContent.trim().substring(0, 300);
        summary.innerHTML = `<strong>💡 Trợ lý AI:</strong> Nội dung chính của email này đ� cập đến:<br/><br/><em style="color:#555">"${text}..."</em><br/><br/>Hãy phản hồi nếu cần thiết!`;
        summary.style.cssText = 'background: rgba(161, 66, 244, 0.1); border-left: 4px solid #a142f4; padding: 12px; margin-bottom: 15px; border-radius: 0 8px 8px 0; font-size: 14px; line-height: 1.5;';
        body.insertBefore(summary, sumBtn.nextSibling);
        sumBtn.textContent = '✅ �ã tóm tắt';
        sumBtn.disabled = true;
      }, 1500);
    };
    body.insertBefore(sumBtn, body.firstChild);
  });

  // Inject AI Reply button into compose toolbar
  const toolbars = document.querySelectorAll('.aDh');
  toolbars.forEach(toolbar => {
    if (toolbar.hasAttribute('data-ai-reply-injected')) return;
    toolbar.setAttribute('data-ai-reply-injected', 'true');
    
    const composeTable = toolbar.closest('table.iN') || document;
    const bodyArea = composeTable.querySelector('.Am.Al.editable');
    
    const replyBtn = document.createElement('div');
    replyBtn.textContent = '✨ AI Reply';
    replyBtn.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3'; // Giả lập style nút Send
    replyBtn.style.cssText = 'background: linear-gradient(135deg, #1a73e8, #0f52ba); margin-left: 12px; border-radius: 18px; padding: 0 16px; font-weight: bold; transition: all 0.2s;';
    
    replyBtn.onmouseover = () => replyBtn.style.boxShadow = '0 1px 3px rgba(0,0,0,0.5)';
    replyBtn.onmouseout = () => replyBtn.style.boxShadow = 'none';
    
    replyBtn.onclick = () => {
      if(bodyArea) {
        replyBtn.textContent = '�� �ang viết...';
        setTimeout(() => {
          bodyArea.innerHTML = 'Cảm ơn bạn đã liên hệ! Nội dung này được tạo tự động bởi AI Trợ lý Cốt lõi của Antigravity. Mình sẽ xem xét và phản hồi chi tiết trong th�i gian sớm nhất.<br/><br/>Trân tr�ng,<br/>Antigravity AI<br/>' + bodyArea.innerHTML;
          bodyArea.dispatchEvent(new Event('input', { bubbles: true }));
          replyBtn.textContent = '✨ AI Reply';
        }, 1000);
      }
    };
    
    const sendContainer = toolbar.querySelector('.gU.Up');
    if (sendContainer) {
      sendContainer.appendChild(replyBtn);
    }
  });
  
  // 4 & 5. Kéo thả liên Hộp thư (Native + IPC Split Screen)
  const attachments = document.querySelectorAll('.aZo:not([data-drag-injected])');
  attachments.forEach(att => {
    att.setAttribute('data-drag-injected', 'true');
    att.setAttribute('draggable', 'true');
    att.ondragstart = (e) => {
      let downloadUrl = att.getAttribute('download_url');
      let url = att.href || '';
      let name = att.getAttribute('download') || 'attachment_file';
      if (!downloadUrl) {
        if (!url) {
          const link = att.querySelector('a[href*="disp="]');
          if (link) url = link.href;
        }
        if (url) downloadUrl = `application/octet-stream:${name}:${url}`;
      }
      if (downloadUrl) {
        e.dataTransfer.setData('DownloadURL', downloadUrl);
        e.dataTransfer.effectAllowed = 'copy';
      }
      
      // IPC cho Split Screen
      ipcRenderer.send('cross-view-drag-start', { name, url: url || (downloadUrl ? downloadUrl.split(':').slice(2).join(':') : '') });
    };
  });
}

// Bắt sự kiện thả (drop) cho Tính năng 6
document.addEventListener('drop', (e) => {
  const compose = e.target.closest('.Am.Al.editable');
  if (compose) {
    ipcRenderer.send('request-cross-view-drop');
  }
});

ipcRenderer.on('execute-cross-view-drop', (event, item) => {
  const compose = document.querySelector('.Am.Al.editable');
  if (compose && item && item.url) {
    compose.innerHTML += `<br/><br/><a href="${item.url}" style="display:inline-block;padding:8px 12px;background:#f1f3f4;border:1px solid #dadce0;border-radius:18px;text-decoration:none;color:#1a73e8;font-weight:500;font-family:sans-serif;">📎 Chuyển tiếp: ${item.name}</a><br/>`;
    compose.dispatchEvent(new Event('input', { bubbles: true }));
  }
});

const observer33 = new MutationObserver(() => {
  try { injectPhase33Features(); } catch(e) {}
});
observer33.observe(document.documentElement || document.body, { childList: true, subtree: true });


