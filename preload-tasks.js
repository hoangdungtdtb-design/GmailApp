const { ipcRenderer, webFrame } = require('electron');
const fs = require('fs');
const path = require('path');

// Disable zoom to keep it app-like
webFrame.setVisualZoomLevelLimits(1, 1);
webFrame.setLayoutZoomLevelLimits(0, 0);

document.addEventListener('DOMContentLoaded', () => {
  // CSS is injected by main.js now
  
  // Try to hide the top bar logo if it exists
  const hideLogoInterval = setInterval(() => {
    // Attempt to find logo or top bar elements in tasks.google.com and hide them
    const logos = document.querySelectorAll('img[src*="logo"], svg[aria-label="Google Tasks"]');
    if (logos.length > 0) {
      logos.forEach(l => l.style.display = 'none');
      clearInterval(hideLogoInterval);
    }
  }, 500);
  setTimeout(() => clearInterval(hideLogoInterval), 5000); // stop after 5s
});

// Optionally, listen to theme updates if we have dark mode syncing
ipcRenderer.on('theme-updated', (event, theme) => {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark-mode-override');
  } else {
    document.documentElement.classList.remove('dark-mode-override');
  }
});
