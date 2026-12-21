# fix-gryphon-windup.py [frames_root] [out_dir]
# The gryphon's thrust: PixelLab's wind-up (frames 2-4) rears the beast and draws it about a fifth
# smaller. Those three are dropped in the manifest, and the wind-up is made from frame 1 (lance
# raised, the beast at its true size) held back and up a little: frame_012 = frame 1 moved 4 px
# back and 2 px up. Manifest order: 0,1,12,5,6,7,8,9,10,11 (hit 4).
import sys, os
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "frames")
SRC = os.path.join(root, "gryphon/orig_attack/east")   # the played frames as they were, copied there first
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "gryphon/attack/east")
assert os.path.isdir(SRC), "first: cp -r gryphon/attack/east into gryphon/orig_attack/east"
os.makedirs(OUT, exist_ok=True)
DX, DY = -4, -2
im = Image.open(f"{SRC}/frame_001.png").convert("RGBA")
bb = im.getbbox(); assert bb[0] + DX >= 0 and bb[1] + DY >= 0, "would leave the canvas"
out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(im.crop(bb), (bb[0] + DX, bb[1] + DY))
out.save(f"{OUT}/frame_012.png")
print("gryphon: held-back wind-up written as frame_012 ->", OUT)
