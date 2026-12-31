# The front still: PixelLab's straight-on face (raw/front-face.png, its own crown came out clipped, then too tall) wearing the approved crown
# from the side still, pixel for pixel; the far eye lit like the near one.   python3 art/hordes/greenwood/ironhob/front.py
import os, numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)) + "/"
a = np.asarray(Image.open(H + "raw/front-face.png").convert("RGBA")).copy(); s = np.asarray(Image.open(H + "old-axe/pick/side.png").convert("RGBA"))
for y in range(41, 53):
    for x in range(56, 76):
        if y >= 51 and not 59 <= x <= 72: continue
        if s[y, x, 3]: a[y - 4, x - 1] = s[y, x]
a[53, 69] = a[53, 61]
Image.fromarray(a).save(H + "old-axe/pick/front.png")
