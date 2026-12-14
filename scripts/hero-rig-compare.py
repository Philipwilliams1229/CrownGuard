# Side by side at the SAME zoom: the game's figure (top) and the rigged hero (bottom), every frame of a clip.
#   python3 scripts/hero-rig-compare.py <hero> [clip=walk] [zoom=4]   -> .shots/rigcmp_<hero>_<clip>.png
# Run hero-style-render on the hero's file first (it writes the strips this reads). Read the result: are the new
# limbs as thick and as clear as the game's? does the body lean, bob and turn as much? do cloth and hair trail as far?
import sys, os, json, subprocess
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hero = sys.argv[1]; kv = dict(a.split("=") for a in sys.argv[2:]); clip = kv.get("clip", "walk"); Z = int(kv.get("zoom", 4))
fig = {"wren": "archer", "aldric": "knight", "osric": "friar", "hale": "captain", "ysolde": "storm", "squire": "squire"}.get(hero, hero)
gclip = clip if clip in ("walk", "attack", "spin") else "walk"
subprocess.run(["node", f"{root}/scripts/concept-render.mjs", f"fig={fig}", f"clips={gclip}", "zoom=1", f"tag=rigcmp_game_{fig}"], stdout=subprocess.DEVNULL, check=True)
g = Image.open(f"{root}/.shots/rigcmp_game_{fig}.png").convert("RGBA")
m = json.load(open(f"{root}/.shots/hs_rig{hero}_meta.json"))["clips"][clip]
r = Image.open(f"{root}/.shots/hs_rig{hero}_{clip}.png").convert("RGBA")
n = m["n"]; gw = g.width // n
W = max(gw, m["w"]); H = g.height + m["h"]
out = Image.new("RGBA", (W * n, H), (0x82, 0xb2, 0x56, 255))
for i in range(n):
    out.paste(g.crop((i * gw, 0, (i + 1) * gw, g.height)), (i * W, 0))
    out.alpha_composite(r.crop((i * m["w"], 0, (i + 1) * m["w"], m["h"])), (i * W, g.height))
out = out.resize((out.width * Z, out.height * Z), Image.NEAREST)
p = f"{root}/.shots/rigcmp_{hero}_{clip}.png"; out.save(p); print(p, out.size, "(views: the game row shows its SIDE walk)" if clip in ("front", "back") else "")
