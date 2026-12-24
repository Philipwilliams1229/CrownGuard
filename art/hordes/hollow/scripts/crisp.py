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
 "ghast": [["0b0b1c"], ["e5deb9", "c6c28f", "a5a46e", "85845c", "6a6043", "474540"], ["a899ad", "776286", "4c3e5c", "252037"], ["9b8b8f", "7a6c74", "5a5059", "343141"], ["656a55", "50574b", "3f4540", "222428"]],
 "crypt": [["04050e", "0c0d16"], ["dfd4c0", "bfb097", "877d6c", "58534a", "343332", "1d1e24"], ["edb255", "b07a30", "7a5228", "4d2f16"], ["926275", "7d5064", "634153", "4c3743"], ["5d6b55", "4a5a50", "333e38", "222d29"]],
 "gravecaller": [["06091a"], ["5f7f86", "435c66", "293c48", "141b29"], ["546a4c", "34443d"], ["cc974b", "8f6031", "5f3d23", "2b1f1f"], ["5a3767", "3c244b", "1e1530"], ["d1c8b4", "948e87", "5c5b5b", "323237"]],
}
# stronger contrast (owner: "Make it crisper", the ghast): each tone above, in order, is PAINTED as this one instead
PAINT = {"crypt": {"0c0d16": "080914", "dfd4c0": "efe6d2", "bfb097": "c9bca2", "877d6c": "8b816f", "58534a": "544f49", "343332": "2f2e31", "1d1e24": "16171f",
  "b07a30": "b27a2c", "7a5228": "74491f", "4d2f16": "40260f", "926275": "8c5e71", "7d5064": "6b4457", "634153": "583949", "4c3743": "3f2a38", "5d6b55": "62735b", "4a5a50": "475a4d", "333e38": "2c3a33", "222d29": "1b2622"},
  "ghast": {"e5deb9": "dcd8b0", "c6c28f": "b5b584", "a5a46e": "888b5e", "85845c": "5f6545", "6a6043": "40452f", "474540": "26282a",
  "a899ad": "a08fac", "776286": "735c88", "4c3e5c": "453557", "252037": "211b33", "9b8b8f": "9c8796", "7a6c74": "6d5b70", "5a5059": "43374c", "343141": "262033",
  "656a55": "6c7656", "50574b": "4a5645", "3f4540": "2b3431", "222428": "14161f"}}
CALM = {"ghast": 1}   # the material whose broad surfaces (the belly) are averaged before they are cut into tones: big patches, no speckle
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def lab(c):
    c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116); return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def glow(c): r, g, b = c; return (min(g, b) - r > 45) or (min(r, g, b) > 236) or (min(r, g) - b > 68 and abs(r - g) < 40) or c == (0xd8, 0xd5, 0x98)   # teal light, pure glints, the yellow sores
