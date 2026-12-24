#!/usr/bin/env python3
"""The Crypt Warden's hand by the hammer's head, flipped over to hold from underneath (owner, 2026-12-24: "You kinda broke his arm. It
could really be what it was before, just flip the hand drawing over"). Replaces warden-grip.py, whose new forearm was turned down.
Reads frames/crypt/oldgrip/walk/<view> (the walks as they were), writes frames/crypt/soft/walk/<view>; then run crisp.py crypt.
ONLY the fist changes: the same fist, same size and place, fingertips on top, the back of the hand below; arm, cuff and shaft stay."""
from pathlib import Path
import numpy as np
from PIL import Image
F = Path(__file__).resolve().parents[1] / "frames/crypt"
PAL = {'#': '04050e', 'a': '0c0d16', 'b': '1d1e24', 'e': '2d2c2c', 'h': '3b3936', 'l': '4c4842', 's': '635d51', 'y': '787060', 'D': '968a78', 'H': 'b0a28a', 'K': 'cebea3', 'N': 'dfd4c0', 'P': 'fef0d3'}
PAL = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, v in PAL.items()}
# x, y of the stamp on frame 0; '.' leaves the picture alone
SIDE = (99, 84, """
ahDaDs#
lDKaKHay#
hDHaHDalsa
#yDaDyaslb
.bDHHDyshb
.esDDyslha
.alssllhea
..hheeb#""")
FRONT = (95, 89, """
asHaKHayh
sKP#PN#Dh
yKN#KK#s#
sDH#Dyala
lyDDyslha
blsslheb#""")
def find(b, P, x, y):   # how far the old fist (with its cuff and the shaft) has moved from frame 0
    h, w = P.shape[:2]
    return min((abs(b[y + j:y + j + h, x + i:x + i + w] - P).mean(), i, j) for i in range(-9, 10) for j in range(-7, 8))
for v, box in (("south-east", (98, 82, 109, 93)), ("south", (94, 85, 104, 96)), ("north", (67, 82, 78, 91))):
    out = F / "soft/walk" / v; P = None
    for f in sorted((F / "oldgrip/walk" / v).glob("frame_*.png")):
        im = Image.open(f).convert("RGBA"); a = np.array(im).astype(int)
        if P is None: P = a[box[1]:box[3], box[0]:box[2]]
        e, dx, dy = find(a, P, box[0], box[1])
        if v == "north":   # small and dark from behind: its rows simply turned over
            r = (slice(85 + dy, 90 + dy), slice(68 + dx, 75 + dx)); a[r] = a[r][::-1].copy(); o = Image.fromarray(a.astype("uint8"))
        else:
            o = im; q = o.load(); sx, sy, rows = SIDE if v == "south-east" else FRONT
            for j, row in enumerate(rows.strip("\n").split("\n")):
                for i, c in enumerate(row):
                    if c != "." and q[sx + dx + i, sy + dy + j][3]: q[sx + dx + i, sy + dy + j] = PAL[c]
        o.save(out / f.name); print(v, f.name, round(e, 1), dx, dy)
