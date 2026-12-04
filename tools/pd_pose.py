"""紙娃娃的姿勢資料：每個職階、每個動作、每一格，武器握柄與盾牌的位置。
這裡是唯一的來源：改完重跑 `python -I tools/pd_pose.py`，會寫出 pdpose.js 給遊戲用，並在 art_source/pd_preview_<職階>.jpg 合成預覽圖。

座標是 256 像素格子裡的位置。
  w = [握柄 x, y, 武器指向的角度（度，0 朝右、90 朝下、-90 朝上）, 畫在身體前面嗎(0/1)]
  s = [盾牌中心 x, y, 大小倍率, 畫在身體前面嗎(0/1)]
"""
import io
import json
import math
import os

from PIL import Image, ImageDraw, ImageChops
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
A = os.path.join(ROOT, 'assets')
CELL = 256
WSIZE, SSIZE = 56, 50
# 每種武器圖示（128 像素）上握柄的位置，和圖示本身指向的角度。
GRIP = {'iron_sword': [35, 95, -50], 'dagger': [39, 95, -51], 'mace': [22, 106, -50], 'saint_blade': [42, 90, -49], 'oak_staff': [37, 92, -60], 'bow': [36, 58, 53, 1], 'sky_bow': [36, 58, 53, 1],
        'star_staff': [37, 92, -60], 'wand': [30, 98, -52, 0, 0.72], 'tome': [64, 64, -90]}   # 法杖握在下段、杖頭朝上；魔導書整本拿在手上，不轉
# 各職階：武器、盾牌的大小倍率。
TIER = {'swordsman': {'w': 1.0, 's': 1.0}, 'swordmaster': {'w': 1.1, 's': 1.05}, 'swordsaint': {'w': 1.15, 's': 1.08}}


def P(wx, wy, wa, wf, sx, sy, ss=1, sf=1):
    return {'w': [wx, wy, wa, wf], 's': [sx, sy, ss, sf]}


POSE = {
    'swordsman': {
        'idle': [P(98, 202, 116, 0, 158, 186), P(96, 205, 116, 0, 157, 189), P(96, 205, 115, 0, 160, 187), P(98, 202, 116, 0, 160, 185)],
        # 行走：握柄要對在「後面那隻手」的拳頭上。後三格那隻手擺到身體前面，武器也跟著畫在身體前面。
        'move': [P(98, 203, 125, 0, 158, 184), P(107, 201, 130, 0, 166, 188), P(106, 178, 125, 0, 166, 178),
                 P(127, 198, 128, 1, 164, 186), P(119, 205, 130, 1, 158, 192), P(139, 190, 125, 1, 166, 178)],
        'attack': [P(86, 146, -73, 0, 164, 184, 1.05), P(168, 182, 38, 1, 150, 182, 0.85, 0), P(176, 171, 5, 1, 95, 182, 0.7, 0), P(98, 202, 116, 0, 162, 183)],
        'hurt': [P(88, 198, 118, 0, 158, 168, 0.95), P(94, 198, 120, 0, 166, 177)],
        'death': [P(95, 200, 121, 0, 163, 180), P(104, 206, 100, 0, 160, 190), P(100, 206, 92, 0, 150, 200),
                  P(100, 226, 35, 1, 145, 205), P(108, 226, 27, 1, 141, 208), P(110, 226, 27, 1, 142, 208)],
    },
}


import copy
POSE['swordmaster'] = copy.deepcopy(POSE['swordsman'])
POSE['swordsaint'] = copy.deepcopy(POSE['swordsman'])
# 劍尊的身形比較寬、比較正面，整套另外量。
POSE['swordsaint'] = {
    'idle': [P(115, 189, 120, 0, 190, 184), P(118, 200, 120, 0, 190, 190), P(118, 190, 120, 0, 192, 185), P(120, 194, 120, 0, 194, 185)],
    'move': [P(122, 192, 125, 0, 190, 180), P(135, 185, 130, 0, 197, 172), P(135, 192, 125, 0, 198, 177),
             P(122, 192, 128, 0, 190, 179), P(135, 183, 130, 0, 195, 172), P(140, 190, 125, 0, 196, 181)],
    'attack': [P(98, 148, -73, 0, 176, 182, 1.05), P(172, 179, 38, 1, 142, 198, 0.8, 0), P(178, 170, 5, 1, 102, 186, 0.7, 0), P(104, 201, 116, 0, 170, 180)],
    'hurt': [P(99, 192, 118, 0, 172, 171, 0.95), P(104, 196, 120, 0, 169, 182)],
    'death': [P(100, 200, 121, 0, 184, 181), P(122, 226, 100, 0, 170, 208, 0.9), P(120, 238, 15, 1, 178, 226, 0.8, 0),
              P(100, 240, 18, 1, 190, 236, 0.8, 0), P(100, 240, 18, 1, 190, 236, 0.8, 0), P(100, 240, 18, 1, 190, 236, 0.8, 0)],
}
# 劍豪倒下是往前趴，和劍士往後坐倒不一樣：後四格的盾牌、武器落在身體旁邊的地上。
POSE['swordmaster']['death'][2:] = [P(92, 232, 100, 0, 172, 226, 0.85, 0), P(96, 240, 20, 1, 178, 236, 0.8, 0), P(100, 242, 18, 1, 180, 238, 0.8, 0), P(100, 242, 18, 1, 180, 238, 0.8, 0)]
# 劍豪跑步的手勢和劍士不同，行走另外量。
MS, SS = POSE['swordsman']['move'], POSE['swordsaint']['move']


