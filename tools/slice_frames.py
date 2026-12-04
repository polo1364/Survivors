"""把 Codex 畫的動作連續格圖切成遊戲用的動畫圖集（同一列排開的 256 像素格子）。

用法：python -I tools/slice_frames.py <連續格圖.png> <格數> <標準站姿是第幾格，從 0 算> <輸出.png>

做法和原本 Godot 版的切格工具相同：
- 用透明度找出每一格；一格裡有分開的東西（例如劍光）時，從空隙最小的開始合併到剛好的格數。
- 以「標準站姿」那一格的身高當基準，整張圖用同一個比例縮放，站姿身高固定是格子的 60%。
- 所有格子共用同一條腳底基準線（離格子底部 8 像素），所以跳起來的格子仍然是浮在空中的。
- 左右位置以腳底附近的像素為準置中，揮劍伸出去的手不會把身體推歪。
"""
import sys
import numpy as np
from PIL import Image

CELL = 256
BODY_HEIGHT = 154      # 站姿在格子裡的身高
BASELINE_PADDING = 8   # 腳底到格子底部的留白
ALPHA_MIN = 48


def segments(counts):
    on, out, start = counts > 1, [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(on)))
    return [s for s in out if s[1] - s[0] >= 6]


def main():
    sheet, frames, body, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    arr = np.array(Image.open(sheet).convert("RGBA"))
    arr[arr[:, :, 3] < ALPHA_MIN] = 0
    solid = arr[:, :, 3] > 0
    segs = segments(solid.sum(axis=0))
    print(f"{sheet}: 偵測到 {len(segs)} 段，要 {frames} 格")
    while len(segs) > frames:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = int(np.argmin(gaps))
        segs[i:i + 2] = [(segs[i][0], segs[i + 1][1])]
    if len(segs) < frames:
        print("  格數不夠（有格子黏在一起），需要重畫。")
        sys.exit(1)

    boxes = []
    for x0, x1 in segs:
        ys = np.nonzero(solid[:, x0:x1].any(axis=1))[0]
        boxes.append((x0, x1, ys.min(), ys.max() + 1))
    scale = BODY_HEIGHT / (boxes[body][3] - boxes[body][2])
    ground = max(b[3] for b in boxes)          # 整張圖共用的腳底線
    atlas = Image.new("RGBA", (CELL * frames, CELL), (0, 0, 0, 0))
    for i, (x0, x1, y0, y1) in enumerate(boxes):
        crop = arr[y0:y1, x0:x1]
        # 腳底附近（下面三成）的像素中心，當成這一格的左右基準。
        foot = crop[int(crop.shape[0] * 0.7):, :, 3] > 0
        cols = np.nonzero(foot.any(axis=0))[0]
        anchor = (cols.min() + cols.max()) / 2 if len(cols) else crop.shape[1] / 2
        w, h = max(1, round(crop.shape[1] * scale)), max(1, round(crop.shape[0] * scale))
        img = Image.fromarray(crop).resize((w, h), Image.LANCZOS)
        left = round(CELL / 2 - anchor * scale)
        left = min(max(left, 0), max(0, CELL - w))      # 太寬時貼齊格子，不要被切掉
        top = round(CELL - BASELINE_PADDING - (ground - y0) * scale)
        cell = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
        cell.paste(img, (left, top))
        atlas.paste(cell, (i * CELL, 0))
        print(f"  第 {i + 1} 格：{crop.shape[1]}x{crop.shape[0]} → {w}x{h}")
    atlas.save(out)
    print(f"  已輸出 {out}")


if __name__ == "__main__":
    main()
