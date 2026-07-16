import re
with open('index.html.fixed', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(
    r'<div class="account-btn" id="btn-music" title="Nhạc n n Tập trung"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-music" title="Nhạc nền Tập trung" style="margin-bottom: 4px; font-size: 16px;">🎵</div>',
    text
)
print("After first sub:", len(text))

text = re.sub(
    r'<div class="account-btn" id="btn-theme" title="  ⬢i Giao di⬡n \(Theme\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-theme" title="Đổi Giao diện (Theme)" style="margin-bottom: 4px; font-size: 16px;">🎨</div>',
    text
)
print("After second sub:", len(text))

# Let's test what might have truncated it
text = re.sub(r'<div class="account-btn" id="btn-incognito" title="Phiên Ẩn danh \(Incognito\)"[^>]*>[^<]+</div>', '...', text)
print("After 3:", len(text))
