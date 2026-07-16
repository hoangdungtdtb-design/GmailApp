with open('index.html.fixed', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()
if 'id="persistent-sidebar-toggle"' in text:
    print('persistent-sidebar-toggle exists in original DOM!')
else:
    print('persistent-sidebar-toggle DOES NOT exist in original DOM!')
