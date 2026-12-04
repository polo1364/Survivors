"""刺客的圖接線（做法同 mage_wire.py）：
1. art_source/as_<代號>_<動作>/sheet.png（三階、男女的動作圖）切成 assets/<代號>b_<動作>.png；
   頭像 as_<代號>_portrait/portrait.png 縮成 assets/portrait_<代號>.png。代號：assassin / shadowblade / nightwalker，女生在後面加 f。
2. art_source/as_groups.txt 列的圖示總表（技能、終極技、天賦、天裝、特效）切成 assets/<檔名>.png。
還沒畫好的會跳過並列出來。切完之後要重跑 tools/pd_pose.py（匕首握在哪裡是從圖上量的）。
用法：python -I tools/assassin_wire.py
"""
import io
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FRAMES = {'idle': 4, 'move': 6, 'attack': 4, 'hurt': 2, 'death': 6}
missing = []
for base in ('assassin', 'shadowblade', 'nightwalker'):
    for g in ('', 'f'):
        key = base + g
        for anim, n in FRAMES.items():
            src = os.path.join(ROOT, 'art_source', 'as_%s_%s' % (key, anim), 'sheet.png')
            if not os.path.exists(src):
                missing.append('%s %s' % (key, anim))
                continue
            out = os.path.join(ROOT, 'assets', '%sb_%s.png' % (key, anim))
            r = subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_frames.py'), src, str(n), '0', out], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
            if r.returncode:
                missing.append('%s %s（切圖失敗）' % (key, anim))
        src = os.path.join(ROOT, 'art_source', 'as_%s_portrait' % key, 'portrait.png')
        if os.path.exists(src):
            Image.open(src).convert('RGBA').resize((256, 256), Image.LANCZOS).save(os.path.join(ROOT, 'assets', 'portrait_%s.png' % key))
        else:
            missing.append('%s portrait' % key)

gp = os.path.join(ROOT, 'art_source', 'as_groups.txt')
if os.path.exists(gp):
    for line in io.open(gp, encoding='utf-8').read().split('\n'):
        p = line.split()
        if not p:
            continue
        src = os.path.join(ROOT, 'art_source', p[0], 'sheet.png')
        if not os.path.exists(src):
            missing.append(p[0])
            continue
        env = dict(os.environ, SLICE_SIZE=p[3])
        r = subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_icons.py'), src, p[1], p[2], os.path.join(ROOT, 'assets')] + p[4:], env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if r.returncode:
            missing.append('%s（切圖失敗）' % p[0])
print('missing:', ', '.join(missing) if missing else 'none')
