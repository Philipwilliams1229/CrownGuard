import base64, io, sys
from PIL import Image
GR = (130, 178, 86, 255)
def uri(im, bg=GR):
    if bg: c = Image.new('RGBA', im.size, bg); c.alpha_composite(im); im = c
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def img(im, z, alt): return f'<img src="{uri(im)}" width="{im.width*z}" height="{im.height*z}" alt="{alt}">'
def fit(im, w=112, h=190):
    c = Image.new('RGBA', (w, h)); c.alpha_composite(im, ((w - im.width) // 2, h - im.height - 4)); return c
O = lambda n: Image.open('out/' + n).convert('RGBA')
A = Image.open('/home/user/CrownGuard/art/halls/archer-pixellab/round1/r2_B1_green.png').convert('RGBA'); A = A.crop(A.getbbox())
def strip(k):
    s = O(f'strip-{k}.png'); out = Image.new('RGBA', (112 * 8, 190))
    for i in range(8): out.alpha_composite(s.crop((132 * i + 10, 14, 132 * i + 122, 204)), (112 * i, 0))
    return out
def loop(k, z): return f'<div class="loop" role="img" aria-label="Spire {k}, playing" style="--w:{112*z}px;--h:{190*z}px;background-image:url({uri(strip(k))})"></div>'
line = O('lineup.png')
H = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Wizard Spire, Drawn by Claude</title><style>
:root{{color-scheme:dark;--bg:#1b1a24;--card:#262431;--line:#3b3849;--ink:#ece7dc;--dim:#b3adbd;--gold:#eab548}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,sans-serif;padding:24px 16px 56px}}main{{max-width:1040px;margin:auto}}
h1{{font-size:clamp(24px,4vw,34px);line-height:1.15;margin:0 0 8px;text-wrap:balance}}h2{{font-size:21px;margin:44px 0 12px}}h3{{font-size:18px;margin:0 0 6px}}p{{margin:0 0 12px;max-width:66ch}}
img,.loop{{image-rendering:pixelated;display:block}}.scroll{{overflow-x:auto;border-radius:6px}}.scene img{{width:100%;height:auto;min-width:640px}}
.loop{{width:var(--w);height:var(--h);background-size:calc(var(--w)*8) var(--h);animation:p 1.1s steps(8) infinite;border-radius:6px;flex:none}}@keyframes p{{to{{background-position-x:calc(var(--w)*-8)}}}}
@media (prefers-reduced-motion:reduce){{.loop{{animation:none}}}}
.opt{{display:flex;flex-wrap:wrap;gap:24px;background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px;margin:0 0 20px}}.opt>div:last-child{{flex:1 1 280px}}
.row{{display:grid;grid-template-columns:repeat(4,max-content);gap:16px;min-width:max-content}}figure{{margin:0}}figure img{{border-radius:6px}}figcaption{{color:var(--dim);font-size:14px;margin-top:6px;max-width:224px}}
.weak{{color:#f2b878}}.ask{{border:1px solid var(--gold);border-radius:8px;padding:16px 18px}}.ask p:last-child{{margin:0}}
@media (max-width:480px){{.opt{{padding:10px}}}}@media (max-width:389px){{.loop{{width:calc(var(--w)*2/3);height:calc(var(--h)*2/3);background-size:calc(var(--w)*16/3) calc(var(--h)*2/3);animation-name:q}}}}@keyframes q{{to{{background-position-x:calc(var(--w)*-16/3)}}}}
</style></head><body><main>
<h1>Wizard Spire in the PixelLab look, drawn by Claude</h1>
<p>Two level 3 spires and a new mage, painted in code with no PixelLab generations. They stand here with the archer tower you approved, your five heroes and the Greenwood horde, all at the same scale.</p>
<div class="scroll scene"><img src="{uri(line)}" width="{line.width*2}" height="{line.height*2}" alt="The archer tower, spire 1 and spire 2 in a row, the five heroes in front, the Greenwood horde on the road below"></div>
<p style="color:var(--dim);font-size:14px;margin-top:8px">Left to right: the approved archer tower (PixelLab), Spire 1, Spire 2. The heroes and horde are PixelLab's. The ground is a stand-in, not a real board.</p>
<h2>The two spires, playing</h2>
<div class="opt">{loop('one',3)}<div><h3>Spire 1: today's tower, new look</h3><p>The same height and crown as the spire in the game, with its gold crescent, corner crystals and star banner. New: a violet torch by the door that lights the stone, thick stone brackets, ivy and a boulder footing.</p><p class="weak">Weak: his hat and orb cover the tip of the crescent, so it reads more like a gold arch.</p></div></div>
<div class="opt">{loop('two',3)}<div><h3>Spire 2: a bolder one</h3><p>A skirt of violet slates under the crown, a big round lamplit window, a blue door, a small stair turret and crystal shards drifting round the mage. You can tell it from the archer tower at a glance.</p><p class="weak">Weak: the slate skirt is wider than today's crown, so halls built close together could overlap at the top.</p></div></div>
<h2>Side by side</h2>
<div class="scroll"><div class="row"><figure>{img(fit(O('today3.png')),2,'The spire in the game today')}<figcaption>In the game today</figcaption></figure><figure>{img(fit(A),2,'The approved archer tower')}<figcaption>Approved archer tower (PixelLab)</figcaption></figure><figure>{img(fit(O('spire-one.png').crop((10,14,122,200))),2,'Spire 1')}<figcaption>Spire 1</figcaption></figure><figure>{img(fit(O('spire-two.png').crop((10,14,122,200))),2,'Spire 2')}<figcaption>Spire 2</figcaption></figure></div></div>
<h2>Weak spots on both</h2>
<p class="weak">The archer tower is lit from the right. The spires are lit from the upper left, like the rest of the game. Next to each other you can see it.</p>
<p class="weak">The spires are a little cleaner and brighter than PixelLab's archer tower, which is grittier and darker.</p>
<p class="weak">The mage only stands. His casting isn't drawn yet.</p>
<h2>What I need from you</h2>
<div class="ask"><p>Spire 1, Spire 2, or parts of each? And is the look close enough to PixelLab's to do the rest of the towers this way?</p><p>Nothing here is in the game yet.</p></div>
</main></body></html>'''
open(sys.argv[1], 'w').write(H); print(len(H) // 1024, 'KB')
