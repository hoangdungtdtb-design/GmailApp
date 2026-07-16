import re, sys
with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()
    
print('--- TITLE ATTRIBUTES ---')
for m in set(re.findall(r'title=\"([^\"]+)\"', text)):
    if not m.isascii():
        sys.stdout.buffer.write(f'{m}\n'.encode('utf-8'))

print('--- TEXT CONTENT ---')
for m in set(re.findall(r'>([^<]+)</', text)):
    m = m.strip()
    if m and not m.isascii():
        sys.stdout.buffer.write(f'{m}\n'.encode('utf-8'))
