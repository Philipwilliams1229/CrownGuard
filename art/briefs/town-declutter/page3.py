# round 3's page: python3 art/briefs/town-declutter/page3.py <out.html>, then scripts/page-comments.py. Reads .shots/town (town-shot.mjs: live, r2, t1_874x402, t2_874x402 on a phone; live_, r2_, t1_, t2_1180x820 on an iPad; crew1, crew2)
import base64, io, json, sys
from PIL import Image
R='.shots/town/'; P={}
def put(k,f,box=None,q=88):
    im=Image.open(R+f+'_gw1.png').convert('RGB'); im=im.crop(box) if box else im
    b=io.BytesIO(); im.resize((im.width*2,im.height*2),0).save(b,'WEBP',quality=q,method=6); P[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); return k
fig=lambda k,cap,alt:f'<figure><img data-k="{k}" alt="{alt}"><figcaption>{cap}</figcaption></figure>'
N=[('live','Live now'),('r2','Too tidy'),('t1','Take 1'),('t2','Take 2')]
phone=''.join(fig(put('p'+k,{'live':'live','r2':'r2'}.get(k,k+'_874x402'),(150,0,480,1206)),n,f'{n}: the town beside the road on a phone') for k,n in N)
def take(k,n,txt): return f'<section class="opt"><h2>{n}</h2><p>{txt}</p><div class="pair">'+fig(put(k+'a',k+'_1180x820',(100,0,480,820)),'Above the gate',n+' above the gate')+fig(put(k+'b',k+'_1180x820',(100,1240,480,2060)),'Below the gate',n+' below the gate')+'</div></section>'
t1=take('t1','Take 1: the old fence, a wider walk','The fence wanders in and out again with uneven logs. The plank walk is back, about a third wider than the live one. The square log fort is back too.')
t2=take('t2','Take 2: bolder','The same town with a deeper zigzag, shaggier logs (some lean, some stand tall), a walk about two thirds wider than the live one, little flags hung along it and taller cottages.')
near='<section><h2>The same stretch, close up</h2><div class="pair">'+''.join(fig(put('n'+k,k+'_1180x820',(100,1380,480,1960)),n,f'{n}: the fence and walk close up') for k,n in N)+'</div></section>'
crew='<section><h2>With the wall manned</h2><p>Every bowman, ballista and wizard has a proper place to stand.</p><div class="pair">'+fig(put('c1','crew1',(100,1240,480,2000)),'Take 1','Take 1 with its crew')+fig(put('c2','crew2',(100,1240,480,2000)),'Take 2','Take 2 with its crew')+'</div></section>'
html=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard: the Forest Town, charm back</title><meta name="claude:search" content="Before and after pictures of the Forest Town in the Crownguard tower defense game, on the level The Vale Road: the live version, a tidier one, and two new takes with an uneven log fence and a wider plank walk. The viewer compares them and leaves a note under each."><style>
:root{{color-scheme:light dark;--bg:#e9efd9;--ink:#1f2a17;--dim:#4d5a42;--card:#fbfdf3;--line:#c4d0ac}}
@media (prefers-color-scheme:dark){{:root:not([data-theme=light]){{--bg:#141c10;--ink:#eef3e0;--dim:#adb99c;--card:#1d2717;--line:#36452b}}}}:root[data-theme=dark]{{--bg:#141c10;--ink:#eef3e0;--dim:#adb99c;--card:#1d2717;--line:#36452b}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}}main{{max-width:1100px;margin:0 auto;padding:24px 16px 64px}}
h1{{font-size:34px;line-height:1.1;margin:0 0 10px}}h2{{font-size:22px;line-height:1.2;margin:0 0 6px}}p,ul{{margin:0 0 12px;max-width:66ch}}ul{{padding-left:20px}}
section{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin:0 0 20px}}.pair{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}.four{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}}@media(max-width:620px){{.four{{grid-template-columns:repeat(2,minmax(0,1fr))}}}}
figure{{margin:0}}img{{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:6px}}figcaption{{font-size:15px;color:var(--dim);padding-top:6px}}
</style></head><body><main><h1>The Forest Town, with its charm back</h1>
<p>The Vale Road (Greenwood 1), in two takes. Every picture is from the real game. The live game has not changed.</p>
<section><h2>On a phone</h2><div class="four">{phone}</div></section>{t1}{t2}{near}{crew}
<section><h2>What stayed fixed, and what is weak</h2><ul><li>Logs and walk stop at each tower, nothing is built through anything else, and there is no roof on the gate.</li><li>Weak: the blue hall’s corner leans over the lane, more so in Take 2.</li><li>Weak: on a phone the town still has a bit more lawn than the live one.</li><li>Weak: Take 2’s little flags are only specks on a phone.</li><li>Not checked: a real phone or iPad, and the other six levels, which are not painted this way yet.</li></ul></section>
</main><script>const PICS={json.dumps(P)};document.querySelectorAll("img[data-k]").forEach(i=>i.src=PICS[i.dataset.k])</script></body></html>'''
open(sys.argv[1],'w').write(html); print(len(html)//1024,'KB')
