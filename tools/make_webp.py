# 把 assets/ 裡的圖轉成網頁實際載入用的 img/*.webp（2026-12-04）。
# assets/ 的 PNG 是原始檔（切圖、量外框的工具都讀它），遊戲只讀 img/。
# 用法：python -I tools/make_webp.py        只轉有變動的
#       python -I tools/make_webp.py --all  全部重轉
# 會順便寫 img/manifest.json（每張圖內容的指紋），網頁用它判斷哪些圖要重新下載。
import hashlib
import json
import os
import shutil
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets')
DST = os.path.join(ROOT, 'img')
QUALITY = 90


def convert(name):
    src = os.path.join(SRC, name)
    base, ext = os.path.splitext(name)
    if ext.lower() == '.png':
        dst = os.path.join(DST, base + '.webp')
        im = Image.open(src)
        if im.mode not in ('RGB', 'RGBA'):
            im = im.convert('RGBA')
        im.save(dst, 'WEBP', quality=QUALITY, alpha_quality=100, method=4)
    else:
        dst = os.path.join(DST, name)
        shutil.copyfile(src, dst)
    return name


def main():
    os.makedirs(DST, exist_ok=True)
    every = '--all' in sys.argv
    names = [n for n in sorted(os.listdir(SRC)) if os.path.splitext(n)[1].lower() in ('.png', '.jpg')]
    out = {n: (os.path.splitext(n)[0] + '.webp' if n.lower().endswith('.png') else n) for n in names}
    todo = [n for n in names if every or not os.path.exists(os.path.join(DST, out[n]))
            or os.path.getmtime(os.path.join(DST, out[n])) < os.path.getmtime(os.path.join(SRC, n))]
    if todo:
        with ProcessPoolExecutor() as ex:
            for i, _ in enumerate(ex.map(convert, todo, chunksize=8)):
                if i % 400 == 0:
                    print('  %d / %d' % (i, len(todo)), flush=True)
    keep = set(out.values()) | {'manifest.json'}
    for n in os.listdir(DST):   # 原始檔已經刪掉的圖，一起清掉
        if n not in keep:
            os.remove(os.path.join(DST, n))
    man, total = {}, 0
    for n in sorted(out.values()):
        b = open(os.path.join(DST, n), 'rb').read()
        man[n] = hashlib.md5(b).hexdigest()[:8]
        total += len(b)
    json.dump(man, open(os.path.join(DST, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), separators=(',', ':'))
    print('converted %d, files %d, total %.1f MB' % (len(todo), len(man), total / 1e6))


if __name__ == '__main__':
    main()
