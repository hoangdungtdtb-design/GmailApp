import re

with open('index.html', 'r', encoding='utf-8', errors='ignore') as f:
    text = f.read()

patterns = [
    (r'B.*?t.*?m hợp kiếm tra nâng cao', 'Bộ tìm kiếm nâng cao'),
    (r'Ti.*?n ích mở r.*?ng', 'Tiện ích mở rộng'),
    (r'.*?i Giao di.*?n \(Theme\)', 'Đổi Giao diện (Theme)'),
    (r'D.*?n rác tự.*?ng', 'Dọn rác tự động'),
    (r'Kho Tài Li.*?u \(Attachment Hub\)', 'Kho Tài Liệu (Attachment Hub)'),
    (r'Nhạc n.*?n Tập trung', 'Nhạc nền Tập trung'),
    (r'Chuy.*?n Workspace \(Cá nhân / Công vi.*?c\)', 'Chuyển Workspace (Cá nhân / Công việc)'),
    (r'Mini Mode \(Luôn n.*?i\)', 'Mini Mode (Luôn nổi)'),
    (r'Workspace: Công vi.*?c', 'Workspace: Công việc'),
    (r'🎵 Nhạc n.*?n', '🎵 Nhạc nền'),
    (r'S.*?tay ch.*?p nhoáng', 'Sổ tay chớp nhoáng'),
    (r'Câu l.*?nh tìm kiếm:', 'Câu lệnh tìm kiếm:'),
    (r'Ch.*?n.*?i.*?u ki.*?n phía trên\.\.\.', 'Chọn điều kiện phía trên...'),
    (r'Sáng/Chi.*?u/T.*?i/.*?êm tự chuy.*?n theme', 'Sáng/Chiều/Tối/Đêm tự chuyển theme'),
    (r'Tự.*?ng theo gi.*?', 'Tự động theo giờ'),
    (r'B.*?l.*?c tìm kiếm nâng cao', 'Bộ lọc tìm kiếm nâng cao'),
    (r'  Đóng', 'Đóng'),
    (r' Đóng', 'Đóng'),
    (r'  ⬢i Giao di⬡n \(Theme\)', 'Đổi Giao diện (Theme)'),
]

for pat, repl in patterns:
    text = re.sub(pat, repl, text)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)
print('Regex fixed again!')
