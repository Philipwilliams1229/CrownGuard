#!/usr/bin/env python3
"""Side-by-side sheet, feet aligned, on grass, 4x (and a 1x strip under it).
  python3 side.py out.png a.png b.png ..."""
import sys
from PIL import Image
out, paths = sys.argv[1], sys.argv[2:]
ims = []
for p in paths:
    im = Image.open(p).convert("RGBA"); bb = im.getbbox(); ims.append(im.crop(bb) if bb else im)
W = sum(i.width for i in ims) + 6 * len(ims) + 6; H = max(i.height for i in ims) + 6
c = Image.new("RGBA", (W, H), (127, 174, 85, 255)); x = 6
for i in ims: c.alpha_composite(i, (x, H - 3 - i.height)); x += i.width + 6
big = c.resize((W * 4, H * 4), Image.NEAREST)
sheet = Image.new("RGBA", (W * 4, H * 5 + 4), (40, 44, 56, 255)); sheet.paste(big, (0, 0)); sheet.paste(c, (0, H * 4 + 4))
sheet.save(out); print(out, [f"{i.width}x{i.height}" for i in ims])
