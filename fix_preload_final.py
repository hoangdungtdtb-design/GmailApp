import re

with open('preload.js', 'r', encoding='utf-8') as f:
    text = f.read()

correct_block = """    swipingRow.style.backgroundColor = '';
  }
  swipingRow = null;
  currentX = 0;
});

// 4. Rạp hát xem tệp đính kèm (Attachment Theater)
document.addEventListener('click', (e) => {
  let target = e.target.closest('.aQy, .vI, a[href*="view=att"]');
  if (target) {
    let src = '';
    let img = target.querySelector('img');
    if (img) src = img.src;
    
    if (src) {
      e.preventDefault();
      e.stopPropagation();
      const overlay = document.createElement('div');
      overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.85); backdrop-filter: blur(10px); z-index: 99999; display: flex; align-items: center; justify-content: center; cursor: pointer;';
      
      const bigImg = document.createElement('img');
      bigImg.src = src;
      bigImg.style.cssText = 'max-width: 90%; max-height: 90%; border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); object-fit: contain; cursor: default; transition: transform 0.3s;';
      
      overlay.onclick = () => overlay.remove();
      bigImg.onclick = (e) => e.stopPropagation();
      
      overlay.appendChild(bigImg);
      document.body.appendChild(overlay);
    }
  }
}, true);"""

# Replace from `swipingRow.style.backgroundColor = '';` to before `// (Đã xóa tính năng tóm tắt...` or `// 5.`
text = re.sub(r'    swipingRow\.style\.backgroundColor = \'\';\n.*?(?=(// \(Đã xóa tính năng tóm tắt|// 5\. Tí))', correct_block + '\n\n', text, flags=re.DOTALL)

with open('preload.js', 'w', encoding='utf-8') as f:
    f.write(text)
