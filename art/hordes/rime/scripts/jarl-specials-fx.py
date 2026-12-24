#!/usr/bin/env python3
"""The Jarl's Whiteout, Horn of the Clans and Rimecleaver: layers, timing files and playing samples (repo root, after jarl-fill.py).
 frames/rimejarl/whiteout-snow/   snow blown from the trunk (256x128, the trunk's tip at 31,62): 0-3 bursting out, 4-11 a loop, 12-19 blowing away; whiteout-rim/ cold light on him
 frames/rimejarl/rimecleaver-axe/ the thrown axe, 8 frames of one turn (80x80, turning about 40,40); rimecleaver-frost/ a puff of its frost trail, 4 frames (48x48)
 jarl/<name>-timing.json          one entry a step: body frame, layer frames, where they go on the 256 canvas, ms.   Everything drawn is PixelLab's; the light is worked out here."""
import glob, json, os, sys
import numpy as np
from PIL import Image
J = "art/hordes/rime/frames/rimejarl/"; ls = lambda d: [Image.open(p).convert("RGBA") for p in sorted(glob.glob(J + d + "/frame_*.png"))]
def solid(i):
    a = np.array(i); a[a[:, :, 3] < 128] = 0; a[a[:, :, 3] > 0, 3] = 255; return Image.fromarray(a)
def save(d, fs, n="frame_{:03d}.png"):
    os.makedirs(J + d, exist_ok=True)
    for k, f in enumerate(fs): f.save(J + d + "/" + n.format(k))
C = [(75, 147, 196), (134, 201, 230), (214, 243, 251)]; BAY = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16
def rim(b, at, s):                      # cold light on the edges and faces turned to the blast, fading with distance
    a = np.array(b); on = a[:, :, 3] > 0; H, W = on.shape; P = np.pad(on, 3); sh = lambda dx, dy: P[3 + dy:3 + dy + H, 3 + dx:3 + dx + W]
    edge = on & ~(sh(2, 0) & sh(1, 1) & sh(1, -1)); lum = a[:, :, :3].mean(2); yy, xx = np.mgrid[0:H, 0:W]
    v = np.clip(1 - np.hypot(xx - at[0], yy - at[1]) / (60 + 30 * s), 0, 1) + (BAY[yy % 4, xx % 4] - .5) * .25; o = np.zeros_like(a)
    o[edge & (v > .12)] = (*C[0], 200); o[edge & (v > .4)] = (*C[1], 230); o[on & ~edge & (v > .5) & (lum > 120)] = (*C[1], 100); return Image.fromarray(o)
