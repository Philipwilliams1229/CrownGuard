#!/usr/bin/env python3
"""Builds the owner's review page for a horde pass: one row per foe, TODAY | A | B | a hero for scale,
each at true size and enlarged (pixels kept sharp). Every picture is inlined (lossless WebP data),
so the page is one file.
  python3 art/hordes/greenwood/page.py out=<file.html> [notes=art/hordes/greenwood/notes.json]
notes.json: { "title": "...", "intro": "...", "foes": [ { "id": "goblin", "name": "Goblin Raider",
  "today": ["goblin", "goblin-bare"], "A": "...note...", "B": "...note...", "weak": {"A": "...", "B": "..."},
  "extra": [["goblin-B-fix", "Fable's fix"]] } ], "ask": "..." }"""
import base64, io, json, sys, html
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
q = dict(a.split("=", 1) for a in sys.argv[1:])
notes = json.loads(Path(q.get("notes", HERE / "notes.json")).read_text())
out = Path(q["out"])


def pic(path):
    im = Image.open(path).convert("RGBA")
    bb = im.getbbox()
    if bb:
        im = im.crop(bb)
    buf = io.BytesIO()
    im.save(buf, "WEBP", lossless=True)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode(), im.size


HERO = ROOT / "art/heroes/aldric-pixellab/frames/idle/frame_000.png"
hero_src, hero_wh = pic(HERO)


def cell(src, wh, label, note="", weak=""):
    w, h = wh
    s = f'<div class="cell"><div class="big"><img src="{src}" style="--w:{w};--h:{h}"></div>'
    s += f'<div class="one"><img src="{src}" width="{w}" height="{h}"></div>'
    s += f'<div class="txt"><h3 class="lab">{html.escape(label)}</h3>'
    if note:
        s += f'<div class="note">{html.escape(note)}</div>'
    if weak:
        s += f'<div class="weak">Weak: {html.escape(weak)}</div>'
    return s + "</div></div>"


rows = []
if notes.get("lineup"):  # one row: the picked figures side by side, a hero at the end
    cells = []
    for name, lab in notes["lineup"]["pics"]:
        src, wh = pic(HERE / "pass1" / f"{name}.png")
        cells.append(cell(src, wh, lab, ""))
    cells.append(cell(hero_src, hero_wh, "Sir Aldric, for size", ""))
    rows.append(f'<section><h2>{html.escape(notes["lineup"]["title"])}</h2><div class="row">{"".join(cells)}</div></section>')
for f in notes["foes"]:
    cells = []
    for t in f.get("today", [f["id"]]) if f.get("showToday", True) else []:
        src, wh = pic(HERE / "today" / f"{t}.png")
        cells.append(cell(src, wh, "Today" + (" (bare head)" if t.endswith("bare") else ""), ""))
    for k, lab in (("A", "A: ours, restyled"), ("B", "B: fresh take")):
        if k in f.get("skip", []): continue
        p = HERE / "pass1" / f"{f['id']}-{k}.png"
        if p.exists():
            src, wh = pic(p)
            cells.append(cell(src, wh, lab, f.get(k, ""), f.get("weak", {}).get(k, "")))
    for name, lab in f.get("extra", []):
        p = HERE / "pass1" / f"{name}.png"
        if p.exists():
            src, wh = pic(p)
            cells.append(cell(src, wh, lab, ""))
    cells.append(cell(hero_src, hero_wh, "Sir Aldric, for size", ""))
    does = f'<p class="does">{html.escape(f["does"])}</p>' if f.get("does") else ""
    rows.append(f'<section><h2>{html.escape(f["name"])}</h2>{does}<div class="row">{"".join(cells)}</div></section>')

