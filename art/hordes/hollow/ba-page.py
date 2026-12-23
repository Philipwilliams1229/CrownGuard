#!/usr/bin/env python3
"""Before | after of redone clips, PLAYING (from anim-page.py): one section a foe, each clip's old loop (frames/<foe>/old-r1/)
beside the new, at one scale and true size; a line-up of the whole army at one scale on top.
  python3 art/hordes/hollow/ba-page.py out=<file.html> notes=ba-notes.json title=... intro=... ask=...
ba-notes.json: { "<foe>": { "name", "does", "new": what changed, "weak", "clips": ["walk/south", ...],
  "extra": [["<dir under frames/<foe>>", "label", ms]] } }  (foes in the file's order; then scripts/page-comments.py)"""
import base64, io, json, sys, html, glob
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
q = dict(a.split("=", 1) for a in sys.argv[1:])
notes = json.loads(Path(q["notes"]).read_text()) if "notes" in q else {}
foes = q.get("foes", "").split(",") if q.get("foes") else sorted(p.parent.name for p in (HERE / "frames").glob("*/manifest.json"))
LABEL = {"south-east": "side", "south": "toward us", "north": "away"}
NAMES = {"walk": "Walk", "run": "Run", "fly": "Fly", "attack": "Attack", "chant": "Chant (heal)", "raise": "Raise the dead",
         "horn": "War horn", "strike": "Strike", "shoot": "Shoot", "toll": "Toll the bell", "hover": "Hover"}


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
def cell(files, key, ms, label):
    src, cw, ch, n = strip(files)
    data[key] = {"src": src, "w": cw, "h": ch, "n": n, "ms": ms}
    return (f'<div class="cell"><canvas data-k="{key}" class="big"></canvas><canvas data-k="{key}" data-z="1"></canvas>'
            f'<div class="lab">{html.escape(label)}</div></div>')
def fr(d): return sorted(glob.glob(str(HERE / "frames" / d / "frame_*.png")))
def still(d, box=None):
    im = Image.open(fr(d)[0]).convert("RGBA"); return im.crop(im.getbbox())
def lineup(ims):
    w = sum(i.width for i in ims) + 10 * (len(ims) + 1); h = max(i.height for i in ims)
    s = Image.new("RGBA", (w, h)); x = 10
    for i in ims: s.alpha_composite(i, (x, h - i.height)); x += i.width + 10
    b = io.BytesIO(); s.save(b, "WEBP", lossless=True)
    return f'<img class="lu" style="--w:{w};--h:{h}" src="data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}" alt="">'
hero = Image.open(HERE.parents[1] / "heroes/aldric-pixellab/frames/idle/frame_000.png").convert("RGBA"); hero = hero.crop(hero.getbbox())
ORDER = ["ghoul", "skeleton", "bonearcher", "wraith", "gravecaller", "wight", "ghast", "crypt", "amalgam"]
run = lambda f: "run" if f == "ghoul" else "walk"
def old(f): return f"{f}/old-r1/{run(f)}/south-east" if fr(f"{f}/old-r1/{run(f)}/south-east") else f"{f}/{run(f)}/south-east"
sections.append('<section class="nobox"><h2>The whole army at one scale</h2><div class="lab2">In the game now</div><div class="scroll">' + lineup([hero] + [still(old(f)) for f in ORDER])
    + '</div><div class="lab2">New</div><div class="scroll">' + lineup([hero] + [still(f"{f}/{run(f)}/south-east") for f in ORDER]) + '</div><p class="does">Sir Aldric first, then: Ghoul, Risen, Barrow Archer, Wraith, Gravecaller, Barrow Wight, Plague Ghast, Crypt Warden, Grave Amalgam.</p></section>')
for foe, n in notes.items():
    man = json.loads((HERE / "frames" / foe / "manifest.json").read_text())["clips"]; rows = []
    for cd in n["clips"]:
        clip, d = cd.split("/"); lab = f"{NAMES.get(clip, clip)}, {LABEL.get(d, d)}"; cs = []
        o = fr(f"{foe}/old-r1/{cd}"); ms = man[clip].get("ms", 800)
        if o: cs.append(cell(o, f"{foe}/old/{cd}", n.get("oldms", {}).get(clip, ms), "Now: " + lab))
        cs.append(cell(fr(f"{foe}/{cd}"), f"{foe}/{cd}", ms, "New: " + lab)); rows.append('<div class="pair">' + "".join(cs) + "</div>")
    for d, lab, ms in n.get("extra", []): rows.append('<div class="pair">' + cell(fr(f"{foe}/{d}"), f"{foe}/{d}", ms, lab) + "</div>")
    p = lambda c, k, t="": f'<p class="{c}">{t}{html.escape(n[k])}</p>' if n.get(k) else ""
    sections.append(f'<section><h2>{html.escape(n["name"])}</h2>{p("does", "does")}{p("new", "new", "<b>What is new:</b> ")}{p("weak", "weak", "Weak: ")}<div class="row">{"".join(rows)}</div></section>')

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(q.get("title", "Crownguard: the Greenwood horde, animations"))}</title>
<meta name="claude:search" content="Playing pixel-art animation loops for a tower defense game's enemy roster: each foe walking from the side, toward and away from the viewer, attacking and casting, at true size and enlarged.">
<style>
:root{{color-scheme:dark}}
body{{margin:0;background:#1e2230;color:#e8e4d8;font:16px/1.45 system-ui,sans-serif;--z:3}}
header,footer{{padding:16px 18px;max-width:900px}} h1{{font-size:22px;margin:0 0 6px}} h2{{font-size:18px;margin:0 0 6px}}
section{{padding:14px 18px;border-top:1px solid #343a4c}}
.row{{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}}
.cell{{background:#7fae55;border-radius:8px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px}}
canvas{{image-rendering:pixelated;display:block}}
.lab{{font-weight:600;color:#1b2410;font-size:13px}} .does{{margin:0 0 6px;max-width:760px;color:#c9c4b4;font-size:15px}} .weak{{color:#f0a0a0;margin:0 0 8px;font-size:14px}}
.pair{{display:flex;gap:4px;flex-wrap:wrap;align-items:flex-end;padding:6px;border-radius:10px;background:#2a3042;max-width:100%}} .cell{{max-width:100%;box-sizing:border-box;overflow:auto}} .new{{margin:0 0 6px;max-width:760px}} .scroll{{overflow-x:auto;background:#7fae55;border-radius:8px;padding:10px 0;margin:4px 0 10px}} .lu{{width:calc(var(--w)*2px);height:calc(var(--h)*2px);image-rendering:pixelated;display:block}} .lab2{{font-weight:600;color:#c9c4b4}}
.bar{{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;align-items:center}} .bar button{{font:inherit;padding:6px 12px;border-radius:6px;border:0;background:#3a4258;color:#fff;min-height:36px}}
.bar button.on{{background:#c9a040;color:#1b1b1b}} .ask{{font-size:19px;font-weight:700;color:#f0d070}}
</style></head><body>
<header><h1>{html.escape(q.get("title", "Crownguard: the Greenwood horde, animations"))}</h1><p>{q.get("intro", "Every foe's moves, playing. The side view is mirrored in the game when a foe walks left; toward us is walking down the screen, away is walking up. Each loop is shown enlarged and at true size.")}</p>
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
