#!/usr/bin/env python3
"""One finish for every foe (owner, 2026-12-24: "make it crispier like the other big foes"; the animations kept intact).
The approved frames, every clip: each material's ramp of blended in-betweens is snapped to 3-5 hard tones, one fixed table for the whole
foe, so a tone never changes from frame to frame; then lone pixels of a tone inside their own material join the tone round them.
The silhouette is never touched (checked), glow colours (flame, eyes, lantern) stay as they are.
    python3 art/hordes/hollow/scripts/crisp.py amalgam|ghast|gravecaller [out=<dir>]
Reads frames/<foe>/soft/<clip>/<dir> (the frames as they were; copied there on the first run), writes frames/<foe>/<clip>/<dir>."""
import json, shutil, sys
from pathlib import Path
import numpy as np
from PIL import Image
H = Path(__file__).resolve().parents[1]
RAMPS = {
 "amalgam": [["121324"], ["ead2bf", "caa99c", "a28087", "79596b", "553b5b", "3a294a"], ["93a0a7", "72808b", "515a6b", "393f53", "242639"], ["a69a68", "7e7651", "5b5447", "403c40"], ["b87d49", "935c39", "6b3e2f", "4a2a29"], ["291f2a"]],
 "ghast": [["0b0b1c"], ["e5deb9", "c6c28f", "a5a46e", "85845c", "646050", "474540"], ["a899ad", "776286", "4c3e5c", "252037"], ["9b8b8f", "7a6c74", "5a5059", "343141"], ["6b7056", "4f574b", "363d3c", "222428"]],
 "gravecaller": [["06091a"], ["5f7f86", "435c66", "293c48", "141b29"], ["546a4c", "34443d"], ["cc974b", "8f6031", "5f3d23", "2b1f1f"], ["5a3767", "3c244b", "1e1530"], ["d1c8b4", "948e87", "5c5b5b", "323237"]],
}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def glow(c): r, g, b = c; return (min(g, b) - r > 45) or (min(r, g, b) > 236) or (min(r, g) - b > 68 and abs(r - g) < 40) or c == (0xd8, 0xd5, 0x98)   # teal light, pure glints, the yellow sores
def run(foe, out):
    T = [(rgb(h), m) for m, r in enumerate(RAMPS[foe]) for h in r]; tl = lab([t[0] for t in T]); mat = {t: m for t, m in T}; memo = {}
    def snap(c):
        if c not in memo: memo[c] = c if glow(c) else T[int((((tl - lab(c)) * [1, 1.35, 1.35]) ** 2).sum(-1).argmin())][0]
        return memo[c]
    src = H / "frames" / foe / "soft"; clips = json.loads((H / "game" / f"{foe}.json").read_text())["clips"]; dirs = sorted({c["dir"] for c in clips.values()})
    for d in dirs:
        if not (src / d).exists(): shutil.copytree(H / "frames" / foe / d, src / d)
        (out / d).mkdir(parents=True, exist_ok=True)
        for f in sorted((src / d).glob("frame_*.png")):
            im = Image.open(f).convert("RGBA"); a = np.array(im); on = a[..., 3] > 127; h, w = on.shape
            g = {(x, y): snap(tuple(int(v) for v in a[y, x, :3])) for y in range(h) for x in range(w) if on[y, x]}
            for _ in range(3):   # lone pixels: none of the same tone beside them; they take the commonest touching tone of their own material
                n = dict(g)
                for (x, y), c in g.items():
                    if c not in mat or mat[c] == 0: continue
                    near = [g.get((x + i, y + j)) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
                    side = [g.get((x + 1, y)), g.get((x - 1, y)), g.get((x, y + 1)), g.get((x, y - 1))]
                    if c in side or near.count(c) > 1: continue
                    s = [k for k in side if k in mat and mat[k] == mat[c]]
                    if len(s) >= 2: n[x, y] = max(sorted(set(s)), key=s.count)
                g = n
            for (x, y), c in g.items(): a[y, x, :3] = c
            assert (np.array(im)[..., 3] == a[..., 3]).all(); Image.fromarray(a).save(out / d / f.name)
    print(foe, len(dirs), "clips;", len(memo), "colours ->", len(set(memo.values())))
q = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
for foe in [a for a in sys.argv[1:] if "=" not in a]: run(foe, Path(q["out"]) / foe if "out" in q else H / "frames" / foe)
