const fs = require('fs');
let content = fs.readFileSync('main.js', 'utf8');
content = content.replace(/'Xin chào, ây là câu trả lời ược tạo tự "ng bxi AI \\(Mô phỏng\\)\\.'/g, "'Xin chào, đây là câu trả lời được tạo tự động bởi AI (Mô phỏng).'");
content = content.replace(/'Chế " mô phỏng không cần kiểm tra key\\.'/g, "'Chế độ mô phỏng không cần kiểm tra key.'");
content = content.replace(/\/\/ Mô phỏng thời gian phản hi của AI/g, "// Mô phỏng thời gian phản hồi của AI");
fs.writeFileSync('main.js', content, 'utf8');