def moved(src, pts):   # 沿用盾牌的位置和武器角度，只換握柄的位置（x, y, 畫在身體前面嗎）
    return [P(x, y, src[i]['w'][2], f, *src[i]['s']) for i, (x, y, f) in enumerate(pts)]


POSE['swordmaster']['move'] = moved(MS, [(115, 205, 0), (100, 196, 0), (108, 205, 0), (107, 198, 0), (98, 207, 0), (115, 197, 0)])
# 女生：其他動作和男生的姿勢一樣（沿用男生的資料），只有跑步的手勢不同，行走另外量。
POSE['swordsmanf'] = {'move': moved(MS, [(93, 195, 0), (110, 202, 0), (110, 183, 0), (130, 193, 1), (123, 198, 1), (135, 185, 1)])}
POSE['swordmasterf'] = {'move': moved(MS, [(118, 200, 0), (127, 208, 0), (127, 202, 0), (122, 200, 0), (127, 210, 0), (132, 202, 0)])}
POSE['swordsaintf'] = {'move': moved(SS, [(122, 200, 0), (125, 198, 0), (137, 200, 0), (120, 198, 0), (125, 197, 0), (135, 197, 0)])}
# 刺擊的兩格（2026-12-01）：盾牌跟著左手的拳頭、畫在身體前面。原本這兩格盾牌畫在身體後面，看起來和手分開。
# 數字是從每個造型的圖上量的左手拳頭中心（角色格子 256 的座標）。
SHIELD_ATK = {'swordsman': [(149, 203), (156, 188)], 'swordsmanf': [(145, 202), (155, 183)], 'swordmaster': [(147, 196), (150, 190)],
              'swordmasterf': [(145, 198), (157, 181)], 'swordsaint': [(137, 206), (169, 189)], 'swordsaintf': [(136, 202), (153, 181)]}
for _k, _v in SHIELD_ATK.items():
    if 'attack' not in POSE[_k]:
        POSE[_k]['attack'] = copy.deepcopy(POSE[_k[:-1]]['attack'])
    for _i, (_x, _y) in enumerate(_v):
        POSE[_k]['attack'][_i + 1]['s'] = [_x + 2, _y + 2, 0.8, 1]
for _k in ('swordsman', 'swordmaster', 'swordsaint'):
    TIER[_k + 'f'] = TIER[_k]


# ---------- 遊俠（弓）：握弓的是靠畫面右邊的那隻手（前手） ----------
# 弓的圖示是斜的：握把在 (36, 58)，弓身的方向是 -53 度，弓背朝左上。角色朝右時弓背要朝右、弦靠身體這一側，所以畫的時候把圖示上下鏡射（GRIP 的第四個數字是 1，鏡射後弓身方向是 +53 度），弓身的方向取 -90 度（直立）。
# 每一格前手的位置直接從圖上量：胸口那一帶（y 145 到 205）最右邊的那一團就是前手的拳頭。
# 倒地的那幾格弓掉在身體旁邊的地上。
MG_KEYS = ['mage', 'archmage', 'magesaint']
AS_KEYS = ['assassin', 'shadowblade', 'nightwalker']
AS_ANGLE = {'idle': [115] * 4, 'move': [120] * 6, 'attack': [-150, 15, 0, 115], 'hurt': [120] * 2, 'death': [120] * 6}   # 平常反手拿（刀尖朝下，才不會劃過臉），攻擊時朝前   # 刺客的匕首每一格指向哪裡（-90 是正上方、0 是正右方）
BS_KEYS = ['bladesaint', 'bladeking', 'voidblade']   # 劍聖：太刀和刺客的匕首一樣拿在後手（右手），不配盾
BS_ANGLE = {'idle': [116] * 4, 'move': [125] * 6, 'attack': [-150, 15, 0, 116], 'hurt': [120] * 2, 'death': [120] * 6}
CH_KEYS = ['chrono', 'chronomentor', 'timekeeper']   # 時空法師：和法師一樣，魔導書在右手、盾牌在左手
BZ_KEYS = ['berserker', 'destroyer', 'skyrender']   # 狂戰士：雙手戰斧拿在後手（右手），不配盾；平常斧頭朝上扛著
BZ_ANGLE = {'idle': [115] * 4, 'move': [120] * 6, 'attack': [-120, 15, 50, 115], 'hurt': [120] * 2, 'death': [120] * 6}   # 斧頭朝上會蓋住臉，平常斧頭朝下拖在身後
PL_KEYS = ['paladin', 'templar', 'dawnguard']   # 聖騎士：單手戰錘拿在後手（右手）、盾牌在前手（左手）；動作和狂戰士一樣是舉起再劈下
PL_ANGLE = {'idle': [115] * 4, 'move': [120] * 6, 'attack': [-120, 15, 50, 115], 'hurt': [120] * 2, 'death': [120] * 6}
MK_KEYS = ['monk', 'grandmaster', 'skyfist']   # 武鬥家：拳套戴在後手（右手）；直立時指節朝上，出拳那兩格轉成指節朝前
MK_ANGLE = {'idle': [-60] * 4, 'move': [-60] * 6, 'attack': [-60, 0, 0, -60], 'hurt': [-60] * 2, 'death': [120] * 6}
NC_KEYS = ['necro', 'lich', 'hierophant']   # 死靈法師：和法師一樣大鐮刀直立拿在右手，不配盾
KN_KEYS = ['knight', 'bulwark', 'ironwarden']   # 重騎士：長槍拿在後手（右手）、盾牌在前手（左手）；平常槍尖朝上斜立，刺出的那兩格槍尖朝前
KN_ANGLE = {'idle': [-110] * 4, 'move': [-105] * 6, 'attack': [-10, 0, 0, -110], 'hurt': [-110] * 2, 'death': [120] * 6}   # 槍尖往後傾，不要蓋到臉
WL_KEYS = ['warlock', 'calamity', 'hexmaster']   # 咒術師：和法師一樣咒符拿在右手，不配盾
TH_KEYS = ['rogue', 'phantomrogue', 'masterrogue']   # 盜賊：鉤刃和刺客的匕首一樣反手拿在後手（右手），前手可以配盾或第二把
TH_ANGLE = {'idle': [115] * 4, 'move': [120] * 6, 'attack': [-150, 15, 0, 115], 'hurt': [120] * 2, 'death': [120] * 6}
EN_KEYS = ['engineer', 'mastermech', 'artificer']   # 機械師：槍拿在後手（右手），平常槍口朝前略朝下，開槍那兩格平舉
EN_ANGLE = {'idle': [-20] * 4, 'move': [-12] * 6, 'attack': [-8, -25, 0, -15], 'hurt': [-35] * 2, 'death': [120] * 6}   # 短槍拿在前手（畫面右邊伸出去的那隻），槍口朝前
SB_KEYS = ['spellblade', 'spellbladelord', 'dualfiend']   # 魔劍士：單手魔劍拿在後手（右手），不配盾；平常劍尖朝後上方斜立（不蓋到臉），砍出去的那兩格劍尖朝前
SB_ANGLE = {'idle': [-116] * 4, 'move': [-108] * 6, 'attack': [-150, 10, 35, -116], 'hurt': [-116] * 2, 'death': [120] * 6}
MG_KEYS = MG_KEYS + CH_KEYS + NC_KEYS + WL_KEYS
RG_KEYS = ['ranger', 'marksman', 'bowsaint'] + MG_KEYS + AS_KEYS + BS_KEYS + BZ_KEYS + PL_KEYS + MK_KEYS + KN_KEYS + TH_KEYS + EN_KEYS + SB_KEYS   # 遊俠、法師、刺客的握持位置都是從圖上量的
RG_FRAMES = {'idle': 4, 'move': 6, 'attack': 4, 'hurt': 2, 'death': 6}


