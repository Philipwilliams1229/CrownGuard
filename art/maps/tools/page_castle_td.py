"""The owner's page for the three castles seen from above (2026-12-27). 0 generations.
  python3 art/maps/tools/page_castle_td.py shoot            all pictures, from the real game (needs the dev server and tone7; ~2 min)
  python3 art/maps/tools/page_castle_td.py build <out.html> <weak.json>   the page, pictures inside; then scripts/page-comments.py
"""
import sys, os, io, json, base64, subprocess, glob
from PIL import Image
R = '/home/user/CrownGuard/'; S = R + '.shots/'; V = ['today', '1', '2', '3']
base = 'tone=7&wood=1&works=1&calm=1'
nc = lambda v: '' if v == 'today' else f'&newcastle=td-{v}'
def shoot():
    q = []
    for v in V:
        q += [f'realm={r}&{base}{nc(v)}&frames=1&sun=noon&tag=p{v}_{r}' for r in ('greenwood', 'gullwick')]
        q += [f'realm=greenwood&{base}{nc(v)}&frames=20&dt=150&sun=noon&x=690&w=150&y=136&h=240&tag=p{v}_live']
        if v != 'today': q += [f'realm=greenwood&{base}{nc(v)}&frames=1&sun={s}&light=1&x=640&w=200&y=60&h=400&tag=p{v}_{s}' for s in ('golden', 'sunrise')] + [f'realm=wolfrun&{base}{nc(v)}&frames=1&sun=noon&x=640&w=200&tag=p{v}_wolfrun']
    for i in range(0, len(q), 2): r = subprocess.run(['node', R + 'art/maps/tools/shot.mjs', *q[i:i+2]], capture_output=True, text=True, cwd=R); print(r.stderr[-300:], *[l[:200] for l in r.stdout.split(chr(10)) if 'ERR' in l or 'TIMEOUT' in l])
    for v in '123':
        ps = [subprocess.Popen(['node', R + 'art/maps/tools/castle-lab.cjs', f'realm=greenwood&mod=castle-td-{v}&only=1&z=1&x=660&y=60&h=400&hp={h}&tag=pd{v}{i}'], cwd=R, stdout=subprocess.DEVNULL) for i, h in ((1, .6), (2, .4), (3, .1))]
        [p.wait() for p in ps]
u = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
def pic(im, q=90): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return u(b.getvalue())
O = lambda n: Image.open(S + n).convert('RGB')
Z = lambda i, z: i.resize((i.width * z, i.height * z), 0)
def loop(v):
    fr = [Z(O(f'pxmap_p{v}_live_{i}.png'), 2) for i in range(20)]; b = io.BytesIO(); fr[0].save(b, 'WEBP', save_all=True, append_images=fr[1:], duration=150, loop=0, quality=72, method=3); return u(b.getvalue())
def build(out, weakf):
    W = json.load(open(weakf)); N = {}
    for v in V:
        N[f'm{v}'] = pic(O(f'pxmap_p{v}_greenwood_0.png'), 86); N[f'g{v}'] = pic(O(f'pxmap_p{v}_gullwick_0.png'), 82); N[f'l{v}'] = loop(v)
        if v == 'today': continue
        for s in ('golden', 'sunrise', 'wolfrun'): N[f'{s}{v}'] = pic(O(f'pxmap_p{v}_{s}_0.png'), 86)
        for i in '123': N[f'd{v}{i}'] = pic(O(f'cnew_pd{v}{i}.png'), 86)
        full = O(f'pxmap_p{v}_greenwood_0.png'); (gx, gy), (rx, ry) = W[v]['gate'], W[v]['roof']
        N[f'cg{v}'] = pic(Z(full.crop((gx, gy, gx + 230, gy + 190)), 3), 88); N[f'cr{v}'] = pic(Z(full.crop((rx, ry, rx + 230, ry + 190)), 3), 88)
    im = lambda k, alt, st='': f'<img class="px" data-p="{k}" alt="{alt}" style="{st}">'
    fig = lambda k, t: f'<figure>{im(k, t)}<figcaption>{t}</figcaption></figure>'
    sl = lambda v, k, alt: f'<div class="ba">{im(k + v, alt)}<img class="px top" data-p="{k}today" alt="{alt}, today"><span class="l">Today</span><span class="r">Castle {v}</span><input type="range" min="0" max="100" value="50" aria-label="Slide between today and castle {v}"></div>'
    opts = ''
    for v in '123':
        w = W[v]
        opts += f'''<section class="opt" id="castle-{v}"><h2>Castle {v}: {w['name']}</h2><p>{w['desc']}</p>
<h3>The Vale Road (Greenwood 1). Drag to compare with today.</h3>{sl(v, 'm', 'The Vale Road')}
<h3>Up close</h3><div class="grid three">{fig('cg' + v, 'The gate')}{fig('cr' + v, w['rooflabel'])}{fig('l' + v, 'Crews and flags, moving')}</div>
<h3>Where the road ends higher up: Gullwick Sands (Greenwood 3)</h3>{sl(v, 'g', 'Gullwick Sands')}
<h3>Sunset, sunrise, and with a river: Wolfrun Ford (Greenwood 9)</h3><div class="grid three">{fig('golden' + v, 'Sunset')}{fig('sunrise' + v, 'Sunrise')}{fig('wolfrun' + v, 'Wolfrun Ford (Greenwood 9)')}</div>
<h3>As you lose hearts</h3><div class="grid three">{fig('d' + v + '1', 'Scratched')}{fig('d' + v + '2', 'Hurt')}{fig('d' + v + '3', 'Nearly lost')}</div>
<h3>Still weak</h3><ul>{''.join(f'<li>{x}</li>' for x in w['weak'])}</ul></section>'''
    side = ''.join(f'<figure>{im("l" + v, "Castle " + v + " moving")}<figcaption>{"Today" if v == "today" else "Castle " + v}</figcaption></figure>' for v in V)
    html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Three castles from above</title>
