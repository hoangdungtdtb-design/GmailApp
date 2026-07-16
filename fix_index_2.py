import re

with open('index.html', 'r', encoding='utf-8') as f:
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
    r'<div class="account-btn" id="btn-music" title="Nhạc n n Tập trung"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-music" title="Nhạc nền Tập trung" style="margin-bottom: 4px; font-size: 16px;">🎵</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-theme" title="  ⬢i Giao di⬡n \(Theme\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-theme" title="Đổi Giao diện (Theme)" style="margin-bottom: 4px; font-size: 16px;">🎨</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-incognito" title="Phiên Ẩn danh \(Incognito\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-incognito" title="Phiên Ẩn danh (Incognito)" style="margin-bottom: 4px; font-size: 16px;">🕵️</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-attachment-hub" title="Kho Tài Li⬡u \(Attachment Hub\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-attachment-hub" title="Kho Tài Liệu (Attachment Hub)" style="margin-bottom: 4px; font-size: 16px;">📁</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-bookmark" title="Email  ã  ánh dấu \(Bookmark\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-bookmark" title="Email Đã đánh dấu (Bookmark)" style="margin-bottom: 4px; font-size: 16px;">🔖</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-pomodoro" title="Hẹn gi  tập trung \(Pomodoro\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-pomodoro" title="Hẹn giờ tập trung (Pomodoro)" style="margin-bottom: 4px; font-size: 16px;">🍅</div>',
    text
)
text = re.sub(
    r'<div class="account-btn" id="btn-zen-mode" title="Zen Mode \(Chế    tập trung\)"[^>]*>[^<]+</div>',
    r'<div class="account-btn" id="btn-zen-mode" title="Zen Mode (Chế độ tập trung)" style="margin-bottom: 20px; font-size: 16px;">🧘</div>',
    text
)

# Weather widget
weather_icons_str = "{'01d':'☀️','01n':'🌙','02d':'⛅','02n':'⛅','03d':'☁️','03n':'☁️','04d':'☁️','04n':'☁️','09d':'🌧️','09n':'🌧️','10d':'🌦️','10n':'🌦️','11d':'⛈️','11n':'⛈️','13d':'❄️','13n':'❄️','50d':'🌫️','50n':'🌫️'}"
text = re.sub(r"const WEATHER_ICONS = \{[^\}]+\};", f"const WEATHER_ICONS = {weather_icons_str};", text)

wmo_icons_str = "{0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌧️',53:'🌧️',55:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',71:'❄️',73:'❄️',75:'❄️',80:'🌧️',81:'🌧️',82:'⛈️',95:'⛈️'}"
text = re.sub(r"const WMO_ICONS = \{[^\}]+\};", f"const WMO_ICONS = {wmo_icons_str};", text)


# Add more fixes for things like "Nhạc n n"
text = text.replace('Nhạc n n', 'Nhạc nền')
text = text.replace('Đng', 'Đóng')
text = text.replace('S⬢ tay ch⬺p nhoáng', 'Sổ tay chớp nhoáng')
text = text.replace('Gõ n i dung cần ghi chú nhanh ở  ây... Dữ li⬡u tự   ng l u Offline!', 'Gõ nội dung cần ghi chú nhanh ở đây... Dữ liệu tự động lưu Offline!')
text = text.replace('Tìm kiếm nhanh trong Gmail... (Enter    tìm)', 'Tìm kiếm nhanh trong Gmail... (Enter để tìm)')

# Search Builder fixes
text = text.replace('B  t⬡m hợp kiếm tra nâng cao', 'Bộ tìm kiếm nâng cao')
text = text.replace('Từ ng  i gửi', 'Từ người gửi')
text = text.replace('Gửi  ến', 'Gửi đến')
text = text.replace('Tiêu    chứa', 'Tiêu đề chứa')
text = text.replace('hợp  Sng', 'hợp đồng')
text = text.replace('Có  ính kèm', 'Có đính kèm')
text = text.replace('Ch a   c', 'Chưa đọc')
text = text.replace('Trong khoảng th i gian', 'Trong khoảng thời gian')
text = text.replace('Kích thư ⬺c h n (MB)', 'Kích thước hơn (MB)')
text = text.replace('⬝  B  l c tìm kiếm nâng cao', '🔍 Bộ lọc tìm kiếm nâng cao')
text = text.replace('Câu l⬡nh tìm kiếm:', 'Câu lệnh tìm kiếm:')
text = text.replace('Ch n  i u ki⬡n phía trên...', 'Chọn điều kiện phía trên...')
text = text.replace('⬝  Tìm kiếm', '🔍 Tìm kiếm')
text = text.replace('Vui lòng ch n ít nhất m t  i u ki⬡n!', 'Vui lòng chọn ít nhất một điều kiện!')

# Other missing
text = text.replace('Inbox Zero Tracker - Số thư chưa đọc hôm nay', 'Inbox Zero Tracker - Số thư chưa đọc hôm nay')
text = text.replace('Mục tiêu Inbox Zero: xử lý ⬰ 20 thư ', 'Mục tiêu Inbox Zero: xử lý hết 20 thư')
text = text.replace('⬰ Inbox Zero!', '🎉 Inbox Zero!')
text = text.replace('ch a   c', 'chưa đọc')
text = text.replace(' ⬠', '🎉')
text = text.replace('⬝', '👍')
text = text.replace('S', '💪')
text = text.replace('Lắng nghe title thay  ⬢i    extract s thư  ch a   c', 'Lắng nghe title thay đổi để extract số thư chưa đọc')
text = text.replace('Luôn n⬢i', 'Luôn nổi')
text = text.replace('Soạn thư  nhanh', 'Soạn thư nhanh')
text = text.replace('D n rác tự   ng', 'Dọn rác tự động')
text = text.replace('Thng Kê Thói Quen', 'Thống Kê Thói Quen')
text = text.replace('Chế    tập trung (Focus Mode)', 'Chế độ tập trung (Focus Mode)')
text = text.replace('Ti⬡n ích mở r ng', 'Tiện ích mở rộng')
text = text.replace('Cài  ặt', 'Cài đặt')
text = text.replace('Chia  ôi màn hình', 'Chia đôi màn hình')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Fixed index.html remaining emojis")
