#!/usr/bin/env python3
# The Troll Warlord, round 2 (goblin-forged with hair): one self-contained page. Needs .shots/boards/barrowfields_noon.png (scripts/board-shots.mjs only=barrowfields suns=noon).
#   python3 art/hordes/greenwood/warlord/r2/page.py out=<dir>/plain.html ; then scripts/page-comments.py sel=.opt pick=.opt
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
    for im, x, y in [(cr(T+"A.png"),445,835),(cr(T+"r2/1.png"),610,835),(cr(T+"r2/2.png"),762,835),(cr(T+"r2/3.png"),905,835),(troll,345,845),(ald,285,840)]:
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
 ("1", "1. Horned helm", "The closest to the one you liked: horned helm, one big shoulder plate, clawed belly plate, red kilt and the iron-bound boulder on a chain. Now the black hair pours out from under the helm and down his back.",
  "The pointing arm is just this picture's pose. It would suit his war-cry, when he calls more trolls.", ["r2/tries/a3.png","r2/tries/a2.png","r2/tries/a0.png"], "1C and 1D are PixelLab slips: 1C has two boulders, 1D lost his."),
 ("2", "2. Chains and trophies", "No helm, so you get the full head of hair, with bones knotted in it. An iron jaw guard, a shoulder plate riveted together from knights' stolen shields, chains across his chest and round both arms, and the same boulder.",
  "My recommendation: the most hair, the nastiest face, and still clearly goblin-made. With no horned helm he can't be mixed up with the Hobgoblin Warchief.", ["r2/tries/b3.png","r2/tries/b0.png","r2/tries/b2.png"], "2B wears two knights' helmets on his belt, but lost his boulder."),
 ("3", "3. Rusted plate and anvil", "The most armour: a broken one-horned war mask with the hair bursting out of the top, rusty iron bands round his belly, a mail skirt, and a goblin blacksmith's anvil on a chain.",
  "The anvil is both his slam and the thing he throws at your halls. The rust sets him apart from the steel on the other two.", ["r2/tries/c3.png","r2/tries/c1.png","r2/tries/c0.png"], "3B swings the anvil as a hammer and has spiked shoulders."),
]
cards = "".join(f'''<section class="opt"><div class="art"><img src="{scene(T+'r2/'+k+'.png')}" alt="{n}, beside Sir Aldric and an ordinary troll"></div>
<div class="txt"><h2>{n}</h2><p>{d}</p><p class="note">{w}</p>
<h3>Other tries</h3><div class="alts">{"".join(f'<figure><img src="{one(T+a)}" alt=""><figcaption>{k}{'BCD'[i]}</figcaption></figure>' for i, a in enumerate(al))}</div><p>{an}</p></div></section>''' for k, n, d, w, al, an in O)
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Troll Warlord, round 2</title>
<meta name="claude:search" content="Round 2 of the Troll Warlord, boss of the Barrowfields (Greenwood 8) in Crownguard: three goblin-forged pixel-art designs with black hair and different armour, at game size on the road and enlarged, with a comment box and pick button under each.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.does,.opt .txt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}
h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}h3{{font-size:15px;margin:18px 0 4px;color:#c9d8b4}}
header p{{margin:6px 0 16px;max-width:66ch}}img{{image-rendering:pixelated;display:block;max-width:100%}}
.road{{overflow-x:auto;background:#5d9a3a}}.road img{{width:1520px;max-width:none;margin:auto}}@media(max-width:700px){{.road img{{width:760px}}}}.cap{{font-size:14px;color:#c9d8b4;max-width:1100px;margin:auto;padding:8px 18px}}
.does{{padding-top:14px;padding-bottom:26px}}.does p{{max-width:70ch}}.does ul,.opt ul{{margin:8px 0;padding-left:20px}}
.opt{{background:#274c2c;margin:0 0 28px;padding-bottom:22px}}.art{{background:#82b256;padding:18px 12px 0;margin-bottom:16px;overflow-x:auto}}.art img{{margin:auto}}
.opt p{{margin:8px 0;max-width:68ch}}.note{{color:#ffe0a3}}.alts{{display:flex;gap:10px;overflow-x:auto}}.alts figure{{margin:0;flex:none;background:#82b256;border-radius:6px;padding:8px}}.alts img{{height:200px;width:auto;max-width:none}}
figcaption{{color:#16301a;font-weight:600;font-size:15px;text-align:center;padding-top:4px}}.cgn{{margin-left:auto!important;margin-right:auto!important}}.today{{display:flex;gap:16px;align-items:center;flex-wrap:wrap}}.today img{{background:#82b256;border-radius:6px;padding:8px}}
footer{{padding-bottom:40px}}
</style></head><body>
<header><h1>The Troll Warlord, round 2</h1><p>Goblin-forged, with the trolls' black hair, crisper pixels and three different sets of armour. On the road, left to right: Sir Aldric, an ordinary troll, the one you liked last time, then 1, 2 and 3.</p></header>
<div class="road"><img src="{board()}" alt="Sir Aldric, a troll, last round's pick and the three new warlords standing on the Barrowfields road"></div><p class="cap">Swipe sideways to see all of it. This is a mock-up: the pictures laid on a real shot of the board.</p>
<div class="does"><h2>Crisper than last time</h2><div class="today"><img src="{one(T+'A.png')}" alt="Last round's goblin-forged warlord"><img src="{one(T+'r2/1.png')}" alt="The new number 1"></div>
<p>First, last round. Second, the new 1. The new ones use the big troll's own colours, with hard steps between light and dark and no soft fades. By our measure all three are now as crisp as he is.</p>
<h2 style="margin-top:26px">What he does in the game</h2><p>He leads the last wave on foot. He slams the road, which knocks down soldiers near him, and walks on past them. He hurls a boulder at a hall, which goes quiet for 3.5 seconds. His war-cry brings two more trolls every 22 seconds.</p></div>
{cards}
<footer><p>You can mix them, for example "1 with the chains from 2", or "2 with the anvil". These are single pictures. Once you pick, his front and back views, his walk and his attacks get drawn.</p></footer>
</body></html>'''
open(out, "w").write(html); print(out, len(html)//1024, "KB")
