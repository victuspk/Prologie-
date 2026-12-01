#!/usr/bin/env python3
"""Cut a chroma-green part sheet into separate transparent PNGs (one per paper piece).

usage: python3 cut_parts.py <sheet.png> <out_dir> <prefix> [erode]
(erode N: shrink the mask N px before labelling so touching pieces separate; each pixel then goes back to its nearest piece)
Writes <out_dir>/<prefix>_<n>.png (trimmed, with alpha), <out_dir>/<prefix>.json (bbox of each part in
sheet pixels, sorted top-to-bottom then left-to-right) and <out_dir>/<prefix>_debug.jpg with every part numbered.
Key: green dominance d = g - max(r, b); alpha = 1 - smoothstep(28, 70, d); green spill pulled back to max(r, b).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

src, out, prefix = sys.argv[1], sys.argv[2], sys.argv[3]
ERODE = int(sys.argv[4]) if len(sys.argv) > 4 else 0
os.makedirs(out, exist_ok=True)
img = Image.open(src).convert('RGB')
a = np.asarray(img).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
d = g - np.maximum(r, b)
t = np.clip((d - 28.0) / 42.0, 0, 1)
alpha = 1 - t * t * (3 - 2 * t)
spill = np.clip((d - 4) / 40.0, 0, 1)
g2 = g - spill * np.maximum(d - 4, 0)
rgba = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)

mask = alpha > 0.5
mask = ndi.binary_closing(mask, iterations=2)
mask = ndi.binary_fill_holes(mask)
if ERODE:
    core = ndi.binary_erosion(mask, iterations=ERODE)
    lab0, n = ndi.label(core)
    # every mask pixel joins the nearest core piece
    _, (iy, ix) = ndi.distance_transform_edt(lab0 == 0, return_indices=True)
    lab = np.where(mask, lab0[iy, ix], 0)
else:
    lab, n = ndi.label(mask)
parts = []
for i, sl in enumerate(ndi.find_objects(lab), start=1):
    if sl is None:
        continue
    ys, xs = sl
    h, w = ys.stop - ys.start, xs.stop - xs.start
    if h * w < 1500:  # specks
        continue
    parts.append({'y0': ys.start, 'x0': xs.start, 'w': w, 'h': h, 'label': i})
# reading order: rows of similar top, then left to right
parts.sort(key=lambda p: (round(p['y0'] / 120), p['x0']))
meta = []
dbg = img.copy().convert('RGB')
dr = ImageDraw.Draw(dbg)
for k, p in enumerate(parts):
    pad = 4
    y0, x0 = max(0, p['y0'] - pad), max(0, p['x0'] - pad)
    y1, x1 = min(a.shape[0], p['y0'] + p['h'] + pad), min(a.shape[1], p['x0'] + p['w'] + pad)
    crop = rgba[y0:y1, x0:x1].copy()
    own = ndi.binary_dilation(lab[y0:y1, x0:x1] == p['label'], iterations=3)
    crop[..., 3] = (crop[..., 3] * own).astype(np.uint8)
    name = f'{prefix}_{k}.png'
    Image.fromarray(crop, 'RGBA').save(os.path.join(out, name))
    meta.append({'n': k, 'file': name, 'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0)})
    dr.rectangle([x0, y0, x1, y1], outline=(255, 0, 0), width=3)
    dr.text((x0 + 6, y0 + 4), str(k), fill=(255, 0, 0))
json.dump(meta, open(os.path.join(out, f'{prefix}.json'), 'w'), indent=1)
dbg.save(os.path.join(out, f'{prefix}_debug.jpg'), quality=80)
print(prefix, len(meta), 'parts')
