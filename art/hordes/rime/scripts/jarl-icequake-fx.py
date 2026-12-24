#!/usr/bin/env python3
"""The Icequake's ice and cold light, timed to his slam, and the playing sample. Repo root, after jarl-icequake.py.
 frames/rimejarl/icequake-ice/ : the crack of ice, 22 frames (256x128, its left end at 26,118 = the near forefoot's toe at 160,249 of the body's canvas)
 frames/rimejarl/icequake-glow/: the light on the ground, laid UNDER the figure (384x64); one a step
 frames/rimejarl/icequake-rim/ : the light on his fur and tusks, laid OVER body frame n (256x256)
 jarl/icequake-timing.json     : the steps: body frame, ice frame, light strength, ms."""
import glob, json, os, sys
import numpy as np
from PIL import Image
J = "art/hordes/rime/frames/rimejarl/"; ls = lambda d: [Image.open(p).convert("RGBA") for p in sorted(glob.glob(J + d + "/frame_*.png"))]
def solid(i):
    a = np.array(i); a[a[:, :, 3] < 128] = 0; a[a[:, :, 3] > 0, 3] = 255; return Image.fromarray(a)
ice = [solid(i) for i in ls("orig/icequake-ice-up")[:8] + ls("orig/icequake-ice-down")[1:]]        # 8 rising (0-7), 12 going (8-19)
body = ls("icequake/south-east")
# body, ice, light 0-3, ms
STEPS = [(0,None,0,90),(1,None,0,100),(2,None,0,90),(3,None,0,90),(4,None,0,90),(5,None,0,90),(6,None,0,110),(7,None,0,110),(8,None,0,110),(9,None,0,120),(10,None,0,90),(11,None,0,50),
 (12,0,3,60),(12,1,3,60),(12,2,3,60),(13,3,3,60),(13,4,3,60),(14,5,3,60),(14,6,2,70),(15,7,2,110),(16,7,2,110),(17,7,1,110),(17,8,1,80),(18,9,1,80),(18,10,1,80),(19,11,1,80),(19,12,0,80)] + [(0,k,0,80) for k in range(13,20)]
C = [(24, 74, 120), (75, 147, 196), (134, 201, 230), (214, 243, 251)]; BAY = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16
SHIFT = {17: 1, 18: 4, 19: 12, 0: 21}      # after the slam: how far forward the figure is drawn, so the planted far hind foot does not slide back (0 = the still he ends on)
OX, OY = 134, 131           # where the ice's canvas lies on the body's
for d in ("icequake-ice", "icequake-glow", "icequake-rim"):
    os.makedirs(J + d, exist_ok=True)
    for p in glob.glob(J + d + "/*.png"): os.remove(p)
