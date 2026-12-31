#!/usr/bin/env python3
# The Goblin King in every clip, playing: one self-contained page.  python3 art/hordes/greenwood/ironhob/anim-page.py board=<empty Warrens board, 1680 x 1120> out=<file> ; then scripts/page-comments.py sel=.opt
import sys, os, io, json, base64
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); A = dict(a.split("=", 1) for a in sys.argv[1:]); out = A["out"]
def uri(im, **k): b = io.BytesIO(); im.save(b, "WEBP", **(k or {"lossless": True})); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
C = {}
M = json.load(open(H + "/clips.json"))
def add(key, d, ms, foot, room=0):
    fs = [Image.open(f"{d}/{f}").convert("RGBA") for f in sorted(os.listdir(d)) if f.endswith(".png")]; bb = [f.getbbox() for f in fs]
    b = (min(x[0] for x in bb) - 2, min(x[1] for x in bb) - 2, max(x[2] for x in bb) + 2, max(x[3] for x in bb) + 2); b = (b[0] - (room if key.endswith("-w") else 0), b[1], b[2] + (0 if key.endswith("-w") else room), b[3]); w, h = b[2] - b[0], b[3] - b[1]; s = Image.new("RGBA", (w * len(fs), h))
    for i, f in enumerate(fs): s.paste(f.crop(b), (i * w, 0))
    C[key] = {"src": uri(s), "w": w, "h": h, "n": len(fs), "ms": ms, "ox": foot[0] - b[0], "oy": foot[1] - b[1]}
G = H + "/../frames/"
for k, d, foot in (("side", "walk/south-east", (66, 138)), ("left", "walk/south-west", (66, 136)), ("front", "walk/south", (66, 137)), ("back", "walk/north", (76, 137)), *((n + w, n + w, f) for n in ("attack", "horn", "kick", "throw", "death")
        for w, f in (("", (66, 138) if n == "horn" else (94, 172)), ("-w", (66, 136) if n == "horn" else (146, 172))))): add(k, f"{H}/frames/{d}", M[d]["ms"], foot, 70 if k[:5] == "throw" else 0)
add("chief", G + "hobgoblin-big/walk/south-east", 1000, (62, 146)); add("troll", G + "troll-big/walk/south-east", 1100, (82, 137)); add("goblin", G + "goblin/walk/south-east", 600, (32, 53))
bd = Image.open(A["board"]).convert("RGB")
cv = lambda k, z, cap="": f'<figure><canvas data-c="{k}" data-z="{z}"></canvas>{f"<figcaption>{cap}</figcaption>" if cap else ""}</figure>'
pair = lambda n: cv(n + "-w", 3, "facing left") + cv(n, 3, "facing right")
S = [("Walk", "Four sides now. Facing left is its own drawing instead of a mirror, so the axe stays in his right hand and the spear in his left.", cv("left", 3, "left") + cv("side", 3, "right") + cv("front", 3, "toward you") + cv("back", 3, "away")),
 ("Attack", "The axe chop, then the long stab with the banner spear that reaches the soldier behind the first one.", pair("attack")),
 ("The horn", "He leaves the spear standing, takes the horn off his belt and calls the tribes.", pair("horn")),
 ("The kick", "He boots a soldier back down the road.", pair("kick")),
 ("The axe throw", "For a hero or an archer standing back. Then he pulls a spare from under his cloak.", pair("throw")),
 ("His death", "He drops to his knees, the crown rolls away, and he falls.", pair("death")),
 ("Next to his army", "A goblin, the Warchief with his new plain spear, the King, and a troll, all at the sizes they have in the game.", cv("goblin", 2, "goblin") + cv("chief", 2, "Warchief") + cv("side", 2, "Goblin King") + cv("troll", 2, "troll"))]
