#!/usr/bin/env python3
"""The owner's page for the big Rime foes: the line-up, then each big redraw beside its approved picture, 3x and 1x.
  python3 art/hordes/rime/big-page.py out=<file.html>"""
import base64, io, json, sys, html
from pathlib import Path
from PIL import Image
H = Path(__file__).resolve().parent
q = dict(a.split("=", 1) for a in sys.argv[1:])
does = {f["id"]: f.get("does", "") for f in json.loads((H / "notes.json").read_text())["foes"]}
def png(p, z):
    im = Image.open(p).convert("RGBA"); b = im.getbbox(); im = im.crop(b) if b else im
    im = im.resize((im.width * z, im.height * z), Image.NEAREST)
    buf = io.BytesIO(); im.save(buf, "WEBP", lossless=True)
    return "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode(), im.width, im.height
def cell(p, lab):
    a, w, h = png(p, 3); b, w1, h1 = png(p, 1)
    return f'<figure><img src="{a}" width="{w}" height="{h}"><img src="{b}" width="{w1}" height="{h1}"><figcaption>{html.escape(lab)}</figcaption></figure>'
rows = [
 ("frostgiant", "Frost Giant", [("pass1/frostgiant-A-fix.png", "your pick (67 px)"), ("big/frostgiant-pick.png", "the smooth one you turned down"), ("big/frostgiant-7.png", "1: more detail, hard edges"), ("big/frostgiant-8.png", "2: chunky blocks")],
  "You said he lost his pixel look. The big one was shaded in soft fades with nothing small on him. Both new ones keep his size and pose. 1 breaks the fur into separate locks and gives him hard-edged hide, scars, rivets and stitching (this is the one we would use). 2 is blockier and plainer; its blocks are bigger than everyone else's pixels, so it may stand out beside the others."),
 ("huscarl", "Huscarl", [("pass1/huscarl-B-fix3.png", "your pick (55 px)"), ("big/huscarl-pick.png", "APPROVED, 69 px")],
  "You approved this one. Teal and steel helm, copper beard, white fur cloak, dark mail, steel-rimmed round shield, wood-hafted axe held down. Rounder in the belly than yours (that is also what makes him read wider than a hero); the shield's face has less paint."),
 ("berserker", "Berserker", [("pass1/berserker-A.png", "your pick (54 px)"), ("big/berserker-pick.png", "1: upright, 75 px"), ("big/berserker-8.png", "2: stooped, 63 px"), ("big/berserker-7.png", "3: deep stoop, 56 px")],
  "You picked 3, the deep stoop. None came out as both hunched like yours AND 66-72 px (ten tries): stooped ones land small. 1 is the right size but stands upright and lean like a bodybuilder, war paint in big patches. 2 keeps your stoop, head sunk under the mantle, thin claw-mark war paint; a touch taller than a hero. 3 has the deepest crouch but stands shorter than a hero (56 vs 60) and reads big only by width and antlers. All three: the red beard still reads a little like a bib."),
]
lu, lw, lh = png(H / "big/lineup-x3.png", 1)
secs = []
for fid, name, cells, note in rows:
    if fid != "huscarl":  # options to pick between: each its own part with a heading, so each gets a comment box
        k = 2 if fid == "frostgiant" else 1
        body = "".join(cell(H / p, l) for p, l in cells[:k]) + "".join(f'<div class="opt"><h3>{name} option {l}</h3>{cell(H / p, l)}</div>' for p, l in cells[k:])
    else:
        body = "".join(cell(H / p, l) for p, l in cells)
    secs.append(f'<section><h2>{html.escape(name)}</h2><p class="does">{html.escape(does.get(fid, ""))}</p><p class="note">{html.escape(note)}</p><div class="row">'
                + body + "</div></section>")
page = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Crownguard: the Rime Clans, big foes</title>
<style>body{{margin:0;background:#1d2128;color:#ece6d6;font:16px/1.45 system-ui,sans-serif}}header,section,footer{{padding:16px 20px;border-bottom:1px solid #333a45}}
h1{{font-size:22px;margin:0 0 8px}}h2{{font-size:19px;margin:0 0 6px}}.does{{color:#cfc8b4;font-size:15px;margin:0 0 6px;max-width:820px}}.note{{color:#f0c890;font-size:14px;margin:0 0 10px;max-width:820px}}
.row{{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}}figure{{margin:0;background:#7eb257;border-radius:8px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:8px}}
figcaption{{color:#1b2410;font-weight:600;font-size:13px}}img{{image-rendering:pixelated}}.lu{{overflow-x:auto}}.opt{{display:flex;flex-direction:column;gap:6px}}.opt h3{{font-size:15px;margin:0}}img{{max-width:100%;height:auto}}.ask{{font-size:18px;font-weight:600}}</style></head><body>
<header><h1>Crownguard: the Rime Clans, big foes</h1><p>You said big foes should be big ("its actually cool that they are bigger than the heroes"). The frost giant, huscarl and berserker were REDRAWN bigger from your picks (not enlarged), as new PixelLab figures ready to animate. <b>Update:</b> the huscarl is approved, the berserker is number 3, and the frost giant has two new versions with his pixel look back. Below: everyone on one ground line beside Sir Aldric (a hero) and the thrall at 3x. Nothing is animated at the new size yet.</p>
<div class="lu"><img src="{lu}" width="{lw}" height="{lh}"></div></header>
{''.join(secs)}
<footer><p class="ask">Which frost giant: 1 (more detail, hard edges) or 2 (chunky blocks)?</p></footer></body></html>"""
Path(q["out"]).write_text(page); print(q["out"], len(page) // 1024, "KB")
