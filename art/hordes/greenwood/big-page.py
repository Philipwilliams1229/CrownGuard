#!/usr/bin/env python3
# The Greenwood's big foes, before | after at one scale (owner, 2026-12-23: "big foes are big"). One self-contained page:
# stills and animated WebP loops inline. Then scripts/page-comments.py adds a box per foe.
#   python3 art/hordes/greenwood/big-page.py out=<dir>/index.html
import sys, io, base64, os
from PIL import Image
G = "art/hordes/greenwood/frames"
out = dict(a.split("=", 1) for a in sys.argv[1:]).get("out", "index.html")
BG = (130, 178, 86, 255)
YS = "art/heroes/ysolde-pixellab/frames/idle/frame_000.png"
GOB = f"{G}/goblin/walk/south-east/frame_000.png"
def load(p): return Image.open(p).convert("RGBA")
def trim(im): bb = im.getbbox(); return im.crop(bb)
def b64(im, anim=None, dur=100):
    b = io.BytesIO()
    if anim: anim[0].save(b, "WEBP", save_all=True, append_images=anim[1:], duration=dur, loop=0, lossless=True)
    else: im.save(b, "WEBP", lossless=True)
    return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def lineup(paths, z=3, gap=10):
    ims = [trim(load(p)) for p in paths]; H = max(i.height for i in ims) + 6
    W = sum(i.width for i in ims) + gap * (len(ims) + 1)
    c = Image.new("RGBA", (W, H), BG); x = gap
    for i in ims: c.alpha_composite(i, (x, H - 3 - i.height)); x += i.width + gap
    return b64(c.resize((W * z, H * z), Image.NEAREST).convert("RGB"))
def loop(d, z=3, ms=900, order=None):
    fs = sorted(f for f in os.listdir(d) if f.startswith("frame_"))
    if order: fs = [fs[i] for i in order]
    ims = [load(f"{d}/{f}") for f in fs]
    bb = None
    for i in ims:
        b = i.getbbox(); bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    fr = []
    for i in ims:
        c = Image.new("RGBA", (bb[2] - bb[0] + 8, bb[3] - bb[1] + 8), BG); c.alpha_composite(i.crop(bb), (4, 4))
        fr.append(c.resize((c.width * z, c.height * z), Image.NEAREST).convert("RGB"))
    return b64(None, fr, int(ms / len(fr)))