def rg_fist(cell):
    a = cell.split()[3]
    best = None
    for y in range(145, 206):
        xs = [x for x in range(CELL) if a.getpixel((x, y)) > 60]
        if xs and (best is None or xs[-1] > best):
            best = xs[-1]
    if best is None:
        return None
    ys = [y for y in range(145, 206) if a.getpixel((max(0, best - 5), y)) > 60 or a.getpixel((best, y)) > 60]
    return best - 9, round(sum(ys) / len(ys))


def mg_hands(cell, bb, loose=False, lying=False):
    """法師兩隻手的位置（從圖上量）：把膚色的像素分成一塊一塊，最大的那塊是臉，其餘的小塊裡
    最靠畫面右邊的是前手（角色的左手，拿盾）、最靠左邊的是後手（角色的右手，拿杖）。
    回傳 (前手, 後手)；找不到的那隻回傳 None。"""
    px = cell.load()
    skin = lambda x, y: px[x, y][3] > 200 and px[x, y][0] > 225 and 170 < px[x, y][1] < 232 and 135 < px[x, y][2] < 205 and px[x, y][0] - px[x, y][2] > 35
    if loose:   # 刺客：拳頭在陰影裡的顏色比較深，放寬膚色的範圍
        skin = lambda x, y: px[x, y][3] > 200 and px[x, y][0] > 205 and 135 < px[x, y][1] < 235 and 95 < px[x, y][2] < 210 and px[x, y][0] - px[x, y][2] > 35 and px[x, y][0] > px[x, y][1] > px[x, y][2]
    seen, comps = set(), []
    for y in range(bb[1], min(bb[3], 232)):
        for x in range(bb[0], bb[2]):
            if (x, y) in seen or not skin(x, y):
                continue
            stack, pts = [(x, y)], []
            seen.add((x, y))
            while stack:
                cx, cy = stack.pop()
                pts.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):   # 只接相鄰的像素：隔著黑色外框的拳頭和臉才不會黏成一塊
                    if bb[0] <= nx < bb[2] and bb[1] <= ny < 232 and (nx, ny) not in seen and skin(nx, ny):
                        seen.add((nx, ny))
                        stack.append((nx, ny))
            if len(pts) >= 30:
                comps.append((len(pts), sum(q[0] for q in pts) / len(pts), sum(q[1] for q in pts) / len(pts)))
    if not comps:
        return None, None
    comps.sort(reverse=True)
    head_bottom = bb[1] + (bb[3] - bb[1]) * 0.5
    face = comps[0] if (lying or comps[0][2] < head_bottom) else None   # 趴著時臉不在上半部，一律把最大塊當成臉
    hands = [c for c in comps if c is not face and (lying or c[2] < 222) and c[0] <= 420]
    if loose and not lying:   # 站著時頭部範圍的膚色（耳朵、脖子）不是手
        hands = [c for c in hands if bb[1] + (bb[3] - bb[1]) * 0.38 <= c[2] <= bb[1] + (bb[3] - bb[1]) * 0.67]   # 也排除大腿（女生穿短褲）
    if bb[3] - bb[1] > bb[2] - bb[0]:   # 站著的格子：膝蓋以下的膚色是腿（女生的裙子和靴子之間），不是手
        leg = bb[1] + (bb[3] - bb[1]) * 0.74
        hands = [c for c in hands if c[2] < leg]
    if not hands:
        return None, None
    mid = (bb[0] + bb[2]) / 2
    front = max(hands, key=lambda c: c[1])
    back = min(hands, key=lambda c: c[1])
    if front is back:   # 只找到一隻：看它在身體哪一邊
        return ((round(front[1]), round(front[2])), None) if front[1] >= mid else (None, (round(back[1]), round(back[2])))
    return (round(front[1]), round(front[2])), (round(back[1]), round(back[2]))


