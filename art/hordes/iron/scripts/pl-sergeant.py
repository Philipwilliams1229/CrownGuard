#!/usr/bin/env python3
"""pl-sergeant.py sheets | cells <take> <raw.png> | ...
The Knight-Sergeant's shield drawn by PixelLab (pixellab-redraw-brief.md). This script only cuts the sheets and masks that go
to PixelLab, pastes its pixels back through the mask, and cleans (see clean()). It draws nothing.
Masks: toward us the whole kite, from behind the whole shield round his arm, at the side only the red field (rim and outline there
were PixelLab's already). Work files go to frames/sergeant/pl/raw/.
"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl_shieldlib as L
HERE = os.path.dirname(os.path.abspath(__file__))
FR = os.path.normpath(os.path.join(HERE, "..", "frames", "sergeant"))
RAW = os.path.join(FR, "pl", "raw"); P7 = os.path.normpath(os.path.join(HERE, "..", "pass7"))
N = {"walk/south-east": 8, "walk/south": 8, "walk/north": 8, "attack/south-east": 12}


def hand():
    """the hand-drawing script's functions and tables, without its run and without its tower"""
    s = open(os.path.join(HERE, "sergeant-shield.py")).read().split("for v, n in CLIPS.items():")[0]
    g = {"__file__": os.path.join(HERE, "sergeant-shield.py"), "__name__": "x"}
    av, sys.argv = sys.argv, ["x"]; exec(s, g); sys.argv = av
    return g
H = hand()
def today(v, k): return Image.open(f"{FR}/{v}/frame_{k:03d}.png").convert("RGBA")
def old(v, k): return Image.open(f"{FR}/old-emblem/{v}/frame_{k:03d}.png").convert("RGBA")


def plain_side(v, k):
    keep = H["stamp"]; H["stamp"] = lambda *a: None
    im = old(v, k); H["side"](im, v.split("/")[0], k); H["stamp"] = keep
    return im


def mask(v, k):
    """the pixels PixelLab may draw, as a set"""
    m = set(); clip, view = v.split("/")
    if view == "south":
        dy = H["FRONT_DY"][k]
        for j, row in enumerate(H["KITE"]):
            for i, ch in enumerate(row):
                if ch != ".": m.add((49 + i, 29 + dy + j))
    elif view == "north":
        # whatever today's shield covers: re-run the hand script's own placing and keep what is not his arm
        a = today(v, k); px = a.load(); x0, t, b = H["BACK"][k]
        t2 = Image.new("RGBA", a.size)
        im = old(v, k); q = im.load(); before = im.copy().load()
        rec = set()
        rgba = H["rgba"]
        class Px:
            def __getitem__(s, p): return q[p]
            def __setitem__(s, p, c): rec.add((p, c[3])); q[p] = c
        class Im:
            def load(s): return Px()
        H["back"](Im(), k)
        m = {p for p, al in rec if al}
    else:
        im = plain_side(v, k); px = im.load()
        a, b, y0, y1, top = (H["WALK"] if clip == "walk" else H["ATTACK"])[k]
        red = H["red"]
        for y in range(y0, y1 + 1):
            for x in range(a, b + 1):
                if red(px[x, y]): m.add((x, y))
        t = today(v, k).load()
        m |= {(x, y) for x in range(a, b + 1) for y in range(top, top + 10) if t[x, y] != px[x, y]}
    return m


def grow(m, im):
    """one pixel out into the empty air round the shield"""
    px = im.load()
    return m | {(x + i, y + j) for x, y in m for i in (-1, 0, 1) for j in (-1, 0, 1) if not px[x + i, y + j][3]}


BOX = {"walk/south-east": (12, 13), "walk/south": (12, 12)}


