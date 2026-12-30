#!/usr/bin/env python3
# The Troll Warlord's moves, playing: one self-contained page.  python3 art/hordes/greenwood/warlord/anim-page.py out=<file> ; then scripts/page-comments.py sel=.opt
# (needs .shots/boards/barrowfields_noon.png: scripts/board-shots.mjs only=barrowfields suns=noon)
import sys, os, io, json, base64
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = H + "/../../../../"; out = dict(a.split("=", 1) for a in sys.argv[1:])["out"]
def uri(im): b = io.BytesIO(); im.save(b, "WEBP", lossless=True); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
meta = json.load(open(H + "/clips.json")); C = {}
for k, m in meta.items():
    fs = [Image.open(f"{H}/frames/{k}/{f}").convert("RGBA") for f in sorted(os.listdir(f"{H}/frames/{k}"))]; bb = [f.getbbox() for f in fs]
    b = (min(x[0] for x in bb) - 4, min(x[1] for x in bb) - 4, max(x[2] for x in bb) + 4, max(x[3] for x in bb) + 4); w, h = b[2] - b[0], b[3] - b[1]
    s = Image.new("RGBA", (w * len(fs), h))
    for i, f in enumerate(fs): s.paste(f.crop(b), (i * w, 0))
    C[k] = {"src": uri(s), "w": w, "h": h, "n": len(fs), "ms": m["ms"]}
bd = Image.open(R + ".shots/boards/barrowfields_noon.png").convert("RGB").crop((245, 670, 1005, 900))
cv = lambda k, z, cap="": f'<figure><canvas data-c="{k}" data-z="{z}"></canvas>{f"<figcaption>{cap}</figcaption>" if cap else ""}</figure>'
S = [("Walk", "A slow, heavy march. From behind you can see the two stolen helmets on his belt: a dented bucket helm, and one with a torn red plume.", cv("walk/south-east", 3, "side") + cv("walk/south", 3, "toward you") + cv("walk/north", 3, "away")),
 ("Attack", "His ordinary blow. He whips the iron boulder over his head on its chain and brings it down on whoever is holding him.", cv("attack", 3)),
 ("Ground slam", "Both fists. He heaves the boulder up over his head and drives it into the road. In the game this knocks down the soldiers near him, and he walks on past them.", cv("slam", 3)),
 ("Rock throw", "He rips a mossy boulder out of the road and hurls it at one of your halls, which goes quiet for 3.5 seconds. In the game the boulder will fly on to the hall.", cv("throw", 3)),
 ("War-cry", "He throws his head back and roars, and five more trolls come out of the wood (it was two).", cv("warcry", 3))]
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Troll Warlord, moving</title>
<meta name="claude:search" content="Every move of the Troll Warlord, boss of the Barrowfields (Greenwood 8) in Crownguard, playing as pixel-art loops: his walk from three sides, attack, ground slam, rock throw and war-cry, with a comment box under each.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.txt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}
p{{margin:8px 0;max-width:68ch}}canvas{{image-rendering:pixelated;display:block;max-width:100%}}#road{{width:100%;max-width:1520px;margin:auto;height:auto}}.road{{background:#5d9a3a;margin-top:14px}}
.bar{{position:sticky;top:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;padding:10px 18px;background:#142b18;justify-content:center}}.bar button{{min-height:44px;padding:8px 18px;border-radius:8px;border:0;background:#33603a;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}}.bar button[aria-pressed=true]{{background:#f3efdc;color:#16301a}}.bar button:focus-visible{{outline:3px solid #8fc4ff}}
.opt{{background:#274c2c;margin:28px 0 0;padding-bottom:22px}}.art{{background:#82b256;padding:18px 12px;margin-bottom:16px;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-end}}figure{{margin:0}}figure canvas{{margin:auto}}figcaption{{color:#16301a;font-weight:600;text-align:center}}
.cgn{{margin-left:auto!important;margin-right:auto!important}}footer{{padding:24px 18px 40px}}
</style></head><body>
<header><h1>The Troll Warlord, moving</h1><p>Boss of the Barrowfields (Greenwood 8). Below he marches down his own road at his real pace.</p></header>
<div class="road"><canvas id="road" width="760" height="230"></canvas></div>
<div class="bar"><button data-s="1" aria-pressed="true">Game speed</button><button data-s="0.35" aria-pressed="false">Slow</button><button data-s="0" aria-pressed="false">Paused</button></div>
{"".join(f'<section class="opt"><div class="art">{a}</div><div class="txt"><h2>{n}</h2><p>{t}</p></div></section>' for n, t, a in S)}
<footer><p>PixelLab drew every frame. I only cleaned out stray dust and streaks, because the game adds its own dust and shakes. Attacks are drawn from the side only, as they are for your other foes. Nothing is in the game yet.</p></footer>
<script>{{
const C = {json.dumps(C)}, BD = "{uri(bd)}"; let sp = 1, t = 0, last = 0;
const im = {{}}; for (const k in C) {{ im[k] = new Image(); im[k].src = C[k].src; }} const bd = new Image(); bd.src = BD;
const cs = [...document.querySelectorAll('canvas[data-c]')].map((c) => {{ const d = C[c.dataset.c], z = +c.dataset.z; c.width = d.w; c.height = d.h; c.style.width = d.w * z + 'px'; return [c.getContext('2d'), c.dataset.c, d]; }});
const rd = document.getElementById('road').getContext('2d');
const frame = (d, x) => Math.floor((x % d.ms) / d.ms * d.n);
const draw = () => {{
  for (const [g, k, d] of cs) {{ const once = !k.startsWith('walk'), T = d.ms + (once ? 700 : 0), x = t % T, f = x >= d.ms ? 0 : frame(d, x); g.clearRect(0, 0, d.w, d.h); g.drawImage(im[k], f * d.w, 0, d.w, d.h, 0, 0, d.w, d.h); }}
  rd.clearRect(0, 0, 760, 230); if (bd.width) rd.drawImage(bd, 0, 0);
  const k = 'walk/south-east', d = C[k], x = Math.round((t * 0.07) % 900) - 140; rd.fillStyle = 'rgba(40,24,20,.32)'; rd.beginPath(); rd.ellipse(x + 58, 156, 46, 9, 0, 0, 7); rd.fill();
  rd.drawImage(im[k], frame(d, t) * d.w, 0, d.w, d.h, x, 164 - d.h, d.w, d.h);
}};
const set = (s) => {{ sp = s; document.querySelectorAll('.bar button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === s))); }};
document.querySelectorAll('.bar button').forEach((b) => b.onclick = () => set(+b.dataset.s));
if (matchMedia('(prefers-reduced-motion: reduce)').matches) set(0);
window.__at = (x) => {{ sp = 0; t = x; draw(); }};
const loop = (n) => {{ if (last) t += Math.min(100, n - last) * sp; last = n; draw(); requestAnimationFrame(loop); }}; requestAnimationFrame(loop);
}}</script></body></html>'''
open(out, "w").write(html); print(out, len(html) // 1024, "KB")
