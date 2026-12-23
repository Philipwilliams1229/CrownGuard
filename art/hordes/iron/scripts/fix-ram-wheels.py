# fix-ram-wheels.py [frames_root] [out_dir] [R]
# The ram's roll (east): measured with ram-phase.py the AI's wheels turn the right way (clockwise)
# but unevenly: the paddles step 15.5, 13.3, 8, 15, 11, -2, 12.9, 16.3 degrees frame to frame (a stall,
# even a step back, between frames 5 and 6). No frame order mends it (frames 5 and 6 are the same angle).
# This replaces the inside of each wheel (paddles and hub, inside the iron tyre) in every frame with
# frame 0's own crisp wheel turned clockwise by an even 11.25 degrees a frame (two paddle spaces a
# loop, the AI's own speed, so the 8-frame loop closes exactly).
# Nearest-neighbour turn, so every pixel keeps one of frame 0's colours. Tyre, hull, bob untouched.
# Run scripts/fix-ram-attack.py again afterwards: the battering stroke is built from these frames.
import sys, os, math
from PIL import Image
root = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "frames")
SRC = os.path.join(root, "ram/orig_roll/east")   # the played frames as they were, copied there first
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, "ram/roll/east")
R = float(sys.argv[3]) if len(sys.argv) > 3 else 13.0
assert os.path.isdir(SRC), "first: cp -r ram/roll/east into ram/orig_roll/east"
os.makedirs(OUT, exist_ok=True)
CEN = [(52.0, 81.0), (88.0, 81.0), (122.0, 81.0)]       # hubs in frame 0 (ram-phase.py)
f0 = Image.open(f"{SRC}/frame_000.png").convert("RGBA"); p0 = f0.load()
for i in range(8):
    im = Image.open(f"{SRC}/frame_{i:03d}.png").convert("RGBA"); px = im.load()
    a = math.radians(11.25 * i)
    for cx, cy in CEN:
        for y in range(int(cy - R) - 1, int(cy + R) + 2):
            for x in range(int(cx - R) - 1, int(cx + R) + 2):
                dx, dy = x - cx, y - cy
                if dx * dx + dy * dy > R * R: continue
                # where this pixel was before the wheel turned clockwise by a (screen y runs down)
                sx = cx + dx * math.cos(a) + dy * math.sin(a); sy = cy - dx * math.sin(a) + dy * math.cos(a)
                px[x, y] = p0[round(sx), round(sy)]
    im.save(f"{OUT}/frame_{i:03d}.png")
print("ram: wheels re-turned evenly on 8 frames ->", OUT)
