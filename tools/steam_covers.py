"""用遊戲標題圖做 Steam 商店與收藏庫的各尺寸圖片：python tools/steam_covers.py"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs/steam/covers'
ART = Image.open(ROOT / 'game/assets/sprites/title_background.png').convert('RGB')
FONT = 'C:/Windows/Fonts/georgiab.ttf'


def crop(size, box):
    """box = (左, 上, 寬)，高度依輸出比例決定。"""
    x, y, w = box
    h = w * size[1] / size[0]
    assert x >= 0 and y >= 0 and x + w <= ART.width + .5 and y + h <= ART.height + .5, (size, box, h)
    im = ART.resize(size, Image.LANCZOS, box=(x, y, x + w, min(ART.height, y + h)))
    return im.filter(ImageFilter.UnsharpMask(1.6, 60, 2)) if size[0] > w else im


def shade(im, side, amount, reach):
    """從一側往內漸淡的深藍，讓標題好讀。"""
    w, h = im.size
    n = w if side == 'left' else h
    t = np.arange(n) / (n * reach)
    if side == 'bottom': t = (n - 1 - np.arange(n)) / (n * reach)
    a = np.clip(1 - t, 0, 1) ** 1.2 * amount * 255
    m = np.tile(a, (h, 1)) if side == 'left' else np.tile(a[:, None], (1, w))
    return Image.composite(Image.new('RGB', im.size, (8, 20, 40)), im, Image.fromarray(m.astype('uint8')))


def logo(width, lines=('Spinehold', 'Survivors')):
    """兩行等寬的金色標題，透明底。"""
    k = 2400
    parts = []
    for text in lines:
        size = 400
        f = ImageFont.truetype(FONT, size)
        b = f.getbbox(text)
        f = ImageFont.truetype(FONT, int(size * k / (b[2] - b[0])))
        b = f.getbbox(text)
        parts.append((text, f, b))
    pad = 110
    gap = 60
    h = sum(b[3] - b[1] for _, _, b in parts) + gap * (len(parts) - 1) + pad * 2
    mask = Image.new('L', (k + pad * 2, h), 0)
    d = ImageDraw.Draw(mask)
    y = pad
    for text, f, b in parts:
        d.text((pad - b[0], y - b[1]), text, font=f, fill=255)
        y += b[3] - b[1] + gap
    grow = lambda m, r: m.filter(ImageFilter.GaussianBlur(r / 2)).point(lambda v: min(255, v * 14))
    edge = grow(mask, 38)
    out = Image.new('RGBA', mask.size)
    out.paste((14, 27, 48, 255), (0, 0), edge)
    drop = ImageChops.offset(mask, 0, 22)
    out.paste((14, 27, 48, 255), (0, 0), grow(drop, 38))
    out.paste((136, 65, 38, 255), (0, 0), drop)
    ramp = np.zeros((h, 1, 3))
    y = pad
    for _, _, b in parts:
        n = b[3] - b[1] + gap
        t = np.linspace(0, 1, n)[:, None]
        end = min(h, y + n)
        ramp[y:end, 0] = ((1 - t) * (255, 236, 160) + t * (247, 184, 72))[:end - y]
        y += n
    gold = Image.fromarray(ramp.astype('uint8')).resize(mask.size)
    out.paste(gold, (0, 0), mask)
    out = out.crop(out.getbbox())
    return out.resize((width, round(out.height * width / out.width)), Image.LANCZOS)


def put(im, width, at, lines=('Spinehold', 'Survivors')):
    """at = 標題中心 (x, y)，用 0～1 的比例。"""
    l = logo(round(im.width * width), lines)
    im.paste(l, (round(im.width * at[0] - l.width / 2), round(im.height * at[1] - l.height / 2)), l)
    return im


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    save = lambda im, name: im.save(OUT / f'{name}_{im.width}x{im.height}.png', optimize=True)
    # 商店
    head = put(shade(crop((920, 430), (0, 0, 1672)), 'left', .55, .6), .46, (.27, .5))
    save(head, 'store_header_capsule')
    save(put(shade(crop((462, 174), (290, 60, 1382)), 'left', .7, .75), .62, (.335, .5)), 'store_small_capsule')
    save(put(shade(crop((1232, 706), (30, 0, 1640)), 'left', .5, .6), .44, (.26, .44)), 'store_main_capsule')
    save(put(shade(crop((748, 896), (842, 0, 785)), 'bottom', .85, .42), .84, (.5, .82)), 'store_vertical_capsule')
    save(ART.resize((1438, 810), Image.LANCZOS, box=(0, 0, 1670, 940)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * .45)), 'store_page_background')
    # 收藏庫
    save(put(shade(crop((600, 900), (930, 0, 627)), 'bottom', .85, .42), .88, (.5, .84)), 'library_capsule')
    save(head, 'library_header')
    save(crop((3840, 1240), (0, 20, 1672)), 'library_hero')
    save(logo(1280), 'library_logo')
    save(Image.open(ROOT / 'game/assets/windows-icon.png').convert('RGBA').resize((184, 184), Image.LANCZOS), 'community_icon')


if __name__ == '__main__':
    main()
