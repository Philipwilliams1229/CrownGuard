#!/usr/bin/env python3
"""The owner's first look at the Rime Jarl on his war-mammoth: today's, A, B and a line-up.
  python3 art/hordes/rime/jarl-page.py out=<file.html>   (then scripts/page-comments.py sel=".opt" pick=".opt")"""
import base64, io, sys, html
from pathlib import Path
from PIL import Image
H = Path(__file__).resolve().parent
q = dict(a.split("=", 1) for a in sys.argv[1:])
def trim(p):
    im = Image.open(p).convert("RGBA"); return im.crop(im.getbbox())
def uri(im, z=1):
    im = im.resize((im.width * z, im.height * z), Image.NEAREST); b = io.BytesIO(); im.save(b, "WEBP", lossless=True)
    return f'<img src="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" width="{im.width}" height="{im.height}" alt="">'
def fig(im, z, lab): return f'<figure>{uri(im, z)}<figcaption>{html.escape(lab)}</figcaption></figure>'
men = [("Sir Aldric", H.parents[1] / "heroes/aldric-pixellab/frames/idle/frame_000.png"), ("thrall", H / "pass1/thrall-A.png"), ("huscarl", H / "big/huscarl-pick.png"),
       ("frost giant 1", H / "big/frostgiant-7.png"), ("Jarl A", H / "jarl/A.png"), ("Jarl B", H / "jarl/B.png")]
ims = [trim(p) for _, p in men]; W = sum(i.width + 10 for i in ims); Hh = max(i.height for i in ims) + 8
lu = Image.new("RGBA", (W, Hh), (127, 174, 85, 255)); x = 5
for i in ims: lu.alpha_composite(i, (x, Hh - 4 - i.height)); x += i.width + 10
now = Image.open(H / "today/rimejarl-board.png").convert("RGB").crop((300, 575, 620, 895))
opts = [("A", "ours, restyled", "The Jarl you have now, redrawn: shaggy brown mammoth with ringed tusks, wooden saddle, teal and gold cloth with the checker trim, white fur mantle and beard, long axe, teal pennant behind him.",
         "The rider's eyes are too small to read at true size. The pennant's emblem is a squiggle. Seen toward us he is still turned a little to the side, and his axe has swapped hands there."),
        ("B", "fresh take", "A new design: a blue-black, frost-matted mammoth in a steel war mask with bladed tusks. The Jarl stands in a longship's bow lashed to its back, war-horn in one fist and a spear-axe in the other, round shields hung along the side.",
         "Taller than planned, and big-bellied. His mail is a bit speckled and busy. The shields' plain gold ring was put on by script. Toward us, the dragon head on the prow has shrunk to a post.")]
secs = "".join(f'''<section class="opt"><h2>Rime Jarl {k}: {html.escape(t)}</h2><p>{html.escape(d)}</p><p class="weak">Weak: {html.escape(w)}</p><div class="row">
{fig(trim(H / f"jarl/{k}.png"), 3, "side, 3x")}{fig(trim(H / f"jarl/{k}.png"), 1, "true size")}{fig(trim(H / f"jarl/{k}-s.png"), 1, "toward us, rough")}{fig(trim(H / f"jarl/{k}-n.png"), 1, "away, rough")}</div></section>''' for k, t, d, w in opts)
T = "Crownguard: the Rime Jarl on his war-mammoth, first look"
Path(q["out"]).write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{T}</title>
<style>body{{margin:0;background:#1d2128;color:#ece6d6;font:16px/1.45 system-ui,sans-serif}}header,section,footer{{padding:16px 18px;border-bottom:1px solid #333a45}}h1{{font-size:22px;margin:0 0 8px}}h2{{font-size:19px;margin:0 0 6px}}p{{max-width:820px;margin:0 0 8px}}
.weak{{color:#f0a0a0;font-size:14px}}.row{{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin-bottom:12px}}figure{{margin:0;background:#7fae55;border-radius:8px;padding:10px;max-width:100%;box-sizing:border-box}}figcaption{{color:#1b2410;font-weight:600;font-size:13px;margin-top:6px}}
img{{image-rendering:pixelated;max-width:100%;height:auto;display:block}}.ask{{font-size:18px;font-weight:600;color:#f0d070}}</style></head><body>
<header><h1>{T}</h1><p>The boss of the Rime chapter, two designs. In the game he rides down up to three soldiers at a time, his song freezes the halls he passes, his horn calls a longship to the beach, and nothing slows or stuns him. Both are drawn big: he is about one and a half times a hero, the mammoth bigger still. Nothing is animated yet.</p>
<div class="row">{fig(now.resize((now.width // 2, now.height // 2), Image.NEAREST), 2, "in the game today")}{fig(lu, 1, "true size, left to right: " + ", ".join(n for n, _ in men))}</div></header>
{secs}<footer><p class="ask">Which Jarl: A or B?</p></footer></body></html>''')
