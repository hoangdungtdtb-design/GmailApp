import re

with open('index.html.fixed', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix padding for title-bar
text = re.sub(
    r'padding:\s*0\s*140px\s*0\s*10px;\s*/\*\s*150px right padding to avoid WCO\s*\*/',
    r'padding: 0 10px 0 10px; /* Adjusted padding to move buttons to far right */',
    text
)

# Fix music player items
text = re.sub(
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/jfKfPfyJRdk\?autoplay=1" onclick="playMusic\(this\)">[^<]+</button>',
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/jfKfPfyJRdk?autoplay=1" onclick="playMusic(this)">🎧 Lo-Fi Chill</button>',
    text
)
text = re.sub(
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/q76bMs-NwRk\?autoplay=1" onclick="playMusic\(this\)">[^<]+</button>',
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/q76bMs-NwRk?autoplay=1" onclick="playMusic(this)">🌧️ Rain Sounds</button>',
    text
)
text = re.sub(
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/WHPEKLQID4U\?autoplay=1" onclick="playMusic\(this\)">[^<]+</button>',
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/WHPEKLQID4U?autoplay=1" onclick="playMusic(this)">🌊 Ocean Waves</button>',
    text
)
text = re.sub(
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/1ZYbU82GVz4\?autoplay=1" onclick="playMusic\(this\)">[^<]+</button>',
    r'<button class="music-track-btn" data-src="https://www.youtube.com/embed/1ZYbU82GVz4?autoplay=1" onclick="playMusic(this)">🧠 Deep Focus</button>',
    text
)
text = re.sub(
    r'<button id="music-stop-btn" onclick="stopMusic\(\)">[^<]+</button>',
    r'<button id="music-stop-btn" onclick="stopMusic()">⏹️ Dừng nhạc</button>',
    text
)

# Fix sidebar icons
text = re.sub(
    r'<div class="account-btn" id="btn-music" title="Nhạc nền Tập trung"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-music" title="Nhạc nền Tập trung" style="margin-bottom: 4px; font-size: 16px;">🎵</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-theme" title="Đổi Giao diện \(Theme\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-theme" title="Đổi Giao diện (Theme)" style="margin-bottom: 4px; font-size: 16px;">🎨</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-incognito" title="Phiên Ẩn danh \(Incognito\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-incognito" title="Phiên Ẩn danh (Incognito)" style="margin-bottom: 4px; font-size: 16px;">🕵️</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-attachment-hub" title="Kho Tài Liệu \(Attachment Hub\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-attachment-hub" title="Kho Tài Liệu (Attachment Hub)" style="margin-bottom: 4px; font-size: 16px;">📁</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-bookmark" title="Email Đã đánh dấu \(Bookmark\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-bookmark" title="Email Đã đánh dấu (Bookmark)" style="margin-bottom: 4px; font-size: 16px;">🔖</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-pomodoro" title="Hẹn giờ tập trung \(Pomodoro\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-pomodoro" title="Hẹn giờ tập trung (Pomodoro)" style="margin-bottom: 4px; font-size: 16px;">🍅</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-zen-mode" title="Zen Mode \(Chế độ tập trung\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-zen-mode" title="Zen Mode (Chế độ tập trung)" style="margin-bottom: 20px; font-size: 16px;">🧘</div>',
    text
)

# Fix weather widget icons
weather_icons_str = "{'01d':'☀️','01n':'🌙','02d':'⛅','02n':'⛅','03d':'☁️','03n':'☁️','04d':'☁️','04n':'☁️','09d':'🌧️','09n':'🌧️','10d':'🌦️','10n':'🌦️','11d':'⛈️','11n':'⛈️','13d':'❄️','13n':'❄️','50d':'🌫️','50n':'🌫️'}"
text = re.sub(r"const WEATHER_ICONS = \{[^\}]+\};", f"const WEATHER_ICONS = {weather_icons_str};", text)

wmo_icons_str = "{0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌧️',53:'🌧️',55:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',71:'❄️',73:'❄️',75:'❄️',80:'🌧️',81:'🌧️',82:'⛈️',95:'⛈️'}"
text = re.sub(r"const WMO_ICONS = \{[^\}]+\};", f"const WMO_ICONS = {wmo_icons_str};", text)

# For un-fixed mojibake strings containing specific characters, I will just do exact targeted replace:
replacements = [
    ('Nh\ufffdc n n', 'Nhạc nền'),
    ('Đng', 'Đóng'),
    ('S\u2b22 tay ch\u2b3ap nhoáng', 'Sổ tay chớp nhoáng'),
    ('Gõ n i dung cần ghi chú nhanh ở  ây... Dữ li\u2b21u tự   ng l u Offline!', 'Gõ nội dung cần ghi chú nhanh ở đây... Dữ liệu tự động lưu Offline!'),
    ('Tìm kiếm nhanh trong Gmail... (Enter    tìm)', 'Tìm kiếm nhanh trong Gmail... (Enter để tìm)'),
    ('B  t\u2b21m hợp kiếm tra nâng cao', 'Bộ tìm kiếm nâng cao'),
    ('Từ ng  i gửi', 'Từ người gửi'),
    ('Gửi  ến', 'Gửi đến'),
    ('Tiêu    chứa', 'Tiêu đề chứa'),
    ('hợp  Sng', 'hợp đồng'),
    ('Có  ính kèm', 'Có đính kèm'),
    ('Ch a   c', 'Chưa đọc'),
    ('Trong khoảng th i gian', 'Trong khoảng thời gian'),
    ('Kích thư \u2b3ac h n (MB)', 'Kích thước hơn (MB)'),
    ('\u2b1d  B  l c tìm kiếm nâng cao', '🔍 Bộ lọc tìm kiếm nâng cao'),
    ('Câu l\u2b21nh tìm kiếm:', 'Câu lệnh tìm kiếm:'),
    ('Ch n  i u ki\u2b21n phía trên...', 'Chọn điều kiện phía trên...'),
    ('\u2b1d  Tìm kiếm', '🔍 Tìm kiếm'),
    ('Vui lòng ch n ít nhất m t  i u ki\u2b21n!', 'Vui lòng chọn ít nhất một điều kiện!'),
    ('Inbox Zero Tracker - Số thư chưa đọc hôm nay', 'Inbox Zero Tracker - Số thư chưa đọc hôm nay'),
    ('Mục tiêu Inbox Zero: xử lý \u2b30 20 thư ', 'Mục tiêu Inbox Zero: xử lý hết 20 thư'),
    ('\u2b30 Inbox Zero!', '🎉 Inbox Zero!'),
    ('ch a   c', 'chưa đọc'),
    (' \u2b20', '🎉'),
    ('\u2b1d', '👍'),
    # Careful here:
    ('Lắng nghe title thay  \u2b22i    extract s thư  ch a   c', 'Lắng nghe title thay đổi để extract số thư chưa đọc'),
    ('Luôn n\u2b22i', 'Luôn nổi'),
    ('Soạn thư  nhanh', 'Soạn thư nhanh'),
    ('D n rác tự   ng', 'Dọn rác tự động'),
    ('Thng Kê Thói Quen', 'Thống Kê Thói Quen'),
    ('Chế    tập trung (Focus Mode)', 'Chế độ tập trung (Focus Mode)'),
    ('Ti\u2b21n ích mở r ng', 'Tiện ích mở rộng'),
    ('Cài  ặt', 'Cài đặt'),
    ('Chia  ôi màn hình', 'Chia đôi màn hình')
]

for old, new in replacements:
    text = text.replace(old, new)

# And now fixing some corrupted ones based on index.html.fixed which didn't have unicode characters but `\ufffd`
text = text.replace('Nh\ufffd\ufffdc n\ufffd\ufffdn', 'Nhạc nền')
text = text.replace('\ufffd\ufffdng', 'Đóng')
# The user's index.html.fixed already had some fixes from the very first python script `fix_index.py`.
# Let's ensure the emojis in title bar are correct:
text = text.replace('\ufffd\ufffd\ufffd  B\ufffd\ufffd l\ufffd\ufffdc t\ufffd\ufffdm ki\ufffd\ufffdm n\ufffd\ufffdng cao', '🔍 Bộ lọc tìm kiếm nâng cao')
text = text.replace('\ufffd\ufffd\ufffd  T\ufffd\ufffdm ki\ufffd\ufffdm', '🔍 Tìm kiếm')

# Let's verify `S` was NOT replaced blindly.
with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Restored and fixed index.html")
