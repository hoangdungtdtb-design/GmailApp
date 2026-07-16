import re
with open('main.js', 'r', encoding='utf-8') as f:
    content = f.read()

lines = content.split('\n')
with open('main_js_corrupted.txt', 'wb') as out:
    for i, line in enumerate(lines):
        if '\ufffd' in line or 'Ò' in line:
            out.write(f'{i+1}: {line}\n'.encode('utf-8', errors='replace'))