def mk_fists(cell, bb, lying=False):
    """武鬥家兩個拳頭的位置與指節朝向（從圖上量）。手腕纏著白布，所以每隻手臂的膚色會分成「前臂」和「拳頭」兩塊：
    前手的拳頭是最靠畫面右邊的那塊；扣掉前手那兩塊後，剩下的裡面比較靠右下的是後手的拳頭。
    指節朝向＝前臂指向拳頭的方向。回傳 (前手, 後手)，各是 (x, y, 角度)；找不到的回傳 None。"""
    px = cell.load()
    skin = lambda x, y: px[x, y][3] > 200 and px[x, y][0] > 205 and 135 < px[x, y][1] < 235 and 95 < px[x, y][2] < 210 and px[x, y][0] - px[x, y][2] > 35 and px[x, y][0] > px[x, y][1] > px[x, y][2]
    seen, comps = set(), []
    for y in range(bb[1], min(bb[3], 240)):
        for x in range(bb[0], bb[2]):
            if (x, y) in seen or not skin(x, y):
                continue
            stack, pts = [(x, y)], []
            seen.add((x, y))
            while stack:
                cx, cy = stack.pop()
                pts.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if bb[0] <= nx < bb[2] and bb[1] <= ny < 240 and (nx, ny) not in seen and skin(nx, ny):
                        seen.add((nx, ny))
                        stack.append((nx, ny))
            if len(pts) >= 40:
                comps.append((len(pts), sum(q[0] for q in pts) / len(pts), sum(q[1] for q in pts) / len(pts)))
    comps.sort(reverse=True)
    if not comps:
        return None, None
    # 臉：站著時是上半身裡最大的那塊（光著手臂時整條手臂可能比臉大）；髮縫、耳朵、額頭的小塊膚色都在臉的上方，不是手
    _up = [c for c in comps if c[2] < bb[1] + (bb[3] - bb[1]) * 0.5]
    face = comps[0] if lying or not _up else _up[0]
    arms = [c for c in comps if c is not face and c[0] <= 210 and c[2] > face[2] + (-6 if lying else 14)]
    isfore = lambda f, h: f is not None and (math.hypot(f[1] - h[1], f[2] - h[2]) <= 22 or (abs(f[2] - h[2]) <= 8 and math.hypot(f[1] - h[1], f[2] - h[2]) <= 34))   # 前臂緊貼著拳頭；離太遠的是另一隻手
    if not arms:
        return None, None
    ang = lambda a, b: round(math.degrees(math.atan2(b[2] - a[2], b[1] - a[1])))
    near = lambda c, pool: min(pool, key=lambda o: math.hypot(o[1] - c[1], o[2] - c[2])) if pool else None
    front = max(arms, key=lambda c: c[1])
    rest = [c for c in arms if c is not front]
    fore = near(front, rest)
    if not isfore(fore, front):
        fore = None
    rest = [c for c in rest if c is not fore]
    fr = (round(front[1]), round(front[2]), ang(fore, front) if fore else -60)
    if not rest:
        return fr, None
    back = max(rest, key=lambda c: c[1] + c[2])
    bfore = near(back, [c for c in rest if c is not back])
    if not isfore(bfore, back):
        bfore = None
    return fr, (round(back[1]), round(back[2]), ang(bfore, back) if bfore else 30)


def back_fist(cell, bb, fx):
    """後手的拳頭：手腕有護腕時膚色會分成「前臂」和「拳頭」兩塊，拳頭是比較低、形狀小而方的那塊（前臂那塊比較高或比較長）。
    在前手左邊至少 25 像素的小塊膚色裡，取最低的那一塊。找不到回傳 None。"""
    px = cell.load()
    skin = lambda x, y: px[x, y][3] > 200 and px[x, y][0] > 205 and 135 < px[x, y][1] < 235 and 95 < px[x, y][2] < 210 and px[x, y][0] - px[x, y][2] > 35 and px[x, y][0] > px[x, y][1] > px[x, y][2]
    seen, best = set(), None
    for y in range(bb[1], min(bb[3], 240)):
        for x in range(bb[0], bb[2]):
            if (x, y) in seen or not skin(x, y):
                continue
            stack, pts = [(x, y)], []
            seen.add((x, y))
            while stack:
                cx, cy = stack.pop()
                pts.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if bb[0] <= nx < bb[2] and bb[1] <= ny < 240 and (nx, ny) not in seen and skin(nx, ny):
                        seen.add((nx, ny))
                        stack.append((nx, ny))
            xs, ys = [q[0] for q in pts], [q[1] for q in pts]
            if 60 <= len(pts) <= 200 and max(xs) - min(xs) < 18 and max(ys) - min(ys) < 18:
                c = (round(sum(xs) / len(xs)), round(sum(ys) / len(ys)))
                if c[0] < fx - 25 and c[1] > bb[1] + (bb[3] - bb[1]) * 0.45 and (best is None or c[1] > best[1]):
                    best = c
    return best


