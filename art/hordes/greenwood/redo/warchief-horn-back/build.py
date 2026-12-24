#!/usr/bin/env python3
"""The Warchief's horn from BEHIND, drawn by PixelLab (owner, 2026-12-24: "have pixel lab do the drawing always"): two versions. A is IN THE GAME (owner, the same day): a/ copied to frames/hobgoblin-big/horn/north; before/ = the script-drawn trumpet it replaced.
    python3 art/hordes/greenwood/redo/warchief-horn-back/build.py
Every figure in raw/ is a whole PixelLab frame, laid as it came: only hard edges, loose specks and his own 78 tones here (ids: ids.json).
The planted banner is the walk's own PixelLab banner, held still. Writes a/ b/ (17 frames each) and the loops / sheet beside them."""
import glob, os
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + "/"; G = D + "../../"; NOW = D + "before/frame_%03d.png"
L = lambda p: np.asarray(Image.open(p).convert("RGBA")).copy()
F = L(NOW % 0); H, W = F.shape[:2]; Y, X = np.mgrid[:H, :W]
B = np.where(((F[..., 3] > 0) & (((Y < 67) & (X < 53) | (Y < 62) & (X < 57)) | (Y >= 67) & (X < 49) | (Y >= 129) & (X < 52)))[..., None], F, 0)
for y in range(95, 105): B[y] = 0; B[y, 45:49] = F[93, 45:49]
px = [a[a[..., 3] > 0][:, :3] for a in map(L, glob.glob(G + "frames/hobgoblin-big/walk/*/*.png"))]; pal = np.unique(np.concatenate(px), axis=0).astype(int)
def fix(n):
    a = L(D + "raw/" + n + ".png"); a[..., 3] = np.where(a[..., 3] >= 128, 255, 0); a[a[..., 3] == 0] = 0; m = a[..., 3] > 0
    a[m, :3] = pal[np.abs(a[m][:, None, :3].astype(int) - pal[None]).sum(-1).argmin(1)]; seen = np.zeros_like(m)
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        q = [(y, x)]; seen[y, x] = True
        for v, u in q:
            for j in (-1, 0, 1):
                for i in (-1, 0, 1):
                    r, s = v + j, u + i
                    if 0 <= r < H and 0 <= s < W and m[r, s] and not seen[r, s]: seen[r, s] = True; q.append((r, s))
        if len(q) < 60:
            for p in q: a[p] = 0
    im = Image.fromarray(B.copy()); im.alpha_composite(Image.fromarray(a)); return im
up = {"a": (2, 3, 4), "b": (1, 2, 3)}; V = {"now": [Image.open(NOW % i).convert("RGBA") for i in range(17)]}
for v, (p, q, r) in up.items():
    k = f"key-mouth-{v}"; l = [f"lift-{v}-{i}" for i in (p, q, r)]; b = [f"blow-{v}-{i}" for i in (2, 4, 6)]
    seq = ["key-empty-hand", "key-hip", "key-hip", *l, k, *b, k, l[2], l[1], l[0], "key-empty-hand"]
    V[v] = [Image.open(NOW % 0).convert("RGBA")] + [fix(n) for n in seq] + [Image.open(NOW % 16).convert("RGBA")]
    for i, f in enumerate(V[v]): f.save(D + f"{v}/frame_{i:03d}.png")
    print(v, len(V[v]), "soles", [int(np.nonzero(np.asarray(f)[120:, 55:, 3])[0].max() + 120) for f in V[v]])
Z = 4; box = (14, 38, 126, 150); bg = (122, 158, 86, 255); anim = []; bw, bh = box[2] - box[0], box[3] - box[1]
for i in range(17):
    s = Image.new("RGBA", (bw * 3, bh), bg)
    for n, v in enumerate(V): s.alpha_composite(V[v][i].crop(box), (bw * n, 0))
    anim.append(s.resize((s.width * Z, s.height * Z), 0).convert("RGB"))
anim[0].save(D + "now-a-b.webp", save_all=True, append_images=anim[1:], duration=100, loop=0, lossless=True)
pick = (1, 2, 4, 5, 6, 8, 10); s = Image.new("RGBA", (bw * len(pick), bh * 3), bg)
for n, v in enumerate(V):
    for c, i in enumerate(pick): s.alpha_composite(V[v][i].crop(box), (bw * c, bh * n))
s.resize((s.width * 3, s.height * 3), 0).convert("RGB").save(D + "now-a-b.png")
