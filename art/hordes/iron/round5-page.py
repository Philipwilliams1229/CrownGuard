#!/usr/bin/env python3
"""Round 5 page: the Iron army's last views (before | after, playing) and the Lord Marshal's first look.
  python3 art/hordes/iron/round5-page.py out=<file.html> [marshal_fix_A=<png>] [marshal_fix_B=<png>]"""
import base64, io, json, sys, html, glob
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent
q = dict(a.split("=", 1) for a in sys.argv[1:])
F = HERE / "frames"
data = {}

def strip(files, key, ms):
    ims = [Image.open(f).convert("RGBA") for f in files]
    box = None
    for i in ims:
        b = i.getbbox()
        if b: box = b if not box else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    cw, ch = box[2] - box[0], box[3] - box[1]
    s = Image.new("RGBA", (cw * len(ims), ch))
    for k, i in enumerate(ims): s.alpha_composite(i.crop(box), (k * cw, 0))
    buf = io.BytesIO(); s.save(buf, "WEBP", lossless=True)
    data[key] = {"src": "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode(), "w": cw, "h": ch, "n": len(ims), "ms": ms}
    return key

def clip(foe, d, ms):
    files = sorted(glob.glob(str(F / foe / d / "frame_*.png")))
    return strip(files, f"{foe}/{d}", ms)

def cell(key, lab, big=True):
    b = f'<canvas data-k="{key}" class="big"></canvas>' if big else ""
    return f'<div class="cell">{b}<canvas data-k="{key}" data-z="1"></canvas><div class="lab">{html.escape(lab)}</div></div>'

def pair(title, what, before, after, weak=""):
    w = f'<p class="weak">Weak: {html.escape(weak)}</p>' if weak else ""
    return (f'<section><h2>{html.escape(title)}</h2><p>{html.escape(what)}</p>{w}'
            f'<h3>Before</h3><div class="row">{"".join(before)}</div>'
            f'<h3>After</h3><div class="row">{"".join(after)}</div></section>')

S = []
S.append(pair("3. The gryphon knight's size",
  "From the front and behind, the gryphon read bigger than its side (wings 110-116 px wide against the side's 95). Redrawn at the side's size; the side is unchanged, as you asked (riders the size of normal troops).",
  [cell(clip("gryphon", "fly/east", 800), "side"), cell(clip("gryphon", "fly/south", 800), "toward us (old, too big)"), cell(clip("gryphon", "fly/north", 800), "away (old, too big)")],
  [cell(clip("gryphon", "fly/east", 800), "side (unchanged)"), cell(clip("gryphon", "fly2-orig/south", 800), "toward us, your first look"), cell(clip("gryphon", "fly2/south", 800), "toward us (fixed)"), cell(clip("gryphon", "fly2/north", 800), "away (new)")],
  "Your note: hide the tower emblems from the front. Now the saddle cloths are seen edge-on (narrow red strips, no tower). We also fixed one thing you didn't ask for: from the front the knight's helm read as a skull, so it is the side view's steel helm with a visor slit now (say if you'd rather keep it). Weak: the strips read as a dark red edge at true size; the visor slit is short in a couple of frames."))
S.append(pair("4. The riderless gryphon (when its knight rolls clear)",
  "Now side-on in every heading; after: front and back at the new size.",
  [cell(clip("gryphon", "riderless/east", 800), "side, also used up and down")],
  [cell(clip("gryphon", "riderless/east", 800), "side"), cell(clip("gryphon", "riderless-orig/south", 800), "toward us, your first look"), cell(clip("gryphon", "riderless/south", 800), "toward us (fixed: head plate back, cloths edge-on)"), cell(clip("gryphon", "riderless/north", 800), "away (new)")]))
V = {"east": "side", "south": "toward us", "north": "away"}
def row(d, dirs, ms, tag=""):
    return [cell(clip("cavalier", f"{d}/{x}", ms), V[x] + tag) for x in dirs]
S.append(pair("0. The cavalier at 1.25x (horse and rider together)",
  "Your second note: tuck the lance under his arm, angled toward the horse's front. From behind a level lance pointing up the road is hidden by his own body, so only the butt under his elbow and the tip beside his helmet can show: two takes below (take 2 is our advisor's fix, one straight pole and no pennant). Pick one. Your pick: the horse 1.25x, redrawn at that size from the approved design (about 60 -> 75 px tall, 97 -> 121 long with the lance), not stretched. Before is today's size.",
  row("gallop", ["east", "south", "north"], 640) + [cell(clip("cavalier", "gallop125-orig/north", 640), "away at 1.25x, your first look (lance up)")], row("gallop125", ["east", "south"], 640) + [cell(clip("cavalier", "gallop125/north", 640), "away, last version (you said: too far out)"), cell(clip("cavalier", "gallop125-a/north", 640), "away, take 1: couched, butt and tip show"), cell(clip("cavalier", "gallop125-c/north", 640), "away, take 2: one straight pole, no pennant (our pick)")],
  "the rider's leg makes a white zig-zag on the caparison from the side (as today)."))
S.append(pair("0.1 The cavalier's lance charge at 1.25x",
  "The lance strikes on the same frame as today's.",
  row("attack", ["east"], 900), row("attack125", ["east"], 900),
  "on the thrust frame the pennant reads as a small broken flag at the lance tip."))
S.append(pair("0.2 The riderless horse at 1.25x (when the knight rolls clear, the horse falls alone)",
  "Today it showed side-on in every heading; now front and back too, at the new size.",
  row("riderless", ["east"], 800, ", also used up and down"), row("riderless125", ["east", "south", "north"], 800)))
S.append(pair("0.3 The loose horse at 1.25x (a knight thrown by thunder)",
  "Today it gallops side-on whichever way it runs; now its own gallop toward us and away, at the new size.",
  row("riderless-gallop", ["east"], 640, ", also used up and down"), row("riderless-gallop125", ["east", "south", "north"], 640),
  "toward us the horse lifts its forehand high mid-stride (a big bob), and in a few frames its forelock bunches into a small dark shape."))
S.append(pair("1. The Battle Chaplain's chant (his heal)",
  "Your note: a bit of light when he raises the lantern, and from behind the lantern hangs down. Now a warm glow rises with the lantern, fullest on the heal (a brighter flame, a soft halo, a warm edge on his sleeve and hat, a few gold motes), drawn into his frames so it shows with Lighting effects off (with it on, the lantern also lights those near him). From behind, the lantern hangs below his raised hand.",
  [cell(clip("chaplain", "chant/south-east", 1400), "side, the first version"), cell(clip("chaplain", "chant/south", 1400), "toward us, the first version"), cell(clip("chaplain", "chant/north", 1400), "away, the first version")],
  [cell(clip("chaplain", "chant2/south-east", 1400), "side (new)"), cell(clip("chaplain", "chant2/south", 1400), "toward us (new)"), cell(clip("chaplain", "chant2/north", 1400), "away (new)")],
  "the glow is subtle at true size (you asked for a bit; it can be stronger); from behind his arm only reaches shoulder height, so the lantern hangs beside his head rather than high above."))
S.append(pair("2. The Aegis Magister's ward (his shield spell)",
  "Your note: a light-blue glow as he lifts it, the staff straight up in the side view, and a lower elbow toward us. Now the crystal glows (brighter core, a light-blue sparkle round it, a cool edge on his hood, a few motes), fullest as the shields land, drawn into his frames so it shows with Lighting effects off. From the side he lifts the staff straight up in front of him; toward us his elbow stays down.",
  [cell(clip("magister", "ward/south-east", 1300), "side, the first version"), cell(clip("magister", "ward/south", 1300), "toward us, the first version"), cell(clip("magister", "ward/north", 1300), "away, the first version")],
  [cell(clip("magister", "ward2/south-east", 1300), "side (new)"), cell(clip("magister", "ward2/south", 1300), "toward us (new)"), cell(clip("magister", "ward2/north", 1300), "away (new)")],
  "the side lift is small (about a crystal's height) and his elbow doesn't move; the glow reads as a sparkle more than a soft halo; from behind the crystal is mostly gold cage, so the glow there is mostly the sparkle."))

def still(path, key):
    return strip([path], key, 1000)
P = HERE / "pass5"
ROLE = "Boss of the Iron Marches (the king's brother, the traitor already crowned). His banner drives the whole column faster and harder: every soldier near him is quicker and better armoured, and he rides down the first two knights that try to hold him. Cut him down and the army falters. 5000 health, 5 shield pips."
mc = []
for k, name, desc, weak in [
    ("take1", "Take 1: the first B carried over", "YOUR PICK, with a smaller head: head and crown are about a fifth of his height again, as on the first B, redrawn at that size (not shrunk). Same jagged crown with red gems, gold eye slit and full slanted jaw; a little of the red collar is back behind his neck. His body is unchanged: crisp dark iron plates, the steel mace, the gold tower.", "the crown's points are simpler than the first B's, to stay clear at this size; the tower on his tabard is narrow."),
    ("take2", "Take 2: a fresh drawing, more menacing", "A new drawing in the same spirit: a crowned bucket helm with a gold T slit and a prow jaw, spiked pauldrons, near-black iron with gold trim, a long cloak, the banner on his back, the steel mace low in his fist. 1.55x Aldric. NEW: redrawn crisp, with clear plates and a bright steel mace you can see.", "the prow jaw is subtle at true size; the helm is darker and smaller than B's.")]:
    cells = [cell(still(P / f"marshal-{k}.png", "m" + k), "NEW, crisp"), cell(still(P / f"marshal-{k}-lineup.png", "m" + k + "L"), "beside Sir Aldric and a levy (already 3x)", False), cell(still(P / f"marshal-{k}-soft.png", "m" + k + "S"), "before (softer)")]
    if k == "take1": cells = [cell(still(P / "marshal-take1s.png", "mt1s"), "NEW: your pick, smaller head"), cell(still(P / "marshal-take1s-lineup.png", "mt1sL"), "the new one beside Sir Aldric and a levy (already 3x)", False), cell(still(P / "marshal-take1s-head.png", "mt1sH"), "head close-up: the first B's (left), the new one (right)", False), cell(still(P / "marshal-take1.png", "mtake1"), "before: head too big")]
    hd = P / (f"marshal-{k}-head-x6.png" if k == "take1" else f"marshal-{k}-head.png")
    if hd.exists() and k != "take1": cells.append(cell(still(hd, "m" + k + "H"), "head close-up: the first B's (left) and this one", False))
    mc.append(f'<div class="opt"><h3>{html.escape(name)}</h3><p>{html.escape(desc)}</p><p class="weak">Weak: {html.escape(weak)}</p><div class="row">{"".join(cells)}</div></div>')
def fxclip(name, d, ms):   # body over its ground effect (fx canvas: body at 40,30)
    out = []
    for f in sorted(glob.glob(str(F / "marshal" / name / d / "frame_*.png"))):
        g = Path(f.replace(f"/{name}/", f"/{name}-fx/"))
        s = Image.open(g).convert("RGBA") if g.exists() else Image.new("RGBA", (400, 380))
        s.alpha_composite(Image.open(f).convert("RGBA"), (40, 30)); b = io.BytesIO(); s.save(b, "PNG"); b.seek(0); out.append(b)
    return strip(out, f"marshal/{name}+fx/{d}", ms)
AN = [("The Lord Marshal's walk and stand", "Drawn on your pick, with the smaller head on every frame. The mace swings with each stride, from the side, toward us and away. Standing, he breathes and his banner and cloak stir.", "standing, the mace hangs still; from the side his body rises and falls about 5 px, a heavy step.",
       [cell(clip("marshal", "walk/south-east", 840), "walk, side"), cell(clip("marshal", "walk/south", 840), "walk, toward us"), cell(clip("marshal", "walk/north", 840), "walk, away"), cell(clip("marshal", "idle/south-east", 1360), "standing")]),
      ("The Lord Marshal's normal attack", "One big overhand blow with the mace, the cloak flying behind.", "while the blow lands the cloak covers the gold tower on his front.", [cell(clip("marshal", "attack/south-east", 1020), "side")]),
      ("Super 1: Groundbreaker", "He lifts the mace in both hands and slams it into the road; a burning crack runs ahead of him with stones jumping. Proposed rule (not in the game): every 14 seconds, soldiers up to 90 steps ahead take 80 damage and are knocked down for 2 seconds; stunning or silencing him stops it.", "no view from behind yet, so walking up the screen he would play it side-on.",
       [cell(fxclip("groundbreaker", "south-east", 1425), "side"), cell(fxclip("groundbreaker", "south", 1425), "toward us")])]
mc[1:1] = [f'<div class="opt"><h3>{html.escape(n)}</h3><p>{html.escape(d)}</p><p class="weak">Weak: {html.escape(w)}</p><div class="row">{"".join(c)}</div></div>' for n, d, w, c in AN]
for x, name, desc, weak in [("A", "A: ours, restyled", "Today's Marshal in the new look: closed great helm with a white plume, brass-edged plate, an oxblood surcoat, a longsword, and his banner on a pole.", "broad but a little short in the leg (the fix adds 5 rows to the legs); the sword is carried low (the advisor judged it a sword at rest; the attack will raise it); the tower on the banner is small."),
                            ("B", "B: fresh take, the usurper king", "YOUR PICK. Newest (first two pictures): the first B's head exactly as you showed us, pixel for pixel, on the new body, with B2's tower. This head is stamped onto every frame of his animations. His walk, attack and four super attacks are being drawn now and will appear here. Earlier: 1.5 times Aldric, a steel mace, the tower in gold on his front. Now redrawn at that size (93 px of man, Aldric about 60), the mace all steel, the army's gold tower on his tabard. The first two pictures are the new one; the older, bigger versions follow. Next, once you OK this: his walk, front and back views, attack and banner.", "(new one) the mace haft is thin, so at true size it reads mostly as a spiked ball by his knee; a small red nub sits in the middle of the crown; the gold tower is small (a gold block with a notched top at true size); the tabard's red is a step lighter than the cloak's.")]:
    cells = [cell(still(P / f"marshal-{x}.png", f"m{x}"), "as drawn"), cell(still(P / f"marshal-{x}-lineup.png", f"m{x}L"), "beside Sir Aldric and a levy, one scale (already 3x)", False)]
    if x == "B" and (P / "marshal-B4.png").exists():
        cells = [cell(still(P / "marshal-B4.png", "mB4"), "NEW: B's helm, crown and dark iron, at 1.5x Aldric, steel mace, gold tower"), cell(still(P / "marshal-B4-lineup.png", "mB4L"), "the new one beside Sir Aldric and a levy (already 3x)", False)] + [cell(still(P / "marshal-B2.png", "mB2"), "your pick, redrawn (1.5x Aldric, steel mace, gold tower)"), cell(still(P / "marshal-B2-lineup.png", "mB2L"), "the new one beside Sir Aldric and a levy (already 3x)", False)] + cells
    if x == "B" and (P / "marshal-B5.png").exists():
        cells = [cell(still(P / "marshal-B5.png", "mB5"), "NEWEST: the first B's head, pixel for pixel, on the new body; B2's tower"), cell(still(P / "marshal-B5-lineup.png", "mB5L"), "beside Sir Aldric and a levy (already 3x)", False)] + cells
    fx = q.get(f"marshal_fix_{x}")
    if fx: cells.insert(1, cell(still(Path(fx), f"m{x}F"), "with the advisor's fix"))
    mc.append(f'<div class="opt"><h3>{html.escape(name)}</h3><p>{html.escape(desc)}</p><p class="weak">Weak: {html.escape(weak)}</p><div class="row">{"".join(cells)}</div></div>')
S.append(f'<section><h2>5. The Lord Marshal, first look (pick A or B)</h2><p><b>You picked Take 1; its smaller head is below.</b> His walk, stand, normal attack and first super attack are below it, each with a comment box. The other three supers are redrawn on him next, after your comments on their moves (the drafts are on the review sheet).</p><p><b>In the game:</b> {html.escape(ROLE)}</p><p>Drawn as a giant in plate (about 113-116 px of man; heroes are about 62), per your note that big foes should be big. Side view only for now: once you pick, he gets his walk, front and back, his attack and the banner.</p>{"".join(mc)}</section>')

import re
S.sort(key=lambda h: float(re.search(r'<h2>([\d.]+)', h).group(1)) if re.search(r'<h2>[\d.]+', h) else 99)
title = "Crownguard: the Iron Marches army, round 5 (last views and the Lord Marshal)"
page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>
:root{{color-scheme:dark}} body{{margin:0;background:#1e2230;color:#e8e4d8;font:16px/1.45 system-ui,sans-serif}}
header,footer{{padding:16px 18px;max-width:900px}} h1{{font-size:22px;margin:0 0 6px}} h2{{font-size:18px;margin:0 0 6px}} h3{{font-size:15px;margin:12px 0 6px;color:#c9c2ae}}
section{{padding:14px 18px;border-top:1px solid #343a4c}} .opt{{margin:10px 0 18px}}
.row{{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}}
.cell{{background:#7fae55;border-radius:8px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px}}
canvas{{image-rendering:pixelated;display:block;max-width:100%;object-fit:contain}}.cell{{max-width:100%}} .lab{{font-weight:600;color:#1b2410;font-size:13px}} .weak{{color:#f0a0a0;margin:0 0 8px;font-size:14px}}
.bar{{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;align-items:center}} .bar button{{font:inherit;padding:6px 12px;border-radius:6px;border:0;background:#3a4258;color:#fff;min-height:36px}}
.bar button.on{{background:#c9a040;color:#1b1b1b}} .ask{{font-size:19px;font-weight:700;color:#f0d070}}
</style></head><body>
<header><h1>{title}</h1><p>Sections 1-2: the two spells that still played side-on when a caster walks up or down the screen. Sections 3-4: the gryphon's front and back at its side's size (you kept its size), and the riderless gryphon. Each shows what plays in the game today, then the new drawings, enlarged and at true size. Section 5: the chapter boss, for you to pick. Section 0 (new): the cavalier at 1.25x, as you picked, today's size beside the new, with its lance charge, the riderless horse and the loose horse.</p>
<div class="bar">Enlarged: <button data-z="2">2x</button><button data-z="3" class="on">3x</button>&nbsp; Speed: <button data-s="0.5">slow</button><button data-s="1" class="on">normal</button></div></header>
{''.join(S)}
<footer><p class="ask">Are sections 0-4 good to go into the game? And which Lord Marshal, A or B (and anything to change)?</p></footer>
<script>{{
const D = {json.dumps(data)}; let Z = innerWidth < 700 ? 2 : 3, S = 1; const imgs = {{}};
for (const k in D) {{ const im = new Image(); im.src = D[k].src; imgs[k] = im; }}
const cvs = [...document.querySelectorAll('canvas')];
function size() {{ for (const c of cvs) {{ const d = D[c.dataset.k], z = c.dataset.z ? 1 : Z; c.width = d.w; c.height = d.h; c.style.width = d.w * z + 'px'; c.style.height = d.h * z + 'px'; }} }} size();
document.querySelectorAll('button[data-z]').forEach(b => b.onclick = () => {{ Z = +b.dataset.z; document.querySelectorAll('button[data-z]').forEach(x => x.classList.toggle('on', x === b)); size(); }});
document.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => {{ S = +b.dataset.s; document.querySelectorAll('button[data-s]').forEach(x => x.classList.toggle('on', x === b)); }});
let T = 0, last = performance.now();
function tick(now) {{ T += (now - last) * S; last = now; for (const c of cvs) {{ const d = D[c.dataset.k], im = imgs[c.dataset.k]; if (!im.complete) continue;
  const f = Math.floor(T / (d.ms / d.n)) % d.n, x = c.getContext('2d'); x.clearRect(0, 0, d.w, d.h); x.drawImage(im, f * d.w, 0, d.w, d.h, 0, 0, d.w, d.h); }} requestAnimationFrame(tick); }}
requestAnimationFrame(tick); }}</script></body></html>"""
Path(q["out"]).parent.mkdir(parents=True, exist_ok=True); Path(q["out"]).write_text(page); print(q["out"], len(page)//1024, "KB", len(data))
