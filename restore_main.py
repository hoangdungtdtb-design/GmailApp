import re

with open('main.js.fixed', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Remove titleBarStyle and titleBarOverlay to make it fully frameless
text = re.sub(r'titleBarStyle\s*:\s*\'[^\']+\',\s*', '', text)
text = re.sub(r'titleBarOverlay\s*:\s*\{[^}]+\},\s*', '', text)

# 2. Fix line 52 syntax error with Memory Saver message
fixed_line_52 = "views[id].webContents.loadURL('data:text/html;charset=utf-8,<body style=\"background:#202124;color:#9aa0a6;display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;text-align:center;\"><div><h1 style=\"font-size:24px;margin-bottom:10px;\">Tài khoản đang ngủ đông ❄️</h1><p>Tính năng Memory Saver đã giải phóng RAM cho tài khoản này.<br>Click vào tài khoản ở thanh bên để đánh thức.</p></div></body>');"

text = re.sub(r"views\[id\]\.webContents\.loadURL\('data:text/html[^\\n]+\\n?", fixed_line_52 + "\n", text)

with open('main.js', 'w', encoding='utf-8') as f:
    f.write(text)
print('Restored main.js from main.js.fixed with fixes!')
