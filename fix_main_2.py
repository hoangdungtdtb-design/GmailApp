import re

with open('main.js', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix line 52 specifically since it causes SyntaxError
# The original line: views[id].webContents.loadURL('data:text/html;charset=utf-8,<body ...
line_52_regex = r"views\[id\]\.webContents\.loadURL\('data:text/html;charset=utf-8,<body[^>]+><div><h1[^>]+>Tài khoản[^<]+</h1><p>Tính năng Memory Saver[^<]+<br>Click vào tài khoản[^<]+</p></div></body>'\);"
fixed_line_52 = "views[id].webContents.loadURL('data:text/html;charset=utf-8,<body style=\"background:#202124;color:#9aa0a6;display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;text-align:center;\"><div><h1 style=\"font-size:24px;margin-bottom:10px;\">Tài khoản đang ngủ đông ❄️</h1><p>Tính năng Memory Saver đã giải phóng RAM cho tài khoản này.<br>Click vào tài khoản ở thanh bên để đánh thức.</p></div></body>');"

text = re.sub(r"views\[id\]\.webContents\.loadURL\('data:text/html;charset=utf-8,<body[^<]+<div><h1[^<]+Tài khoản[^<]+</h1><p>Tính nĒng Memory Saver[^<]+<br>Click vào tài khoản[^<]+</p></div></body>'\);", fixed_line_52, text)

# Just to be absolutely safe, let's also do a hardcoded replace of the exact string that might be there.
# It seems `Tính nĒng` is there.
text = re.sub(r"views\[id\]\.webContents\.loadURL\('data:text/html[^\n]+\n?", fixed_line_52 + "\n", text)

# For the rest of the lines with \ufffd, we'll just aggressively replace the corrupted words
replacements = [
    (r'c\ufffd"ng', 'cộng'),
    (r'tr\ufffd9', 'trị'),
    (r'm\u1eb7c \ufffd`\ufffd9nh', 'mặc định'),
    (r'\ufffd`\u1ed2', 'để'),
    (r'\ufffd`\u1eddi m\ufffd:i', 'đời mới'),
    (r'\ufffd`ang hi\u1ec1n th\ufffd9', 'đang hiển thị'),
    (r'bao g\ufffd`m', 'bao gồm'),
    (r'ph\ufffd" bi\u1ebfn', 'phổ biến'),
    (r'\ufffd`\u01b0\u1eddng d\u1eabn', 'đường dẫn'),
    (r'ch\u01b0a \ufffd`\u1ecdc', 'chưa đọc'),
    (r'\ufffd`\u1ea7u ti\u00ean', 'đầu tiên'),
    (r'm\ufffdx kh\u00f3a', 'mở khóa'),
    (r'd\ufffd& d\u00e0ng', 'dễ dàng'),
    (r'\ufffd`\ufffd"ng', 'động'),
    (r't\u1ea3i xu\ufffd`ng', 'tải xuống'),
    (r'\ufffdx\'\ufffd RADAR', '🔍 RADAR'),
    (r'\ufffd`\ufffd"c:', 'độc:'),
    (r'\ufffdS& SAFE:', '✅ SAFE:'),
    (r'ph\u00e1t hi!n', 'phát hiện'),
    (r'\ufffdx"\ufffd\ufe0f Phi\u00ean', '🕵️ Phiên'),
    (r'\ufffdx\x1cR', '📌'),
    (r'\ufffdS"', '❌'),
    (r'nh\ufffdx:', 'nhở:'),
    (r'\ufffd\x18\u00e2y l\u00e0', 'đây là'),
    (r'\ufffd\x18\u01b0\u1ee3c t\u1ea1o t\u1ef1 \ufffd\x18\ufffd"ng', 'được tạo tự động'),
    (r'b\ufffdxi', 'bởi'),
    (r'N\ufffd"i dung', 'Nội dung'),
    (r'Ch\u1ebf \ufffd\x18\ufffd" m\u00f4 ph\u1ecfng', 'Chế độ mô phỏng'),
    (r'\ufffd\x18\u1ed2 ki\u1ec1m tra', 'để kiểm tra'),
    (r'\ufffdS& API', '✅ API'),
    (r'h\u1ee3p l\ufffd!!', 'hợp lệ!'),
    (r'\ufffdR API', '❌ API'),
    (r'h\u1ee3p l\ufffd!', 'hợp lệ'),
    (r'L\ufffd\x14i k\u1ebft n\ufffd\x18i', 'Lỗi kết nối'),
    (r'\ufffd\x18\u01b0\u1ee3c h\ufffd\x14 tr\u1ee3', 'được hỗ trợ'),
    (r'\ufffd\x18\u00e3 th\u1ea3', 'đã thả'),
    (r'ph\u1ea3n h\ufffd\x1ci', 'phản hồi'),
    (r'hi\ufffd!u \u1ee9ng', 'hiệu ứng'),
    (r'm\u1eb7c \ufffd\x18\ufffd9nh', 'mặc định'),
    (r'\ufffdx Zen', 'ở Zen'),
    (r'n\u1eeda \ufffd\x18\u00eam:', 'nửa đêm:'),
    (r'M\ufffdx Th\u01b0', 'Mở Thư'),
    (r'm\ufffd:i', 'mới'),
    (r'\ufffd \x19 forward', 'để forward'),
    (r'xu\ufffd\x18ng', 'xuống'),
    (r'M\ufffdx Gmail', 'Mở Gmail'),
]

for old, new in replacements:
    text = re.sub(old, new, text)

# Also fix the weird backtick strings explicitly just in case
text = text.replace('\ufffd`ang', 'đang')
text = text.replace('\ufffd`\u00f4ng', 'đông')
text = text.replace('\ufffd`\u00e3', 'đã')
text = text.replace('\ufffd`\u00e1nh th\u1ee9c', 'đánh thức')
text = text.replace('\ufffdx thanh', 'ở thanh')
text = text.replace('n\u0112ng', 'năng')

with open('main.js', 'w', encoding='utf-8') as f:
    f.write(text)

print("Fixed main.js remaining emojis and syntax error")
