import re

with open('index.html', 'rb') as f:
    text = f.read().decode('utf-8', errors='replace')

patterns = [
    (r'B.{1,5}t.m hợp kiếm tra nâng cao', 'Bộ tìm kiếm nâng cao'),
    (r'Cài.{1,5}ặt', 'Cài đặt'),
    (r'Ti.n ích mở r.{1,5}ng', 'Tiện ích mở rộng'),
    (r'.{1,5}i Giao di.n \(Theme\)', 'Đổi Giao diện (Theme)'),
    (r'D. n rác tự.{1,5}ng', 'Dọn rác tự động'),
    (r'Kho Tài Li.u \(Attachment Hub\)', 'Kho Tài Liệu (Attachment Hub)'),
    (r'Nhạc n. n Tập trung', 'Nhạc nền Tập trung'),
    (r'Hẹn gi.  tập trung \(Pomodoro\)', 'Hẹn giờ tập trung (Pomodoro)'),
    (r'Chuy.. n Workspace \(Cá nhân / Công vi.c\)', 'Chuyển Workspace (Cá nhân / Công việc)'),
    (r'Mini Mode \(Luôn n.i\)', 'Mini Mode (Luôn nổi)'),
    (r'Workspace: Công vi.c', 'Workspace: Công việc'),
    (r'.  Đóng', 'Đóng'),
    (r'🎵 Nhạc n. n', '🎵 Nhạc nền'),
    (r'S. tay ch.p nhoáng', 'Sổ tay chớp nhoáng'),
    (r'Câu l.nh tìm kiếm:', 'Câu lệnh tìm kiếm:'),
    (r'Ch. n .{1,5}i. u ki.n phía trên\.\.\.', 'Chọn điều kiện phía trên...'),
    (r'Sáng/Chi. u/T.{1,5}i/.  êm tự chuy.. n theme', 'Sáng/Chiều/Tối/Đêm tự chuyển theme'),
    (r'.{1,5} Phím tắt Antigravity Gmail', 'Phím tắt Antigravity Gmail'),
    (r'Tự.{1,5}ng theo gi. ', 'Tự động theo giờ'),
    (r'B.{1,5}l. c tìm kiếm nâng cao', 'Bộ lọc tìm kiếm nâng cao'),
]

for pat, repl in patterns:
    text = re.sub(pat, repl, text)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)
print('Regex with dot applied!')