def rg_pose(key):
    out = {}
    for an, n in RG_FRAMES.items():
        f = os.path.join(A, f'{key}b_{an}.png')
        if not os.path.exists(f):
            continue
        src = Image.open(f).convert('RGBA')
        frames = []
        for i in range(n):
            cell = src.crop((i * CELL, 0, (i + 1) * CELL, CELL))
            bb = cell.getbbox() or (100, 100, 160, 248)
            lying = an == 'death' and (bb[3] - bb[1]) < 120   # 已經倒下：弓平放在身體前面的地上
            fist = None if lying else rg_fist(cell)
            if key.rstrip('f') in MK_KEYS:
                # 武鬥家：兩隻手都戴拳套。w 是後手（右手），s 是前手（左手），s 的第五個數字是前手拳套的指節朝向。
                ff, fb = mk_fists(cell, bb, lying or (an == 'death' and i >= 2))
                _mid = (bb[0] + bb[2]) / 2
                if ff is None: ff = (round(_mid + 26), min(232, bb[3] - 30), -60)
                _bf = 1
                if fb is None: fb, _bf = (round(_mid), round(bb[1] + (bb[3] - bb[1]) * 0.62), 30), 0   # 後手被身體擋住：拳套畫在身體後面（看不到）
                frames.append({'w': [fb[0], fb[1], fb[2], _bf], 's': [ff[0], ff[1], 0.8, 1, ff[2]]})
            elif key.rstrip('f') in AS_KEYS + BS_KEYS + BZ_KEYS + PL_KEYS + MK_KEYS + KN_KEYS + TH_KEYS + EN_KEYS + SB_KEYS:
                # 刺客（含倒下的格子）：匕首在右手（畫面左邊的後手），左手（前手）拿盾或第二把匕首；倒在地上時也握著，不會掉在旁邊。
                fh, bh = mg_hands(cell, bb, True, lying)
                if fh and not lying and an in ('idle', 'move', 'hurt'):   # 後手取真正的拳頭，不是前臂
                    _bf = back_fist(cell, bb, fh[0])
                    if _bf: bh = _bf
                if key.rstrip('f') in BZ_KEYS + PL_KEYS and an == 'attack' and i == 0:   # 狂戰士舉斧：拳頭舉在頭頂，站著的過濾會把它濾掉 → 不過濾高度，取最左邊（後手）
                    _f, _b = mg_hands(cell, bb, True, True)
                    if _b: bh = _b
                mid = (bb[0] + bb[2]) / 2
                if an == 'death' and i >= 1:   # 倒下途中與倒地：手常被身體蓋住、臉又在低處，自動偵測不可靠 → 盾牌壓在身體左下、匕首在右下
                    fh = (round(bb[0] + (bb[2] - bb[0]) * 0.3), bb[3] - 24)
                    bh = (round(bb[0] + (bb[2] - bb[0]) * 0.72), bb[3] - 10)
                if lying:   # 趴著：頭在畫面右邊。找不到手就把盾牌壓在背上、匕首放在拳頭旁邊，不要蓋到臉
                    if fh is None or fh[0] > mid + 10:
                        fh = (round(bb[0] + (bb[2] - bb[0]) * 0.35), bb[3] - 22)
                    if bh is None:
                        bh = (bb[2] - 14, bb[3] - 10)
                if fh is None:
                    fh = (fist[0], fist[1]) if fist else (round(mid + 30), min(232, bb[3] - 34))
                if bh is None:
                    bh = (round(mid - 24), min(232, bb[3] - 24))
                if key.rstrip('f') in EN_KEYS:   # 機械師：短槍拿在前手，舉槍射擊時就是伸出去的那隻手
                    if not (an == 'death' and i >= 1): fh, bh = bh, fh
                elif an == 'attack' and i in (1, 2):   # 揮出去的那兩格：拿匕首的手掃到身體前面，是畫面最右邊的那隻手
                    fh, bh = bh, fh
                frames.append(P(bh[0], bh[1], -170 if lying else (BS_ANGLE if key.rstrip('f') in BS_KEYS else BZ_ANGLE if key.rstrip('f') in BZ_KEYS else PL_ANGLE if key.rstrip('f') in PL_KEYS else KN_ANGLE if key.rstrip('f') in KN_KEYS else MK_ANGLE if key.rstrip('f') in MK_KEYS else TH_ANGLE if key.rstrip('f') in TH_KEYS else EN_ANGLE if key.rstrip('f') in EN_KEYS else SB_ANGLE if key.rstrip('f') in SB_KEYS else AS_ANGLE)[an][i], 1, fh[0] + 2, fh[1] + 2, 0.7 if lying else 0.8, 1))
            elif lying and key.rstrip('f') in MG_KEYS and all(mg_hands(cell, bb, True)):
                fh, bh = mg_hands(cell, bb, True)   # 法師倒下時，兩隻手都找得到就讓盾牌和法杖留在手上
                frames.append(P(bh[0], bh[1], -175, 1, fh[0] + 2, fh[1] + 2, 0.7, 1))
            elif lying or fist is None:
                # 倒下、看不到手：武器和盾牌壓在身上（靠近手臂的位置），不要掉在旁邊的地上，看起來才不像離手。
                _mid = (bb[0] + bb[2]) / 2
                frames.append(P(round(_mid - 4), min(236, bb[3] - 10), 8, 1, round(_mid - 30), min(234, bb[3] - 20), 0.7, 1))
            else:
                if key.rstrip('f') in MG_KEYS:
                    # 法師：盾牌一律在左手（畫面右邊的前手），法杖拿在右手（畫面左邊的後手），和劍士一樣。
                    fh, bh = mg_hands(cell, bb)
                    if fh is None:
                        fh = (fist[0], fist[1])
                    if bh is None:
                        bh = (round((bb[0] + bb[2]) / 2 - 22), 198)
                    if key.rstrip('f') in CH_KEYS:   # 魔導書很短：手藏在身體後面時整本書會被身體擋住，至少露出半本
                        bh = (min(bh[0], round((bb[0] + bb[2]) / 2) - 26), bh[1])
                    ang = -90
                    if key.rstrip('f') in NC_KEYS:   # 大鐮刀的刀刃是橫的：直立拿會橫過臉，所以往後斜、手往後下方放
                        ang = -116   # 握點留在手上；遊戲裡沒配盾時會改成雙手握（game.js 的 twoHandPose）
                    frames.append(P(bh[0], bh[1] - 2, ang, 1, fh[0] + 3, fh[1] + 3, 0.85, 1))   # 盾牌的中心就放在左手的拳頭上，不會離手
                else:
                    frames.append(P(fist[0], fist[1], -90, 1, 0, 0, 1, 0))
        if key == 'grandmasterf' and an == 'attack' and len(frames) > 2:   # 這一格的臉和手臂膚色黏成一塊，量不到拳頭；姿勢和下一格一樣，直接沿用
            frames[1] = copy.deepcopy(frames[2])
        out[an] = frames
    return out


