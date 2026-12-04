"""把 town.js 的街道、DECOR 和 NPC 位置畫成一張城鎮全覽圖（art_source/town_overview.jpg），用來檢查佈置。"""
import io
import os
import re

from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
t = io.open(os.path.join(ROOT, 'town.js'), encoding='utf-8').read()
blk = t[t.index('const DECOR = ['):t.index('];', t.index('const DECOR = ['))]
decor = [(m[0], float(m[1]), float(m[2]), float(m[3])) for m in re.findall(r"file: '([\w.]+)', x: (-?[\d.]+), y: (-?[\d.]+), size: ([\d.]+)", blk)]
npcs = [(m[0], float(m[1]), float(m[2])) for m in re.findall(r"sprite: '(\w+)', x: (-?[\d.]+), y: (-?[\d.]+)", t)]
plaza = [float(v) for v in re.search(r"const TOWN_PLAZA = \[([^\]]+)\]", t).group(1).split(',')]
rblk = t[t.index('const TOWN_ROADS = ['):t.index('];', t.index('const TOWN_ROADS = ['))]
roads = [[float(v) for v in m] for m in re.findall(r"\[(-?\d+), (-?\d+), (-?\d+), (-?\d+), (\d+)\]", rblk)]
X0, Y0, X1, Y1 = -1650, -1050, 1650, 1150
S = 0.48
W, H = int((X1 - X0) * S), int((Y1 - Y0) * S)


def tiled(name):
    tile = Image.open(os.path.join(ROOT, 'assets', name)).convert('RGBA').resize((int(512 * S), int(512 * S)))
    im = Image.new('RGBA', (W, H))
    for y in range(0, H, tile.height):
        for x in range(0, W, tile.width):
            im.paste(tile, (x, y))
    return im


img = tiled('town_grass.png')
pave = tiled('town_pave.png')
mask = Image.new('L', (W, H), 0)
edge = Image.new('L', (W, H), 0)
for m, grow in ((edge, 16), (mask, 0)):
    d = ImageDraw.Draw(m)
    for x1, y1, x2, y2, w in roads:
        w = (w + grow) * S
        d.line([((x1 - X0) * S, (y1 - Y0) * S), ((x2 - X0) * S, (y2 - Y0) * S)], fill=255, width=int(w))
        for x, y in ((x1, y1), (x2, y2)):
            d.ellipse([(x - X0) * S - w / 2, (y - Y0) * S - w / 2, (x - X0) * S + w / 2, (y - Y0) * S + w / 2], fill=255)
    px, py, rx, ry = plaza
    d.ellipse([(px - rx - grow / 2 - X0) * S, (py - ry - grow / 2 - Y0) * S, (px + rx + grow / 2 - X0) * S, (py + ry + grow / 2 - Y0) * S], fill=255)
img.paste(Image.new('RGBA', (W, H), (74, 92, 58, 255)), (0, 0), edge.point(lambda v: int(v * 0.55)))
img.paste(pave, (0, 0), mask)
items = [(y, 'd', f, x, y, sz) for f, x, y, sz in decor] + [(y, 'n', f, x, y, 0) for f, x, y in npcs]
for _, kind, f, x, y, sz in sorted(items):
    if kind == 'd':
        im = Image.open(os.path.join(ROOT, 'assets', f)).convert('RGBA').resize((int(sz * S), int(sz * S)), Image.LANCZOS)
        img.alpha_composite(im, (int((x - sz / 2 - X0) * S), int((y - sz * 0.92 - Y0) * S)))
    else:
        src = Image.open(os.path.join(ROOT, 'assets', f + '_idle.png')).convert('RGBA').crop((0, 0, 256, 256))
        k = 62 / 154 * S
        im = src.resize((int(256 * k), int(256 * k)), Image.LANCZOS)
        img.alpha_composite(im, (int((x - X0) * S - im.width / 2), int((y + 8 - Y0) * S - im.height * 248 / 256)))
        ImageDraw.Draw(img).ellipse([(x - X0) * S - 5, (y - Y0) * S - 62, (x - X0) * S + 5, (y - Y0) * S - 52], fill=(255, 60, 60, 255))
img.convert('RGB').save(os.path.join(ROOT, 'art_source', 'town_overview.jpg'), quality=85)
print(img.size, len(decor), len(npcs), len(roads))
