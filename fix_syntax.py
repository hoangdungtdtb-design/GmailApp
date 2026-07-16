import re

with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace the broken pomo-start-stop button
text = re.sub(
    r'<button id="pomo-start-stop" style="background:[^>]*>.*?</button>',
    r"<button id=\"pomo-start-stop\" style=\"background:${pomodoroRunning ? 'rgba(234,67,53,0.2)' : 'rgba(52,168,83,0.2)'};border:1px solid ${pomodoroRunning ? '#ea4335':'#34a853'};color:${pomodoroRunning?'#ea4335':'#34a853'};padding:6px 16px;border-radius:20px;cursor:pointer;font-weight:700;font-size:13px;\">${pomodoroRunning ? '⏹️ Dừng' : '▶️ Bắt đầu'}</button>",
    text
)

# Replace the broken pomo-reset button
text = re.sub(
    r'<button id="pomo-reset" style="[^>]*>.*?</button>',
    r'<button id="pomo-reset" style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#9aa0a6;padding:6px 12px;border-radius:20px;cursor:pointer;font-size:13px;">🔄</button>',
    text
)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)
print('Fixed HTML syntax errors!')
