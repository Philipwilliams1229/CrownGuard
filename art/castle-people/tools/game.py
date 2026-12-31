#!/usr/bin/env python3
"""Which frames of ../frames the game plays, and where the feet stand: writes ../game/<name>.json for scripts/build-castle-people.sh.
An attack's order leaves out the frames that only wait; its blow (or loose, or cast) must land on the frame HIT names in the PLAYED order
(src/render/pix/newunits/castle.js and castlewall.js give the same numbers to the game)."""
import json, os
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = dict(
    guard=[0, 1, 2, 3, 4, 6, 7, 8, 9, 12, 13, 14, 15],            # lunge on 7
    plateguard=[0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 13, 14],       # chop on 6
    farmer=[0, 1, 3, 4, 5, 8, 10, 11, 12, 13, 14, 15],            # jab on 7
    yeoman=[0, 1, 2, 3, 4, 5, 6, 7, 10, 11, 12, 13],              # cut on 5
    levyknight=[0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 13],          # cut on 5
    levybow=[0, 1, 2, 3, 4, 5, 7, 8, 9, 12, 13, 14, 15],          # full draw 9, loose 10
    wallbow=[0, 1, 2, 3, 4, 5, 7, 8, 9, 12, 13, 14, 15],          # full draw 9, loose 10
    wallcross=[0, 1, 2, 3, 5, 7, 8, 10, 11, 12, 13, 14, 0],       # aim 6, loose 7 (15 has a stray mark by the helmet)
    court=list(range(13)),                                         # cast 5 (the old plain archmage in royal blue, mages2/build.py)
    archmage=list(range(14)))                                     # cast 5 (gold shoulders)
GROUND = {("guard", "back"): 59, ("yeoman", "back"): 59, ("levybow", "front"): 59}   # drawn a pixel higher than the side view
ck = json.load(open(H + "/frames/clips.json"))
os.makedirs(H + "/game", exist_ok=True)
for who, order in ORDER.items():
    out = {}
    for c, v in ck[who].items():
        out[c] = dict(dir=c, ms=v["ms"], ox=v["ox"], oy=GROUND.get((who, c), v["oy"]))
        if c.startswith("attack"): out[c]["order"] = order if c == "attack" else v["order"]
    json.dump(dict(base=f"art/castle-people/frames/{who}", note="The castle's own people, PixelLab (tools/game.py writes this): walk = the side view (mirrored facing left), front = south, back = north.", clips=out),
              open(f"{H}/game/{who}.json", "w"), indent=1)
