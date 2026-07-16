import sys
with open('index.html.fixed', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()
if '<div id="sidebar" class="collapsed">' in text:
    print('Original was collapsed!')
elif '<div id="sidebar">' in text:
    print('Original was NOT collapsed!')
else:
    print('Could not determine!')
