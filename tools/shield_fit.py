"""盾牌圖校正（2026-12-01）：把 art_source/sfit_<代號>/sheet.png（同一種盾的各階級，正面排成一列）切開，
每一面置中放進 128×128（assets/equip_<鍵>.png）。角色拿盾時是把這張圖的正中央對在左手上，
所以「盾面的中心」一定要在圖的正中央：先用整個輪廓的外框置中，再用不透明像素的重心微調（翅膀之類的裝飾不對稱時才不會偏）。

用法：python -I tools/shield_fit.py [代號 ...]      不給代號就處理 sfit_groups.txt 裡全部有 sheet.png 的。
"""
import io
import os
import numpy as np
from PIL import Image
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))   # 用 python -I 執行時不會自動找同資料夾的模組
from weapon_fit import col_segments, crop_item

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'art_source')
A = os.path.join(ROOT, 'assets')
ICON = 128


def main():
    n = 0
    want = sys.argv[1:]   # 給了代號就只處理那幾種，其他盾牌的圖不會被重寫
    for line in io.open(os.path.join(SRC, 'sfit_groups.txt'), encoding='utf-8').read().split('\n'):
        p = line.split()
        if not p:
            continue
        if want and p[0][5:] not in want:
            continue
        path = os.path.join(SRC, p[0], 'sheet.png')
        if not os.path.exists(path):
            print(p[0], '還沒有 sheet.png，跳過')
            continue
        sheet = Image.open(path).convert('RGBA')
        alpha = np.array(sheet)[:, :, 3]
        keys = p[2:]
        for key, (x0, x1) in zip(keys, col_segments(alpha, len(keys))):
            it = crop_item(sheet, x0, x1)
            it = it.crop(it.getbbox())
            k = (ICON * 0.92) / max(it.size)
            it = it.resize((max(1, round(it.width * k)), max(1, round(it.height * k))), Image.LANCZOS)
            a = np.array(it)[:, :, 3] > 128
            ys, xs = np.where(a)
            # 重心和外框中心差太多（裝飾歪一邊）時，往重心靠一半，但不能超出畫布
            dx = max(-(ICON - it.width) // 2, min((ICON - it.width) // 2, round((it.width / 2 - xs.mean()) * 0.5)))
            dy = max(-(ICON - it.height) // 2, min((ICON - it.height) // 2, round((it.height / 2 - ys.mean()) * 0.5)))
            out = Image.new('RGBA', (ICON, ICON), (0, 0, 0, 0))
            out.alpha_composite(it, ((ICON - it.width) // 2 + dx, (ICON - it.height) // 2 + dy))
            out.save(os.path.join(A, f'equip_{key}.png'))
            n += 1
    print('ok', n)


if __name__ == '__main__':
    main()
