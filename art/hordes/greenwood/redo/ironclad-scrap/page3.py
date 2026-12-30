"""The scrap Ironclad in the game: every move playing beside the old one, and a film of the real game.   page3.py out=<page.html> film=<mp4>   then scripts/page-comments.py"""
import sys, io, base64, json
from pathlib import Path
from PIL import Image
q = dict(a.split("=", 1) for a in sys.argv[1:]); G = Path(__file__).resolve().parents[2]; BG = (201, 160, 95, 255); Z = 4
def loop(foe, clip, ms, order=None):
    fs = sorted((G / f"frames/{foe}/{clip}").glob("frame_*.png")); fs = [fs[i] for i in order] if order else fs; im = [Image.open(f).convert("RGBA") for f in fs]
    b = [i.getbbox() for i in im]; x0, y0, x1, y1 = min(k[0] for k in b), min(k[1] for k in b), max(k[2] for k in b), max(k[3] for k in b); W = 2 * max(60 if "attack" in clip else 46, (x1 - x0 + 7) // 2); H = 108 if "attack" in clip else 94; out = []
    for i in im: c = Image.new("RGBA", (W, H), BG); c.alpha_composite(i.crop((x0, y0, x1, y1)), ((W - x1 + x0) // 2, H - 6 - (y1 - y0))); out.append(c.resize((W * Z, H * Z), Image.NEAREST).convert("RGB"))
    s = io.BytesIO(); out[0].save(s, "WEBP", save_all=True, append_images=out[1:], duration=ms // len(out), loop=0, lossless=True); return "data:image/webp;base64," + base64.b64encode(s.getvalue()).decode()
R = [("Walking across", "walk/south-east", 1360, None, 900), ("Walking toward you", "walk/south", 1360, None, 900), ("Walking away", "walk/north", 1360, None, 900), ("The chop", "attack/south-east", 1100, list(range(1, 10)), 900)]
rows = "".join(f'''<section class="opt"><h2>{n}</h2><div class="two"><figure><img alt="{n}, new" src="{loop('armored-scrap', c, ms)}"><figcaption>New</figcaption></figure><figure><img alt="{n}, before" src="{loop('armored-big', c, 1500 if 'walk' in c else ms, o)}"><figcaption>Before</figcaption></figure></div></section>''' for n, c, ms, o, _ in R)
film = base64.b64encode(open(q["film"], "rb").read()).decode()
Path(q["out"]).write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Crownguard: the new Ironclad in the game</title>
<meta name="claude:search" content="The redrawn Ironclad, an armoured orc enemy in a tower defense game: a film of him fighting on a real board and every move playing in a loop beside the old version, with comment boxes.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@600&display=swap">
<style>*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#3b2417;color:#f6ead2;color-scheme:dark;font:17px/1.5 system-ui,sans-serif;overflow-x:clip}}
h1,h2{{font-family:"Pixelify Sans",system-ui,sans-serif;line-height:1.05;margin:0 0 10px}}h1{{font-size:clamp(32px,6vw,50px)}}h2{{font-size:30px}}p{{margin:0 0 10px;max-width:64ch}}
header,main{{max-width:1100px;margin:0 auto;padding:24px 16px}}video{{display:block;width:100%;max-width:1100px;margin:0 auto;image-rendering:pixelated}}img{{image-rendering:pixelated;max-width:100%;display:block}}
.opt{{padding:28px 0;border-top:3px solid #8b2a22}}.two{{display:grid;grid-template-columns:1fr 1fr;gap:14px;max-width:980px;align-items:end}}figure{{margin:0}}figcaption{{font-size:15px;color:#dcc7a2;padding-top:6px}}</style></head><body>
<header><h1>The new Ironclad in the game</h1><p>Your pick, the patchwork scrap, rigged up. The film is the real game: seven of him against three knight halls on The Vale Road (Greenwood 1).</p></header>
<video src="data:video/mp4;base64,{film}" autoplay muted loop playsinline controls aria-label="The new Ironclads fighting a garrison"></video>
<main>{rows}</main></body></html>'''.replace("seven of him", "six of him"))
