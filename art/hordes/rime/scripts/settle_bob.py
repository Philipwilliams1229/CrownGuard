# settle_bob.py <dir> <dy0,dy1,...>: move each frame down by its dy (px) to soften the generator's hop in a run loop
# (applied identically to the rider's and the loose wolf's frames so the pair stays one drawing).
import sys, glob
from PIL import Image
d, dys = sys.argv[1], [int(v) for v in sys.argv[2].split(",")]
for f, dy in zip(sorted(glob.glob(d + "/frame_*.png")), dys):
    if dy == 0: continue
    im = Image.open(f).convert("RGBA"); out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(im, (0, dy)); out.save(f)