for _k in RG_KEYS:
    for _g in ('', 'f'):
        _p = rg_pose(_k + _g)
        if _p:
            POSE[_k + _g] = _p
for _i, _k in enumerate(RG_KEYS):
    TIER[_k] = TIER[_k + 'f'] = {'w': 1.3 + 0.06 * (_i % 3), 's': 1.0}
for _i, _k in enumerate(AS_KEYS):   # 刺客的匕首不必像法杖那樣放大
    TIER[_k] = TIER[_k + 'f'] = {'w': 1.0 + 0.05 * _i, 's': 0.95}
for _i, _k in enumerate(BS_KEYS + CH_KEYS + BZ_KEYS + NC_KEYS + PL_KEYS + MK_KEYS + KN_KEYS + WL_KEYS + TH_KEYS + EN_KEYS + SB_KEYS):
    TIER[_k] = TIER[_k + 'f'] = {'w': 1.0 + 0.05 * (_i % 3), 's': 1.0}
for _i, _k in enumerate(MK_KEYS):   # 拳套是雙手各一個，畫小一點才像戴在拳頭上
    TIER[_k] = TIER[_k + 'f'] = {'w': 0.78 + 0.04 * _i, 's': 1.0}


# 校正過的武器圖（tools/weapon_fit.py 產生）：{鍵: [握點x, 握點y, 圖上武器指向的角度, 每個來源像素畫成幾個角色像素]}，圖是 assets/wpn_<鍵>.png（256×256）。
_WF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wpn_fit.json')
WPN = json.load(io.open(_WF, encoding='utf-8')) if os.path.exists(_WF) else {}
for _k, _g in WPN.items():   # 第五個數字：武器圖最下面一列（柄尾）在哪，雙手握的劍要拉長劍柄時用
    _f = os.path.join(A, f'wpn_{_k}.png')
    if len(_g) == 4 and os.path.exists(_f):
        _bb = Image.open(_f).convert('RGBA').split()[3].point(lambda v: 255 if v > 60 else 0).getbbox()
        _g.append(_bb[3] if _bb else 256)


