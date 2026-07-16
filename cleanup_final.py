with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix the BOM / Replacement character at the start
text = text.lstrip('\ufffd')

# Fix 'Đ\ufffdng'
text = text.replace('Đ\ufffdng', 'Đóng')

# Remove other remaining \ufffd if any in index
text = text.replace('Th\ufffdĐóng', 'Thống')
text = text.replace('Chế \ufffd \ufffd\ufffd\ufffd \ufffd tập', 'Chế độ tập')
text = text.replace('B\ufffd\ufffd \ufffd t\ufffd\u2b21m', 'Bộ tìm')
text = text.replace('Ti\ufffd\u2b21n ích mở r\ufffd\ufffd \ufffdng', 'Tiện ích mở rộng')
text = text.replace('Cài \ufffd \ufffd\ufffdặt', 'Cài đặt')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

with open('main.js', 'r', encoding='utf-8') as f:
    text_main = f.read()

text_main = text_main.replace('hiển th\ufffd9', 'hiển thị')
text_main = text_main.replace('tự \ufffd\x18\ufffd"ng', 'tự động')
text_main = text_main.replace(' \ufffd\x18\u1ed2 ki\u1ec1m', ' để kiểm')

with open('main.js', 'w', encoding='utf-8') as f:
    f.write(text_main)

print("Fixed index.html and main.js")
