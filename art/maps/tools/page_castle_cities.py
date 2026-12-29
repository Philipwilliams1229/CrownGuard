"""The owner's page for the Walled Town's gate and the cities of the four chapters (2026-12-28). 0 generations. Words: page_castle_cities.json.
  python3 art/maps/tools/page_castle_cities.py shoot [gate,g2,g3,r1,...] [pictures]   from the real game (dev server and tone7 needed)
  python3 art/maps/tools/page_castle_cities.py build <out.html>                       then scripts/page-comments.py
"""
import sys, os, json, subprocess
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from page_castle_five import R, S, pic, O, Z, u
import io
# city: (realm, faction, second realm); the Greenwood boards wear PixelLab's ground, the others today's
C = {'g2': ('greenwood', 0, 'wolfrun'), 'g3': ('greenwood', 0, 'millrace'), 'r1': ('frostwake', 'rime', 'whalebone'), 'r2': ('skerryway', 'rime', 'frostmere'),
     'h1': ('bellmarsh', 'hollow', 'stillmere'), 'h2': ('lichgate', 'hollow', 'graveroad'), 'i1': ('ironford', 'iron', 'kingsroad'), 'i2': ('citadel', 'iron', 'stonewatch')}
def ground(realm, fac): return f'realm={realm}&faction={fac}&px=0&works=1' if fac else f'realm={realm}&tone=7&wood=1&works=1'
TOWN = lambda g: ground(g, 0)
def jobs(v):
    if v == 'gate':
        g = TOWN('greenwood'); m = 'through=1&towers=&secs=70&wave=8&frames=30&dt=150&sun=noon&x=640&w=200&y=%d&h=230'
        out = []
        for n, c in (('old', '3d-4-v1'), ('new', '3d-4')):
            out += [(f'gate_{n}', f'{g}&calm=1&frames=1&sun=noon&newcastle={c}'), (f'gate_{n}walk', f'realm=greenwood&tone=7&wood=1&{m % 120}&newcastle={c}')]
        return out + [('gate_wolf', f'{TOWN("wolfrun")}&calm=1&frames=1&sun=noon&newcastle=3d-4'), ('gate_gold', f'{g}&calm=1&frames=1&light=1&sun=golden&newcastle=3d-4')]
    a, f, b = C[v]; A = ground(a, f); B = ground(b, f); n = f'&newcastle=city-{v}'; e = '&towers=' if f else ''
    q = [(f'{v}_today', f'{A}{e}&calm=1&frames=1&sun=noon'), (f'{v}_map', f'{A}{e}&calm=1&frames=1&sun=noon{n}'), (f'{v}_two', f'{B}{e}&calm=1&frames=1&sun=noon{n}'),
         (f'{v}_live', f'{A}{e}&calm=1&frames={W.get(v, {}).get("frames", 16)}&dt=150&sun=noon&x=700&w=140&y={W.get(v, {}).get("live", 110)}&h=250{n}')]
    if f == 'hollow': return q + [(f'{v}_moon', f'{A}{e}&frames=1&blood=1&light=1{n}')]
    return q + [(f'{v}_{s}', f'{A}{e}&calm=1&frames=1&light=1&sun={s}{n}') for s in ('golden', 'sunrise')]
W = json.load(open(R + 'art/maps/tools/page_castle_cities.json')) if os.path.exists(R + 'art/maps/tools/page_castle_cities.json') else {}
def shoot(vs, only=None):
    q = [(t, p) for v in vs for t, p in jobs(v) if not only or t.split('_')[1] in only]
    def go(j):
        t, p = j; f = S + f'pxmap_k{t}_0.png'; r = None
        for _ in range(4):
            t0 = os.path.getmtime(f) if os.path.exists(f) else 0
            r = subprocess.run(['node', R + 'art/maps/tools/shot.mjs', p + f'&tag=k{t}'], capture_output=True, text=True, cwd=R)
            if os.path.exists(f) and os.path.getmtime(f) > t0: return print('ok', t, *[l[:200] for l in r.stdout.split('\n') if l.startswith('ERR')], flush=True)
        print('FAILED', t, r.stdout[-300:], flush=True)
    with ThreadPoolExecutor(2) as ex: list(ex.map(go, q))
    if not only or 'damage' in only:
        for v in vs:
            if v != 'gate':
                for i, h in ((1, .6), (2, .4), (3, .1)): subprocess.run(['node', R + 'art/maps/tools/castle-lab.cjs', f'realm=greenwood&mod=castle-city-{v}&only=1&z=1&x=660&y=0&h=560&hp={h}&tag=kd{v}{i}'], cwd=R, stdout=subprocess.DEVNULL)