for k, i in enumerate(ice): i.save(f"{J}icequake-ice/frame_{k:03d}.png")
def glow(ic, s):            # a stepped, dithered pool of light round the ice's foot
    a = np.array(ic)[:, :, 3] > 0; xs = np.where(a[90:].any(0))[0]; x0, x1 = xs.min() + 40, xs.max() + 40; cx, w = (x0 + x1) / 2, (x1 - x0) / 2 + 26; h = 20 + 3 * s
    yy, xx = np.mgrid[0:64, 0:384]; d = 1 - np.sqrt(((xx - cx) / w) ** 2 + ((yy - 34) / h) ** 2); o = np.zeros((64, 384, 4), np.uint8); v = d * 3.2 + BAY[yy % 4, xx % 4] - .5
    for lv, (c, al) in enumerate(((C[1], 60), (C[2], 95), (C[3], 130))): o[v > lv + .25] = (*c, al * (s + 1) // 4)
    return Image.fromarray(o)
def rim(b, ic, s):          # edges of the figure that look at the ice (down and to the right) catch the cold light, fading with distance
    a = np.array(b); on = a[:, :, 3] > 0; H, W = on.shape; sh = lambda dx, dy: np.pad(on, 3)[3 + dy:3 + dy + H, 3 + dx:3 + dx + W]
    edge = on & ~(sh(2, 0) & sh(1, 1) & sh(0, 2)); lum = a[:, :, :3].mean(2); face = on & (lum > 96)
    yy, xx = np.mgrid[0:H, 0:W]; i = np.array(ic)[:, :, 3] > 0; ys, xs = np.where(i); top = xs[ys.argmin()] + OX; d = np.hypot(xx - min(top, 235), (yy - 235) * .8); f = np.clip(1 - d / (75 + 30 * s), 0, 1)
    o = np.zeros_like(a); v = f + (BAY[yy % 4, xx % 4] - .5) * .25
    o[edge & (v > .12)] = (*C[1], 200); o[edge & (v > .4)] = (*C[2], 230); m = face & ~edge & (v > .42) & (lum > 120); o[m] = (*C[2], 110)
    return Image.fromarray(o)
T = []
for n, (b, i, s, ms) in enumerate(STEPS):
    if s: glow(ice[i], s).save(f"{J}icequake-glow/step_{n:02d}.png"); rim(body[b], ice[i], s).save(f"{J}icequake-rim/step_{n:02d}.png")
    T.append({"body": b, "ice": i, "light": s, "ms": ms, "shift": SHIFT.get(b, 0) if n > 12 else 0})
json.dump({"iceAt": [OX, OY], "glowAt": [OX - 40, OY + 118 - 34], "hit": 12, "steps": T}, open("art/hordes/rime/jarl/icequake-timing.json", "w"))
walk = ls("walk/south-east"); W = 560
def ground():
    g = np.full((280, W, 3), (226, 235, 243), np.uint8); g[232:276] = (187, 178, 172); rng = np.random.default_rng(3)
    for _ in range(340): y, x = rng.integers(0, 279), rng.integers(0, W - 2); g[y, x:x + 2] = g[y, x] - np.uint8(10)
    return Image.fromarray(g).convert("RGBA")
G = ground(); fr = []; ms_ = []
def put(draw, ms, sk=(0, 0)):
    L = Image.new("RGBA", G.size); draw(L); M = Image.new("RGBA", G.size); M.paste(L, sk); o = G.copy(); o.alpha_composite(M); fr.append(o.convert("RGB")); ms_.append(ms)
X = 70; STEP = 75 / 16      # he walks in, stamps, walks on: the stand on the 240 canvas sits at (+12,-38) from its place on the 256 one
for k in range(8, 16): put(lambda L: L.alpha_composite(walk[k], (int(X + 12 - (16 - k) * STEP), 12 - 0 + 38 - 0)) , 94)
for n, (b, i, s, ms) in enumerate(STEPS):
    if n >= len(STEPS) - 7: break
    def d(L):
        if s: L.alpha_composite(Image.open(f"{J}icequake-glow/step_{n:02d}.png"), (OX - 40 + X, OY + 118 - 34 + 12))
        L.alpha_composite(body[b], (X + T[n]["shift"], 12))
        if s: L.alpha_composite(Image.open(f"{J}icequake-rim/step_{n:02d}.png"), (X + T[n]["shift"], 12))
        if i is not None: L.alpha_composite(ice[i], (OX + X, OY + 12))
    put(d, ms, ((0, 3), (0, -2), (0, 2), (0, -1))[n - 12] if 12 <= n < 16 else (0, 0))
for k in range(16):
    def d(L):
        L.alpha_composite(walk[k], (int(X + 21 + 12 + k * STEP), 50))
        if 13 + k < 20: L.alpha_composite(ice[13 + k], (OX + X, OY + 12))
    put(d, 94)
if len(sys.argv) > 1:
    w = Image.new("RGB", (W * 5, 280 * 5))
    for k, n in enumerate(range(6, 6 + 50, 2)):
        if n < len(fr): w.paste(fr[n], (k % 5 * W, k // 5 * 280))
    w.save(sys.argv[1])
fr = [f.resize((W * 3 // 2, 420), 0) for f in fr]; fr[0].save("art/hordes/rime/jarl/icequake-playing.gif", save_all=True, append_images=fr[1:], duration=ms_, loop=0)
