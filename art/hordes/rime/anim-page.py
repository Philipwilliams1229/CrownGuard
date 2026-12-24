#!/usr/bin/env python3
"""The owner's animation page: every foe's clips PLAYING, each at true size and enlarged.
Reads art/hordes/greenwood/frames/<foe>/manifest.json and the frames; every clip becomes one horizontal WebP strip
inlined in the page and played on a canvas.
  python3 art/hordes/greenwood/anim-page.py out=<file.html> [foes=goblin,wolf,...] [notes=anim-notes.json]
anim-notes.json: { "<foe>": { "name": "...", "weak": "..." } }"""
import base64, io, json, sys, html, glob
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
q = dict(a.split("=", 1) for a in sys.argv[1:])
notes = json.loads(Path(q["notes"]).read_text()) if "notes" in q else {}
foes = q.get("foes", "").split(",") if q.get("foes") else sorted(p.parent.name for p in (HERE / "frames").glob("*/manifest.json"))
LABEL = {"south-east": "side", "south": "toward us", "north": "away"}
NAMES = {"walk": "Walk", "run": "Run", "fly": "Fly", "attack": "Attack", "chant": "War-chant", "freeze-walk": "Frost shroud while walking", "chant-walk": "War-chant while walking", "attack-rage": "Attack, raging", "rage": "Rage run (past half health)", "raise": "Raise the dead",
         "horn": "War horn", "strike": "Strike", "cast": "Cast", "freeze": "Frost shroud (freezes a hall)"}


def label(clip):
    if clip.endswith("-prefix"):
        return NAMES.get(clip[:-7], clip[:-7]) + " (before the fix)"
    return NAMES.get(clip, clip)


def strip(files):
    ims = [Image.open(f).convert("RGBA") for f in files]
    w = max(i.width for i in ims); h = max(i.height for i in ims)
    # crop every frame to the union of the clip's content, so the figure is as big as it can be in its cell
    box = None
    for i in ims:
        b = i.getbbox()
        if b: box = b if not box else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    box = box or (0, 0, w, h)
    cw, ch = box[2] - box[0], box[3] - box[1]
    s = Image.new("RGBA", (cw * len(ims), ch))
    for k, i in enumerate(ims):
        s.alpha_composite(i.crop(box), (k * cw, 0))
    buf = io.BytesIO(); s.save(buf, "WEBP", lossless=True)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode(), cw, ch, len(ims)


