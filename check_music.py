import sys
with open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if 'id="btn-music"' in line:
        for j in range(max(0, i-3), min(len(lines), i+60)):
            sys.stdout.buffer.write(f'{j+1}: {lines[j]}'.encode('utf-8'))
        break
