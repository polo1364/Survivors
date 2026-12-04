"""量出每張怪物移動圖第一格「實際有畫的範圍」，寫成 sprbox.js 給手札的怪物圖示置中裁切用。
新增或重切怪物圖之後重跑一次：python -I tools/make_sprbox.py
"""
import glob
import io
import os

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FRAMES = 4      # 移動圖都是 4 格
PAD = 1.10      # 四周留一點邊

out = []
for path in sorted(glob.glob(os.path.join(ROOT, 'assets', '*_move.png'))):
    im = Image.open(path).convert('RGBA')
    w, h = im.size
    fw = w // FRAMES
    bb = im.crop((0, 0, fw, h)).split()[3].point(lambda a: 255 if a > 24 else 0).getbbox()
    if not bb:
        continue
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    m = min(fw, h, round(max(bw, bh) * PAD))          # 正方形視窗的邊長（圖上的像素）
    cx, cy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
    left = round(max(0, min(fw - m, cx - m / 2)))      # 視窗不能超出第一格，不然會露出隔壁那一格
    top = round(max(0, min(h - m, cy - m / 2)))
    out.append('  %s: [%d, %d, %d, %d, %d],' % (os.path.basename(path)[:-9], w, h, left, top, m))

text = ('// 由 tools/make_sprbox.py 產生，不要手改。\n'
        '// 每張怪物移動圖第一格的裁切視窗：[圖寬, 圖高, 視窗左, 視窗上, 視窗邊長]\n'
        'const SPR_BOX = {\n' + '\n'.join(out) + '\n};\n')
io.open(os.path.join(ROOT, 'sprbox.js'), 'w', encoding='utf-8', newline='').write(text)
print('wrote', len(out))
