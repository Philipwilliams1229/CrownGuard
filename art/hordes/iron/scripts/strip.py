# strip.py out.png zoom dir1 [dir2 ...]: each dir's frame_*.png side by side on grass, one row a dir, enlarged.
import sys, glob
from PIL import Image
out, z, dirs = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
rows = [[Image.open(f).convert("RGBA") for f in sorted(glob.glob(d + "/frame_*.png"))] for d in dirs]
cw = max(f.width for r in rows for f in r); ch = max(f.height for r in rows for f in r)
n = max(len(r) for r in rows)
sheet = Image.new("RGBA", (cw * n * z, ch * len(rows) * z), (130, 178, 86, 255))
for j, r in enumerate(rows):
    for i, f in enumerate(r):
        bg = Image.new("RGBA", (cw, ch), (130, 178, 86, 255) if (i + j) % 2 == 0 else (122, 170, 80, 255))
        bg.alpha_composite(f, ((cw - f.width) // 2, ch - f.height))
        sheet.paste(bg.resize((cw * z, ch * z), Image.NEAREST), (i * cw * z, j * ch * z))
sheet.save(out)
print(out, sheet.size, [len(r) for r in rows])
