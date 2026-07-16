import re

with open('main.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove titleBarStyle: 'hidden'
text = re.sub(r"titleBarStyle:\s*'hidden',?", "", text)

# Remove titleBarOverlay: { ... }
text = re.sub(r"titleBarOverlay:\s*\{[^}]+\},?", "", text)
# And commented out ones
text = re.sub(r"//\s*titleBarOverlay:\s*\{[^}]+\},?", "", text)

with open('main.js', 'w', encoding='utf-8') as f:
    f.write(text)

print("Removed titleBarStyle and titleBarOverlay from main.js")