def loop(tag, n, z, ms=150):
    fr = [Z(O(f'pxmap_k{tag}_{i}.png'), z) for i in range(n)]; b = io.BytesIO(); fr[0].save(b, 'WEBP', save_all=True, append_images=fr[1:], duration=ms, loop=0, quality=46, method=4); return u(b.getvalue())
im = lambda k, alt: f'<img class="px" data-p="{k}" alt="{alt}">'
fig = lambda k, t: f'<figure>{im(k, t)}<figcaption>{t}</figcaption></figure>'
def slide(k, a, alt, l, r): return f'<div class="ba">{im(k, alt)}<img class="px top" data-p="{a}" alt="{alt}, {l}"><span class="l">{l}</span><span class="r">{r}</span><input type="range" min="0" max="100" value="50" aria-label="Slide between {l} and {r}"></div>'
def build(out):
    N = {}; G = W['gate']; g = lambda n: O(f'pxmap_kgate_{n}_0.png')
    right = (840, 0, 1680, 1120)
    box = (1320, 230, 1680, 720)
    for n in ('old', 'new'): N['g' + n] = pic(Z(g(n).crop(box), 2), 88) if n == 'new' else ''; N['w' + n] = loop(f'gate_{n}walk', 30, 1)
    N['gprev'] = pic(Z(O('kgate_prev.png').crop(box), 2), 88); N['gm'] = pic(g('new'), 84); N['gw'] = pic(g('wolf').crop(right), 82); N['gg'] = pic(g('gold').crop(right), 82); N['gt'] = pic(O('kgate_troll.png'), 86)
    opts = f'''<section class="opt" id="gate"><h2>{G['name']}</h2><p>{G['desc']}</p><h3>The gate's angle: last time, and now</h3><div class="grid two">{fig('gprev', 'Last time: the lower tower is cut by the edge')}{fig('gnew', 'Now: a little less steep, clear of the edge')}</div>
<h3>Goblins marching in (playing)</h3><div class="grid two">{fig('wold', 'The first castle: they walk beside it')}{fig('wnew', 'Now: they walk under it')}</div>
<h3>Trolls and Warchiefs fit too</h3><div class="grid two">{fig('gt', 'Three trolls going in, one in each lane')}</div><h3>The Vale Road (Greenwood 1)</h3>{im('gm', 'The Vale Road with the Walled Town')}
<h3>Elsewhere</h3><div class="grid two">{fig('gw', 'Wolfrun Ford (Greenwood 9)')}{fig('gg', 'Sunset, The Vale Road (Greenwood 1)')}</div><h3>Still weak</h3><ul>{''.join(f'<li>{x}</li>' for x in G['weak'])}</ul></section>'''
    # the towns that were calmed: as last seen, and now
    def prev(v):
        if 'calm' not in W[v]: return ''
        y = W[v]['calm']; b = (1380, y, 1680, y + 480); N['p' + v] = pic(Z(O(f'prev62/pxmap_k{v}_map_0.png').crop(b), 2), 80); N['q' + v] = pic(Z(O(f'pxmap_k{v}_map_0.png').crop(b), 2), 80)
        return f'<h3>Calmer: last time, and now</h3><div class="grid two">{fig("p" + v, "Last time")}{fig("q" + v, "Now")}</div>'
    side = ''
    for v in W['order']:
        w = W[v]; full = O(f'pxmap_k{v}_map_0.png'); two = O(f'pxmap_k{v}_two_0.png'); hol = v[0] == 'h'
        N[f'm{v}'] = pic(full, 72); N[f't{v}'] = pic(O(f'pxmap_k{v}_today_0.png'), 62); N[f's{v}'] = pic(full.crop((1380, 0, 1680, 1120)), 84); N[f'b{v}'] = pic(two.crop(right), 74); N[f'l{v}'] = loop(f'{v}_live', w.get('frames', 16), 2)
        lights = [('moon', 'Under the Blood Moon')] if hol else [('golden', 'Sunset'), ('sunrise', 'Sunrise')]
        for s, _ in lights: N[s + v] = pic(O(f'pxmap_k{v}_{s}_0.png').crop((0, 0, 1680, 1120) if hol else right), 72)
        for i in '123': N[f'd{v}{i}'] = pic(O(f'cnew_kd{v}{i}.png'), 74)
        for i, c in enumerate(w['close']): N[f'c{v}{i}'] = pic(Z({'m': full, 't': two}[c[0]].crop((c[1], c[2], c[1] + 260, c[2] + 260)), 3), 76)
        side += f'<a href="#city-{v}">{fig("s" + v, w["short"])}</a>'
        opts += f'''<section class="opt" id="city-{v}"><p class="ch">{w['chapter']}</p><h2>{w['name']}</h2><p>{w['desc']}</p><h3>{w['a']}. Drag to compare with today.</h3>{slide('m' + v, 't' + v, w['a'], 'Today', w['short'])}
{prev(v)}<h3>Up close, and moving</h3><div class="grid three">{''.join(fig(f'c{v}{i}', c[3]) for i, c in enumerate(w['close']))}{fig('l' + v, 'Moving')}</div>
''' + (f'<h3>Under the Blood Moon</h3>{im("moon" + v, "Under the Blood Moon")}<h3>{w["b"]}</h3><div class="grid two">{fig("b" + v, w["b"])}</div>' if hol else f'<h3>Other light, and another map</h3><div class="grid three">{fig("golden" + v, "Sunset")}{fig("sunrise" + v, "Sunrise")}{fig("b" + v, w["b"])}</div>') + f'''
<h3>As you lose hearts</h3><div class="grid three">{fig('d' + v + '1', 'Scratched')}{fig('d' + v + '2', 'Hurt')}{fig('d' + v + '3', 'Nearly lost')}</div><h3>Still weak</h3><ul>{''.join(f'<li>{x}</li>' for x in w['weak'])}</ul></section>'''
    old = open(R + 'art/maps/tools/page_castle_td.py').read(); css = old[old.index(':root{{'):old.index('</style>')].replace('{{', '{').replace('}}', '}').replace('\\\\', '\\'); js = old[old.index('<script>{{const P='):old.index("</body></html>'''")].replace('{json.dumps(N)}', '@@N').replace("{W.get('start', 50)}", '50').replace('{{', '{').replace('}}', '}').replace('@@N', json.dumps(N))
    html = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>The gate and the cities</title>
