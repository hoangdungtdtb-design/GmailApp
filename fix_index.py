import sys

replacements = {
    '\ufffd<!DOCTYPE': 'ï»¿<!DOCTYPE',
    'h\ufffdm': 'hôm',
    'tr\ufffdnh': 'trình',
    'th\ufffd': 'thư',
    'n\ufffd\xe2\xac\xa2i': 'nổi',
    'D\ufffd\xc2\x8dn': 'Dọn dẹp',
    'Th\ufffd\ufffd\ufffdng': 'Thống kê',
    'B\ufffd\ufffd': 'Bộ lọc',
    'Ti\ufffd\xe2\xac\xa1n': 'Tiện ích',
    'r\ufffd\ufffd': 'rộng',
    'xu\ufffd\ufffd\ufffdng': 'xuống',
    'Ph\ufffdng': 'Phóng to',
    '\xc4\x90\ufffdng': 'Đóng',
    'Chuy\ufffd\ufffd\x19n': 'Chuyển',
    'vi\ufffd\xe2\xac\xa1c': 'việc',
    '\ufffd\xe2\xac\xa1m': 'tạm',  # 't\ufffd\xe2\xac\xa1m'
    't\ufffd\xe2\xac\xa1m': 'tạm',
    'ng\ufffd': 'ngủ',
    'm\ufffd\xe2\xac\xban': 'muốn',
    'g\ufffd\ufffdi': 'gửi',
    'b\ufffd\ufffdi': 'bởi',
    'ng\ufffd\ufffdi': 'người',
    'b\ufffd\ufffdn': 'bạn',
    'l\ufffd\ufffdi': 'lỗi',
    '\ufffd\ufffd\ufffd': 'đ',
    '\ufffd\ufffd': 'đ',
    '\ufffdx': 'đ',
}

with open('index.html.fixed', 'r', encoding='utf-8') as f:
    text = f.read()

# Custom fixes for known remaining corruptions
text = text.replace('h\ufffdm', 'hôm')
text = text.replace('tr\ufffdnh', 'trình')
text = text.replace('th\ufffd ', 'thư ')
text = text.replace('n\ufffd\xe2\xac\xa2i', 'nổi')
text = text.replace('D\ufffd\xc2\x8dn', 'Dọn')
text = text.replace('Th\ufffd\ufffd\ufffdng k\ufffd\ufffd', 'Thống kê')
text = text.replace('B\ufffd\ufffd l\ufffd\ufffdc', 'Bộ lọc')
text = text.replace('Ti\ufffd\xe2\xac\xa1n', 'Tiện')
text = text.replace('r\ufffd\ufffdng', 'rộng')
text = text.replace('xu\ufffd\ufffd\ufffdng', 'xuống')
text = text.replace('Ph\ufffdng to', 'Phóng to')
text = text.replace('\xc4\x90\ufffdng', 'Đóng')
text = text.replace('Chuy\ufffd\ufffd\x19n', 'Chuyển')
text = text.replace('vi\ufffd\xe2\xac\xa1c', 'việc')
text = text.replace('\ufffd<!DOCTYPE', '<!DOCTYPE')
text = text.replace('--\ufffdC', '--°C')
text = text.replace('t\ufffd\xe2\xac\xa1m', 'tạm')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Fixed index.html")
