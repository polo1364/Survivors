"""武器圖校正（2026-12-01）：把 art_source/wfit_<代號>/sheet.png（同一種武器的各階級，直立排成一列）
切開、扶正，產生兩種圖與一份握點表：

  assets/wpn_<鍵>.png    256×256，直立，角色手上拿的就是這張
  assets/equip_<鍵>.png  128×128，介面用的圖示（長條武器斜放 45 度）
  tools/wpn_fit.json     {鍵: [握點x, 握點y, 圖上武器指向的角度, 每個來源像素畫成幾個角色像素]}

鍵是裝備代號加階級（iron_sword、iron_sword_2、iron_sword_3、saint_blade…）。握點是從圖上量出來的，
同一種武器不管幾轉都握在同一個地方，所以不會離手。tools/pd_pose.py 會把這份表寫進 pdpose.js。

用法：python -I tools/weapon_fit.py [代號 ...]      不給代號就處理 wfit_groups.txt 裡全部有 sheet.png 的。
"""
import io
import json
import math
import os
import sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'art_source')
A = os.path.join(ROOT, 'assets')
OUT_JSON = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wpn_fit.json')
CAN = 256            # 手上拿的圖的邊長
FIT = 244            # 武器在這張圖裡最長的一邊
ICON = 128

# 每種武器：種類、一轉在角色身上的長度（角色格子 256 像素、身高約 110）、握點離底端的比例（以一轉的高度算）
KIND = {
    'iron_sword': ('stick', 66, 0.18), 'dagger': ('stick', 38, 0.20), 'mace': ('stick', 58, 0.14), 'oak_staff': ('stick', 76, 0.20), 'wand': ('stick', 46, 0.20),
    'katana': ('stick', 94, 0.17), 'battle_axe': ('stick', 104, 0.30), 'greatsword': ('stick', 92, 0.18), 'spear': ('stick', 120, 0.38), 'scythe': ('stick', 96, 0.24),
    'runeblade': ('stick', 68, 0.18), 'abyss_runeblade': ('stick', 72, 0.18), 'umbra_fang': ('stick', 44, 0.20), 'void_katana': ('stick', 94, 0.17), 'epoch_tome': ('center', 34, 0), 'rift_axe': ('stick', 104, 0.30), 'nether_scythe': ('stick', 96, 0.24), 'dawn_hammer': ('stick', 58, 0.14), 'vajra_knuckle': ('center', 26, 0), 'bastion_lance': ('stick', 120, 0.38), 'doom_talisman': ('center', 30, 0), 'star_hook': ('stick', 52, 0.27), 'astral_gun': ('stick', 46, 0.14), 'shuriken': ('stick', 50, 0.27), 'katar': ('stick', 44, 0.10),
    'bow': ('bow', 64, 0), 'tome': ('center', 34, 0), 'talisman': ('center', 30, 0), 'knuckle': ('center', 26, 0), 'gun': ('gun', 40, 0),
    # 第二種樣式（2026-12-03，art_source/wfit2_setup.py）：每個類別各一種，種類與握點比例和同類別原本那把一樣
    'scimitar': ('stick', 64, 0.18), 'stiletto': ('stick', 40, 0.20), 'morningstar': ('stick', 58, 0.14), 'crystal_staff': ('stick', 78, 0.20), 'scepter': ('stick', 46, 0.20),
    'longbow': ('bow', 74, 0), 'odachi': ('stick', 102, 0.17), 'halberd': ('stick', 112, 0.30), 'sawblade': ('stick', 92, 0.18), 'trident': ('stick', 120, 0.38),
    'claw': ('stick', 44, 0.10), 'cestus': ('center', 26, 0), 'sickle': ('stick', 48, 0.27), 'grimoire': ('center', 34, 0), 'bone_scythe': ('stick', 96, 0.24),
    'prayer_beads': ('center', 32, 0), 'rune_rapier': ('stick', 72, 0.18), 'revolver': ('gun', 38, 0),
}
# 個別修正：{鍵: {'frac': 握點比例, 'dx': 握點往右移幾個來源像素, 'dy': 往下移, 'rot': 額外旋轉幾度}}，看過預覽後才填
OVERRIDE = {k: {'frac': 0.30} for k in ('morningstar', 'morningstar_2', 'morningstar_3')}   # 晨星錘的柄尾多一個鐵環，照 0.14 會握在環上，往上移到纏繩的地方


