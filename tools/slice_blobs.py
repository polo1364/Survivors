# 切圖（連通塊版）：圖比格子大、會伸到隔壁格時用這支，不會沾到鄰居的邊角。
# 做法：把整張表的不透明區塊分成一塊一塊，每塊看重心落在哪一格就歸哪一格，再各自裁邊、縮進 128x128。
# 用法：python -I tools/slice_blobs.py <sheet> <rows> <cols> <outdir> <name…>
import sys
import numpy as np
from PIL import Image


def label(mask):                       # 不靠 scipy，自己做四向連通塊標號
    H, W = mask.shape
    m = mask.ravel().tolist(); lab = [0] * (H * W); n = 0
    for s0 in range(H * W):
        if not m[s0] or lab[s0]: continue
        n += 1; lab[s0] = n; st = [s0]
        while st:
            p = st.pop(); x = p % W
            for q in (p - W, p + W, p - 1 if x else -1, p + 1 if x < W - 1 else -1):
                if 0 <= q < H * W and m[q] and not lab[q]: lab[q] = n; st.append(q)
    return np.array(lab).reshape(H, W), n


sheet, rows, cols, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
names = sys.argv[5:]
a = np.array(Image.open(sheet).convert('RGBA'))
lab, n = label(a[..., 3] > 24)
H, W = lab.shape
flat = lab.ravel()
size = np.bincount(flat, minlength=n + 1)
yy, xx = np.mgrid[0:H, 0:W]
cy = np.bincount(flat, yy.ravel(), n + 1) / np.maximum(size, 1)
cx = np.bincount(flat, xx.ravel(), n + 1) / np.maximum(size, 1)
cell = np.zeros(n + 1, int) - 1
for i in range(1, n + 1):
    if size[i] < 12: continue          # 雜點丟掉
    cell[i] = min(rows - 1, int(cy[i] * rows / H)) * cols + min(cols - 1, int(cx[i] * cols / W))
owner = cell[lab]
for k, nm in enumerate(names):
    m = owner == k
    ys, xs = np.where(m)
    b = a.copy(); b[~m] = 0
    c = Image.fromarray(b).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    s = 120 / max(c.size)
    c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
    o = Image.new('RGBA', (128, 128), (0, 0, 0, 0))
    o.paste(c, ((128 - c.width) // 2, (128 - c.height) // 2))
    o.save(f'{out}/{nm}.png')
    print(f'  {nm}: {xs.max() - xs.min() + 1}x{ys.max() - ys.min() + 1}')