for z in notes.get("sizes", []):  # a size question: the same drawings scaled to each height (body height, crown to foot), beside the hero
    cells = []
    for o in z["options"]:
        pics = ""
        for name, body in z["pics"]:
            im = Image.open(HERE / "pass1" / f"{name}.png").convert("RGBA")
            im = im.crop(im.getbbox())
            k = o["body"] / body if o.get("body") else 1
            if k != 1:
                im = im.convert("RGBa").resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).convert("RGBA")
                im.putalpha(im.getchannel("A").point(lambda a: 255 if a > 110 else 0))
            buf = io.BytesIO()
            im.save(buf, "WEBP", lossless=True)
            pics += f'<img src="data:image/webp;base64,{base64.b64encode(buf.getvalue()).decode()}" style="--w:{im.width};--h:{im.height}">'
        pics += f'<img src="{hero_src}" style="--w:{hero_wh[0]};--h:{hero_wh[1]}">'
        cells.append(f'<div class="cell"><div class="sz">{pics}</div><div class="txt"><h3 class="lab">{html.escape(o["label"])}</h3><div class="note">{html.escape(o["note"])}</div></div></div>')
    rows.append(f'<section><h2>{html.escape(z["title"])}</h2><p class="does">{html.escape(z["text"])}</p><div class="row" style="flex-wrap:wrap">{"".join(cells)}</div></section>')

page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(notes['title'])}</title>
<meta name="claude:search" content="A review sheet of pixel-art enemy sprites for a tower defense game: each foe shown as it is today beside two redrawn options and a hero for scale, enlarged and at true size. The reader compares them and picks which designs to keep.">
<style>:root{{color-scheme:dark}}</style>
<style>
body{{margin:0;background:#1e2230;color:#e8e4d8;font:16px/1.45 system-ui,sans-serif}}
header,footer{{padding:16px 18px;max-width:900px}}
h1{{font-size:22px;margin:0 0 6px}} h2{{font-size:18px;margin:0 0 8px}}
section{{padding:14px 18px;border-top:1px solid #343a4c}}
.row{{display:flex;gap:10px;align-items:flex-end;overflow-x:auto;padding-bottom:6px}}
.cell{{flex:0 0 auto;background:#7fae55;border-radius:8px;padding:10px 10px 6px;display:flex;flex-direction:column;align-items:center;}}
.big img{{width:calc(var(--w)*var(--z)*1px);height:calc(var(--h)*var(--z)*1px);image-rendering:pixelated;display:block}}
.sz{{display:flex;align-items:flex-end;gap:calc(var(--z)*2px)}} .sz img{{width:calc(var(--w)*var(--z)*.5px);height:calc(var(--h)*var(--z)*.5px);image-rendering:pixelated;display:block}}
.one{{margin-top:8px;height:76px;display:flex;align-items:flex-end}} .one img{{image-rendering:pixelated;display:block}}
.cell .cgn{{width:100%;max-width:320px}} .txt{{min-height:96px;display:flex;flex-direction:column;align-items:center}} .lab{{margin:6px 0 0;font-weight:600;color:#1b2410;font-size:14px;text-align:center}}
.note{{color:#203018;font-size:13px;text-align:center;max-width:260px}}
.weak{{color:#6a1010;font-size:13px;text-align:center;max-width:260px;font-weight:600}}
.zoom{{display:flex;gap:6px;margin-top:10px}} .zoom button{{font:inherit;padding:6px 12px;border-radius:6px;border:0;background:#3a4258;color:#fff}}
.zoom button.on{{background:#c9a040;color:#1b1b1b}}
.does{{margin:0 0 10px;max-width:760px;color:#c9c4b4;font-size:15px}}
.ask{{font-size:19px;font-weight:700;color:#f0d070}}
</style></head><body style="--z:4">
<header><h1>{html.escape(notes['title'])}</h1><p>{notes['intro']}</p>
<div class="zoom">Enlarged: <button data-z="2">2x</button><button data-z="3">3x</button><button data-z="4" class="on">4x</button></div></header>
{''.join(rows)}
<footer><p class="ask">{html.escape(notes['ask'])}</p></footer>
<script>
if(innerWidth<700){{document.body.style.setProperty('--z',2);document.querySelectorAll('.zoom button').forEach(x=>x.classList.toggle('on',x.dataset.z==='2'));}}
document.querySelectorAll('.zoom button').forEach(b=>b.onclick=()=>{{document.body.style.setProperty('--z',b.dataset.z);
document.querySelectorAll('.zoom button').forEach(x=>x.classList.toggle('on',x===b));}});
</script></body></html>"""
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page)
print(out, len(page) // 1024, "KB")