<meta name="claude:search" content="Review page for a tower defence game: the Walled Town castle with its gate now spanning the whole road, and eight pixel-art cities for the four chapters (forest, frozen sea, swamp, iron lands), each beside the castle the game has today, with a comment box and a pick button under each. Green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap"><style>
{css}.eight{{grid-template-columns:repeat(8,minmax(0,1fr))}}.eight a{{text-decoration:none}}.two{{grid-template-columns:repeat(2,minmax(0,1fr))}}.two,.three{{align-items:start}}.ch{{margin:0;font-weight:600;opacity:.75}}section>img.px{{width:100%;height:auto;display:block}}@media(max-width:760px){{.eight{{grid-template-columns:repeat(4,minmax(0,1fr))}}}}
</style></head><body><main><h1>The gate and the cities</h1><p>{W['intro']}</p><section style="margin-bottom:24px"><h2>New since you last looked</h2><ul>{''.join(f'<li>{x}</li>' for x in W['new'])}</ul></section><div class="grid eight">{side}</div>
{opts}
<section id="weak"><h2>True of all of them</h2><ul>{''.join(f'<li>{x}</li>' for x in W['all'])}</ul></section></main>
{js}</body></html>'''
    open(out, 'w').write(html); print(len(html) / 1e6, 'MB')
if __name__ == '__main__':
    if sys.argv[1] == 'shoot': shoot(sys.argv[2].split(',') if len(sys.argv) > 2 else ['gate', *C], sys.argv[3].split(',') if len(sys.argv) > 3 else None)
    else: build(sys.argv[2])
