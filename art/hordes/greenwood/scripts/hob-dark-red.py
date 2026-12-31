# The Warchief's red cloth a step darker (owner, 2026-12-30: "darken the warchiefs red a bit cause it's too vibrant"): his bright reds
# swapped one for one by a fixed table on every finished frame, nothing redrawn. Safe to run twice; run it again after
# casts-build.py or any new frame, then scripts/build-greenwood-horde.sh.
import glob, os
from PIL import Image
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TABLE = {"d64c38": "a84034", "d2292f": "9e2a2c", "be181f": "8a2025", "b0252d": "822428", "a4111d": "731821", "8e1f29": "651c24", "760720": "54101f", "52061a": "3d0b19"}
T = {tuple(bytes.fromhex(a)): tuple(bytes.fromhex(b)) for a, b in TABLE.items()}
n = 0
for f in sorted(glob.glob(f"{HERE}/frames/hobgoblin-big/**/*.png", recursive=True)):
    im = Image.open(f).convert("RGBA"); p = im.load(); k = 0
    for y in range(im.height):
        for x in range(im.width):
            c = p[x, y]; d = T.get(c[:3])
            if d and c[3]: p[x, y] = (*d, c[3]); k += 1
    if k: im.save(f); n += 1
print(n, "frames darkened")

# NOTE: hob-spear.py runs last (it reads redo/warchief-spear/banner/).
