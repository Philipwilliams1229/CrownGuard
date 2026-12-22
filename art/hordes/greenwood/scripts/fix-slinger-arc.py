#!/usr/bin/env python3
"""PixelLab painted a white swoosh into the slinger's throw (frames 6 and 7): the game draws its own. Every near-white
connected piece is erased (his own light pixels are greys and greens). Originals kept in frames/slinger/orig/."""
from pathlib import Path
import shutil
from PIL import Image
H = Path(__file__).resolve().parents[1] / "frames/slinger"
for k in (6, 7):
    p = H / f"attack/south-east/frame_{k:03d}.png"; o = H / f"orig/attack/south-east/{p.name}"
    if not o.exists(): o.parent.mkdir(parents=True, exist_ok=True); shutil.copy(p, o)
    im = Image.open(o).convert("RGBA"); px = im.load(); n = 0
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and min(r, g, b) > 200: px[x, y] = (0, 0, 0, 0); n += 1
    # then keep only the figure: loose specks of the swoosh's soft edge go too
    left = {(x, y) for y in range(im.height) for x in range(im.width) if px[x, y][3]}; best = set()
    while left:
        todo, piece = [left.pop()], set()
        while todo:
            x, y = todo.pop(); piece.add((x, y))
            for q in [(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]:
                if q in left: left.remove(q); todo.append(q)
        if len(piece) > len(best): best = piece
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][3] and (x, y) not in best: px[x, y] = (0, 0, 0, 0); n += 1
    im.save(p); print(p.name, n, "pixels")
