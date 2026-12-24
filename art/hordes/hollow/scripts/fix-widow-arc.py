#!/usr/bin/env python3
"""PixelLab painted a magenta and white swoosh into the Keening Widow's claw (frames 7 to 9): the game draws its own effects.
Every magenta, bright purple and pure white pixel goes, then loose specks. Originals kept in frames/widow/orig/."""
from pathlib import Path
import shutil
from PIL import Image
H = Path(__file__).resolve().parents[1] / "frames/widow"
for k in (7, 8, 9):
    p = H / f"attack/south-east/frame_{k:03d}.png"; o = H / f"orig/attack/south-east/{p.name}"
    if not o.exists(): o.parent.mkdir(parents=True, exist_ok=True); shutil.copy(p, o)
    im = Image.open(o).convert("RGBA"); px = im.load(); n = 0
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and ((min(r, g, b) > 240) or (b > 135 and b - g > 60 and r - g > 40)): px[x, y] = (0, 0, 0, 0); n += 1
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
