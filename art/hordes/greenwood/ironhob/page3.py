#!/usr/bin/env python3
# The Iron Hobgoblin, round 3: four crowns on three bodies, with a mixer. Needs .shots/boards/warrens_noon.png (scripts/board-shots.mjs only=warrens suns=noon).
#   python3 art/hordes/greenwood/ironhob/page3.py out=<dir>/plain.html ; then scripts/page-comments.py sel=.opt pick=.opt
import sys, base64, io, json
from PIL import Image, ImageDraw
out = dict(a.split("=", 1) for a in sys.argv[1:])["out"]
G = "art/hordes/greenwood/"; T = G + "ironhob/"
def raw(f): return Image.open(f).convert("RGBA")
def cr(f): i = raw(f); return i.crop(i.getbbox())
def uri(im): b = io.BytesIO(); im.save(b, "WEBP", lossless=True); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
ald, chief = cr("art/heroes/aldric-pixellab/frames/idle/frame_000.png"), cr(G + "frames/hobgoblin-big/stills/W_se.png")
BODY = [("d", "The Iron King", "Fitted dark steel edged in gold, a long red cloak, and a sword held low and easy."),
        ("e", "The High Commander", "Small iron plates laced with red cord, a cape on one shoulder, a sheathed sword and a long bladed pole."),
        ("f", "The Uniter", "Worked iron over a long dark coat, a wolf-fur collar, and a grander version of the Warchief's skull banner.")]
CROWN = [("1", "Forged iron", "Made by his own smiths: heavy, dark and spiked."), ("2", "Stolen gold", "A human king's crown, one point bent. It makes him look guilty of the murder."),
         ("3", "The tribes", "Boar tusks and wolf fangs in an iron band wound with red cord."), ("4", "War crown", "A spiked crown over a mail hood, made to be knocked off in the fight.")]
pic = {b + c: raw(T + f"{b}{c}.png") for b, *_ in BODY for c, *_ in CROWN}
box = [f(i.getbbox()[k] for i in pic.values()) for k, f in enumerate((min, min, max, max))]
def road():     # the empty road with Aldric and the Warchief; the boss is laid over it, at the same scale
    b = raw(".shots/boards/warrens_noon.png")
    for im, x in ((ald, 640), (chief, 712)):
        e = Image.new("RGBA", b.size); w = min(im.width, 80) * .8; ImageDraw.Draw(e).ellipse((x - w/2, 1013, x + w/2, 1028), fill=(40, 24, 20, 80)); b.alpha_composite(e)
        b.alpha_composite(im, (x - im.width // 2, 1022 - im.height))
    e = Image.new("RGBA", b.size); ImageDraw.Draw(e).ellipse((790, 1014, 850, 1031), fill=(40, 24, 20, 80)); b.alpha_composite(e)
    c = b.crop((590, 866, 910, 1056)); return uri(c.resize((c.width * 3, c.height * 3), 0).convert("RGB"))
full = {k: uri(i.resize((504, 504), 0)) for k, i in pic.items()}
W = 320; left, top = (820 - 590 - 84) / W * 100, (1026 - 866 - 161) / 190 * 100
rows = "".join(f'''<section class="opt"><h2>{b.upper()}. {n}</h2><p>{d}</p><div class="four">{"".join(f'<figure><img src="{uri(pic[b + c].crop(box).resize(((box[2]-box[0])*3, (box[3]-box[1])*3), 0))}" alt="{n}, {cn}"><figcaption>{b.upper()}{c}. {cn}</figcaption></figure>' for c, cn, _ in CROWN)}</div></section>''' for b, n, d in BODY)
btn = lambda items, g: "".join(f'<button data-{g}="{k}" aria-pressed="{str(i == 0).lower()}">{(k.upper() + ". ") if g == "b" else k + ". "}{n}</button>' for i, (k, n, _) in enumerate(items))
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Iron Hobgoblin, crowns</title>
<meta name="claude:search" content="Round 3 of the new boss for the Goblin Warrens (Greenwood 15) in Crownguard: three bodies and four crowns in place of the horned helm. Tap a body and a crown to see them together on the level's road; every pairing is shown below with a comment box.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.pick,.opt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}
h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}
p{{margin:6px 0 14px;max-width:66ch}}img{{image-rendering:pixelated;display:block}}
.stage{{position:relative;max-width:960px;margin:auto;overflow:hidden}}.stage>img{{width:100%}}.stage #boss{{position:absolute;width:{168/W*100:.3f}%;left:{left:.3f}%;top:{top:.3f}%}}
.pick{{padding-top:14px;padding-bottom:28px}}.pick div{{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:8px}}
.pick button{{min-height:48px;padding:8px 12px;border:0;border-radius:8px;background:#16301a;color:#f3efdc;font:600 16px system-ui,sans-serif;cursor:pointer}}
.pick button[aria-pressed=true]{{background:#f3efdc;color:#16301a}}button:focus-visible{{outline:3px solid #8fc4ff;outline-offset:2px}}#say{{min-height:3em;margin-top:12px}}
.opt{{padding-top:26px;padding-bottom:26px;border-top:2px solid #35603a}}.four{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}}@media(max-width:700px){{.four{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
figure{{margin:0;background:#82b256;border-radius:6px;padding:12px 8px 0}}figure img{{width:100%;height:auto;max-width:{(box[2]-box[0])*3}px;margin:auto}}figcaption{{color:#16301a;font-weight:600;text-align:center;padding:8px 0}}
footer{{padding-top:10px;padding-bottom:40px}}
</style></head><body>
<header><h1>The Iron Hobgoblin, with crowns</h1><p>No horns and no helm: four crowns on all three bodies. Tap a body and a crown to put them together. He stands beside Sir Aldric and the Hobgoblin Warchief on the Goblin Warrens road (Greenwood 15).</p></header>
<div class="stage"><img src="{road()}" alt="Sir Aldric and the Hobgoblin Warchief on the road"><img id="boss" src="{full['d1']}" alt="The boss"></div>
<div class="pick"><div role="group" aria-label="Body">{btn(BODY, "b")}</div><div role="group" aria-label="Crown">{btn(CROWN, "c")}</div><p id="say"></p></div>
{rows}
<footer><p>Hand-drawn mock-ups, no PixelLab. Name your favorite by its letter and number, such as D3. The picture of him with his armor smashed off comes after you pick.</p></footer>
<script>{{const P={json.dumps(full)},B={json.dumps({k: d for k, _, d in BODY})},C={json.dumps({k: d for k, _, d in CROWN})};let b="d",c="1";
const show=()=>{{document.getElementById("boss").src=P[b+c];document.getElementById("say").textContent=b.toUpperCase()+c+": "+B[b]+" "+C[c];document.querySelectorAll(".pick button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.b===b||x.dataset.c===c))}};
document.querySelector(".pick").addEventListener("click",e=>{{const x=e.target.closest("button");if(!x)return;b=x.dataset.b||b;c=x.dataset.c||c;show()}});show()}}</script>
</body></html>'''
open(out, "w").write(html); print(out, len(html) // 1024, "KB")
