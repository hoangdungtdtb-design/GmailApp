with open('index.html', 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if '\ufffd' in line:
            print(f'index.html {i+1}: {line.strip().encode("utf-8", errors="replace")}')

with open('main.js', 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if '\ufffd' in line:
            print(f'main.js {i+1}: {line.strip().encode("utf-8", errors="replace")}')
