#!/usr/bin/env python3
"""Both berserkers crisp, their moves untouched (owner, 2026-12-24: "I really love these animations though so try to keep them intact").
The approved smooth frames are kept in orig/smooth/{walk,attack,rage,attack-rage} and orig/rage-plain; every frame here is made from them by
crisp-frames.py (same silhouette, only the shading), and the red eyes and smoke are copied over pixel for pixel.   (repo root) python3 <this>"""
import glob, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
F = "art/hordes/rime/frames/berserker/"; S = F + "orig/smooth/"; T = F + "orig/rage-crisp/"; PLAY = [0, 2, 3, 4, 5, 7, 8, 9, 10, 11]
for c in ("walk", "attack", "rage", "attack-rage"):
    if not os.path.isdir(S + c): shutil.copytree(F + c, S + c)
run = lambda *a: subprocess.run([sys.executable, "art/hordes/rime/scripts/crisp-frames.py", *a], check=True)
load = lambda d: [np.array(Image.open(p).convert("RGBA")) for p in sorted(glob.glob(d + "/frame_*.png"))]
def over(plain, eyed, crisp, out):   # eyed = plain + eyes and smoke: lay just those on the crisp frame
    if eyed.shape != plain.shape: d = eyed.shape[0] - plain.shape[0]; plain, crisp = (np.pad(a, ((d, 0), (0, 0), (0, 0))) for a in (plain, crisp))
    m = (eyed != plain).any(2) & ((eyed[:, :, 3] > 0) | (plain[:, :, 3] > 0)); o = crisp.copy(); o[m] = eyed[m]; Image.fromarray(o).save(out)
    assert (o[:, :, 3] == eyed[:, :, 3]).all(); return int(m.sum())
for v in ("south-east", "south", "north"):
    run(S + "walk/" + v, F + "walk/" + v); run(F + "orig/rage-plain/" + v, T + v)
    P, E, C = load(F + "orig/rage-plain/" + v), load(S + "rage/" + v), load(T + v)
    print(v, "eyes and smoke, pixels a frame:", [over(P[i], E[i], C[i], f"{F}rage/{v}/frame_{i:03d}.png") for i in range(8)])
run(S + "attack/south-east", F + "attack/south-east", "once")
P, E, C = load(S + "attack/south-east"), load(S + "attack-rage/south-east"), load(F + "attack/south-east")
print("attack", [over(P[j], E[i], C[j], f"{F}attack-rage/south-east/frame_{i:03d}.png") for i, j in enumerate(PLAY)])
