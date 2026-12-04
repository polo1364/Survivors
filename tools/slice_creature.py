"""把 Codex 畫的「怪物動作總表」（一張圖三列：移動、攻擊、死亡）切成遊戲用的三張動畫圖集。

用法：python -I tools/slice_creature.py <總表.png> <輸出資料夾> <怪物代號> [移動格數 攻擊格數 死亡格數]
輸出 <代號>_move.png、<代號>_attack.png、<代號>_death.png，格式和 slice_frames.py 相同（256 像素格子排成一列）。

和 slice_frames.py 的差別：三個動作共用同一個縮放比例（以移動第 1 格的身高為準），
不然死亡動作第 1 格如果是倒下的姿勢，身高變矮，整個動作會被放大。
身體比較寬的怪物（蜥蜴、螃蟹）如果放大後超出格子，就整體縮小到剛好放得進去。
"""
import os
import sys
import numpy as np
from PIL import Image

CELL = 256
BODY_HEIGHT = 154
BASELINE_PADDING = 8
ALPHA_MIN = 48
FIT = 248            # 一格裡的圖最寬、最高不超過這個數字


def segments(counts, min_len=6, min_count=1):
    on, out, start = counts > min_count, [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(on)))
    return [s for s in out if s[1] - s[0] >= min_len]


def merge_to(segs, n):
    segs = list(segs)
    while len(segs) > n:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = int(np.argmin(gaps))
        segs[i:i + 2] = [(segs[i][0], segs[i + 1][1])]
    return segs


def main():
    sheet, out_dir, name = sys.argv[1], sys.argv[2], sys.argv[3]
    counts = [int(v) for v in sys.argv[4:7]] if len(sys.argv) >= 7 else [4, 3, 4]
    arr = np.array(Image.open(sheet).convert("RGBA"))
    arr[arr[:, :, 3] < ALPHA_MIN] = 0
    solid = arr[:, :, 3] > 0
    rows = merge_to(segments(solid.sum(axis=1), 12), 3)
    if len(rows) < 3:
        print(f"{sheet}: 只找到 {len(rows)} 列，需要重畫。")
        sys.exit(1)

    strips = []
    for (y0, y1), n in zip(rows, counts):
        segs = merge_to(segments(solid[y0:y1].sum(axis=0)), n)
        if len(segs) < n:
            print(f"{sheet}: 第 {len(strips) + 1} 列只有 {len(segs)} 格，要 {n} 格，需要重畫。")
            sys.exit(1)
        boxes = []
        for x0, x1 in segs:
            ys = np.nonzero(solid[y0:y1, x0:x1].any(axis=1))[0]
            boxes.append((x0, x1, y0 + ys.min(), y0 + ys.max() + 1))
        strips.append(boxes)

    ref = strips[0][0]
    scale = BODY_HEIGHT / (ref[3] - ref[2])
    widest = max(b[1] - b[0] for boxes in strips for b in boxes)
    tallest = max(max(b[3] for b in boxes) - min(b[2] for b in boxes) for boxes in strips)
    scale = min(scale, FIT / widest, FIT / tallest)
    print(f"{sheet}: 縮放 {scale:.3f}（站姿身高 {round((ref[3] - ref[2]) * scale)}）")

    for boxes, action in zip(strips, ['move', 'attack', 'death']):
        ground = max(b[3] for b in boxes)
        atlas = Image.new("RGBA", (CELL * len(boxes), CELL), (0, 0, 0, 0))
        for i, (x0, x1, y0, y1) in enumerate(boxes):
            crop = arr[y0:y1, x0:x1]
            w, h = max(1, round(crop.shape[1] * scale)), max(1, round(crop.shape[0] * scale))
            img = Image.fromarray(crop).resize((w, h), Image.LANCZOS)
            left = round((CELL - w) / 2)
            top = max(0, round(CELL - BASELINE_PADDING - (ground - y0) * scale))
            cell = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
            cell.paste(img, (left, top))
            atlas.paste(cell, (i * CELL, 0))
        out = os.path.join(out_dir, f"{name}_{action}.png")
        atlas.save(out)
        print(f"  {out}：{len(boxes)} 格")


if __name__ == "__main__":
    main()
