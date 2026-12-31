#!/usr/bin/env python3
# The Iron Hobgoblin, round 2: one self-contained page. Needs .shots/boards/warrens_noon.png (scripts/board-shots.mjs only=warrens suns=noon).
#   python3 art/hordes/greenwood/ironhob/page2.py out=<dir>/plain.html ; then scripts/page-comments.py sel=.opt pick=.opt
import sys, base64, io
from PIL import Image, ImageDraw
out = dict(a.split("=", 1) for a in sys.argv[1:])["out"]
G = "art/hordes/greenwood/"; T = G + "ironhob/"
def raw(f): return Image.open(f).convert("RGBA")
def cr(f): i = raw(f); return i.crop(i.getbbox())
def uri(im): b = io.BytesIO(); im.save(b, "WEBP", lossless=True); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
ald, chief, lord = cr("art/heroes/aldric-pixellab/frames/idle/frame_000.png"), cr(G + "frames/hobgoblin-big/stills/W_se.png"), cr(G + "warlord/pick/side.png")
X0, Y0, X1, Y1 = 560, 800, 1090, 1075
def board(state):
    b = raw(".shots/boards/warrens_noon.png"); x = 612
    for im, base in [(ald, 1022), (chief, 1022)] + [(cr(T + f"{k}-{state}.png"), 1026) for k in "def"]:
        x += im.width // 2; w = min(im.width, 80) * .8
        e = Image.new("RGBA", b.size); ImageDraw.Draw(e).ellipse((x - w/2, base - 9, x + w/2, base + 6), fill=(40, 24, 20, 80)); b.alpha_composite(e)
        b.alpha_composite(im, (x - im.width // 2, base - im.height)); x += im.width // 2 + 14
    c = b.crop((X0, Y0, X1, Y1)); return uri(c.resize((c.width * 2, c.height * 2), 0).convert("RGB"))
def scene(k):
    im = cr(T + f"{k}-full.png"); W, H = im.width + ald.width + chief.width + 40, max(im.height, chief.height) + 10; p = Image.new("RGBA", (W, H)); x = 4
    for i in (ald, chief, im): p.alpha_composite(i, (x, H - 5 - i.height)); x += i.width + 16
    return uri(p.resize((W * 4, H * 4), 0))
NOTES = __import__("json").load(open(T + "notes2.json"))
cards = "".join(f'''<section class="opt"><div class="art"><img src="{scene(o['key'])}" alt="{o['name']}, beside Sir Aldric and the Hobgoblin Warchief"></div>
<div class="txt"><h2>{o['name']}</h2><p>{o['desc']}</p><p class="note">{o['weak']}</p></div></section>''' for o in NOTES)
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Iron Hobgoblin, round 2</title>
<meta name="claude:search" content="Three hand-made mock-ups, round 2, for the new boss of the Goblin Warrens (Greenwood 15) in Crownguard: the Iron King, the High Commander, the Uniter. Lean, calm leaders in the Hobgoblin Warchief's line, at game size on the road and enlarged, with a comment box and pick button.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.opt .txt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}
h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}
header p{{margin:6px 0 16px;max-width:66ch}}img{{image-rendering:pixelated;display:block;max-width:100%}}
.road{{overflow-x:auto;background:#5d9a3a}}.road img{{width:1060px;max-width:none;margin:auto}}@media(max-width:700px){{.road img{{width:760px}}}}
.cap{{font-size:14px;color:#c9d8b4;max-width:1100px;margin:auto;padding:8px 18px 26px}}
.opt{{background:#274c2c;margin:0 0 28px;padding-bottom:22px}}.art{{background:#82b256;padding:18px 12px 0;margin-bottom:14px;overflow-x:auto}}.art img{{margin:auto}}
.opt p{{margin:8px 0;max-width:68ch}}.note{{color:#ffe0a3}}.cgn{{margin-left:auto!important;margin-right:auto!important}}
footer{{padding-bottom:40px}}
</style></head><body>
<header><h1>The Iron Hobgoblin, round 2</h1><p>Leaner, calmer and better dressed, in the Warchief's line. Hand-drawn mock-ups, no PixelLab. On the Goblin Warrens (Greenwood 15) road, left to right: Sir Aldric, the Hobgoblin Warchief, then D, E and F.</p></header>
<div class="road"><img src="{board('full')}" alt="Sir Aldric, the Warchief and the three bosses on the Goblin Warrens road"></div>
<div class="cap">Twice game size, on a real picture of the level.</div>
{cards}
<footer><p>Each stands as tall as an ordinary troll. You can mix them, such as one's head with another's armor. The picture of him with his armor smashed off comes after you pick.</p></footer>
</body></html>'''
open(out, "w").write(html); print(out, len(html) // 1024, "KB")
