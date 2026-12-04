# 產生 PWA 用的圖示（2026-12-04）：劍士頭像放在琥珀色貼紙底上，墨色粗框，和遊戲裡的按鈕同一套配色。
# 用法：python -I tools/make_icons.py   → icons/icon-192.png、icon-512.png、icon-maskable-512.png、apple-touch-icon.png
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'icons')
INK, AMBER, STICKER = (33, 26, 23, 255), (245, 154, 43, 255), (255, 219, 56, 255)


def make(size, maskable):
    S = size * 4   # 先畫 4 倍大再縮，邊緣才平滑
    im = Image.new('RGBA', (S, S), AMBER if maskable else (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if not maskable:
        m, bw = int(S * 0.04), int(S * 0.045)
        d.rounded_rectangle([m, m, S - m, S - m], radius=int(S * 0.2), fill=INK)
        d.rounded_rectangle([m + bw, m + bw, S - m - bw, S - m - bw], radius=int(S * 0.16), fill=AMBER)
    c = S // 2
    r = int(S * (0.30 if maskable else 0.36))
    d.ellipse([c - r, c - r, c + r, c + r], fill=STICKER)   # 頭像後面的亮色圓底
    face = Image.open(os.path.join(ROOT, 'assets', 'portrait_swordsman.png')).convert('RGBA')
    k = int(S * (0.56 if maskable else 0.72))   # 可裁切的版本要把主體留在中間的安全區
    face = face.resize((k, k), Image.LANCZOS)
    im.alpha_composite(face, (c - k // 2, c - k // 2 + int(S * 0.02)))
    return im.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    make(192, False).save(os.path.join(OUT, 'icon-192.png'))
    make(512, False).save(os.path.join(OUT, 'icon-512.png'))
    make(512, True).save(os.path.join(OUT, 'icon-maskable-512.png'))
    make(180, True).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))
    print('ok')


if __name__ == '__main__':
    main()
