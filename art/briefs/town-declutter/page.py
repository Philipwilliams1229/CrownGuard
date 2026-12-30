import base64, io, json
from PIL import Image
R='/home/user/CrownGuard/.shots/town/'; S='/tmp/claude-0/s/550394989274/scratchpad/town/'
P={}
def put(k,im,q=86):
    b=io.BytesIO(); im.convert('RGB').save(b,'WEBP',quality=q,method=6); P[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); return k
def strip(tag,lv): return put(f'{tag}_{lv}',Image.open(f'{R}{tag}_{lv}.png'))
L=[('gw1','The Vale Road (Greenwood 1)'),('gw2','Thornbrook Ford (Greenwood 2)'),('gullwick','Gullwick Sands (Greenwood 3)'),('millrace','Millrace (Greenwood 4)'),('foxmere','Foxmere (Greenwood 5)'),('gw3','Oakmere Hollow (Greenwood 6)'),('bramblewick','Bramblewick (Greenwood 7)')]
def fig(k,cap,alt): return f'<figure><img data-k="{k}" alt="{alt}"><figcaption>{cap}</figcaption></figure>'
def close(tag,lv,part,box):
    im=Image.open(f'{R}{tag}_{lv}_{part}.png').crop(box); return put(f'c_{tag}_{lv}_{part}_{box[1]}',im,90)
h=[]
h.append('<section class="opt"><h2>Oak 1: the tree house, rebuilt</h2><p>The house stands beside the trunk, under the leaves, with one ladder and no bridge.</p>'+fig(close('v3','foxmere','a',(480,520,960,1760)),'','The big oak with a small thatched house beside its trunk')+'</section>')
h.append('<section class="opt"><h2>Oak 2: just the tree</h2><p>The same oak with a bench and a lantern, nothing built in it.</p>'+fig(close('v2a','foxmere','a',(480,520,960,1760)),'','The big oak with nothing in it')+'</section>')
opts='\n'.join(h); lv=[]
for k,n in L:
    lv.append(f'<section class="lv"><h2>{n}</h2><div class="pair">'+fig(strip('v1',k),'Live now',f'{n}, the town as it is live now')+fig(strip('v3',k),'New',f'{n}, the untangled town')+'</div></section>')
cr='<section class="lv"><h2>Crisp pixels, up close</h2><p>The same stretch of Foxmere. Dark one-pixel lines round every part and flat colors, like the cottages already on the maps.</p><div class="pair">'+fig(close('v1','foxmere','b',(200,0,960,1160)),'Live now','Close view of the old town')+fig(close('v3','foxmere','b',(200,0,960,1160)),'New','Close view of the new town')+'</div></section>'
html=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard: the Forest Town, untangled</title><style>
:root{{color-scheme:light dark;--bg:#f4f1e6;--ink:#20242c;--dim:#565c68;--card:#fffdf6;--line:#d8d2bd}}
@media (prefers-color-scheme:dark){{:root{{--bg:#171a21;--ink:#efe9d8;--dim:#a9adb8;--card:#20242e;--line:#343a48}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif}}main{{max-width:1000px;margin:0 auto;padding:24px 16px 64px}}
h1{{font-size:28px;line-height:1.2;margin:0 0 10px}}h2{{font-size:20px;margin:0 0 6px}}h3{{font-size:22px;margin:36px 0 12px}}p{{margin:0 0 12px;max-width:66ch}}ul{{padding-left:20px;margin:0 0 12px;max-width:66ch}}
section{{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin:0 0 20px}}.two,.pair{{display:grid;grid-template-columns:1fr 1fr;gap:12px}}.two section{{margin:0}}
@media (max-width:620px){{.two{{grid-template-columns:1fr}}}}
figure{{margin:0}}img{{display:block;width:100%;height:auto;image-rendering:pixelated;border-radius:6px;background:#3d6a2c}}figcaption{{font-size:15px;color:var(--dim);padding-top:6px}}
</style></head><body><main><h1>The Forest Town, untangled</h1>
<p>Same town, same colors, now with room between things and crisp pixels. All pictures are from the real game at iPad size. The live game has not changed.</p>
<ul><li>The wall is one straight line. Towers stand outside it, so the logs no longer cut through them.</li><li>About half as many houses, none touching. The path goes round everything.</li><li>The thatched roof on top of the gate is gone.</li><li>Villagers are the right size for their doors.</li></ul>
<h3>Pick your oak</h3><div class="two">{opts}</div><h3>Before and after</h3>{cr}{''.join(lv)}
</main><script>const PICS={json.dumps(P)};document.querySelectorAll("img[data-k]").forEach(i=>i.src=PICS[i.dataset.k])</script></body></html>'''
open(S+'page/raw.html','w').write(html); print(len(html)//1024,'KB')
