#!/usr/bin/env python3
"""wraith-r2-2b-fix -> -nails: the three dark claw tips become pale bone nails, outlined (owner: "add some white
too it maybe for the nails"). Run after fix-wraith-2b.py."""
from PIL import Image
R = "/home/user/CrownGuard/art/hordes/hollow/pass1"
im = Image.open(f"{R}/wraith-r2-2b-fix.png").convert("RGBA"); P = im.load()
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
W, M, O = hx("#f2eee4"), hx("#bdb7aa"), hx("#0c0d1c")
import sys
hook = len(sys.argv) > 1 and sys.argv[1] == "hook"
for x in (31, 33, 35):
    if hook:   # root under the finger, tip bent forward (to the right), outlined
        P[x, 21] = W; P[x + 1, 22] = M; P[x, 22] = O; P[x + 1, 23] = O; P[x + 2, 22] = O
    else:      # straight: root, tip, outline under it
        P[x, 21] = W; P[x, 22] = M; P[x, 23] = O
if not hook:
    for x, y in ((32, 22), (34, 22), (34, 23), (36, 22), (36, 21)): P[x, y] = O
else:
    P[36, 21] = O
im.save(f"{R}/wraith-r2-2b-nails{'-hook' if hook else ''}.png"); print("ok", "hook" if hook else "straight")
