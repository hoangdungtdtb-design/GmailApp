const fs = require('fs');
let code = fs.readFileSync('preload.js', 'utf8');

const target = `    style.textContent =         body, .UI, .bkL, .nH, .nH.bgY, .no, .gb_2d, .gb_ad { background-color: \\ !important; color: \\ !important; }
        .bAq, .gA, .yO, .zE, .x7, .aqw { background-color: \\ !important; color: \\ !important; }
        .zA:hover { background-color:   !important; box-shadow: inset 3px 0 0 \\ !important; }
        .T-I-KE { background-color: \\ !important; color: #fff !important; border: none !important; }
        .bq9, .bog { color: \\ !important; }
    \\;`;

const replacement = "    style.textContent = `\\\n        body, .UI, .bkL, .nH, .nH.bgY, .no, .gb_2d, .gb_ad { background-color: ${t.bg} !important; color: ${t.text} !important; }\\\n        .bAq, .gA, .yO, .zE, .x7, .aqw { background-color: ${t.bg} !important; color: ${t.text} !important; }\\\n        .zA:hover { background-color: ${t.hover || '#0000001a'} !important; box-shadow: inset 3px 0 0 ${t.accent} !important; }\\\n        .T-I-KE { background-color: ${t.accent} !important; color: #fff !important; border: none !important; }\\\n        .bq9, .bog { color: ${t.text} !important; }\\\n    `;";

// use simple substring search from index 1894
let startIndex = code.indexOf("ipcRenderer.on('apply-custom-theme'");
let endIndex = code.indexOf("});", startIndex + 50);

if (startIndex !== -1 && endIndex !== -1) {
    let block = code.substring(startIndex, endIndex + 3);
    let newBlock = `ipcRenderer.on('apply-custom-theme', (event, t) => {
    let style = document.getElementById('custom-gmail-theme');
    if (!style) {
        style = document.createElement('style');
        style.id = 'custom-gmail-theme';
        if (document.head) document.head.appendChild(style);
        else document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
    }
    style.textContent = \`
        body, .UI, .bkL, .nH, .nH.bgY, .no, .gb_2d, .gb_ad { background-color: \${t.bg} !important; color: \${t.text} !important; }
        .bAq, .gA, .yO, .zE, .x7, .aqw { background-color: \${t.bg} !important; color: \${t.text} !important; }
        .zA:hover { background-color: \${t.hover || '#0000001a'} !important; box-shadow: inset 3px 0 0 \${t.accent} !important; }
        .T-I-KE { background-color: \${t.accent} !important; color: #fff !important; border: none !important; }
        .bq9, .bog { color: \${t.text} !important; }
    \`;
});`;
    code = code.substring(0, startIndex) + newBlock + code.substring(endIndex + 3);
    fs.writeFileSync('preload.js', code, 'utf8');
    console.log("Fixed!");
} else {
    console.log("Could not find block");
}
