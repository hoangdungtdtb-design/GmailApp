import sys
with open('index.html', 'r', encoding='utf-8') as f:
    lines = f.readlines()

button_ids = ['btn-music', 'btn-bookmark', 'btn-sticky', 'btn-focus', 'btn-zen', 
              'btn-download', 'btn-back', 'btn-reload', 'btn-compose', 'btn-calendar',
              'btn-analytics', 'btn-cleanup', 'btn-search-builder', 'btn-mini',
              'btn-settings', 'btn-attachment', 'titlebar-sidebar-toggle']
              
for bid in button_ids:
    has_def = any(f'id="{bid}"' in l for l in lines)
    has_listener = any(f"'{bid}'" in l and 'addEventListener' in l for l in lines)
    print(f'{bid}: def={has_def}, listener={has_listener}')
