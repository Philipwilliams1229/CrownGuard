#!/usr/bin/env python3
# The Greenwood dragon, first look (A ours restyled / B fresh take), one self-contained page (pictures inline as WebP).
#   python3 art/hordes/greenwood/dragon-page.py out=<dir>/index.html
import sys, base64, io, json
from PIL import Image
R = "art/hordes/greenwood/pass1/dragon"
out = dict(a.split("=", 1) for a in sys.argv[1:]).get("out", "index.html")
BG = (130, 178, 86, 255)
def pic(path, z=3, trim=True):
    im = Image.open(path).convert("RGBA")
    if trim:
        bb = im.getbbox(); im = im.crop((max(0, bb[0]-4), max(0, bb[1]-4), min(im.width, bb[2]+4), min(im.height, bb[3]+4)))
    bg = Image.new("RGBA", im.size, BG); bg.alpha_composite(im)
    bg = bg.resize((bg.width * z, bg.height * z), Image.NEAREST)
    b = io.BytesIO(); bg.convert("RGB").save(b, "WEBP", lossless=True)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def size(path):
    im = Image.open(path).convert("RGBA"); bb = im.getbbox(); return f"{bb[2]-bb[0]} x {bb[3]-bb[1]}"
OPTS = [
 ("A", "A: ours, restyled", "Today's red dragon redrawn in the heroes' look: crimson scales, cream belly plates, a cream frill behind the jaw, wine-red wings, a spade on the tail.",
  "Weak: about two thirds of today's size (today is 176 x 118 art px) and compact: the neck and tail are short, so it reads more like a wyvern than today's long dragon."),
 ("A2", "A, second try (bigger canvas, \"stretched long\")", "The same brief on a bigger canvas, asking for a long low body.",
  "Weak: it came out no bigger, and it lost the cream belly and the frill. Shown so you can see it; the first A is the stronger one."),
 ("B", "B: fresh take", "An old forest dragon, the horde's warlord: deep emerald scales going black along the spine, a saffron banded belly, a crown of bone horns, fire glowing in its jaws, torn violet-crimson wings.",
  "Weak: also about two thirds of today's size, and the bony tail club curls up over its back where it reads like a raised hand."),
 ("B2", "B, second try (bigger canvas, \"stretched long\")", "The same brief on a bigger canvas: red rags on the horns, a long tail with a spiked tip.",
  "Close to today's size (162 x 146). Weak: it is diving head-down rather than gliding, and the near wing covers most of the body in the side view."),
]
DOES = ["The Greenwood's boss: it comes on the chapter's last level, the Goblin Warrens, in its final wave (and as the boss of the Endless March).",
 "It FLIES over the road, so knights and other soldiers cannot block or hold it; only halls that hit fliers can reach it.",
 "Big and slow: 3800 health before the wave's scaling, 30% armour, speed 34 (a goblin runs at 82, more than twice as fast).",
 "It has no blow of its own: it doesn't fight your soldiers. If it reaches the gate it costs 5 lives; killing it pays 120 gold.",
 "Its fire breath is drawn today but never used in play (the engine gives it no attack), so the breath clip is for looks unless you want it to burn things."]
def views(k):
    cells = []
    for d, lab in [("south-east", "side (game, mirrored when flying left)"), ("south", "toward us"), ("north", "away"), ("east", "true side (alternative)")]:
        p = f"{R}/{k}/{d}.png"
        cells.append(f'<figure><img src="{pic(p, 2)}"><figcaption>{lab}<br><span class=n>{size(p)} px</span></figcaption></figure>')
    return "".join(cells)
html = ["""<!DOCTYPE html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Crownguard: the Greenwood dragon, first look</title><style>
body{background:#1f232b;color:#e8e0c8;font:15px/1.45 system-ui,sans-serif;margin:0;padding:16px;max-width:1200px}
h1{font-size:22px;margin:0 0 6px}h2{font-size:18px;margin:26px 0 6px;color:#f0c060}
.card{background:#2a2f39;border-radius:10px;padding:14px;margin:14px 0}
figure{display:inline-block;margin:6px 10px 6px 0;vertical-align:bottom;text-align:center}
img{image-rendering:pixelated;max-width:100%;border-radius:4px}
figcaption{font-size:13px;color:#b8b2a0}.n{color:#8f8a7c}.weak{color:#f09a7a}.big img{max-width:100%}
ul{margin:6px 0 0 18px;padding:0}li{margin:3px 0}
</style></head><body>
<h1>The Greenwood dragon: first look</h1>
<p>The chapter's boss, redone in the heroes' style. Two directions, A "ours, restyled" and B "fresh take", each tried twice.
Pick one (or say what to mix) and I'll animate it: its flight in three views (side, toward us, away) and the fire breath.
Pictures at 2-3x; the game draws them at half an art pixel a board pixel, like every figure.</p>
<div class=card><h2 style=margin-top:0>What it does in the game</h2><ul>""" + "".join(f"<li>{t}</li>" for t in DOES) + "</ul></div>"]
html.append(f"""<div class=card><h2 style=margin-top:0>Today</h2><p>Today's sculpted dragon, 176 x 118 art px with its wings up.</p>
<figure class=big><img src="{pic(R+'/today.png',3)}"><figcaption>side</figcaption></figure>
<figure><img src="{pic(R+'/today-front.png',2)}"><figcaption>toward us</figcaption></figure>
<figure><img src="{pic(R+'/today-back.png',2)}"><figcaption>away</figcaption></figure>
<figure><img src="{pic(R+'/today-attack.png',2)}"><figcaption>fire breath (drawn, unused)</figcaption></figure></div>""")
for k, title, desc, weak in OPTS:
    html.append(f"""<div class=card><h2 style=margin-top:0>{title}</h2><p>{desc}</p><p class=weak>{weak}</p>
<figure class=big><img src="{pic(f'{R}/{k}/south-east.png',3)}"><figcaption>side, 3x</figcaption></figure><br>{views(k)}</div>""")
html.append("<p class=n>PixelLab characters: A 34011333, A2 48dd02f8, B 10948c86, B2 d95af360 (art/hordes/greenwood/ids-dragon.json).</p></body></html>")
open(out, "w").write("\n".join(html))
print(out)
