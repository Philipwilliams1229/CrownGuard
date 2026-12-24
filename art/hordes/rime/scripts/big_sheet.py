"""Side-by-side sheet of PNGs (trimmed, on one ground line, green bg), scaled by an integer.
Usage: python3 big_sheet.py out.png scale in1.png in2.png ..."""
import sys
from PIL import Image
out, k, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert("RGBA") for f in files]
ims = [im.crop(im.getbbox()) for im in ims]
gap = 6; W = sum(i.width for i in ims) + gap * (len(ims) + 1); H = max(i.height for i in ims) + 2 * gap
sh = Image.new("RGBA", (W, H), (130, 178, 86, 255)); x = gap
for im in ims:
    sh.alpha_composite(im, (x, H - gap - im.height)); x += im.width + gap
sh.resize((W * k, H * k), Image.NEAREST).save(out)
