# side.py out.png zoom a.png b.png ...: trimmed pictures side by side on grass, feet aligned, enlarged
import sys
from PIL import Image
out, z, fs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = []
for f in fs:
    im = Image.open(f).convert("RGBA"); ims.append(im.crop(im.getbbox()))
W = sum(i.width + 6 for i in ims) + 6; H = max(i.height for i in ims) + 6
s = Image.new("RGBA", (W, H), (130, 178, 86, 255)); x = 6
for i in ims: s.alpha_composite(i, (x, H - 3 - i.height)); x += i.width + 6
s.resize((W * z, H * z), Image.NEAREST).save(out); print(out, s.size)
