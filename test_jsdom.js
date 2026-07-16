const fs = require('fs');
const jsdom = require('jsdom');
const { JSDOM } = jsdom;
let html = fs.readFileSync('d:/CS/GmailApp/index.html', 'utf8');

html = html.replace(
  "sidebar.addEventListener('click', (e) => {",
  "sidebar.addEventListener('click', (e) => { console.log('Sidebar clicked!');"
);
html = html.replace(
  "function openThemePicker() {",
  "function openThemePicker() { console.log('openThemePicker called!');"
);

const virtualConsole = new jsdom.VirtualConsole();
virtualConsole.on('error', (e) => { console.error('ERROR:', e.stack || e); });
virtualConsole.on('log', (m) => { console.log('LOG:', m); });

const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole });
setTimeout(() => {
  const btn = dom.window.document.getElementById('btn-theme');
  console.log('btn-theme exists:', !!btn);
  if (btn) btn.click();
}, 500);
