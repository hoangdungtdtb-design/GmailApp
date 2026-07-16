with open('preload.js', 'r', encoding='utf-8') as f:
    text = f.read()

missing_code = """
document.addEventListener('click', (e) => {
    let target = e.target.closest('.aQy, .vI, a[href*="view=att"]');
    if (target) {
        let src = '';
        let img = target.querySelector('img');
"""

text = text.replace('// 4. Rạp hát xem tệp đính kèm (Attachment Theater)\n          if (img) src = img.src;', 
                    '// 4. Rạp hát xem tệp đính kèm (Attachment Theater)\n' + missing_code + '          if (img) src = img.src;')

with open('preload.js', 'w', encoding='utf-8') as f:
    f.write(text)
