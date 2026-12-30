#!/usr/bin/env python3
# The Troll Warlord, round 1: one self-contained page. Needs .shots/boards/barrowfields_noon.png (scripts/board-shots.mjs only=barrowfields suns=noon).
#   python3 art/hordes/greenwood/warlord/page.py out=<dir>/plain.html ; then scripts/page-comments.py sel=.opt pick=.opt
import sys, base64, io, json
from PIL import Image, ImageDraw
out = dict(a.split("=", 1) for a in sys.argv[1:])["out"]
T, G = "art/hordes/greenwood/warlord/", "art/hordes/greenwood/"
def cr(f): i = Image.open(f).convert("RGBA"); return i.crop(i.getbbox())
def uri(im): b = io.BytesIO(); im.save(b, "WEBP", lossless=True); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
troll, ald = cr(G + "frames/troll-big/stills/T_se.png"), cr("art/heroes/aldric-pixellab/frames/idle/frame_000.png")
def board():
    b = Image.open(".shots/boards/barrowfields_noon.png").convert("RGBA")
    b.paste(b.crop((702, 762, 742, 786)), (792, 762))  # a puddle that sat behind C's fist
    for im, x, y in [(cr(T+"A.png"),445,835),(cr(T+"B.png"),610,835),(cr(T+"C.png"),765,835),(cr(T+"D.png"),905,835),(troll,345,845),(ald,285,840)]:
        e = Image.new("RGBA", b.size); w = im.width * .8; ImageDraw.Draw(e).ellipse((x-w/2, y-11, x+w/2, y+8), fill=(40,24,20,80)); b.alpha_composite(e)
        b.alpha_composite(im, (int(x - im.width/2), y - im.height))
    c = b.crop((245, 670, 1005, 900)); return uri(c.resize((c.width*2, c.height*2), 0).convert("RGB"))
def scene(f):   # the figure at 3x with Aldric and the ordinary troll beside it at the same scale
    im = cr(f); W, H = im.width + ald.width + troll.width + 34, 152
    p = Image.new("RGBA", (W, H)); x = 4
    for i in (ald, troll, im): p.alpha_composite(i, (x, H - 5 - i.height)); x += i.width + 12
    return uri(p.resize((W*3, H*3), 0))
