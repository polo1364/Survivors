"""把二轉、三轉裝備的總表切成個別圖示（分組寫在 art_source/rank_groups.txt），並做一張和一轉並排的對照圖。
用法：python -I tools/slice_ranks.py           # 切所有已經畫好的總表
"""
import io
import os
import subprocess
import sys

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(ROOT, 'assets')
done = []
for line in io.open(os.path.join(ROOT, 'art_source', 'rank_groups.txt'), encoding='utf-8'):
    p = line.split()
    if not p:
        continue
    name, rows, cols, ids = p[0], p[1], p[2], p[3:]
    sheet = os.path.join(ROOT, 'art_source', name, 'sheet.png')
    if not os.path.exists(sheet):
        continue
    if not all(os.path.exists(os.path.join(A, i + '.png')) for i in ids) or '--force' in sys.argv:
        subprocess.run([sys.executable, '-I', os.path.join(ROOT, 'tools', 'slice_icons.py'), sheet, rows, cols, A] + ids, check=True, capture_output=True)
    # 對照圖：上排一轉、下排這一轉
    C = 136
    img = Image.new('RGBA', (len(ids) * C, 2 * C), (205, 191, 154, 255))
    for k, i in enumerate(ids):
        base = i.rsplit('_', 1)[0]
        for r, f in enumerate((base, i)):
            im = Image.open(os.path.join(A, f + '.png')).convert('RGBA').resize((128, 128), Image.LANCZOS)
            img.alpha_composite(im, (k * C + 4, r * C + 4))
    img.convert('RGB').save(os.path.join(ROOT, 'art_source', name, 'contact.jpg'), quality=86)
    done.append(name)
print('sliced', done)
