"""城鎮的佈置：街道、建築與擺設、NPC 的位置都在這裡，執行後寫進 town.js。
改完重跑 `python -I tools/town_layout.py`，再用 `python -I tools/town_preview.py` 看全覽圖。

佈局的骨架是街道（建築的圖都是門朝下，所以一律排在街的北側、門口對著街）：
  中央廣場；東西向的大街穿過廣場；北邊是會所前的街；南邊是住宅街；南北向的路把三條街接起來。
擺設只放在草地上或廣場裡，不壓在街上。
"""
import io
import os
import re

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
BIG = ['town_house_a', 'town_house_b', 'town_smithy', 'town_petbarn', 'town_hall', 'town_shop']
SMALL = ['town_laundry', 'town_cart', 'town_crates', 'town_fence', 'town_flowerbed', 'town_woodpile', 'town_trough', 'town_veg', 'town_cat', 'town_tea', 'town_fishrack', 'town_board']
THIN = ('town_laundry', 'town_fence', 'town_fishrack', 'town_board')

PLAZA = [0, 70, 430, 300]
ROADS = [
    (0, -180, 0, -300, 200, '會所前的路'),
    (-600, -300, 600, -300, 120, '北街：會所、雜貨店、民居'),
    (-1330, 70, 1330, 70, 150, '大街：鐵匠鋪、寵物小屋、民居'),
    (0, 300, 0, 650, 150, '往南的路'),
    (-1170, 650, 1170, 650, 130, '南街：住宅'),
    (0, 650, 0, 980, 130, '往城外'),
]
NPC = {'captain': (95, -255), 'smith': (-610, 55), 'keeper': (610, 55), 'merchant': (455, -285), 'elder': (-160, 285)}

D = []


def put(f, x, y, size):
    D.append((f, x, y, size))


# ---- 廣場 ----
put('town_monument', 0, 40, 330)
for x, y in ((-250, -120), (250, -120), (-250, 250), (250, 250)):
    put('town_lamp', x, y, 170)
put('town_planter', -190, -40, 96); put('town_planter', 190, -40, 96)
put('town_bench', -255, 300, 130); put('town_cat', -110, 335, 86)
put('town_veg', 250, 150, 200); put('town_tea', -300, 110, 160)
put('town_board', 175, -185, 160); put('town_signpost', 110, 400, 140)
# ---- 北街（由西到東）：民居、會所、雜貨店 ----
put('town_house_a', -420, -400, 340); put('town_hall', 0, -390, 430); put('town_shop', 410, -400, 385)
put('town_banner', -160, -330, 180); put('town_banner', 160, -330, 180)
put('town_crates', 640, -400, 150); put('town_barrels', 690, -330, 110)
put('town_flowerbed', -640, -400, 140)
# ---- 大街北側（由西到東）：民居、鐵匠鋪 ｜ 寵物小屋、民居 ----
put('town_house_b', -1120, -20, 365); put('town_smithy', -700, -20, 385)
put('town_petbarn', 700, -20, 375); put('town_house_a', 1120, -20, 340)
put('town_woodpile', -920, -30, 160); put('town_barrels', -480, -50, 110)
put('town_trough', 930, -30, 160); put('town_cart', 500, -40, 170)
put('town_fishrack', 1330, -30, 160); put('town_laundry', -1340, -30, 190)
# ---- 大街和南街之間的院子 ----
put('town_laundry', -740, 330, 190); put('town_flowerbed', -500, 300, 140); put('town_woodpile', -960, 320, 150)
put('town_laundry', 760, 330, 190); put('town_flowerbed', 520, 300, 140); put('town_cart', 980, 330, 170)
put('town_fence', -330, 420, 140); put('town_fence', 330, 420, 140)
# ---- 南街北側：住宅 ----
put('town_house_b', -940, 560, 365); put('town_house_a', -520, 560, 340)
put('town_house_a', 520, 560, 340); put('town_house_b', 940, 560, 365)
put('town_crates', -1180, 560, 140); put('town_planter', -310, 560, 96); put('town_planter', 310, 560, 96); put('town_flowerbed', 1180, 560, 140)
# ---- 南街南側與城外：樹和柵欄 ----
for x in (-900, -620, 620, 900):
    put('town_fence', x, 800, 140)
for x, y in ((-760, 900), (-300, 860), (330, 880), (780, 920), (-1250, 820), (1250, 800),
             (-1480, 300), (1500, 280), (-1500, -260), (1520, -240),
             (-900, -560), (-200, -760), (240, -780), (900, -580), (-1300, -520), (1320, -540)):
    put('town_tree', x, y, 250)

foot = []
for n in BIG + SMALL:
    im = Image.open(os.path.join(ROOT, 'assets', n + '.png')).convert('RGBA')
    W, H = im.size
    a = im.split()[3].point(lambda v: 255 if v > 40 else 0)
    bb = a.getbbox()
    h = bb[3] - bb[1]
    band = a.crop((0, int(bb[3] - h * 0.16), W, bb[3])).getbbox()
    x0, x1 = band[0], band[2]
    depth = 0.42 if n in BIG else 0.3 if n in THIN else 0.5
    foot.append("  '%s.png': { cx: %.3f, half: %.3f, bottom: %.3f, depth: %.2f }," % (n, (x0 + x1) / 2 / W, (x1 - x0) / 2 / W * 0.96, bb[3] / H, depth))

p = os.path.join(ROOT, 'town.js')
t = io.open(p, encoding='utf-8').read()
i = t.index("const DECOR = [\n")
j = t.index("];\n", i) + 3
t = t[:i] + "const DECOR = [   // 由 tools/town_layout.py 產生，要改位置請改那支工具\n" + '\n'.join("  { file: '%s.png', x: %d, y: %d, size: %d }," % d for d in D) + "\n];\n" + t[j:]
MARK = "  // 2026-11-30 新增的建築與生活擺設（同樣是從圖上量底部那一段的範圍）\n"
k = t.index(MARK)
e = t.index("};", k)
t = t[:k] + MARK + '\n'.join(foot) + '\n' + t[e:]
i = t.index("const TOWN_PLAZA = ")
j = t.index("];\n", t.index("const TOWN_ROADS = [", i)) + 3
t = t[:i] + "const TOWN_PLAZA = [%d, %d, %d, %d];\nconst TOWN_ROADS = [   // 由 tools/town_layout.py 產生\n" % tuple(PLAZA) + '\n'.join("  [%d, %d, %d, %d, %d],   // %s" % r for r in ROADS) + "\n];\n" + t[j:]
for nid, (x, y) in NPC.items():
    t, n = re.subn(r"(\{ id: '%s', name: '[^']+', sprite: '\w+', x: )-?\d+(, y: )-?\d+" % nid, r"\g<1>%d\g<2>%d" % (x, y), t)
    assert n == 1, nid
io.open(p, 'w', encoding='utf-8', newline='').write(t)
print('decor', len(D), 'roads', len(ROADS))
