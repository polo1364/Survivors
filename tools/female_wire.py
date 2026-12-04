"""把 art_source/pdf_<職業>_<動作>/sheet.png（女生的動作圖）切成遊戲用的 assets/<職業>fb_<動作>.png，
頭像 pdf_<職業>_portrait/portrait.png 縮成 assets/portrait_<職業>f.png。還沒畫好的會跳過並列出來。
用法：python -I tools/female_wire.py
"""
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FRAMES = {'idle': 4, 'move': 6, 'attack': 4, 'hurt': 2, 'death': 6}
missing = []
for key in ('swordsman', 'swordmaster', 'swordsaint'):
    for anim, n in FRAMES.items():
        src = os.path.join(ROOT, 'art_source', 'pdf_%s_%s' % (key, anim), 'sheet.png')
        if not os.path.exists(src):
            missing.append('%s %s' % (key, anim))
            continue
        out = os.path.join(ROOT, 'assets', '%sfb_%s.png' % (key, anim))
        subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_frames.py'), src, str(n), '0', out], check=True, stdout=subprocess.DEVNULL)
    src = os.path.join(ROOT, 'art_source', 'pdf_%s_portrait' % key, 'portrait.png')
    if os.path.exists(src):
        Image.open(src).convert('RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(ROOT, 'assets', 'portrait_%sf.png' % key))
    else:
        missing.append('%s portrait' % key)
print('missing:', ', '.join(missing) if missing else 'none')
