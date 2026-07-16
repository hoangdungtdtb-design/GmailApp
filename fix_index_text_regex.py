import re

# Read binary, decode with replace to turn unprintable chars to \ufffd
with open('index.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

patterns = [
    (r'Kho Tài Li\ufffdu', 'Kho Tài Liệu'),
    (r'Chuy\ufffd\ufffd n Workspace \(Cá nhân / Công vi\ufffdc\)', 'Chuyển Workspace (Cá nhân / Công việc)'),
    (r'D\ufffd n rác tự \ufffd \ufffd\ufffd\ufffd \ufffdng', 'Dọn rác tự động'),
    (r'Ti\ufffdn ích mở r\ufffd\ufffd \ufffdng', 'Tiện ích mở rộng'),
    (r'Lịch tr\ufffdnh Google', 'Lịch trình Google'),
    (r'Chia \ufffd \ufffd\ufffdôi màn hình', 'Chia đôi màn hình'),
    (r'Soạn th\ufffd \ufffd nhanh \(Ctrl\+Shift\+C\)', 'Soạn thư nhanh (Ctrl+Shift+C)'),
    (r'\ufffd  \ufffd\ufffdi Giao di\ufffdn \(Theme\)', 'Đổi Giao diện (Theme)'),
    (r'Hẹn gi\ufffd  tập trung \(Pomodoro\)', 'Hẹn giờ tập trung (Pomodoro)'),
    (r'Email \ufffd \ufffd\ufffdã \ufffd \ufffd\ufffdánh dấu \(Bookmark\)', 'Email đã đánh dấu (Bookmark)'),
    (r'Chế \ufffd \ufffd\ufffd\ufffd \ufffd tập trung \(Focus Mode\)', 'Chế độ tập trung (Focus Mode)'),
    (r'Zen Mode \(Chế \ufffd \ufffd\ufffd\ufffd \ufffd tập trung\)', 'Zen Mode (Chế độ tập trung)'),
    (r'Workspace: Công vi\ufffdc', 'Workspace: Công việc'),
    (r'B\ufffd\ufffd \ufffd t\ufffdm hợp kiếm tra nâng cao', 'Bộ tìm kiếm nâng cao'),
    (r'Cài \ufffd \ufffd\ufffdặt', 'Cài đặt'),
    (r'Ph\ufffdng to', 'Phóng to'),
    (r'\ufffd\ufffd  Tự \ufffd \ufffd\ufffd\ufffd \ufffdng theo gi\ufffd ', 'Tự động theo giờ'),
    (r'B\ufffd\ufffd \ufffd l\ufffd c tìm kiếm nâng cao', 'Bộ lọc tìm kiếm nâng cao'),
    (r'Ch\ufffd n \ufffd \ufffd\ufffdi\ufffd u ki\ufffdn phía trên\.\.\.', 'Chọn điều kiện phía trên...'),
    (r'S\ufffd\ufffd tay ch\ufffd\ufffdp nhoáng', 'Sổ tay chớp nhoáng'),
    (r'Câu l\ufffdnh tìm kiếm:', 'Câu lệnh tìm kiếm:'),
    (r'Nhạc n\ufffd n Tập trung', 'Nhạc nền Tập trung'),
    (r'Nhạc n\ufffd n', 'Nhạc nền'),
    (r'Sáng/Chi\ufffd u/T\ufffd\ufffd\ufffdi/\ufffd  êm tự chuy\ufffd\ufffd n theme', 'Sáng/Chiều/Tối/Đêm tự chuyển theme'),
    (r'h\ufffdm nay', 'hôm nay'),
    (r'\$\{pomodoroRunning \? \'[^\']+\' : \'[^\']+\'\}', r'${pomodoroRunning ? \'⏹️ Dừng\' : \'▶️ Bắt đầu\'}'),
    (r'ĐĐóng', 'Đóng'),
    (r'\ufffd  Đóng', 'Đóng'),
    (r'Quản lý tải xu\ufffd\ufffdĐóng', 'Quản lý tải xuống'),
    (r'Ti\ufffdn ích mở r\ufffdng', 'Tiện ích mở rộng'),
    (r'D\ufffd n rác tự \ufffd\ufffdng', 'Dọn rác tự động'),
    (r'Chuy\ufffdn Workspace', 'Chuyển Workspace'),
    (r'Công vi\ufffdc', 'Công việc'),
]

for pat, repl in patterns:
    text = re.sub(pat, repl, text)

# For any leftovers that match common prefixes
text = re.sub(r'Chế .*? tập trung', 'Chế độ tập trung', text)
text = re.sub(r'Soạn th.*? nhanh', 'Soạn thư nhanh', text)
text = re.sub(r'Chia .*?ôi màn hình', 'Chia đôi màn hình', text)
text = re.sub(r'Email .*?ã .*?ánh dấu', 'Email đã đánh dấu', text)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)
print('Regex applied!')
