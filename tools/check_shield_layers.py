"""Run on hand_catalog.gd -- <output> shields [jobs...] captures.
Replay source alpha masks in character space using the recorded draw transforms.
Include the full reach of the main hand so helmet / blade overlap is visible.
"""
from pathlib import Path
import json
import sys
from functools import lru_cache

import cv2
import numpy as np

root = Path('game/assets/sprites')
folder = Path(sys.argv[1])
layers = json.loads((folder / 'layers.json').read_text())
grips = json.loads(Path('tools/weapon_grips.json').read_text())
jobs = {'heavy_knight': 'knight', 'chronomancer': 'chrono'}


@lru_cache(None)
def alpha(path):
    return cv2.imread(str(root / path), cv2.IMREAD_UNCHANGED)[:, :, 3]


@lru_cache(3072)
def project(path, matrix):
    m = np.array(matrix).reshape(2, 3)
    m[:, 2] += [110, 220]
    a = alpha(path)
    if path.startswith('parts/'):
        a = a[:192, :192]
    elif not path.startswith('battle/'):
        m = m @ np.array([[66/a.shape[1], 0, -33], [0, 66/a.shape[0], -33], [0, 0, 1]])
    return cv2.warpAffine(a, m, (360, 300)) >= 128


errors = []
rows = (folder / 'sheets.tsv').read_text().splitlines()
assert rows
for line in rows:
    num, job, tier, sex, weapon, shield = line.split('\t')
    assert (folder / (num + '.jpg')).stat().st_size > 0
    part = jobs.get(job, job) + '_' + sex + tier
    path = 'legacy/' + shield + '.webp' if shield.startswith('equip_') else 'codex/' + shield + '.png'
    x, y = grips[weapon][:2]
    for n in range(30):
        t, w, h = layers[f'{weapon}:{n}']
        guard = project(path, tuple(t))
        blade = project('battle/wpn_' + weapon + '.webp', tuple(w))
        head = project('parts/' + part + '.png', tuple(h))
        if not guard[round(220+t[5]), round(110+t[2])]:
            errors.append((num, n, 'empty grip'))
        palm_x = round(110 + w[0]*x + w[1]*y + w[2])
        palm_y = round(220 + w[3]*x + w[4]*y + w[5])
        # A grip on the inner edge of a cutout may round onto a transparent
        # texel after rotation. Check source contact and its raster footprint.
        contact = blade[palm_y-1:palm_y+2, palm_x-1:palm_x+2]
        if alpha('battle/wpn_' + weapon + '.webp')[y, x] < 128 or not contact.any():
            errors.append((num, n, 'empty weapon grip'))
        if (blade & head).any():
            errors.append((num, n, 'weapon/head', int((blade & head).sum())))
        for label, mask in [('weapon', blade), ('head', head)]:
            if (guard & mask).any():
                errors.append((num, n, label, int((guard & mask).sum())))
print(folder.name, len(rows), 'pairs', len(rows)*30, 'poses', len(errors), 'errors', errors[:10])
sys.exit(int(bool(errors)))
