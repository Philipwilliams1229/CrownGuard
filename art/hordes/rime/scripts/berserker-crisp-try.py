#!/usr/bin/env python3
"""A TRY, not wired in: the berserker's side stills redrawn crisp by PixelLab (crisp-try/raw_*.png), every colour on one of a few hard tones
of its material, lone pixels taken in, the raging one with his red eyes and smoke.   (repo root) python3 art/hordes/rime/scripts/berserker-crisp-try.py"""
import colorsys, re
import numpy as np
from PIL import Image
D = "art/hordes/rime/frames/berserker/crisp-try/"
hx = lambda s: [tuple(int(t[i:i + 2], 16) for i in (0, 2, 4)) for t in s.split()]
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
RAMP = {"brown": hx("3b241c 6a4230 95603f c68b60 ecb385"), "steel": hx("4c4c54 7a7a80 b4b6bc f6f6f6"), "blue": hx("56718c 7f9fba"), "red": hx("7a1f16 c23a20 e2562c"),
        "bone": hx("b99a7c e9d3b2 fbf1dc"), "line": hx("16132a")}
def mat(c):
    h, s, v = colorsys.rgb_to_hsv(*[x / 255 for x in c]); h *= 360; l = lum(c)
    if l < 34: return "line"
    if 170 < h < 260 and s > .16: return "blue" if l > 70 else "line"
    if s < .14: return "steel"
    if (h < 15 or h > 345) and s > .7: return "red"
    if l > 195 and s < .34: return "bone"
    return "brown"
def clean(im):
    im = im.convert("RGBA"); p = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            if p[x, y][3] < 128: p[x, y] = (0, 0, 0, 0)
            else: c = p[x, y][:3]; p[x, y] = min(RAMP[mat(c)], key=lambda t: abs(lum(t) - lum(c))) + (255,)
    n4 = lambda x, y: [(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= x + i < W and 0 <= y + j < H]
    n8 = lambda x, y: [(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1) if (i or j) and 0 <= x + i < W and 0 <= y + j < H]
    for _ in range(2):   # a pixel with no like neighbour takes its commonest neighbour's colour
        q = im.copy().load()
        for y in range(H):
            for x in range(W):
                if not q[x, y][3]: continue
                if not any(q[k] == q[x, y] for k in n8(x, y)):
                    near = [q[k] for k in n4(x, y) if q[k][3]]
                    p[x, y] = max(near, key=near.count) if near else (0, 0, 0, 0)
    seen, best = set(), []   # only the figure: loose bits go
    for y in range(H):
        for x in range(W):
            if p[x, y][3] and (x, y) not in seen:
                st, b = [(x, y)], []; seen.add((x, y))
                while st:
                    k = st.pop(); b.append(k)
                    for m in n8(*k):
                        if p[m][3] and m not in seen: seen.add(m); st.append(m)
                if len(b) > len(best): best = b
    best = set(best)
    for y in range(H):
        for x in range(W):
            if (x, y) not in best: p[x, y] = (0, 0, 0, 0)
    q = im.copy().load()   # a closed dark outline
    for x, y in best:
        if len(n4(x, y)) < 4 or any(not q[k][3] for k in n4(x, y)): p[x, y] = RAMP["line"][0] + (255,) if lum(q[x, y]) < 150 or mat(q[x, y][:3]) == "brown" else q[x, y]
    return im
if __name__ == "__main__":
    src = open("art/hordes/rime/scripts/berserker-rage-eyes.py").read(); ns = {}
    exec(src[:src.index("def mass(")], ns)   # its smoke and eyes only
    pad = lambda im: (lambda o: (o.paste(im, (8, 16)), o)[1])(Image.new("RGBA", (112, 112)))
    def lift(im):   # the raging redraw came out darker and with a gap in the near axe: up to the calm one's tones, the gap filled with steel
        im = im.convert("RGBA"); p = im.load()
        for y in range(im.height):
            for x in range(im.width):
                c = p[x, y]
                if c[3] and mat(c[:3]) in ("brown", "blue"): p[x, y] = tuple(min(255, int(v * 1.1)) for v in c[:3]) + (255,)
        for x, y in ((29, 75), (30, 76), (30, 77), (30, 78), (29, 82), (29, 83), (29, 84)): p[x, y] = (246, 246, 246, 255)   # the near axe's edge
        for x in (73, 74, 75): p[x, 55] = (106, 66, 48, 255)   # the far axe's haft
        return im
    pad(clean(Image.open(D + "raw_calm.png"))).save(D + "crisp_calm.png")
    o = ns["draw"](pad(clean(lift(Image.open(D + "raw_rage.png")))), "south-east", 0); p = o.load()
    for y in range(o.height):   # then the mask up to the calm one's bone
        for x in range(o.width):
            if p[x, y][:3] == RAMP["bone"][1]: p[x, y] = RAMP["bone"][2] + (255,)
    o.save(D + "crisp_rage.png")
