#!/usr/bin/env python3
"""army.py: recolour a picture's reds and golds onto the ARMY's ramps (taken from pass1/levy-A.png, the owner's
"looks great" levy), keeping its shading: each figure's own red (gold) tones are ranked by brightness and mapped to
the same place on the levy's ramp. Tan cloth and leather are left alone (gold needs saturation >= GOLD_SAT).
  python3 army.py in.png out.png [red] [gold] [goldsat=0.5]"""
import sys, colorsys
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent.parent
args = sys.argv[3:]; kw = dict(a.split("=") for a in args if "=" in a)
DO = [a for a in args if "=" not in a] or ["red", "gold"]
GSAT = float(kw.get("goldsat", 0.5))

def kind(rgb):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in rgb])
    if (h < 0.035 or h > 0.94) and s > 0.4 and v > 0.18: return "red"
    if 0.05 < h < 0.16 and s > GSAT and v > 0.4: return "gold"
    return None
def lum(c): return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]
def ramp(img, k):
    cnt = {}
    for p in img.getdata():
        if p[3] >= 128 and kind(p[:3]) == k: cnt[p[:3]] = cnt.get(p[:3], 0) + 1
    return sorted(cnt, key=lum), cnt
lv = Image.open(HERE / "pass1/levy-A.png").convert("RGBA")
ARMY = {k: [c for c in ramp(lv, k)[0] if ramp(lv, k)[1][c] >= 4] for k in ("red", "gold")}
im = Image.open(sys.argv[1]).convert("RGBA")
px = im.load(); W, H = im.size
for k in DO:
    src, cnt = ramp(im, k)
    if not src: continue
    # quantile of each source tone (weighted by pixel count) -> same quantile on the army ramp
    tot = sum(cnt.values()); acc = 0; q = {}
    for c in src: q[c] = (acc + cnt[c] / 2) / tot; acc += cnt[c]
    dst = ARMY[k]
    m = {c: dst[min(len(dst) - 1, int(q[c] * len(dst)))] for c in src}
    for y in range(H):
        for x in range(W):
            p = px[x, y]
            if p[3] >= 128 and p[:3] in m: px[x, y] = m[p[:3]] + (p[3],)
im.save(sys.argv[2]); print(sys.argv[2], {k: len(ramp(Image.open(sys.argv[1]).convert('RGBA'), k)[0]) for k in DO})