def gear(canvas, icon_id, kind, pose, tier):
    if kind == 'w' and icon_id in WPN:
        g = WPN[icon_id]
        k = g[3] * tier['w']
        im = Image.open(os.path.join(A, f'wpn_{icon_id}.png')).convert('RGBA')
        gy = g[1]
        if len(pose) > 4 and pose[4] and len(g) > 4:   # 雙手握的劍：拉長劍柄（和 game.js 的 dollGear 同一套）
            top = round(2 * g[1] - g[4])
            st = max(1, min(2.2, (pose[4] + 10) / ((g[4] - top) * k)))
            tall = Image.new('RGBA', (256, top + round((256 - top) * st)))
            tall.paste(im.crop((0, 0, 256, top)), (0, 0))
            tall.paste(im.crop((0, top, 256, 256)).resize((256, round((256 - top) * st)), Image.LANCZOS), (0, top))
            gy = top + (g[4] - 0.22 * (g[4] - top) - top) * st
            im = tall
        im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
        big = Image.new('RGBA', (CELL * 2, CELL * 2))
        big.alpha_composite(im, (CELL - round(g[0] * k), CELL - round(gy * k)))
        big = big.rotate(-(pose[2] - g[2]), resample=Image.BICUBIC, center=(CELL, CELL))
        canvas.paste(big, (round(pose[0]) - CELL, round(pose[1]) - CELL), big)
        return
    im = Image.open(os.path.join(A, f'equip_{icon_id}.png')).convert('RGBA')
    if kind == 'w':
        g = GRIP[icon_id]
        if len(g) > 3 and g[3]:   # 上下鏡射（弓）
            im = im.transpose(Image.FLIP_TOP_BOTTOM)
            g = [g[0], 128 - g[1], g[2]]
        k = WSIZE * tier['w'] / 128 * (GRIP[icon_id][4] if len(GRIP[icon_id]) > 4 else 1)   # 第五個數字：這種武器畫多大
        im = im.resize((round(128 * k), round(128 * k)), Image.LANCZOS)
        rot = pose[2] - g[2]
        # 以握柄為中心旋轉：先把握柄移到大畫布中心，再轉。
        big = Image.new('RGBA', (CELL * 2, CELL * 2))
        big.alpha_composite(im, (CELL - round(g[0] * k), CELL - round(g[1] * k)))
        big = big.rotate(-rot, resample=Image.BICUBIC, center=(CELL, CELL))
        canvas.alpha_composite(big, (round(pose[0]) - CELL, round(pose[1]) - CELL)) if False else canvas.paste(big, (round(pose[0]) - CELL, round(pose[1]) - CELL), big)
    else:
        sz = round(SSIZE * tier['s'] * pose[2])
        im = im.resize((sz, sz), Image.LANCZOS)
        canvas.paste(im, (round(pose[0] - sz / 2), round(pose[1] - sz / 2)), im)


TWO_HAND_HOLD = {'oak_staff': 16, 'star_staff': 16, 'battle_axe': 26, 'rift_axe': 26, 'scythe': 16, 'nether_scythe': 16, 'greatsword': 0, 'katana': 0, 'void_katana': 0, 'spear': 27, 'bastion_lance': 27}
TWO_HAND_SWORD = {'greatsword', 'katana', 'void_katana'}
TWO_HAND_CAST = {'oak_staff', 'star_staff', 'scythe', 'nether_scythe'}
FRONT_HAND = {'dagger', 'umbra_fang', 'shuriken', 'star_hook'}


def two_hand_pose(pose, weapon, shield, an, f, frames=None):
    """和 game.js 的 twoHandPose 同一套。"""
    w, s = pose['w'], pose['s']
    if shield or len(s) > 4 or not s[0] > 0 or (an == 'death' and f >= 1):
        return w
    if weapon in FRONT_HAND:
        return [s[0] - 5, s[1] + 1, -50, 1] if s[0] - 2 > w[0] else w
    if weapon not in TWO_HAND_HOLD:
        return w
    k, sword, cast = TWO_HAND_HOLD[weapon], weapon in TWO_HAND_SWORD, weapon in TWO_HAND_CAST
    ax, ay, bx, by = w[0], w[1], s[0] - 2, s[1] - 2
    if an == 'idle' and frames and all(p['s'][0] > 0 for p in frames):
        n = len(frames)
        ax, ay = sum(p['w'][0] for p in frames) / n, sum(p['w'][1] for p in frames) / n
        bx, by = sum(p['s'][0] - 2 for p in frames) / n, sum(p['s'][1] - 2 for p in frames) / n
        bob = max(-5, min(5, (w[1] + s[1] - 2) / 2 - (ay + by) / 2))   # 武器跟著身體起伏
        ay, by = ay + bob, by + bob
    r = (ax, ay, bx, by) if ax <= bx else (bx, by, ax, ay)
    d = math.hypot(r[2] - r[0], r[3] - r[1])
    if d < 22:
        return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2 + 2, -38, 1] if sword else list(w)
    if not cast and abs(r[3] - r[1]) > abs(r[2] - r[0]):   # 舉過頭：握在舉高的那隻手上、武器朝上
        up = 0 if r[1] < r[3] else 2
        lo = 2 - up
        return [r[up], r[up + 1], math.degrees(math.atan2(r[up + 1] - r[lo + 1], r[up] - r[lo])), 1]
    if not cast and w[0] > s[0] and d > 60:   # 刺出去、另一隻手留在胸前：這一格單手握
        return list(w)
    if sword:
        return [r[0], r[1], math.degrees(math.atan2(r[3] - r[1], r[2] - r[0])), 1, d]
    if cast and abs(r[3] - r[1]) > 22:   # 一隻手舉起來施法：只用放低的那隻手握
        lx, ly = (r[0] if r[1] > r[3] else r[2]), max(r[1], r[3])
        return [lx + math.cos(math.radians(-35)) * k, ly + math.sin(math.radians(-35)) * k, -35, 1]
    a = math.degrees(math.atan2(r[3] - r[1], r[2] - r[0]))
    if cast:
        a = max(-35, min(35, a))
    return [r[0] + math.cos(math.radians(a)) * k, r[1] + math.sin(math.radians(a)) * k, a, 1]