def calm(a, on, flesh):   # a flesh pixel with flesh (or a sore) all round it, two deep: the median of its neighbourhood
    h, w = on.shape; o = a.copy(); fl = np.zeros((h, w), bool); sore = np.zeros((h, w), bool)
    for y, x in zip(*np.where(on)): c = tuple(int(v) for v in a[y, x, :3]); fl[y, x] = flesh(c); sore[y, x] = glow(c)
    L = a[..., :3] @ [.3, .59, .11]
    for y, x in zip(*np.where(fl)):
        b = (slice(max(0, y - 2), y + 3), slice(max(0, x - 2), x + 3)); n = fl[b] | sore[b]
        far = (slice(max(0, y - 4), y + 5), slice(max(0, x - 4), x + 5))   # (a head or a limb is too small to pass)
        if n.sum() < 23 or L[y, x] < 95 or (fl[far] | sore[far]).sum() < 62: continue
        k = np.argwhere(fl[b]); v = L[b][fl[b]]; q = k[np.argsort(v, kind="stable")[len(v) // 2]]; o[y, x, :3] = a[b][q[0], q[1], :3]
    return o
def run(foe, out):
    T = [(rgb(h), m) for m, r in enumerate(RAMPS[foe]) for h in r]; tl = lab([t[0] for t in T]); mat = {t: m for t, m in T}; memo = {}; paint = {rgb(k): rgb(v) for k, v in PAINT.get(foe, {}).items()}
    def snap(c):
        if c not in memo: memo[c] = c if glow(c) else T[int((((tl - lab(c)) * [1, 1.35, 1.35]) ** 2).sum(-1).argmin())][0]
        return memo[c]
    src = H / "frames" / foe / "soft"; clips = json.loads((H / "game" / f"{foe}.json").read_text())["clips"]; dirs = sorted({c["dir"] for c in clips.values()})
    for d in dirs:
        if foe == "crypt" and d.startswith("attack4"): continue   # (PixelLab's ram: cut to the finished palette already)
        if not (src / d).exists(): shutil.copytree(H / "frames" / foe / d, src / d)
        (out / d).mkdir(parents=True, exist_ok=True)
        for f in sorted((src / d).glob("frame_*.png")):
            im = Image.open(f).convert("RGBA"); a = np.array(im); on = a[..., 3] > 127; h, w = on.shape
            if foe in CALM: a = calm(a, on, lambda c: mat.get(snap(c)) == CALM[foe])
            g = {(x, y): snap(tuple(int(v) for v in a[y, x, :3])) for y in range(h) for x in range(w) if on[y, x]}
            for (x, y), c in list(g.items()):   # the pale heart of a sore
                if foe in CALM and mat.get(c) == CALM[foe] and sum(k not in mat and k is not None for k in (g.get((x + 1, y)), g.get((x - 1, y)), g.get((x, y + 1)), g.get((x, y - 1)))) > 2: g[x, y] = (0xf3, 0xef, 0x9e)
            for _ in range(3):   # lone pixels: none of the same tone beside them; they take the commonest touching tone of their own material
                n = dict(g)
                for (x, y), c in g.items():
                    if c not in mat or mat[c] == 0 or (foe in CALM and min(c) < 80): continue   # (eyes, nostrils, the mouth)
                    near = [g.get((x + i, y + j)) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
                    side = [g.get((x + 1, y)), g.get((x - 1, y)), g.get((x, y + 1)), g.get((x, y - 1))]
                    if c in side or near.count(c) > 1: continue
                    s = [k for k in side if k in mat and mat[k] == mat[c]]
                    if len(s) >= 2: n[x, y] = max(sorted(set(s)), key=s.count)
                g = n
            for (x, y), c in g.items(): a[y, x, :3] = paint.get(c, c)
            assert (np.array(im)[..., 3] == a[..., 3]).all(); Image.fromarray(a).save(out / d / f.name)
    if foe == "crypt": boss(src / "walk/north", out / "walk/north"); face(src / "walk/south-east", out / "walk/south-east", 25, 4, 36, 20); face(src / "walk/south", out / "walk/south", 18, 5, 32, 21)
    print(foe, len(dirs), "clips;", len(memo), "colours ->", len(set(memo.values())))
BOSS = ["..KKKKK..", ".KLLLLLK.", "KLWWLMMDK", "KLWLMMMDK", "KLLMMMMDK", "KLMMMMDDK", "KLMMMDDDK", ".KDDDDDK.", "..KKKKK.."]
def boss(src, out):   # the Crypt Warden's round back boss, too faint to survive the cut: one clean drawing, found in each frame by its old one
    C = dict(zip("KLWMD", map(rgb, ("2f2e31", "c9bca2", "efe6d2", "8b816f", "544f49")))); P = None
    for f in sorted(Path(src).glob("frame_*.png")):
        b = np.array(Image.open(f).convert("RGBA")).astype(int); ys, xs = np.where(b[..., 3] > 127)
        if P is None: px, py = xs.min() + 38, ys.min() + 20; P = b[py:py + 14, px:px + 13, :3]
        e, dx, dy = min((abs(b[py + j:py + j + 14, px + i:px + i + 13, :3] - P).mean(), i, j) for i in range(-9, 10) for j in range(-5, 6))
        o = Image.open(Path(out) / f.name); q = o.load()
        for j, r in enumerate(BOSS):
            for i, k in enumerate(r):
                if k != ".": q[int(px + dx + 2 + i), int(py + dy + 2 + j)] = C[k] + (255,)
        o.save(Path(out) / f.name); print("boss", f.name, round(e, 1), dx, dy)
def face(src, out, x0, y0, x1, y1):   # the Warden's skull keeps the pixels it was drawn with (teeth and sockets are too small for the cut)
    P = None
    for f in sorted(Path(src).glob("frame_*.png")):
        b = np.array(Image.open(f).convert("RGBA")).astype(int); ys, xs = np.where(b[..., 3] > 127)
        if P is None: px, py = xs.min() + x0, ys.min() + y0; P = b[py:py + y1 - y0, px:px + x1 - x0, :3]
        e, dx, dy = min((abs(b[py + j:py + j + P.shape[0], px + i:px + i + P.shape[1], :3] - P).mean(), i, j) for i in range(-12, 13) for j in range(-6, 7))
        o = np.array(Image.open(Path(out) / f.name)); w = (slice(py + dy + 4, py + dy + P.shape[0]), slice(px + dx, px + dx + P.shape[1]))
        o[w] = b[w]; Image.fromarray(o).save(Path(out) / f.name); print("face", f.name, round(e, 1), dx, dy)
SKULLS = [(99, 88, 107, 100), (99, 90, 107, 102), (99, 88, 107, 100), (96, 87, 104, 99), (97, 87, 106, 99), (96, 83, 106, 95), (100, 88, 109, 100), (98, 91, 106, 102),
  (96, 92, 104, 103), (110, 88, 119, 100), (137, 103, 146, 115), (137, 104, 146, 116), (137, 105, 146, 117), (107, 90, 115, 102), (99, 86, 107, 98), (99, 88, 107, 100)]
def skulls(src, out):   # the same for his attack, where the head moves too much to be found by matching: a box a frame
    for i, (x0, y0, x1, y1) in enumerate(SKULLS):
        n = f"frame_{i:03}.png"; o = Image.open(Path(out) / n); o.paste(Image.open(Path(src) / n).convert("RGBA").crop((x0, y0, x1, y1)), (x0, y0)); o.save(Path(out) / n)
q = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a)
for foe in [a for a in sys.argv[1:] if "=" not in a]: run(foe, Path(q["out"]) / foe if "out" in q else H / "frames" / foe)
