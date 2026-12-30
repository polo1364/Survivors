"""把遊戲裡的成就清單整理成 Steam 後台要填的資料：python tools/steam_achievements.py
輸出到 dist/steam/achievements：成就清單.csv（API 名稱、三語名稱與說明、圖檔名）和 256x256 的達成／未達成圖示。"""
import csv, json, re
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist/steam/achievements'
SRC = (ROOT / 'game/autoload/achievements.gd').read_text(encoding='utf8')
WORDS = json.loads((ROOT / 'tools/i18n/godot.json').read_text(encoding='utf8'))


def icon(file):
    art = Image.open(ROOT / 'game/assets/sprites' / file).convert('RGBA')
    art = art.crop((0, 0, art.height, art.height)) if art.width > art.height else art
    art = art.crop(art.getbbox())
    k = 196 / max(art.size)
    art = art.resize((round(art.width * k), round(art.height * k)), Image.LANCZOS)
    page = Image.new('RGB', (256, 256))
    d = ImageDraw.Draw(page)
    for y in range(256):
        t = y / 255
        d.line((0, y, 255, y), fill=tuple(round(a + (b - a) * t) for a, b in zip((62, 92, 110), (24, 40, 60))))
    page.paste(art, ((256 - art.width) // 2, (256 - art.height) // 2), art)
    return page


OUT.mkdir(parents=True, exist_ok=True)
rows = re.findall(r'\["([A-Z0-9_]+)","([^"]+)","([^"]+)","([^"]+)"', SRC)
with open(OUT / '成就清單.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['API 名稱', '英文名稱', '英文說明', '繁中名稱', '繁中說明', '日文名稱', '日文說明', '達成圖示', '未達成圖示'])
    for id, name, text, file in rows:
        w.writerow([id, WORDS[name][0], WORDS[text][0], name, text, WORDS[name][1], WORDS[text][1], f'{id}.jpg', f'{id}_locked.jpg'])
        page = icon(file)
        page.save(OUT / f'{id}.jpg', quality=93)
        page.convert('L').point(lambda v: int(v * .7)).convert('RGB').save(OUT / f'{id}_locked.jpg', quality=93)
print(len(rows), OUT)
