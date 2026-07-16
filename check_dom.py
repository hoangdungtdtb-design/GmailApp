import re
with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

m = re.search(r'<body>(.*?)</body>', text, re.DOTALL)
if m:
    body_content = m.group(1)
    # Just print the first 10 tags
    tags = re.findall(r'<[a-zA-Z0-9_-]+[^>]*>', body_content)
    for t in tags[:15]:
        print(t)