html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Crownguard: the Goblin King, moving</title>
<meta name="claude:search" content="The Goblin King, new boss of The Goblin Warrens (Greenwood 15) in Crownguard, playing as pixel-art loops: his walk from four sides, axe and spear attack, horn, kick, axe throw and death, facing left and right, with a comment box under each.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap">
<style>
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1d3b22;color:#f3efdc;font:17px/1.5 system-ui,sans-serif;color-scheme:dark;overflow-x:clip}}
header,.txt,footer{{max-width:1100px;margin:auto;padding:0 18px}}header{{padding-top:22px}}h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}h1{{font-size:46px}}h2{{font-size:38px;color:#fff}}
p{{margin:8px 0;max-width:68ch}}canvas{{image-rendering:pixelated;display:block;max-width:100%}}#road{{width:100%;max-width:1680px;margin:auto;height:auto}}.road{{background:#5d9a3a;margin-top:14px}}
.bar{{position:sticky;top:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;padding:10px 18px;background:#142b18;justify-content:center}}.bar button{{min-height:44px;padding:8px 18px;border-radius:8px;border:0;background:#33603a;color:#fff;font:600 16px system-ui,sans-serif;cursor:pointer}}.bar button[aria-pressed=true]{{background:#f3efdc;color:#16301a}}.bar button:focus-visible{{outline:3px solid #8fc4ff}}
.opt{{background:#274c2c;margin:28px 0 0;padding-bottom:22px}}.art{{background:#82b256;padding:18px 12px;margin-bottom:16px;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:flex-end}}figure{{margin:0}}figure canvas{{margin:auto}}figcaption{{color:#16301a;font-weight:600;text-align:center}}
.cgn{{margin-left:auto!important;margin-right:auto!important}}footer{{padding:24px 18px 40px}}
</style></head><body>
<header><h1>The Goblin King, moving</h1><p>New boss of The Goblin Warrens (Greenwood 15). Here he marches down his own road, at his size in the game.</p></header>
<div class="road"><canvas id="road" width="1680" height="1120"></canvas></div>
<div class="bar"><button data-s="1" aria-pressed="true">Game speed</button><button data-s="0.35" aria-pressed="false">Slow</button><button data-s="0" aria-pressed="false">Paused</button></div>
{"".join(f'<section class="opt"><div class="art">{a}</div><div class="txt"><h2>{n}</h2><p>{t}</p></div></section>' for n, t, a in S)}
<footer><p>PixelLab drew every frame. I took out its dust and swooshes, because the game adds its own. The attacks, horn and death are drawn from the two sides only, like your other foes. He isn't in the game yet.</p></footer>
<script>{{
const C = {json.dumps(C)}, BD = "{uri(bd, quality=82)}", AX = "{uri(Image.open(H + "/axe.png").convert("RGBA"))}"; let sp = 1, t = 0, last = 0;
const im = {{}}; for (const k in C) {{ im[k] = new Image(); im[k].src = C[k].src; }} const bd = new Image(); bd.src = BD; const fly = new Image(); fly.src = AX;
const cs = [...document.querySelectorAll('canvas[data-c]')].map((c) => {{ const d = C[c.dataset.c], z = +c.dataset.z; c.width = d.w; c.height = d.h; c.style.width = d.w * z + 'px'; return [c.getContext('2d'), c.dataset.c, d]; }});
const rd = document.getElementById('road').getContext('2d');
const P = [[60, 235], [512, 235], [512, 525], [228, 525], [228, 812], [608, 812], [608, 1004], [992, 1004], [992, 628], [802, 628], [802, 332], [1184, 332], [1184, 625], [1378, 625], [1378, 900], [1560, 900]], SEG = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
const frame = (d, x) => Math.floor((x % d.ms) / d.ms * d.n);
const draw = () => {{
  for (const [g, k, d] of cs) {{ const n = k.split('-')[0], once = ['attack', 'horn', 'kick', 'throw', 'death'].includes(n), T = d.ms + (n === 'death' ? 1800 : once ? 700 : 0), x = t % T, f = x >= d.ms ? (n === 'death' ? d.n - 1 : 0) : frame(d, x);
    g.clearRect(0, 0, d.w, d.h); g.drawImage(im[k], f * d.w, 0, d.w, d.h, 0, 0, d.w, d.h);
    const q = x - 3 * d.ms / d.n; if (n === 'throw' && q >= 0 && q < 700 && fly.width) {{ const s = k === n ? 1 : -1; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(d.ox + s * (52 + q * 0.3)), Math.round(d.oy - 78 + q * q * 0.00012)); g.scale(-s, 1); g.rotate(-Math.floor(q / 55) * Math.PI / 4); g.drawImage(fly, -11, -18); g.restore(); }} }}
  if (!bd.width) return; rd.imageSmoothingEnabled = false; rd.drawImage(bd, 0, 0);
  let s = (t * 0.075) % LEN, i = 0; while (s > SEG[i]) s -= SEG[i++];
  const [ax, ay] = P[i], [bx, by] = P[i + 1], u = s / SEG[i], x = Math.round(ax + (bx - ax) * u), y = Math.round(ay + (by - ay) * u);
  const up = by < ay && ax === bx, dn = by > ay && ax === bx, k = up ? 'back' : dn ? 'front' : bx < ax ? 'left' : 'side', d = C[k];
  rd.fillStyle = 'rgba(40,24,20,.32)'; rd.beginPath(); rd.ellipse(x, y - 2, 34, 9, 0, 0, 7); rd.fill();
  rd.save(); rd.translate(x, y); rd.drawImage(im[k], frame(d, t) * d.w, 0, d.w, d.h, -d.ox, -d.oy, d.w, d.h); rd.restore();
}};
const set = (s) => {{ sp = s; document.querySelectorAll('.bar button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.s === s))); }};
document.querySelectorAll('.bar button').forEach((b) => b.onclick = () => set(+b.dataset.s));
if (matchMedia('(prefers-reduced-motion: reduce)').matches) set(0);
window.__at = (x) => {{ sp = 0; t = x; draw(); }};
const loop = (n) => {{ if (last) t += Math.min(100, n - last) * sp; last = n; draw(); requestAnimationFrame(loop); }}; requestAnimationFrame(loop);
}}</script></body></html>'''
open(out, "w").write(html); print(out, len(html) // 1024, "KB")
