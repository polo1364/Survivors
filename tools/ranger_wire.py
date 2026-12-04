"""把 art_source/rg_<代號>_<動作>/sheet.png（遊俠三階、男女的動作圖）切成遊戲用的 assets/<代號>b_<動作>.png，
頭像 rg_<代號>_portrait/portrait.png 縮成 assets/portrait_<代號>.png。還沒畫好的會跳過並列出來。
代號：ranger / marksman / bowsaint，女生在後面加 f。切完之後要重跑 tools/pd_pose.py（弓握在哪裡是從圖上量的）。
用法：python -I tools/ranger_wire.py
"""
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FRAMES = {'idle': 4, 'move': 6, 'attack': 4, 'hurt': 2, 'death': 6}
missing = []
for base in ('ranger', 'marksman', 'bowsaint'):
    for g in ('', 'f'):
        key = base + g
        for anim, n in FRAMES.items():
            src = os.path.join(ROOT, 'art_source', 'rg_%s_%s' % (key, anim), 'sheet.png')
            if not os.path.exists(src):
                missing.append('%s %s' % (key, anim))
                continue
            out = os.path.join(ROOT, 'assets', '%sb_%s.png' % (key, anim))
            r = subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_frames.py'), src, str(n), '0', out], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            if r.returncode:
                missing.append('%s %s（切圖失敗）' % (key, anim))
        src = os.path.join(ROOT, 'art_source', 'rg_%s_portrait' % key, 'portrait.png')
        if os.path.exists(src):
            Image.open(src).convert('RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(ROOT, 'assets', 'portrait_%s.png' % key))
        else:
            missing.append('%s portrait' % key)
print('missing:', ', '.join(missing) if missing else 'none')
