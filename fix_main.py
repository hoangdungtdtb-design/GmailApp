import sys
import re

replacements = {
    'c\xef\xbf\xbd"ng': 'cộng',
    'tr\xef\xbf\xbd9': 'trị',
    '\xef\xbf\xbd \xef\xbf\xbd9nh': 'định',
    '\xef\xbf\xbd Ồ': 'để',
    '\xef\xbf\xbd ời m\xef\xbf\xbd:i': 'đời mới',
    '\xef\xbf\xbd ang hiỒn th\xef\xbf\xbd9': 'đang hiển thị',
    '\xef\xbf\xbd ông \xef\xbf\xbdx \xef\xbf\xbd': 'đông ❄️',
    '\xef\xbf\xbd ã': 'đã',
    '\xef\xbf\xbdx thanh': 'ở thanh',
    '\xef\xbf\xbd ánh thức': 'đánh thức',
    'bao g\xef\xbf\xbd m': 'bao gồm',
    'ph\xef\xbf\xbd" biến': 'phổ biến',
    '\xef\xbf\xbd ường dẫn': 'đường dẫn',
    '\xef\xbf\xbd ọc': 'đọc',
    '\xef\xbf\xbd ầu tiên': 'đầu tiên',
    'm\xef\xbf\xbdx khóa': 'mở khóa',
    'd\xef\xbf\xbd& dàng': 'dễ dàng',
    '\xef\xbf\xbd \xef\xbf\xbd"ng': 'động',
    'xu\xef\xbf\xbd ng': 'xuống',
    '\xef\xbf\xbd \xef\xbf\xbd"c:': 'độc:',
    '\xef\xbf\xbdx \xef\xbf\xbd RADAR': '🔍 RADAR',
    '\xef\xbf\xbdS&': '✅',
    'hi\xef\xbf\xbd!n': 'hiện',
    'L\xef\xbf\xbd9ch': 'Lịch',
    't\xef\xbf\xbd:i': 'tới',
    '\xef\xbf\xbdx"': '🕵️',
    '\xef\xbf\xbdx R': '📌',
    '\xef\xbf\xbdS"': '❌',
    'nhx:': 'nhở:',
    '\xef\xbf\xbd ây là': 'đây là',
    '\xef\xbf\xbd ược tạo': 'được tạo',
    'b\xef\xbf\xbdxi': 'bởi',
    'N\xef\xbf\xbd"i dung': 'Nội dung',
    'Chế \xef\xbf\xbd \xef\xbf\xbd"': 'Chế độ',
    'kiỒm tra': 'kiểm tra',
    'hợp l\xef\xbf\xbd!!': 'hợp lệ!',
    '\xef\xbf\xbdR': '❌',
    'l\xef\xbf\xbd! hoặc': 'lệ hoặc',
    'L\xef\xbf\xbd i kết n\xef\xbf\xbd i': 'Lỗi kết nối',
    'h\xef\xbf\xbd  trợ': 'hỗ trợ',
    '\xef\xbf\xbd ã thả': 'đã thả',
    'phản h\xef\xbf\xbd i': 'phản hồi',
    'hi\xef\xbf\xbd!u ứng': 'hiệu ứng',
    'mặc \xef\xbf\xbd \xef\xbf\xbd9nh': 'mặc định',
    '\xef\xbf\xbd êm:': 'đêm:',
    'm\xef\xbf\xbdx': 'mở',
    'M\xef\xbf\xbdx Thư': 'Mở Thư',
    'M\xef\xbf\xbdx Gmail': 'Mở Gmail',
    '\xef\xbf\xbdx Zen': 'ở Zen',
    'nhắc nh\xef\xbf\xbdx': 'nhắc nhở'
}

with open('main.js', 'r', encoding='utf-8') as f:
    text = f.read()

for k, v in replacements.items():
    text = text.replace(k, v)

with open('main.js.fixed', 'w', encoding='utf-8') as f:
    f.write(text)

print("Fixed main.js")
