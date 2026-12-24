#!/usr/bin/env python3
"""pl-unseated.py crops | build <take>
The Unseated Knight's shield (the Knight-Sergeant's, smaller) drawn by PixelLab (pixellab-redraw-brief.md). Cuts the 64 px crops for
edit_animation, pastes PixelLab's pixels back through the mask (the pixels today's shield shows, never his body), snaps colours. Draws nothing.
"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pl_shieldlib as L
HERE = os.path.dirname(os.path.abspath(__file__))
FR = os.path.normpath(os.path.join(HERE, "..", "frames", "unseated"))
RAW = os.path.join(FR, "pl", "raw")
P7 = os.path.normpath(os.path.join(HERE, "..", "pass7"))
N = {"walk/south-east": 8, "walk/south": 8, "walk/north": 8, "attack/south-east": 10}
BOX = {"walk/south-east": (10, 8), "walk/south": (6, 8), "walk/north": (8, 8), "attack/south-east": (13, 8)}


def hand():
    s = open(os.path.join(HERE, "unseated-shield.py")).read().split("for v, n in CLIPS.items():\n    clip, view")[0]
    g = {"__file__": os.path.join(HERE, "unseated-shield.py"), "__name__": "x"}
    av, sys.argv = sys.argv, ["x"]; exec(s, g); sys.argv = av
    return g
H = hand()
def today(v, k): return Image.open(f"{FR}/{v}/frame_{k:03d}.png").convert("RGBA")


def mask(v, k):
    q = Image.open(f"{FR}/old-shield/{v}/frame_{k:03d}.png").convert("RGBA").load(); rec = {}
    class Px:
        def __getitem__(s, p): return q[p]
        def __setitem__(s, p, c): rec[p] = c[3]; q[p] = c
    class Im:
        def load(s): return Px()
    clip, view = v.split("/")
    if view == "south": H["front"](Im(), k)
    elif view == "north": H["back"](Im(), k)
    else: H["side"](Im(), clip, k)
    t = today(v, k).load()
    return {p for p, a in rec.items() if a and t[p][3]}


if __name__ == "__main__" and sys.argv[1] == "crops":
    for v, n in N.items():
        x, y = BOX[v]
        for k in range(n):
            c = today(v, k).crop((x, y, x + 64, y + 64)); nm = "attack" if "attack" in v else v[5:]
            c.save(f"{RAW}/in_{nm}_{k}.png")
            m = mask(v, k); bad = sum(1 for p in m if not (x <= p[0] < x + 64 and y <= p[1] < y + 64))
            print(v, k, len(m), bad)


def pal(): return L.palette([today(v, k) for v, n in N.items() for k in range(n)])


SE, AT, SO = "walk/south-east", "attack/south-east", "walk/south"
# take 3, kept to one drawing a shield width, as today's are: where PixelLab's frames of the same width differed by a pixel or two in the
# tower, its cleanest one is carried to the others, whole
CARRY = {(SO, k): (SO, 7) for k in range(8)}
CARRY.update({(SE, 0): (AT, 1), (SE, 1): (AT, 3), (AT, 0): (AT, 3), (AT, 2): (AT, 3),
              (SE, 2): (SE, 6), (AT, 7): (SE, 6), (AT, 8): (SE, 6), (AT, 9): (SE, 6)})


def spot(v, k):
    """the shield's own corner on the board"""
    if v == SO: return H["FRONT_X"][k], H["FRONT_TOP"][k]
    if v == AT and k in H["LUNGE"]: return H["LUNGE"][k][0], H["LUNGE"][k][2]
    a = (H["WALK"] if v == SE else H["ATTACK"])[k]; return a[0], a[2]


def source(take, v, k):
    if take == "t3" and (v, k) in CARRY:
        w = CARRY[v, k]; s, o = drawn(take, *w); a, b = spot(v, k), spot(*w)
        return s, (o[0] + a[0] - b[0], o[1] + a[1] - b[1])
    return drawn(take, v, k)


def drawn(take, v, k):
    r = lambda n: Image.open(f"{RAW}/{n}.png").convert("RGBA")
    if v == "walk/south": return r(f"{take}_{k}"), BOX[v]
    if v == "walk/south-east": return r(f"{take}_{8 + k}"), BOX[v]
    if v == "walk/north": return r(f"{take}b_{k}"), BOX[v]
    # attack frames 6 and 9 carry the shield of 5 and 8, unmoved
    return r(f"{take}b_{8 + {0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 5, 7: 6, 8: 7, 9: 7}[k]}"), BOX[v]


def shield_pal():
    """his own colours that belong on a shield: greys, blacks, the army's reds; no white, orange or brown"""
    return [c for c in pal() if (max(c) - min(c) < 14 and max(c) < 210) or (c[0] > 90 and c[1] < 32)]


def clean(take, v, k, im):
    """take 1 drew the steel rim out over the shield's black outline: that outline is today's again (closed line)"""
    if take != "t1": return
    m = mask(v, k); t = today(v, k).load(); q = im.load()
    for x, y in m:
        edge = any((x + i, y + j) not in m for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge and max(t[x, y][:3]) < 34: q[x, y] = t[x, y]


def build(take, clips):
    P = shield_pal(); print(P)
    for v in clips:
        a, b = [], []; os.makedirs(f"{FR}/pl/{take}/{v}", exist_ok=True)
        for k in range(N[v]):
            t = today(v, k); m = mask(v, k); src, off = source(take, v, k)
            im, holes = L.paste(t, src, m, off, P); clean(take, v, k, im)
            L.check(t, im, m, P, f"{take} {v} {k}" + (f" holes {len(holes)}" if holes else ""))
            im.save(f"{FR}/pl/{take}/{v}/frame_{k:03d}.png"); a.append(t); b.append(im)
        L.strip(a, b, f"{P7}/unseated-{take}-{v.replace('/', '-')}.png")


if __name__ == "__main__" and sys.argv[1] == "build": build(sys.argv[2], sys.argv[3:] or list(N))
