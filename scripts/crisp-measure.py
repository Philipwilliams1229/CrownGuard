#!/usr/bin/env python3
"""How crisp is a foe? (owner, 2026-12-24: the huscarl "looks like he's part of a different game next to aldric")
The share of colour steps between touching pixels that are SOFT (under 14 of brightness apart), in per cent, worst clip last.
Aldric 16, the thrall 16, the crisp orc / troll / frost giant 9 / 12 / 19: aim for 12-20 on every clip of every big foe.

    python3 scripts/crisp-measure.py name=<frames dir> [name=<dir> ...]     (each dir of PNGs is one clip)
    python3 scripts/crisp-measure.py game=art/hordes/rime/game/huscarl.json [...]   (every clip of a game json)
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
def soft(p):
    a = np.asarray(Image.open(p).convert("RGBA")).astype(int); on = a[..., 3] > 200; L = a[..., :3] @ np.array([.3, .59, .11]); s = c = 0
    for ax in (0, 1):
        A, B = (slice(None, -1), slice(None)) if ax == 0 else (slice(None), slice(None, -1)), (slice(1, None), slice(None)) if ax == 0 else (slice(None), slice(1, None))
        m = on[A] & on[B] & (a[A][..., :3] != a[B][..., :3]).any(-1); c += m.sum(); s += (m & (abs(L[A] - L[B]) < 14)).sum()
    ys = np.where(on.any(1))[0]; return 100 * s / max(1, c), (ys[-1] - ys[0] + 1 if len(ys) else 0)
def clip(d):
    f = sorted(Path(d).glob("*.png")); r = [soft(x) for x in f[::max(1, len(f) // 4)]]; return round(sum(x[0] for x in r) / len(r)), max(x[1] for x in r)
def clips(arg):
    k, v = arg.split("=", 1)
    if k != "game": return k, {"clip": v}
    p = Path(v); j = json.loads(p.read_text()); root = p.resolve().parents[4]
    return p.stem, {c: root / j["base"] / w["dir"] for c, w in j["clips"].items()}
if __name__ == "__main__":
    for a in sys.argv[1:]:
        n, cs = clips(a); r = {c: clip(d) for c, d in cs.items() if list(Path(d).glob("*.png"))}
        if r: print(f"{n:16s} {max(v[1] for v in r.values()):4d} px  mean {round(sum(v[0] for v in r.values()) / len(r)):3d}   " + "  ".join(f"{c} {v[0]}" for c, v in r.items()))
