import sys

with open('preload.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_lines = lines[:294] + [
    '  }\n',
    '  swipingRow = null;\n',
    '  currentX = 0;\n',
    '});\n',
    '\n',
    '// 4. Rạp hát xem tệp đính kèm (Attachment Theater)\n',
    'document.addEventListener(\'click\', (e) => {\n',
    '  let target = e.target.closest(\'.aQy, .vI, a[href*=\"view=att\"]\');\n',
    '  if (target) {\n',
    '    let src = \'\';\n',
    '    let img = target.querySelector(\'img\');\n',
    '    if (img) src = img.src;\n',
    '    if (src) {\n',
    '      e.preventDefault();\n',
    '      e.stopPropagation();\n',
    '      const overlay = document.createElement(\'div\');\n',
] + lines[294:]

with open('preload.js', 'w', encoding='utf-8') as f:
    f.writelines(new_lines)