def preview(key, weapon, shield, out):
    anims = [a for a in ('idle', 'move', 'attack', 'hurt', 'death') if a in POSE[key] and os.path.exists(os.path.join(A, f'{key}b_{a}.png'))]
    sheet = Image.new('RGBA', (6 * CELL, len(anims) * CELL), (78, 108, 78, 255))
    for r, a in enumerate(anims):
        src = Image.open(os.path.join(A, f'{key}b_{a}.png')).convert('RGBA')
        for f, pose in enumerate(POSE[key][a]):
            cell = Image.new('RGBA', (CELL, CELL))
            body = src.crop((f * CELL, 0, (f + 1) * CELL, CELL))
            for front in (0, 1):
                if front:
                    cell.alpha_composite(body)
                _pw = two_hand_pose(pose, weapon, shield, a, f, POSE[key][a])
                if weapon and _pw[3] == front:
                    gear(cell, weapon, 'w', _pw, TIER[key])
                    if front and _pw is not pose['w']:   # 雙手握：兩個拳頭蓋在柄上（和 game.js 的 drawDoll 同一套）
                        _m = Image.new('L', (CELL, CELL), 0)
                        _d = ImageDraw.Draw(_m)
                        for _hx, _hy in ((pose['w'][0], pose['w'][1]), (pose['s'][0] - 2, pose['s'][1] - 2)):
                            _d.ellipse((_hx - 9, _hy - 9, _hx + 9, _hy + 9), fill=255)
                        _fb = body.copy(); _fb.putalpha(ImageChops.multiply(body.split()[3], _m))
                        cell.alpha_composite(_fb)
                if shield and pose['s'][3] == front:
                    gear(cell, shield, 's', pose['s'], TIER[key])
                if weapon == 'knuckle' and len(pose['s']) > 4 and pose['s'][3] == front:   # 拳套：另一隻手也戴
                    gear(cell, weapon, 'w', [pose['s'][0], pose['s'][1], pose['s'][4], 1], TIER[key])
                if not front:
                    pass
            sheet.alpha_composite(cell, (f * CELL, r * CELL))
    if anims:
        sheet.convert('RGB').save(out, quality=88)


if __name__ == '__main__':
    text = ('// 由 tools/pd_pose.py 產生，不要手改。紙娃娃每一格武器握柄與盾牌的位置。\n'
            'const PD_POSE_T = ' + json.dumps(POSE, separators=(',', ':')) + ';\n'
            'const PD_GRIP_T = ' + json.dumps(GRIP, separators=(',', ':')) + ';\n'
            'const PD_TIER_T = ' + json.dumps(TIER, separators=(',', ':')) + ';\n'
            'const PD_WPN = ' + json.dumps(WPN, separators=(',', ':')) + ';\n')
    io.open(os.path.join(ROOT, 'pdpose.js'), 'w', encoding='utf-8', newline='').write(text)
    for key in POSE:
        preview(key, 'runeblade' if key.rstrip('f') in SB_KEYS else 'shuriken' if key.rstrip('f') in TH_KEYS else 'gun' if key.rstrip('f') in EN_KEYS else 'spear' if key.rstrip('f') in KN_KEYS else 'talisman' if key.rstrip('f') in WL_KEYS else 'mace' if key.rstrip('f') in PL_KEYS else 'knuckle' if key.rstrip('f') in MK_KEYS else 'katana' if key.rstrip('f') in BS_KEYS else 'battle_axe' if key.rstrip('f') in BZ_KEYS else 'scythe' if key.rstrip('f') in NC_KEYS else 'tome' if key.rstrip('f') in CH_KEYS else 'dagger' if key.rstrip('f') in AS_KEYS else 'wand' if key.rstrip('f') in MG_KEYS else 'bow' if key.rstrip('f') in RG_KEYS else 'saint_blade' if key.startswith('swordsaint') else 'iron_sword', None if key.rstrip('f') in BZ_KEYS + NC_KEYS + MK_KEYS + WL_KEYS + EN_KEYS else 'round_shield' if key.rstrip('f') in MG_KEYS + AS_KEYS + PL_KEYS + KN_KEYS + TH_KEYS else None if key.rstrip('f') in RG_KEYS else 'saint_aegis' if key.startswith('swordsaint') else 'round_shield', os.path.join(ROOT, 'art_source', f'pd_preview_{key}.jpg'))
    for key in POSE:   # 可以配盾的職業另外出一張沒配盾的預覽（握法不一樣）
        _b = key.rstrip('f')
        if _b in AS_KEYS + KN_KEYS + TH_KEYS:
            preview(key, 'dagger' if _b in AS_KEYS else 'spear' if _b in KN_KEYS else 'shuriken', None, os.path.join(ROOT, 'art_source', f'pd_preview_{key}_ns.jpg'))
    for key in POSE:   # 狂戰士另外出一張拿巨劍的預覽
        if key.rstrip('f') in BZ_KEYS:
            preview(key, 'greatsword', None, os.path.join(ROOT, 'art_source', f'pd_preview_{key}_gs.jpg'))
    for key in POSE:   # 法師類另外出一張拿雙手杖、不配盾的預覽
        if key.rstrip('f') in ['mage', 'archmage', 'magesaint'] + CH_KEYS:
            preview(key, 'oak_staff', None, os.path.join(ROOT, 'art_source', f'pd_preview_{key}_staff.jpg'))
    print('wrote pdpose.js', {k: list(v) for k, v in POSE.items()})