def col_segments(alpha, n):
    """沿著 x 把總表切成 n 件：找出不透明的區段，段數太多就從空隙最小的合併。"""
    on = (alpha > 48).sum(axis=0) > 1
    segs, start = [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        elif not v and start is not None:
            segs.append([start, i]); start = None
    if start is not None:
        segs.append([start, len(on)])
    segs = [s for s in segs if s[1] - s[0] >= 6]
    while len(segs) > n:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = int(np.argmin(gaps))
        segs[i:i + 2] = [[segs[i][0], segs[i + 1][1]]]
    if len(segs) < n:
        raise SystemExit(f'只找到 {len(segs)} 件，應該有 {n} 件（武器黏在一起了）')
    return segs


def crop_item(im, x0, x1):
    part = im.crop((x0, 0, x1, im.height))
    a = np.array(part)[:, :, 3]
    ys = np.where((a > 48).sum(axis=1) > 0)[0]
    # 只留最大的一段（上下有雜點時）
    return part.crop((0, int(ys[0]), part.width, int(ys[-1]) + 1))


def handle_line(a):
    """握柄那一段（離底端 7% 到 30%）每一列的中心 x，回傳 (斜率, 各列中心的中位數)。"""
    h = a.shape[0]
    rows = range(int(h * 0.70), int(h * 0.93))
    pts = []
    for y in rows:
        xs = np.where(a[y] > 128)[0]
        if len(xs) >= 2:
            pts.append((y, (xs[0] + xs[-1]) / 2))
    if len(pts) < 6:
        return 0.0, a.shape[1] / 2
    ys = np.array([p[0] for p in pts]); xs = np.array([p[1] for p in pts])
    return float(np.polyfit(ys, xs, 1)[0]), float(np.median(xs))


def upright(item):
    """把握柄扶正成垂直。"""
    a = np.array(item)[:, :, 3]
    slope, _ = handle_line(a)
    deg = math.degrees(math.atan(slope))
    if 0.4 < abs(deg) < 14:
        item = item.rotate(-deg, resample=Image.BICUBIC, expand=True)   # PIL 的正角度是逆時針
        item = item.crop(item.getbbox())
    return item, deg


def place(item, scale, gx, gy):
    """把校正好的一件放進 256×256：整件置中；回傳 (圖, 握點在圖上的位置)。"""
    w, h = max(1, round(item.width * scale)), max(1, round(item.height * scale))
    small = item.resize((w, h), Image.LANCZOS)
    ox, oy = (CAN - w) // 2, (CAN - h) // 2
    out = Image.new('RGBA', (CAN, CAN), (0, 0, 0, 0))
    out.alpha_composite(small, (ox, oy))
    return out, (ox + gx * scale, oy + gy * scale)


def make_icon(item, rot):
    """介面圖示：長條武器順時針轉 45 度（握柄在左下、前端在右上），塞進 128×128。"""
    im = item.rotate(-rot, resample=Image.BICUBIC, expand=True) if rot else item
    im = im.crop(im.getbbox())
    k = (ICON * 0.90) / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (ICON, ICON), (0, 0, 0, 0))
    out.alpha_composite(im, ((ICON - im.width) // 2, (ICON - im.height) // 2))
    return out


def process(wid, keys):
    kind, length, frac = KIND[wid]
    sheet = Image.open(os.path.join(SRC, f'wfit_{wid}', 'sheet.png')).convert('RGBA')
    alpha = np.array(sheet)[:, :, 3]
    if (alpha > 48).mean() > 0.9:
        raise SystemExit(f'{wid}: 背景不是透明的')
    items = []
    for (x0, x1) in col_segments(alpha, len(keys)):
        it = crop_item(sheet, x0, x1)
        deg = 0.0
        if kind == 'stick':
            it, deg = upright(it)
        items.append((it, deg))
    scale = min(FIT / max(it.width for it, _ in items), FIT / max(it.height for it, _ in items))   # 同一張總表用同一個倍率，階級之間的大小關係才會留著
    h1 = items[0][0].height
    per_px = length / (h1 * scale) if kind != 'gun' else length / (items[0][0].width * scale)
    table = {}
    for key, (it, deg) in zip(keys, items):
        ov = OVERRIDE.get(key, {})
        if ov.get('rot'):
            it = it.rotate(-ov['rot'], resample=Image.BICUBIC, expand=True); it = it.crop(it.getbbox())
        a = np.array(it)[:, :, 3]
        if kind == 'stick':
            _, cx = handle_line(a)
            gx, gy, ang, icon_rot = cx, it.height - ov.get('frac', frac) * h1, -90, 45
        elif kind == 'bow':   # 弓：握把在中間高度、弓身最右邊那一段的中心
            y = it.height // 2
            xs = np.where(a[y] > 128)[0]
            right = xs[-1]; left = right
            while left - 1 in xs:
                left -= 1
            gx, gy, ang, icon_rot = (left + right) / 2, y, -90, 45
        elif kind == 'gun':   # 槍：握把在左下
            sub = a[int(it.height * 0.55):, :int(it.width * 0.38)]
            ys, xs = np.where(sub > 128)
            gx, gy, ang, icon_rot = float(xs.mean()), float(ys.mean()) + int(it.height * 0.55), 0, 0
        else:
            gx, gy, ang, icon_rot = it.width / 2, it.height / 2, -90, 0
        gx += ov.get('dx', 0); gy += ov.get('dy', 0)
        img, g = place(it, scale, gx, gy)
        img.save(os.path.join(A, f'wpn_{key}.png'))
        make_icon(it, icon_rot).save(os.path.join(A, f'equip_{key}.png'))
        table[key] = [round(g[0], 1), round(g[1], 1), ang, round(per_px, 4)]
        print(f'  {key}: 扶正 {deg:+.1f} 度，握點 ({g[0]:.0f}, {g[1]:.0f})')
    return table


def main():
    want = sys.argv[1:]
    table = json.load(io.open(OUT_JSON, encoding='utf-8')) if os.path.exists(OUT_JSON) else {}
    for line in io.open(os.path.join(SRC, 'wfit_groups.txt'), encoding='utf-8').read().split('\n'):
        p = line.split()
        if not p:
            continue
        wid = p[0][5:]
        if want and wid not in want:
            continue
        if not os.path.exists(os.path.join(SRC, p[0], 'sheet.png')):
            print(f'{wid}: 還沒有 sheet.png，跳過')
            continue
        print(wid)
        table.update(process(wid, p[2:]))
    io.open(OUT_JSON, 'w', encoding='utf-8').write(json.dumps(table, ensure_ascii=False, indent=0))
    print('ok', len(table))


if __name__ == '__main__':
    main()
