# Shorten rider + loose wolf IN STEP: delete the same rows (through the wolf's straight lower legs),
# everything above slides down so the feet stay on the ground line. Usage: cut_rider.py rows out_suffix files...
import sys
from PIL import Image
rows = sorted(int(r) for r in sys.argv[1].split(","))
suf, out = sys.argv[2], sys.argv[3]
for f in sys.argv[4:]:
    im = Image.open(f).convert("RGBA"); W,H = im.size
    keep = [y for y in range(H) if y not in rows]
    new = Image.new("RGBA", (W,H), (0,0,0,0))
    for i,y in enumerate(keep):
        new.paste(im.crop((0,y,W,y+1)), (0, i+len(rows)))
    name = out + "/" + f.split("/")[-1].replace(".png", suf + ".png")
    new.save(name); print(name, new.split()[3].getbbox())