sections, data = [], {}
for foe in foes:
    man = json.loads((HERE / "frames" / foe / "manifest.json").read_text())
    cells = []
    for clip, c in man["clips"].items():
        if "all" not in q and any(x in clip for x in ("-prefix", "-scripted", "-old")): continue   # superseded tries (all=1 shows them)
        for d in c["dirs"]:
            files = sorted(glob.glob(str(HERE / "frames" / foe / clip / d / "frame_*.png")))
            if not files: continue
            order = c.get("frames")  # a play order (list for every direction, or {dir: list}): originals untouched
            if isinstance(order, dict): order = order.get(d)
            if order: files = [files[i] for i in order]
            key = f"{foe}/{clip}/{d}"
            src, cw, ch, n = strip(files)
            data[key] = {"src": src, "w": cw, "h": ch, "n": n, "ms": c.get("ms", 800)}
            cells.append(f'<div class="cell"><canvas data-k="{key}" class="big"></canvas><canvas data-k="{key}" data-z="1"></canvas>'
                         f'<div class="lab">{html.escape(label(clip))}, {LABEL.get(d, d)}</div></div>')
    n = notes.get(foe, {})
    weak = f'<p class="weak">Weak: {html.escape(n["weak"])}</p>' if n.get("weak") else ""
    weak = (f'<p class="does">{html.escape(n["does"])}</p>' if n.get("does") else "") + weak
    sections.append(f'<section><h2>{html.escape(n.get("name", foe))}</h2>{weak}<div class="row">{"".join(cells)}</div></section>')

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(q.get("title", "Crownguard: the Rime Clans, animations"))}</title>
<meta name="claude:search" content="Playing pixel-art animation loops for a tower defense game's enemy roster: each foe walking from the side, toward and away from the viewer, attacking and casting, at true size and enlarged.">
<style>
:root{{color-scheme:dark}}
body{{margin:0;background:#1e2230;color:#e8e4d8;font:16px/1.45 system-ui,sans-serif;--z:3}}
header,footer{{padding:16px 18px;max-width:900px}} h1{{font-size:22px;margin:0 0 6px}} h2{{font-size:18px;margin:0 0 6px}}
section{{padding:14px 18px;border-top:1px solid #343a4c}}
.row{{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}}
.cell{{background:#7fae55;border-radius:8px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px}}
canvas{{image-rendering:pixelated;display:block}}
.lab{{font-weight:600;color:#1b2410;font-size:13px}} .does{{margin:0 0 8px;color:#cfc8b4;font-size:15px;max-width:760px}} .weak{{color:#f0a0a0;margin:0 0 8px;font-size:14px}}
.bar{{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;align-items:center}} .bar button{{font:inherit;padding:6px 12px;border-radius:6px;border:0;background:#3a4258;color:#fff;min-height:36px}}
.bar button.on{{background:#c9a040;color:#1b1b1b}} .ask{{font-size:19px;font-weight:700;color:#f0d070}}
</style></head><body>
<header><h1>{html.escape(q.get("title", "Crownguard: the Rime Clans, animations"))}</h1><p>{q.get("intro", "Every foe's moves, playing. The side view is mirrored in the game when a foe walks left; toward us is walking down the screen, away is walking up. Each loop is shown enlarged and at true size.")}</p>
<div class="bar">Enlarged: <button data-z="2">2x</button><button data-z="3" class="on">3x</button><button data-z="4">4x</button>
&nbsp; Speed: <button data-s="0.5">slow</button><button data-s="1" class="on">normal</button></div></header>
{''.join(sections)}
<footer><p class="ask">{html.escape(q.get("ask", "Which moves look right, and which need another go?"))}</p></footer>
<script>
{{
const D = {json.dumps(data)};
let Z = innerWidth < 700 ? 2 : 3, S = 1;
const imgs = {{}};
for (const k in D) {{ const im = new Image(); im.src = D[k].src; imgs[k] = im; }}
const cvs = [...document.querySelectorAll('canvas')];
function size() {{ for (const c of cvs) {{ const d = D[c.dataset.k], z = c.dataset.z ? 1 : Z; c.width = d.w; c.height = d.h; c.style.width = d.w * z + 'px'; c.style.height = d.h * z + 'px'; }} }}
size();
document.querySelectorAll('[data-z]').forEach(b => {{ if (b.tagName !== 'BUTTON') return; b.classList.toggle('on', +b.dataset.z === Z);
  b.onclick = () => {{ Z = +b.dataset.z; document.querySelectorAll('button[data-z]').forEach(x => x.classList.toggle('on', x === b)); size(); }}; }});
document.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => {{ S = +b.dataset.s; document.querySelectorAll('button[data-s]').forEach(x => x.classList.toggle('on', x === b)); }});
let t0 = performance.now(), T = 0, last = t0;
function tick(now) {{ T += (now - last) * S; last = now;
  for (const c of cvs) {{ const d = D[c.dataset.k], im = imgs[c.dataset.k]; if (!im.complete) continue;
    const f = Math.floor(T / (d.ms / d.n)) % d.n, x = c.getContext('2d'); x.clearRect(0, 0, d.w, d.h); x.drawImage(im, f * d.w, 0, d.w, d.h, 0, 0, d.w, d.h); }}
  requestAnimationFrame(tick); }}
requestAnimationFrame(tick);
}}
</script></body></html>"""
Path(q["out"]).parent.mkdir(parents=True, exist_ok=True)
Path(q["out"]).write_text(page)
print(q["out"], len(page) // 1024, "KB", len(data), "loops")
