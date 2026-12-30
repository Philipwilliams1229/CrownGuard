"""The owner's page for the five new castles (2026-12-27). 0 generations. Words: page_castle_five.json.
  python3 art/maps/tools/page_castle_five.py shoot [today,1,2,3,4,5] [greenwood,gullwick,...]   pictures from the real game (dev server and tone7 needed)
  python3 art/maps/tools/page_castle_five.py build <out.html>                 the page, pictures inside; then scripts/page-comments.py
"""
import sys, os, io, json, base64, subprocess
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
R = '/home/user/CrownGuard/'; S = R + '.shots/'; V = ['today', '1', '2', '3', '4', '5']
base = 'tone=7&wood=1&works=1'
nc = lambda v: '' if v == 'today' else f'&newcastle=3d-{v}'
RIVER = 'millrace'
def shoot(vs, only=None):
    q = []
    for v in vs:
        a = [('greenwood', f'realm=greenwood&{base}&calm=1&frames=1&sun=noon'), ('gullwick', f'realm=gullwick&{base}&calm=1&frames=1&sun=noon'), ('live', f'realm=greenwood&{base}&calm=1&frames=16&dt=150&sun=noon&x=700&w=140&y=110&h=250')]
        if v != 'today': a += [(s, f'realm=greenwood&{base}&calm=1&frames=1&light=1&sun={s}&x=600&w=240&y=0&h=560') for s in ('golden', 'sunrise')] + [('moon', f'realm=greenwood&{base}&frames=1&blood=1&light=1&x=600&w=240&y=0&h=560'), (RIVER, f'realm={RIVER}&{base}&calm=1&frames=1&sun=noon')]
        q += [f'{u}{nc(v)}&tag=q{v}_{n}' for n, u in a if not only or n in only]
    def go(u):
        for _ in range(3):
            f = S + 'pxmap_' + u.split('tag=')[1] + '_0.png'; t = os.path.getmtime(f) if os.path.exists(f) else 0
            r = subprocess.run(['node', R + 'art/maps/tools/shot.mjs', u], capture_output=True, text=True, cwd=R)
            if os.path.exists(f) and os.path.getmtime(f) > t: return print('ok', u.split('tag=')[1], *[l[:200] for l in r.stdout.split('\n') if l.startswith('ERR')], flush=True)
        print('FAILED', u, r.stdout[-300:], flush=True)
    with ThreadPoolExecutor(3) as ex: list(ex.map(go, q))
    if not only or 'damage' in only:
        for v in vs:
            if v == 'today': continue
            for i, h in ((1, .6), (2, .4), (3, .1)): subprocess.run(['node', R + 'art/maps/tools/castle-lab.cjs', f'realm=greenwood&mod=castle-3d-{v}&only=1&z=1&x=660&y=0&h=560&hp={h}&tag=qd{v}{i}'], cwd=R, stdout=subprocess.DEVNULL)
u = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
def pic(im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return u(b.getvalue())
O = lambda n: Image.open(S + n).convert('RGB')
Z = lambda i, z: i.resize((i.width * z, i.height * z), 0)
def loop(v):
    fr = [Z(O(f'pxmap_q{v}_live_{i}.png'), 2) for i in range(16)]; b = io.BytesIO(); fr[0].save(b, 'WEBP', save_all=True, append_images=fr[1:], duration=150, loop=0, quality=62, method=4); return u(b.getvalue())
def build(out):
    W = json.load(open(R + 'art/maps/tools/page_castle_five.json')); N = {}
    for v in V:
        full = O(f'pxmap_q{v}_greenwood_0.png'); gull = O(f'pxmap_q{v}_gullwick_0.png')
        N[f'm{v}'] = pic(full, 86); N[f'g{v}'] = pic(gull, 78); N[f'l{v}'] = loop(v); N[f's{v}'] = pic(full.crop((1380, 0, 1680, 1120)), 86)
        if v == 'today': continue
        for s in ('golden', 'sunrise', 'moon'): N[f'{s}{v}'] = pic(O(f'pxmap_q{v}_{s}_0.png'), 84)
        N[f'r{v}'] = pic(O(f'pxmap_q{v}_{RIVER}_0.png').crop((840, 0, 1680, 1120)), 82)
        for i in '123': N[f'd{v}{i}'] = pic(O(f'cnew_qd{v}{i}.png'), 84)
        for i, c in enumerate(W[v]['close']): N[f'c{v}{i}'] = pic(Z({'m': full, 'g': gull}[c[0]].crop((c[1], c[2], c[1] + 220, c[2] + 220)), 3), 86)
    im = lambda k, alt: f'<img class="px" data-p="{k}" alt="{alt}">'
    fig = lambda k, t: f'<figure>{im(k, t)}<figcaption>{t}</figcaption></figure>'
    sl = lambda v, k, alt: f'<div class="ba">{im(k + v, alt)}<img class="px top" data-p="{k}today" alt="{alt}, today"><span class="l">Today</span><span class="r">Castle {v}</span><input type="range" min="0" max="100" value="50" aria-label="Slide between today and castle {v}"></div>'
    opts = ''
    for v in V[1:]:
        w = W[v]
        opts += f'''<section class="opt" id="castle-{v}"><h2>Castle {v}: {w['name']}</h2><p>{w['desc']}</p>
<h3>The Vale Road (Greenwood 1). Drag to compare with today.</h3>{sl(v, 'm', 'The Vale Road')}
<h3>Up close, and moving</h3><div class="grid three">{''.join(fig(f'c{v}{i}', c[3]) for i, c in enumerate(w['close']))}{fig('l' + v, 'Moving')}</div>
<h3>By the sea: Gullwick Sands (Greenwood 3)</h3>{sl(v, 'g', 'Gullwick Sands')}
<h3>Other light, and Millrace (Greenwood 4)</h3><div class="grid four">{fig('golden' + v, 'Sunset')}{fig('sunrise' + v, 'Sunrise')}{fig('moon' + v, 'Blood Moon')}{fig('r' + v, 'Millrace')}</div>
<h3>As you lose hearts</h3><div class="grid three">{fig('d' + v + '1', 'Scratched')}{fig('d' + v + '2', 'Hurt')}{fig('d' + v + '3', 'Nearly lost')}</div>
<h3>Still weak</h3><ul>{''.join(f'<li>{x}</li>' for x in w['weak'])}</ul></section>'''
    side = ''.join(f'<a href="#castle-{v}">' * (v != 'today') + f'<figure>{im("s" + v, W[v]["name"] if v != "today" else "Today")}<figcaption>{"Today" if v == "today" else v + ". " + W[v]["short"]}</figcaption></figure>' + '</a>' * (v != 'today') for v in V)
    old = open(R + 'art/maps/tools/page_castle_td.py').read(); css = old[old.index(':root{{'):old.index('</style>')].replace('{{', '{').replace('}}', '}').replace('\\\\', '\\'); js = old[old.index('<script>{{const P='):old.index("</body></html>'''")].replace('{json.dumps(N)}', '@@N').replace("{W.get('start', 50)}", '50').replace('{{', '{').replace('}}', '}').replace('@@N', json.dumps(N))
    html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Five new castles</title>
<meta name="claude:search" content="Review page for a tower defence game: five new pixel-art castles beside the castle the game has today. Slide between today and each one on whole maps, see them up close, moving, at sunset, sunrise and under a red moon, and damaged, and comment or pick under each. Green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap"><style>
{css}.six{{grid-template-columns:repeat(6,minmax(0,1fr))}}.six a{{text-decoration:none}}@media(max-width:760px){{.six{{grid-template-columns:repeat(3,minmax(0,1fr))}}}}.four{{align-items:start}}
</style></head><body><main><h1>Five new castles</h1><p>{W['intro']}</p><div class="grid six">{side}</div>
{opts}
<section id="weak"><h2>True of all five</h2><ul>{''.join(f'<li>{x}</li>' for x in W['all'])}</ul></section></main>
{js}</body></html>'''
    open(out, 'w').write(html); print(len(html) / 1e6, 'MB')
if __name__ == '__main__':
    if sys.argv[1] == 'shoot': shoot(sys.argv[2].split(',') if len(sys.argv) > 2 else V, sys.argv[3].split(',') if len(sys.argv) > 3 else None)
    else: build(sys.argv[2])