W0, X, STEP = 600, 70, 75 / 16; walk = ls("walk/south-east")
g = np.full((290, W0, 3), (150, 176, 194), np.uint8); g[242:286] = (164, 156, 152); rng = np.random.default_rng(3)
for _ in range(340): y, x = rng.integers(0, 289), rng.integers(0, W0 - 2); g[y, x:x + 2] = g[y, x] - np.uint8(9)
G = Image.fromarray(g).convert("RGBA"); Y = 22
def film(name, steps, sheet):           # he walks in, does it, walks on
    fr, ms = [], []
    def put(draw, t):
        o = G.copy(); draw(o); fr.append(o.convert("RGB")); ms.append(t)
    for k in range(8, 16): put(lambda o: o.alpha_composite(walk[k], (int(X + 12 - (16 - k) * STEP), Y + 38)), 94)
    for draw, t in steps: put(draw, t)
    for k in range(16): put(lambda o: o.alpha_composite(walk[k], (int(X + 12 + k * STEP), Y + 38)), 94)
    big = [f.resize((W0 * 3 // 2, 435), 0) for f in fr]; big[0].save(f"art/hordes/rime/jarl/{name}-playing.gif", save_all=True, append_images=big[1:], duration=ms, loop=0)
    if sheet:
        s = fr[8:-14]; w = Image.new("RGB", (W0 * 6, 290 * ((len(s) + 5) // 6)))
        for k, f in enumerate(s): w.paste(f, (k % 6 * W0, k // 6 * 290))
        w.resize((w.width * 2 // 3, w.height * 2 // 3), 0).save(sheet + name + ".png")
def note(name, d): json.dump(d, open(f"art/hordes/rime/jarl/{name}-timing.json", "w"))
over = lambda o, i, x, y: o.alpha_composite(i.crop((max(0, -x), max(0, -y), min(i.width, W0 - x), min(i.height, 290 - y))), (max(0, x), max(0, y)))
SH = sys.argv[1] if len(sys.argv) > 1 else None

# ---- WHITEOUT
body = ls("whiteout/south-east"); up = ls("orig/whiteout-snow-up"); loop = ls("orig/whiteout-snow-loop")[:8]; down = ls("orig/whiteout-snow-down")[1:]
def shifted(i): o = Image.new("RGBA", (284, 128)); o.paste(i, (28, 0)); return o
snow = [solid(i) for i in up[:4]] + [solid(shifted(i)) for i in loop] + [solid(i) for i in down]; snow = [(lambda o: (o.paste(i, (0, 0)), o)[1])(Image.new("RGBA", (284, 128))) for i in snow]
save("whiteout-snow", snow)
def tip(b):
    a = np.array(b)[130:225, 195:, 3] > 0; ys, xs = np.where(a); m = xs.max(); return int(m + 195), int(round(ys[xs >= m - 2].mean() + 130))
S = [(0,None,90),(1,None,100),(2,None,120),(3,None,130),(4,None,130),(3,None,120),(4,None,120),(5,None,60),(6,0,60),(6,1,60),(7,2,60),(7,3,60),(8,4,75),(8,5,75),(9,6,75),(9,7,75),(10,8,75),(10,9,75),(11,10,75),(11,11,75),(12,4,75),(12,5,75),(12,6,75),
     (13,12,80),(14,13,90),(15,14,90),(16,15,100),(16,16,90),(16,17,90)]; out = []; T = []; last = None; os.makedirs(J + "whiteout-rim", exist_ok=True)
for n, (b, s, t) in enumerate(S):
    if s is not None and s < 12 : last = tip(body[b])
    lit = s is not None and s < 14; r = rim(body[b], last, 3 if s < 12 else 1) if lit else None
    if lit: r.save(f"{J}whiteout-rim/step_{n:02d}.png")
    T.append({"body": b, "snow": s, "tip": last if s is not None else None, "rim": lit, "ms": t})
    def d(o, b=b, s=s, r=r, at=last):
        o.alpha_composite(body[b], (X, Y))
        if r: o.alpha_composite(r, (X, Y))
        if s is not None: over(o, snow[s], X + at[0] - 31, Y + at[1] - 62)
    out.append((d, t))
note("whiteout", {"snowTipAt": [31, 62], "cast": 8, "steps": T}); film("whiteout", out, SH)

# ---- THE HORN OF THE CLANS
body = ls("horn/south-east"); S = [(0,90),(1,90),(2,90),(3,90),(4,100),(5,90),(6,80),(7,90),(8,110),(9,60),(10,60),(11,90)] + [(12,80),(13,80),(14,80)] * 4 + [(15,90),(16,90),(17,90),(18,90),(19,90),(20,90),(21,90),(22,90),(23,90)]
note("horn", {"cast": 11, "steps": [{"body": b, "ms": t} for b, t in S]}); film("horn", [((lambda o, b=b: o.alpha_composite(body[b], (X, Y))), t) for b, t in S], SH)

# ---- RIMECLEAVER
body = ls("rimecleaver/south-east")
for k in (4, 13):                       # the axe in the air is its own layer
    a = np.array(body[k]); a[:120, 205:] = 0; body[k] = Image.fromarray(a); body[k].save(f"{J}rimecleaver/south-east/frame_{k:03d}.png")
axe = [solid(i) for i in ls("orig/rimecleaver-axe")]; save("rimecleaver-axe", axe)
puff = []
for i, bx in zip((3, 4, 5, 6), ((156, 76, 196, 110), (165, 76, 200, 110), (171, 82, 203, 110), (175, 82, 203, 110))):   # a cloud of the blizzard falling apart
    c = solid(ls("orig/whiteout-snow-down")[i]).crop(bx); q = c.getbbox(); c = c.crop(q); o = Image.new("RGBA", (48, 48)); o.paste(c, (24 - c.width // 2, 24 - c.height // 2)); puff.append(o)
save("rimecleaver-frost", puff)
HAND = (150, 98); S = [(0,90),(1,100),(2,130),(3,130),(2,60),(4,60)] + [(5,60),(6,60)] + [(k, 60) for k in (7,7,8,8,9,9,10,10,11,11,12,12,13)] + [(14,80),(14,70),(15,90),(16,100)]
OUT = [30, 82, 132, 178, 216, 246, 268, 280, 284, 278, 262, 238, 204, 160, 108, 50]; out = []; T = []; path = []
for n, (b, t) in enumerate(S):
    f = n - 5; at = None
    if 0 <= f < len(OUT): u = OUT[f] / 284; at = (HAND[0] + OUT[f], int(HAND[1] + (26 if f <= 8 else 8) * u * u)); path.append(at)
    T.append({"body": b, "axe": (f % 8) if at else None, "at": at, "ms": t})
    tr = [(path[f - j], j - 1) for j in range(1, 5) if 0 <= f - j < len(path)] if f >= 0 else []
    def d(o, b=b, f=f, at=at, tr=tr):
        o.alpha_composite(body[b], (X, Y))
        for (px, py), j in reversed(tr): over(o, puff[j], X + px - 24, Y + py - 24)
        if at: over(o, axe[f % 8], X + at[0] - 40, Y + at[1] - 40)
    out.append((d, t))
note("rimecleaver", {"hand": HAND, "throw": 5, "catch": 21, "steps": T}); film("rimecleaver", out, SH)
