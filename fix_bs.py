with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('id=\\"pomo-start-stop\\"', 'id="pomo-start-stop"')
text = text.replace('style=\\"background:', 'style="background:')
text = text.replace('font-size:13px;\\"', 'font-size:13px;"')

with open('index.html', 'w', encoding='utf-8', newline='') as f:
    f.write(text)
print("Removed backslashes!")
