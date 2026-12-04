"""把 Codex 畫的圖示總表切成一張一張的圖示。

用法：python -I tools/slice_icons.py <總表.png> <列數> <欄數> <輸出資料夾> <檔名1> <檔名2> ...
檔名依「由左到右、由上到下」的順序給，不含副檔名。

做法：用透明度找出每一列、每一欄的範圍。一個圖示如果是成對的東西（例如一雙靴子），
中間會有空隙而被切成兩段，所以段數比預期多時，從空隙最小的開始合併；
段數比預期少（圖示黏在一起）時，改用等分的格子。
"""
import os
import sys
import numpy as np
from PIL import Image

ALPHA_MIN = 48      # 低於這個透明度的像素當成雜點
OUT_SIZE = int(os.environ.get("SLICE_SIZE", "128"))   # 輸出邊長；大張的擺設用環境變數 SLICE_SIZE 調大
MARGIN = 0.06       # 圖示四周留白佔邊長的比例


def segments(mask_1d, min_count):
    """回傳 [(start, end)]：mask_1d 裡連續超過 min_count 的區段。"""
    on = mask_1d > min_count
    out, start = [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        elif not v and start is not None:
            out.append((start, i))
            start = None
    if start is not None:
        out.append((start, len(on)))
    return out


def fit(segs, expected, total):
    """把區段合併到剛好 expected 段；做不到就回傳等分的格子。"""
    segs = [s for s in segs if s[1] - s[0] >= 6]
    while len(segs) > expected:
        gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
        i = int(np.argmin(gaps))
        segs[i:i + 2] = [(segs[i][0], segs[i + 1][1])]
    if len(segs) < expected:
        step = total / expected
        return [(int(i * step), int((i + 1) * step)) for i in range(expected)], False
    return segs, True


def main():
    sheet, rows, cols, out_dir = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    names = sys.argv[5:]
    assert len(names) == rows * cols, f"要 {rows * cols} 個檔名，給了 {len(names)} 個"
    im = Image.open(sheet).convert("RGBA")
    arr = np.array(im)
    arr[arr[:, :, 3] < ALPHA_MIN] = 0
    solid = arr[:, :, 3] > 0
    h, w = solid.shape
    print(f"{sheet}: {w}x{h}，不透明像素 {solid.mean() * 100:.1f}%")
    if solid.mean() > 0.9:
        print("  背景不是透明的，無法切。")
        sys.exit(1)

    row_segs, row_ok = fit(segments(solid.sum(axis=1), 2), rows, h)
    if not row_ok:
        print("  列數偵測不到，改用等分。")
    n = 0
    for r, (y0, y1) in enumerate(row_segs):
        band = solid[y0:y1]
        col_segs, col_ok = fit(segments(band.sum(axis=0), 1), cols, w)
        if not col_ok:
            print(f"  第 {r + 1} 列的欄數偵測不到，改用等分。")
        for (x0, x1) in col_segs:
            cell = arr[y0:y1, x0:x1]
            ys, xs = np.nonzero(cell[:, :, 3])
            if len(ys) == 0:
                print(f"  {names[n]}: 這一格是空的！")
                n += 1
                continue
            crop = Image.fromarray(cell[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
            side = int(max(crop.size) * (1 + 2 * MARGIN))
            canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
            canvas.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
            canvas.resize((OUT_SIZE, OUT_SIZE), Image.LANCZOS).save(f"{out_dir}/{names[n]}.png")
            print(f"  {names[n]}: {crop.width}x{crop.height}")
            n += 1


if __name__ == "__main__":
    main()
