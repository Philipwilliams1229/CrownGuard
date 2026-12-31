#!/usr/bin/env python3
# The Goblin King, round 4: PixelLab's first stills of F1, three takes. Needs .shots/boards/warrens_noon.png (scripts/board-shots.mjs only=warrens suns=noon).
#   python3 art/hordes/greenwood/ironhob/page4.py out=<dir>/plain.html ; then scripts/page-comments.py sel=.opt pick=.opt
import sys, base64, io
from PIL import Image, ImageDraw
out = dict(a.split("=", 1) for a in sys.argv[1:])["out"]
G = "art/hordes/greenwood/"; T = G + "ironhob/"
def raw(f): return Image.open(f).convert("RGBA")
def cr(f): i = raw(f); return i.crop(i.getbbox())
def uri(im, lossless=True): b = io.BytesIO(); im.save(b, "WEBP", lossless=lossless, quality=92); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
ald, chief = cr("art/heroes/aldric-pixellab/frames/idle/frame_000.png"), cr(G + "frames/hobgoblin-big/stills/W_se.png")
OPT = [("1", "The King", "Straight from F1: the iron crown, the wolf-fur collar, the long coat and the skull banner. He now has clear goblin ears, tusks and green skin.", ["a2", "a1", "a0"]),
       ("2", "The Warrior", "Younger, no beard, and a big two-handed axe ready in his fist. The banner is the same.", ["b1", "b2", "b3"]),
       ("3", "The Uniter", "A wolf's head on his shoulder and a ragged bat-wing cape: gifts from the tribes that follow him.", ["c1", "c2", "c3"])]
def road():
    b = raw(".shots/boards/warrens_noon.png")
    for im, x, foot in ((ald, 628, .5), (chief, 700, .45), (cr(T+"pl/1.png"), 795, .4), (cr(T+"pl/2.png"), 888, .45), (cr(T+"pl/3.png"), 990, .5)):
        e = Image.new("RGBA", b.size); w = 52; ImageDraw.Draw(e).ellipse((x - w/2, 1013, x + w/2, 1028), fill=(40, 24, 20, 80)); b.alpha_composite(e)
        b.alpha_composite(im, (int(x - im.width * foot), 1024 - im.height))
    c = b.crop((590, 866, 1040, 1056)); return uri(c.resize((c.width * 3, c.height * 3), 0).convert("RGB"))
W, H = 90, 132
def cell(im, k): c = Image.new("RGBA", (W, H)); c.alpha_composite(im, ((W - im.width) // 2, H - 1 - im.height)); return uri(c.resize((W * k, H * k), 0))
opts = "".join(f'''<section class="opt"><h2>{n}. {t}</h2><p>{d}</p><div class="row"><figure class="big"><img src="{cell(cr(T + f"pl/{n}.png"), 5)}" alt="{n}, {t}"></figure>
<div class="more"><h3>Other tries of {n}</h3><div>{"".join(f'<figure><img src="{cell(cr(T + f"pl/tries/{k}.png"), 3)}" alt="{n}{"BCD"[i]}"><figcaption>{n}{"BCD"[i]}</figcaption></figure>' for i, k in enumerate(more))}</div></div></div></section>''' for n, t, d, more in OPT)
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Goblin King, first PixelLab takes</title>
<meta name="claude:search" content="Round 4 of the new boss for the Goblin Warrens (Greenwood 15) in Crownguard: three PixelLab takes on the picked design F1, standing beside Sir Aldric and the Hobgoblin Warchief on the level's road, with the other tries and a comment box under each.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.opt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}
h1,h2,h3{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}h3{{font-size:25px;margin-bottom:10px}}
p{{margin:6px 0 14px;max-width:66ch}}img{{image-rendering:pixelated;display:block}}.stage{{max-width:1200px;margin:0 auto 26px;overflow:hidden}}.stage img{{width:100%}}
.opt{{padding-top:26px;padding-bottom:26px;border-top:2px solid #35603a}}.row{{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:22px;align-items:end}}@media(max-width:760px){{.row{{grid-template-columns:1fr}}}}
figure{{margin:0;background:#82b256;border-radius:6px;padding:12px 8px}}figure img{{width:100%;height:auto;margin:auto}}.big img{{max-width:{W*5}px}}.more>div{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}}
figcaption{{color:#16301a;font-weight:600;text-align:center;padding-top:8px}}footer{{padding-top:10px;padding-bottom:40px}}
</style></head><body>
<header><h1>The Goblin King, by PixelLab</h1><p>Three takes on F1, your pick. On the Goblin Warrens road (Greenwood 15), from the left: Sir Aldric, the Hobgoblin Warchief, then takes 1, 2 and 3.</p></header>
<div class="stage"><img src="{road()}" alt="Sir Aldric, the Hobgoblin Warchief and the three takes on the road"></div>
{opts}
<footer><p>Stills only, nothing moves yet. You can mix them, such as "3 with 2's axe". Take 3's head comes from take 1, because its own faces looked human (see 3B to 3D).</p></footer>
</body></html>'''
open(out, "w").write(html); print(out, len(html) // 1024, "KB")
