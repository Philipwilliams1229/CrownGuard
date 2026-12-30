#!/usr/bin/env python3
"""What the game plays of ../frames: writes ../game/<who>.json for scripts/build-helpers.sh, and cuts the two stones the build crew
throws (frames/<who>/stone/, the anchor in the stone's middle) out of the drawings where each lies clear on the ground."""
import json, os
from PIL import Image
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ck = json.load(open(H + "/frames/clips.json"))
def stone(who, clip, i, box, wipe):
    v = ck[who][clip]; f = Image.open(f"{H}/frames/{who}/{clip}/frame_{i:02d}.png").convert("RGBA")
    x0, y0, x1, y1 = box; s = f.crop((x0 + v["ox"], y0 + v["oy"], x1 + v["ox"], y1 + v["oy"]))
    for x in range(s.width):
        for y in range(s.height):
            if wipe(x + x0, y + y0): s.putpixel((x, y), (0, 0, 0, 0))
    os.makedirs(f"{H}/frames/{who}/stone", exist_ok=True); s.save(f"{H}/frames/{who}/stone/frame_00.png")
    ck[who]["stone"] = dict(n=1, ms=1000, ox=s.width // 2, oy=s.height // 2)
stone("hod", "hand", 1, (7, -11, 28, 5), lambda x, y: x < 9 and y < -8)
stone("setter", "pick", 1, (9, -9, 24, 4), lambda x, y: x < 10 and y > -1 or x < 9)
os.makedirs(H + "/game", exist_ok=True)
for who, clips in ck.items():
    out = {c: dict(dir=c, ms=v["ms"], ox=v["ox"], oy=v["oy"]) for c, v in clips.items()}
    json.dump(dict(base=f"art/helpers/frames/{who}", note="The little helpers, PixelLab (tools/game.py writes this).", clips=out), open(f"{H}/game/{who}.json", "w"), indent=1)
