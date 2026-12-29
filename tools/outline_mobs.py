"""幫所有怪物圖加深色描邊，第 4、6 關（地面很暗）的怪另外提亮。
原圖固定從 git 的 BASE 版本取出，重跑幾次結果都一樣，不會越描越粗。
用法（專案根目錄）：python tools/outline_mobs.py，之後用 Godot --import 重新匯入。"""
import io, math, re, subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

BASE = 'ff8fe23'
ROOT = 'game/assets/sprites/'
INK = np.array([20, 13, 20], float)
CELL, MOB, BOSS, BRIGHT = 256, 7, 3, 0.68   # 每格邊長、一般怪與頭目的描邊粗細、提亮曲線
MEADOW = ['mossball', 'flea', 'tick', 'sporecap', 'bloater', 'molter', 'tick_king', 'spore_tree', 'horn_king']


def jobs():
    guide = open('game/scripts/field_guide_data.gd', encoding='utf8').read()
    # 圖鑑第一頁：六關依序各 9 隻，前 6 隻是一般怪，後 3 隻是頭目。
    kinds = list(dict.fromkeys(re.findall(r'"codex/enemy_(\w+)", "[^"]*型|"codex/enemy_(\w+)", "(?:小王|首領|小頭目)', guide)))
    kinds = [a or b for a, b in kinds]
    assert len(kinds) == 54 and kinds[:9] == MEADOW, kinds
    out = []
    for i, k in enumerate(kinds):
        out.append((f'codex/enemy_{k}.png', BOSS if i % 9 >= 6 else MOB, i // 9 + 1 in (4, 6)))
    names = subprocess.check_output(['git', 'ls-tree', '--name-only', BASE, ROOT], text=True).split()
    for i, k in enumerate(MEADOW):
        for a in ('move', 'attack', 'hurt', 'death'):
            if f'{ROOT}{k}_{a}.png' in names: out.append((f'{k}_{a}.png', BOSS if i >= 6 else MOB, False))
    return out


def paint(job):
    file, w, bright = job
    raw = subprocess.check_output(['git', 'show', f'{BASE}:{ROOT}{file}'])
    im = np.asarray(Image.open(io.BytesIO(raw)).convert('RGBA')).astype(float)
    out = np.zeros_like(im)
    for x in range(0, im.shape[1], CELL):   # 一格一格做，描邊才不會跑到隔壁格
        c = im[:, x:x + CELL]
        rgb = 255 * (c[..., :3] / 255) ** (BRIGHT if bright else 1)
        a = c[..., 3] / 255
        pad = np.pad(a, w + 1)
        ring = np.zeros_like(a)
        for dy in range(-w - 1, w + 2):
            for dx in range(-w - 1, w + 2):
                k = min(1, w + .5 - math.hypot(dx, dy))   # 圓形筆刷，邊緣半透明才不會有鋸齒
                if k > 0: ring = np.maximum(ring, k * pad[w + 1 + dy:w + 1 + dy + a.shape[0], w + 1 + dx:w + 1 + dx + a.shape[1]])
        under = ring * (1 - a)
        total = a + under
        out[:, x:x + CELL, :3] = (rgb * a[..., None] + INK * under[..., None]) / np.maximum(total, 1e-6)[..., None]
        out[:, x:x + CELL, 3] = total * 255
    Image.fromarray(np.clip(out + .5, 0, 255).astype('uint8')).save(ROOT + file, optimize=True)


if __name__ == '__main__':
    todo = jobs()
    with ProcessPoolExecutor(6) as pool: list(pool.map(paint, todo))
    print('完成', len(todo), '張，提亮', sum(j[2] for j in todo), '張')
