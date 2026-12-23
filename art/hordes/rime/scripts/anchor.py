# Give each non-walk clip (attack, toll) the walk's anchor, moved by where its frame 0 best overlays a walk frame
# (alpha masks, every shift within 20 px), so a foe does not jump when it starts or stops a blow.
# Writes ox / oy into art/hordes/rime/game/<foe>.json. python3 anchor.py
import json, glob, numpy as np
from PIL import Image
R = "art/hordes/rime"
def masks(d): return [np.array(Image.open(p).convert("RGBA"))[:, :, 3] >= 128 for p in sorted(glob.glob(f"{d}/frame_*.png"))]
def feet(m):
    ys = np.where(m.any(1))[0]; gy = ys[-1]; xs = np.where(m[gy-2:gy+1].any(0))[0]
    sub = m[gy-2:gy+1]; c = np.argwhere(sub); return c[:, 1].mean() + 0.5, gy + 1
for f in (__import__("sys").argv[1:] or ["thrall","huscarl","berserker","rimeseer","skald","rimerider"]):
    mf = f"{R}/game/{f}.json"; M = json.load(open(mf)); base = M["base"]
    W = masks(f"{base}/{M['clips']['walk']['dir']}")
    ft = [feet(m) for m in W]; wox = sum(p[0] for p in ft) / len(ft); woy = max(p[1] for p in ft)
    for name, c in M["clips"].items():
        if name in ("walk", "front", "back") or "_" in name: continue
        A = masks(f"{base}/{c['dir']}")[0]
        best = (-1, 0, 0, 0)
        for wi, w in enumerate(W):
            H = max(A.shape[0], w.shape[0]) + 40; Wd = max(A.shape[1], w.shape[1]) + 40
            for dy in range(-20, 21):
                for dx in range(-20, 21):
                    # place walk at (20,20), attack at (20+dx,20+dy)
                    a = np.zeros((H, Wd), bool); b = np.zeros((H, Wd), bool)
                    a[20:20+w.shape[0], 20:20+w.shape[1]] = w
                    b[20+dy:20+dy+A.shape[0], 20+dx:20+dx+A.shape[1]] = A
                    s = (a & b).sum() / max(1, (a | b).sum())
                    if s > best[0]: best = (s, dx, dy, wi)
        s, dx, dy, wi = best
        c["ox"] = round(float(wox - dx), 2); c["oy"] = int(woy - dy)
        print(f, name, f"iou {s:.2f} shift {dx},{dy} vs walk {wi} -> ox {c['ox']} oy {c['oy']}")
    json.dump(M, open(mf, "w"), indent=1)

# a cast seen from the front / behind (<clip>_front, <clip>_back) is on that view's walk canvas: it takes the walk's anchor
for f in (__import__("sys").argv[1:] or ["rimeseer", "skald"]):
    mf = f"{R}/game/{f}.json"; M = json.load(open(mf)); base = M["base"]
    for name, c in M["clips"].items():
        v = name.rsplit("_", 1)[-1]
        if "_" not in name: continue
        W = masks(f"{base}/{M['clips'][v]['dir']}")
        c["ox"] = round(float(np.mean([np.where(m)[1].mean() + 0.5 for m in W])), 2); c["oy"] = int(max(feet(m)[1] for m in W))
        print(f, name, "->", c["ox"], c["oy"])
    json.dump(M, open(mf, "w"), indent=1)