<meta name="claude:search" content="Review page for a tower defence game: three pixel-art castles seen from above, beside the castle the game has today. Slide between today and each one on whole maps, see gates, roofs, sunset, sunrise and battle damage up close, and comment or pick under each. Green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap"><style>
:root{{color-scheme:dark}}*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:#1f3d22;color:#f4efdc;font:17px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}}main{{max-width:1240px;margin:auto;padding:28px 16px 60px}}
h1,h2{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0 0 10px}}h1{{font-size:52px}}h2{{font-size:42px}}h3{{font-size:19px;margin:26px 0 8px}}p,li{{max-width:68ch}}p{{margin:0 0 14px}}a{{color:#ffd873}}
section{{margin-top:44px;padding:26px 20px;background:#162d19;border-radius:12px}}.px{{image-rendering:pixelated;display:block;width:100%;border-radius:6px}}figure{{margin:0}}figcaption{{margin-top:6px;font-size:16px}}.grid{{display:grid;gap:14px}}.three{{grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));align-items:start}}.four{{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:640px){{.four{{grid-template-columns:repeat(2,minmax(0,1fr))}}section{{padding:20px 12px}}}}
.ba{{position:relative;overflow:hidden;border-radius:6px;touch-action:pan-y;cursor:ew-resize;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}}.ba *{{pointer-events:none;touch-action:pan-y}}.ba .top{{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}}.ba input{{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0}}.ba:before{{content:"\\2194";position:absolute;z-index:1;top:50%;left:var(--x,50%);width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff;color:#14301f;font:600 24px/44px sans-serif;text-align:center;pointer-events:none}}.ba:after{{content:"";position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;margin-left:-1px;background:#fff;pointer-events:none}}.ba span{{position:absolute;top:8px;padding:2px 10px;background:#000a;color:#fff;border-radius:4px;font-size:15px}}.ba .l{{left:8px}}.ba .r{{right:8px}}
</style></head><body><main><h1>Three castles, seen from above</h1><p>{W['intro']}</p><div class="grid four">{side}</div>
{opts}
<section id="weak"><h2>True of all three</h2><ul>{''.join(f'<li>{x}</li>' for x in W['all'])}</ul></section></main>
<script>{{const P={json.dumps(N)};document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p]);document.querySelectorAll('.ba').forEach(b=>{{const r=b.querySelector('input'),t=b.querySelector('.top');let on=0;const set=v=>{{v=Math.max(0,Math.min(100,v));r.value=v;b.style.setProperty('--x',v+'%');t.style.clipPath=t.style.webkitClipPath='inset(0 '+(100-v)+'% 0 0)'}},at=e=>{{const q=b.getBoundingClientRect();set((e.clientX-q.left)/q.width*100)}};r.oninput=()=>set(+r.value);set({W.get('start', 50)});b.onpointerdown=e=>{{on=1;try{{b.setPointerCapture(e.pointerId)}}catch(_){{}}at(e)}};b.onpointermove=e=>{{if(on)at(e)}};b.onpointerup=b.onpointercancel=()=>{{on=0}}}})}}</script></body></html>'''
    open(out, 'w').write(html); print(len(html) / 1e6, 'MB')
if sys.argv[1] == 'shoot': shoot()
else: build(sys.argv[2], sys.argv[3])
