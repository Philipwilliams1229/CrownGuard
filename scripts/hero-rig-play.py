# The hero rig's motion review: python3 scripts/hero-rig-play.py <hero> [zoom=4]
# From concept/hero-rig-<hero>.js's rendered strips (.shots/hs_rig<hero>_<clip>.png + meta, run hero-style-render first)
# writes .shots/rigplay_<hero>_<clip>.gif (the loop PLAYING, on grass) and .shots/rigplay_<hero>_<clip>_onion.png
# (each frame at 4x with the frame before it ghosted in red behind: what moved, and how far).
import sys, json, os
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hero = sys.argv[1]; Z = 4
meta = json.load(open(f"{root}/.shots/hs_rig{hero}_meta.json"))
for name, c in meta["clips"].items():
    strip = Image.open(f"{root}/.shots/hs_rig{hero}_{name}.png").convert("RGBA")
    w, h, n = c["w"], c["h"], c["n"]
    fr = [strip.crop((i * w, 0, (i + 1) * w, h)) for i in range(n)]
    gifs = []
    for f in fr:
        bg = Image.new("RGBA", (w, h), (0x82, 0xb2, 0x56, 255)); bg.alpha_composite(f)
        gifs.append(bg.resize((w * Z, h * Z), Image.NEAREST).convert("P", palette=Image.ADAPTIVE))
    gifs[0].save(f"{root}/.shots/rigplay_{hero}_{name}.gif", save_all=True, append_images=gifs[1:], duration=max(20, round(c["ms"] / n)), loop=0)
    sheet = Image.new("RGBA", (w * Z * n, h * Z), (0x2e, 0x2e, 0x30, 255))
    for i, f in enumerate(fr):
        prev = fr[i - 1]
        ghost = Image.new("RGBA", (w, h), (0, 0, 0, 0)); a = prev.split()[3].point(lambda v: 110 if v else 0)
        ghost.paste((230, 70, 70, 255), (0, 0), a)
        cell = Image.new("RGBA", (w, h), (0x2e, 0x2e, 0x30, 255)); cell.alpha_composite(ghost); cell.alpha_composite(f)
        sheet.paste(cell.resize((w * Z, h * Z), Image.NEAREST), (i * w * Z, 0))
    sheet.save(f"{root}/.shots/rigplay_{hero}_{name}_onion.png")
    print(f"{root}/.shots/rigplay_{hero}_{name}.gif  {root}/.shots/rigplay_{hero}_{name}_onion.png  {w*Z*n}x{h*Z}")
