import sys
import re

with open('preload.js', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r'//.*', '', text)
text = re.sub(r'/\*.*?\*/', '', text, flags=re.DOTALL)
text = re.sub(r'\'.*?\'', '\'\'', text)
text = re.sub(r'\".*?\"', '\"\"', text)
text = re.sub(r'\`.*?\`', '\`\`', text, flags=re.DOTALL)

stack = []
for i, line in enumerate(text.split('\n')):
    for char in line:
        if char == '{': stack.append(i+1)
        elif char == '}': 
            if stack: stack.pop()
            else: 
                print(f'Unmatched }} at line {i+1}')
                sys.exit(0)
print('Stack remaining:', stack)
