"""The Ironclad, scrappier (owner, 2026-12-30: "too well dressed for the goblins aesthetic"): round 2: three variations on F, one self-contained page.
    python3 art/hordes/greenwood/redo/ironclad-scrap/page2.py out=<page.html>   then scripts/page-comments.py sel=".opt" pick=".opt" """
import sys, io, base64, glob
from pathlib import Path
from PIL import Image
D = Path(__file__).resolve().parent; G = D.parents[1]; R = G.parents[2]
out = sys.argv[1].split("=", 1)[1]; GRASS = (111, 154, 74, 255)
def fig(p): i = Image.open(p).convert("RGBA"); return i.crop(i.getbbox())
def uri(i): b = io.BytesIO(); i.convert("RGB").save(b, "WEBP", lossless=True); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def row(ps, z, gap=9, pad=6):
    f = [fig(p) for p in ps]; H = max(i.height for i in f) + 2 * pad; c = Image.new("RGBA", (sum(i.width + gap for i in f) + gap, H), GRASS); x = gap
    for i in f: c.alpha_composite(i, (x, H - pad - i.height)); x += i.width + gap
    return uri(c.resize((c.width * z, H * z), Image.NEAREST))
fr = lambda f: G / f"frames/{f}/walk/south-east/frame_000.png"
ORC, CHIEF, GOB, NOW = fr("orc-big"), fr("hobgoblin-big"), fr("goblin"), fr("armored-big")
ALD = sorted(glob.glob(str(R / "art/heroes/aldric-pixellab/frames/idle/*.png")))[0]
O = [("1", "r2-1", "Clear iron", "F himself, only the metal changed: cold grey iron on the helmet, shoulder and chest, a little rust at the edges, and a riveted iron shield.", "The shield is hollow in the middle, so it reads a bit like a dish."),
 ("2", "r2-2", "Patchwork scrap", "Three odd scraps bolted over the chest, two crude spikes on the shoulder, an iron plate on the forearm, a torn sheet of iron for a shield.", "The one rusty scrap on his chest still reads a little like leather. I can make it iron."),
 ("3", "r2-3", "Cauldron", "The heavy one: a real cooking pot with its loop handles, a thick slab roped over his chest, a pot-lid shield. My pick: the clearest iron, the clearest joke, and he can't be mistaken for the plain orc.", "The smoothest metal of the three. I'd rough it up with more dents, and square off the soles of his boots.")]
opts = "".join(f'''<section class="opt"><h2>{k}. {n}</h2><p>{d}</p>{f'<p class="weak"><b>Weak spot:</b> {w}</p>' if w else ''}
<div class="two"><figure><img alt="{n}, full drawing" src="{row([D / f'{f}.png'], 4)}"><figcaption>As drawn</figcaption></figure>
<figure><img alt="{n} at game height between a goblin and the orc" src="{row([GOB, D / f'small-{f}.png', ORC], 4)}"><figcaption>At his game height, between a goblin and the orc</figcaption></figure></div></section>''' for k, f, n, d, w in O)
Path(out).write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Crownguard: the scrap Ironclad, round 2</title>
<meta name="claude:search" content="Three variations of the scrap-armoured Ironclad, an armoured orc enemy in a tower defense game, beside today's version and round 1's pick. Each has a comment box and a pick button.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600&family=Jersey+15&display=swap">
<style>*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#3b2417;color:#f6ead2;color-scheme:dark;font:17px/1.5 system-ui,sans-serif;overflow-x:clip}}
h1,h2{{font-family:"Pixelify Sans",system-ui,sans-serif;line-height:1.05;margin:0 0 8px}}h1{{font-size:clamp(32px,6vw,50px)}}h2{{font-size:30px}}p{{margin:0 0 10px;max-width:64ch}}
header,main{{max-width:1240px;margin:0 auto;padding:24px 16px}}.hero{{background:#6f9a4a;overflow-x:auto;padding:12px 16px}}.hero img{{display:block;margin:0 auto;height:auto;min-width:900px;width:min(100%,1500px)}}
img{{image-rendering:pixelated;max-width:100%;display:block}}.hero img{{max-width:none}}.cap{{padding:10px 16px 0;max-width:1240px;margin:0 auto;font-size:15px}}
.opt{{padding:28px 0;border-top:3px solid #8b2a22}}.two{{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end}}figure{{margin:0}}@media(min-width:900px){{.two{{flex-wrap:nowrap}}figure:first-child{{flex:1}}figure:last-child{{flex:1.85}}}}figcaption{{font-size:15px;color:#dcc7a2;padding-top:6px}}.weak{{color:#ffcf8a}}</style></head><body>
<header><h1>The scrap Ironclad, round 2</h1><p>Three variations on F, the scrap breastplate. All three now wear metal that reads as iron and carry an iron shield. Pick one, or mix them ("3 with 2's shoulder").</p></header>
<div class="hero"><img alt="Line-up at game height: today, F, 1, 2, 3, the orc, the Warchief, Sir Aldric" src="{row([NOW, D / 'small-scrap1.png'] + [D / f'small-{f}.png' for _, f, *_ in O] + [ORC, CHIEF, ALD], 3)}"></div>
<p class="cap">All at one scale, left to right: today, round 1 F, then 1, 2 and 3, then the orc, the Warchief and Sir Aldric.</p>
<main>{opts}<section class="opt"><h2>Good to know</h2><p>These are still pictures, not in the game yet. At game height a few faces lost a little detail (eyes and stray red dots). I'll clean the one you pick before he is animated.</p></section></main></body></html>''')
