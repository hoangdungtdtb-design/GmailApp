import re

with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

replacements = {
    'Kho Tài Li⬡u': 'Kho Tài Liệu',
    'Chuy n Workspace (Cá nhân / Công vi⬡c)': 'Chuyển Workspace (Cá nhân / Công việc)',
    'Chuy n Workspace (Cá nhân / Công vi⬡c)': 'Chuyển Workspace (Cá nhân / Công việc)',
    'D n rác tự   ng': 'Dọn rác tự động',
    'D n rác tự   ng': 'Dọn rác tự động',
    'Ti⬡n ích mở r ng': 'Tiện ích mở rộng',
    'Ti⬡n ích mở r ng': 'Tiện ích mở rộng',
    'Lịch trnh': 'Lịch trình',
    'Lịch trnh': 'Lịch trình',
    'Chia  ôi': 'Chia đôi',
    'Chia  ôi': 'Chia đôi',
    'Soạn th  nhanh': 'Soạn thư nhanh',
    'Soạn th  nhanh': 'Soạn thư nhanh',
    '  ⬢i Giao di⬡n': 'Đổi Giao diện',
    '  ⬢i Giao di⬡n': 'Đổi Giao diện',
    'Hẹn gi  tập trung': 'Hẹn giờ tập trung',
    'Hẹn gi  tập trung': 'Hẹn giờ tập trung',
    'Email  ã  ánh dấu': 'Email đã đánh dấu',
    'Email  ã  ánh dấu': 'Email đã đánh dấu',
    'Chế    tập trung': 'Chế độ tập trung',
    'Chế    tập trung': 'Chế độ tập trung',
    'Workspace: Công vi⬡c': 'Workspace: Công việc',
    'Workspace: Công vi⬡c': 'Workspace: Công việc',
    'B  t⬡m hợp kiếm tra nâng cao': 'Bộ tìm kiếm nâng cao',
    'B  t⬡m hợp kiếm tra nâng cao': 'Bộ tìm kiếm nâng cao',
    'Cài  ặt': 'Cài đặt',
    'Cài  ặt': 'Cài đặt',
    'Phng to': 'Phóng to',
    'Phng to': 'Phóng to',
    '  óng': 'Đóng',
    '  óng': 'Đóng',
    '⬢  Tự   ng theo gi ': 'Tự động theo giờ',
    '⬢  Tự   ng theo gi ': 'Tự động theo giờ',
    'B  l c tìm kiếm nâng cao': 'Bộ lọc tìm kiếm nâng cao',
    'B  l c tìm kiếm nâng cao': 'Bộ lọc tìm kiếm nâng cao',
    'Ch n  i u ki⬡n phía trên': 'Chọn điều kiện phía trên',
    'Ch n  i u ki⬡n phía trên': 'Chọn điều kiện phía trên',
    'S⬢ tay ch⬺p nhoáng': 'Sổ tay chớp nhoáng',
    'S⬢ tay ch⬺p nhoáng': 'Sổ tay chớp nhoáng',
    'Câu l⬡nh tìm kiếm': 'Câu lệnh tìm kiếm',
    'Câu l⬡nh tìm kiếm': 'Câu lệnh tìm kiếm',
    'Nhạc n n': 'Nhạc nền',
    'Nhạc n n': 'Nhạc nền',
    'Sáng/Chi u/Ti/  êm tự chuy n theme': 'Sáng/Chiều/Tối/Đêm tự chuyển theme',
    'Sáng/Chi u/Ti/  êm tự chuy n theme': 'Sáng/Chiều/Tối/Đêm tự chuyển theme',
    'hm nay': 'hôm nay',
    'hm nay': 'hôm nay',
    '  Dừng': 'Dừng',
    '  Dừng': 'Dừng',
    '  Bắt  ầu': 'Bắt đầu',
    '  Bắt  ầu': 'Bắt đầu',
    'đang ngủ  ông': 'đang ngủ đông',
    'đang ngủ  ông': 'đang ngủ đông',
    'ở thanh bên   đánh thức': 'ở thanh bên để đánh thức',
    'ở thanh bên  Ồ  ánh thức': 'ở thanh bên để đánh thức',
}

for k, v in replacements.items():
    text = text.replace(k, v)
    text = text.replace(k.replace(' ', ''), v)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)
print('Restored text in index.html!')