def sheet1():
    s = Image.new("RGBA", (256, 256)); mk = Image.new("RGB", (256, 256), "black"); g = Image.new("RGBA", (256, 256))
    for n, v in enumerate(("walk/south", "walk/south-east")):
        ox, oy = BOX[v]
        for k in range(8):
            cx, cy = k % 4 * 64, (n * 2 + k // 4) * 64
            m = mask(v, k); t = today(v, k)
            im = t.copy() if n == 0 else plain_side(v, k)
            if n == 0:
                m = grow(m, t); q = im.load()
                for p in m: q[p] = (0, 0, 0, 0)
            s.paste(im.crop((ox, oy, ox + 64, oy + 64)), (cx, cy)); c = t.crop((ox, oy, ox + 64, oy + 64))
            g.paste(c, (cx, cy)); c.save(f"{RAW}/in_{v.split('/')[1]}_{k}.png")
            for x, y in m: mk.putpixel((x - ox + cx, y - oy + cy), (255, 255, 255))
    s.save(f"{RAW}/sheet1.png"); mk.save(f"{RAW}/sheet1-mask.png"); g.save(f"{RAW}/sheet1-today.png")


def sheet2():
    """from behind (8), then the attack's own shields, led by two settled side frames for the design"""
    for k in range(8): today("walk/north", k).crop((10, 11, 74, 75)).save(f"{RAW}/in_north_{k}.png")
    for k in range(12): today("attack/south-east", k).crop((20, 13, 84, 77)).save(f"{RAW}/in_attack_{k}.png")


def pal():
    return L.palette([today(v, k) for v, n in N.items() for k in range(n)])


# where each played frame's shield comes from: (raw file prefix, index, crop corner)
def source(take, v, k):
    """PixelLab's picture for this frame, and the board point of its corner"""
    if take == "t1":
        n = (0 if v == "walk/south" else 8) + k; s = Image.open(f"{RAW}/t1.png").convert("RGBA")
        return s.crop((n % 4 * 64, n // 4 * 64, n % 4 * 64 + 64, n // 4 * 64 + 64)), BOX[v]
    if v == "walk/south":      # one shield for all eight, bobbing with him (as today's): PixelLab's frame 3
        dy = H["FRONT_DY"]; return Image.open(f"{RAW}/t2_3.png").convert("RGBA"), (BOX[v][0], BOX[v][1] + dy[k] - dy[3])
    if v == "walk/south-east": return Image.open(f"{RAW}/t2_{8 + k}.png").convert("RGBA"), BOX[v]
    if v == "walk/north": return Image.open(f"{RAW}/t2b_{8 + k}.png").convert("RGBA"), (10, 11)
    # the attack: frames 4-10 carry one shield (today's do too), so PixelLab's frame 10, where all of it shows, is carried with it
    j = 10 if 4 <= k <= 10 else k; a, f = H["ATTACK"][k], H["ATTACK"][j]
    return Image.open(f"{RAW}/t2c_{4 + j}.png").convert("RGBA"), (20 + a[0] - f[0], 13 + a[2] - f[2])


def shield_pal():
    """the foe's own colours that belong on a shield: greys, blacks, the army's reds; no orange, no pink, no brown"""
    return [c for c in pal() if max(c) - min(c) < 16 or (c[1] < 25 and c[2] < 45)]


def no_straps(src):
    """behind: PixelLab's brown straps changed place every frame; they go back to its own near-black boards"""
    im = src.copy(); q = im.load()
    for x in range(64):
        for y in range(64):
            r, g, b, a = q[x, y]
            if a and r - b > 7 and r < 140: q[x, y] = (16, 14, 16, a)
    return im


def build(take, clips):
    P = shield_pal()
    for v in clips:
        a, b = [], []; os.makedirs(f"{FR}/pl/{take}/{v}", exist_ok=True)
        for k in range(N[v]):
            t = today(v, k); m = mask(v, k)
            if take == "t1" and v == "walk/south": m = grow(m, t)
            src, off = source(take, v, k)
            if v == "walk/north": src = no_straps(src)
            im, holes = L.paste(t, src, m, off, P, "clear" if take == "t1" else None)
            clean(take, v, k, im)
            L.check(t, im, m, P, f"{take} {v} {k}" + (f" holes {len(holes)}" if holes else ""))
            im.save(f"{FR}/pl/{take}/{v}/frame_{k:03d}.png"); a.append(t); b.append(im)
        L.strip(a, b, f"{P7}/sergeant-{take}-{v.replace('/', '-')}.png")


def clean(take, v, k, im): pass


if __name__ == "__main__":
    if sys.argv[1] == "sheets": sheet1()
    if sys.argv[1] == "sheet2": sheet2()
    if sys.argv[1] == "build": build(sys.argv[2], sys.argv[3:] or list(N))