def h(p): return trim(load(p)).height
FOES = [
 ("troll", "Troll", 1100, None,
  ["A slow, heavy giant: 430 health before the wave's scaling, 15% armour, walks at 40 (a goblin runs at 82).",
   "Mends 5 health a second, so it has to be burst down rather than worn down.",
   "Hits a knight hard: 38 a blow every 1.1 s. Reaching the gate costs 3 lives; killing it pays 26 gold.",
   "A necromancer can raise a fallen troll at full strength."],
  "About 92 art px tall (1.5 times Ysolde), built like a giant (small head sunk between the shoulders, long arms, pot belly, short legs).",
  ["From behind you see only the end of the club's handle.",
   "A knight standing just behind him is partly hidden by his body (the game draws whoever is nearer the bottom in front)."],
  "New: redrawn crisp, the way you liked the frost giant: hard-edged muscle, warts and a scar, separate locks of hair, wood grain in the club. Your three notes are in it: yellow eyes where eyes belong, solid feet, and a new attack where the club swings back past his hip, up and down, never across his face. All three walks are new too, and he really lifts his feet now."),
 ("orc", "Orc", 1000, None,
  ["A heavy bruiser with a big pool of health: 118 before the wave's scaling, no armour, walks at 62.",
   "22 a blow every 0.9 s; reaching the gate costs 2 lives; killing it pays 10 gold.",
   "A necromancer can raise a fallen orc at full strength."],
  "About 70 art px to the top of the hair and clearly wider than a hero.",
  ["In the attack he takes the axe in both hands for the swing, and for a moment his far shoulder covers his chin.",
   "His side-view eye is two amber pixels: easy to miss at game size."],
  "New: redrawn crisp like the troll: ragged fur collar, hard-edged muscle, stitched straps, a bright notched axe. All his moves are new, and the axe never crosses his face."),
 ("armored", "Ironclad", 900, list(range(1, 10)),
  ["The orc's build in riveted plate: 185 health before the wave's scaling, walks at 47.",
   "Armour 42%: much of every physical blow (arrows, stones, steel) is lost against it; magic ignores its armour.",
   "18 a blow every 0.9 s; reaching the gate costs 2 lives; killing it pays 14 gold. A necromancer can raise it."],
  "Redrawn from the approved Ironclad: about 69 art px and wider than a hero (58-67 px).",
  ["The attack holds the blade upright for a few frames before the cut, so it can read like a guard.",
   "From behind, the falchion is hidden by his body in every frame (only the fist shows).",
   "The helm's face opening is a little wider than on the approved picture."]),
]
html = ["""<!DOCTYPE html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>Crownguard: the Greenwood's big foes, before and after</title><style>
body{background:#1f232b;color:#e8e0c8;font:15px/1.45 system-ui,sans-serif;margin:0;padding:16px;max-width:1200px}
h1{font-size:22px;margin:0 0 6px}h2{font-size:19px;margin:0 0 6px;color:#f0c060}h3{font-size:15px;margin:12px 0 4px;color:#cfc6ad}
.card{background:#2a2f39;border-radius:10px;padding:14px;margin:16px 0}
figure{display:inline-block;margin:6px 12px 6px 0;vertical-align:bottom;text-align:center}
img{image-rendering:pixelated;max-width:100%;border-radius:4px}
figcaption{font-size:13px;color:#b8b2a0}.weak{color:#f09a7a}ul{margin:4px 0 0 18px;padding:0}li{margin:3px 0}
</style></head><body>
<h1>The Greenwood's big foes: before | after</h1>
<p>Your call: "I like that some enemies are big ... Its actually cool that they are bigger than the heroes." The troll, the orc
and the Ironclad were redrawn bigger in PixelLab from their approved designs (not enlarged); the troll and the orc were then redrawn again to bring back the crisp pixel look. Each line-up stands Ysolde and a
goblin beside the foe, everyone at the same scale (3x). They are in the game on the Greenwood branch; nothing else about them
changed (health, speed, reach: the same).</p>"""]
for key, name, ms, order, does, what, weak, *fixed in FOES:
    big, old = f"{G}/{key}-big", f"{G}/{key}"
    smooth = [f"{big}-smooth/walk/south-east/frame_000.png"] if os.path.isdir(big + "-smooth") else []
    html.append(f"""<section class=card><h2>{name}</h2><p>{what}</p>{''.join(f'<p><b>{t}</b></p>' for t in fixed)}
<h3>What it does in the game</h3><ul>{''.join(f'<li>{t}</li>' for t in does)}</ul>
<h3>{"Ysolde, goblin, the first small one, the big smooth one, NOW" if smooth else "Before | after (Ysolde, goblin, before, after)"}</h3>
<figure><img src="{lineup([YS, GOB, old + '/walk/south-east/frame_000.png'] + smooth + [big + '/walk/south-east/frame_000.png'])}">
<figcaption>Ysolde {h(YS)} px · goblin {h(GOB)} · before {h(old + '/walk/south-east/frame_000.png')} · after {h(big + '/walk/south-east/frame_000.png')} (tallest pixel, weapon included)</figcaption></figure>
<h3>{"NOW" if smooth else "After"}, moving</h3>
<figure><img src="{loop(big + '/walk/south-east', ms=ms)}"><figcaption>walk, side</figcaption></figure>
<figure><img src="{loop(big + '/walk/south', ms=ms)}"><figcaption>walk, toward us</figcaption></figure>
<figure><img src="{loop(big + '/walk/north', ms=ms)}"><figcaption>walk, away</figcaption></figure>
<figure><img src="{loop(big + '/attack/south-east', ms=ms, order=order)}"><figcaption>attack</figcaption></figure>
<h3>Weak spots</h3><ul class=weak>{''.join(f'<li>{t}</li>' for t in weak)}</ul></section>""")
html.append("</body></html>")
open(out, "w").write("\n".join(html)); print(out)