def one(f, z=2): im = cr(f); return uri(im.resize((im.width*z, im.height*z), 0))
O = [
 ("A", "A. Goblin-forged", "Your December pick (iron plate, horned helm, chained boulder) in the new look.",
  ["Slam: he swings the ball overhead and brings it down.", "Throw: he lets the ball fly at a hall on its chain.", "Call: that open-mouthed roar."],
  "Closest to what is in the game now. Horned helm and red cloth are also what the Hobgoblin Warchief wears, so he stands out the least.", ["tries/A2.png","tries/A3.png","tries/A0.png"]),
 ("B", "B. The Barrow King", "He broke open the old burial mounds of the Barrowfields and wears what he found: a gold crown, green bronze shields, braided beard. His hammer is one of their standing stones.",
  ["Slam: the standing stone comes down on the road.", "Throw: he tears up a stone and hurls it.", "Call: the trolls answer their king."],
  "The one that belongs to this level's own ground. The Hollow King also wears a crown, and this one's skin is grey, not troll green.", ["tries/B2.png","tries/B3.png","tries/B0.png"]),
 ("C", "C. The Dragon's Champion", "The dragon's right hand: its shed red scales for a mantle, a dragon skull for a helm, and a hammer still hot from its fire.",
  ["Slam: the glowing hammer lands in a burst of embers.", "Throw: he flings a lump of burning rock.", "Call: a bellow out of the skull."],
  "Hints at the chapter's last boss. The skull hides his face, so he can read as a dragon-man more than a troll.", ["tries/Cr3.png","tries/Cr0.png"]),
 ("D", "D. The Boulder-Bearer", "An ancient hill troll with moss, ferns and mushrooms growing on him, a basket of boulders on his back, and a goblin riding his shoulder with a war horn.",
  ["Slam: both huge fists, or the boulder in his hand.", "Throw: he takes the next boulder from the basket.", "Call: the goblin blows the horn."],
  "My recommendation: you can see all three of his moves before he makes them, and nothing else in the game looks like him. The busiest to animate, with a rider and a basket.", ["tries/D1.png","tries/D2.png","tries/D3.png"]),
]
cards = "".join(f'''<section class="opt"><div class="art"><img src="{scene(T+k+'.png')}" alt="{n}, beside Sir Aldric and an ordinary troll"></div>
<div class="txt"><h2>{n}</h2><p>{d}</p><ul>{"".join(f"<li>{m}</li>" for m in mv)}</ul><p class="note">{w}</p>
<h3>Other tries</h3><div class="alts">{"".join(f'<figure><img src="{one(T+a)}" alt=""><figcaption>{k}{i+2}</figcaption></figure>' for i, a in enumerate(al))}</div></div></section>''' for k, n, d, mv, w, al in O)
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Troll Warlord, options</title>
<meta name="claude:search" content="Four pixel-art design options for the Troll Warlord, the boss of the Barrowfields (Greenwood 8) in Crownguard: goblin-forged, barrow king, dragon's champion, boulder-bearer. Shown at game size on the road and enlarged, with a comment box and pick button under each.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.does,.opt .txt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}
h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}h3{{font-size:15px;margin:18px 0 4px;color:#c9d8b4}}
header p{{margin:6px 0 16px;max-width:66ch}}img{{image-rendering:pixelated;display:block;max-width:100%}}
.road{{overflow-x:auto;background:#5d9a3a}}.road img{{width:1520px;max-width:none;margin:auto}}@media(max-width:700px){{.road img{{width:760px}}}}.cap{{font-size:14px;color:#c9d8b4;max-width:1100px;margin:auto;padding:8px 18px}}
.does{{padding-top:14px;padding-bottom:26px}}.does ul,.opt ul{{margin:8px 0;padding-left:20px}}
.opt{{background:#274c2c;margin:0 0 28px;padding-bottom:22px}}.art{{background:#82b256;padding:18px 12px 0;margin-bottom:16px;overflow-x:auto}}.art img{{margin:auto}}
.opt p{{margin:8px 0;max-width:68ch}}.note{{color:#ffe0a3}}.alts{{display:flex;gap:10px;overflow-x:auto}}.alts figure{{margin:0;flex:none;background:#82b256;border-radius:6px;padding:8px}}.alts img{{height:200px;width:auto;max-width:none}}
figcaption{{color:#16301a;font-weight:600;font-size:15px;text-align:center;padding-top:4px}}.cgn{{margin-left:auto!important;margin-right:auto!important}}.today{{display:flex;gap:16px;align-items:center;flex-wrap:wrap}}.today img{{background:#82b256;border-radius:6px;padding:8px}}
footer{{padding-bottom:40px}}
</style></head><body>
<header><h1>The Troll Warlord</h1><p>Boss of the Barrowfields (Greenwood 8). Four designs, all at game size on his own road. Left to right: Sir Aldric, an ordinary troll, then A, B, C and D.</p></header>
<div class="road"><img src="{board()}" alt="Sir Aldric, a troll and the four warlords standing on the Barrowfields road"></div><p class="cap">Swipe sideways to see all of it. This is a mock-up: the four pictures laid on a real shot of the board.</p>
<div class="does"><h2>What he does in the game</h2><div class="today"><img src="{one(T+'today.png')}" alt="Today's Troll Warlord"><div style="flex:1 1 300px"><p style="margin:0">This is the stand-in he uses today.</p><ul>
<li>He leads the last wave, with trolls around him.</li><li>He walks, so knights can hold him, but a level 1 or 2 knight falls to two of his blows.</li>
<li>Ground slam: soldiers near him go down for about 2 seconds, and he walks on past them.</li><li>Boulder: he hurls it at a hall, which goes quiet for 3.5 seconds.</li>
<li>War-cry: two more trolls come out of the wood, every 22 seconds.</li><li>He mends as he walks, and nothing slows him.</li></ul></div></div></div>
{cards}
<footer><p>Each one stands about one and a half trolls tall, a little over twice Sir Aldric. Tell me if you want him bigger or smaller. These are single pictures: the shading still gets sharpened to match the other big foes, then his walk and attacks are drawn, once you pick.</p></footer>
</body></html>'''
open(out, "w").write(html); print(out, len(html)//1024, "KB")
