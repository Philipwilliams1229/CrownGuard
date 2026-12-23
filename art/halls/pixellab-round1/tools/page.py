from compose import *
import base64,io,glob,html
def uri(im):
    b=io.BytesIO(); im.convert('RGB').quantize(255,dither=0).save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def img(im,z,alt,cls=''): return f'<img class="{cls}" src="{uri(im)}" width="{im.width*z}" height="{im.height*z}" alt="{html.escape(alt)}">'
def strip(paths,W,H):
    c=turf(W*len(paths),H)
    for i,p in enumerate(paths): stand(c,crop(op(p)),W*i+W//2,H-6)
    return c
def others(pick,pre,n):
    key=pick.replace('rs/','out/'); 
    if pick.startswith('rs/'): d,i=pick[3:].rsplit('_',1); d='out/'+d
    else: d,i=pick.rsplit('/',1)
    fs=[f for f in sorted(glob.glob(d+'/*.png'),key=lambda f:int(f.split('/')[-1][:-4])) if f.split('/')[-1][:-4]!=i]
    return fs[:n]
TN=[('knight','Knight Garrison','Same guardhouse with a red roof and palisade.','A small twin-towered gatehouse in the crown\'s blue.',''),
('wizard','Wizard Spire','Violet stone, gold bands and the crescent arch.','Dark slate with crystals growing out of it and a side turret.','B\'s deck is about 18 pixels higher than today\'s. I would lower it before it goes in.'),
('spiker','Bladewheel','Stone drum with the spiked wheel on top.','An engine house with a saw blade and bronze gears.','A is a small change from today.'),
('catapult','Catapult','The same frame, cleaner and richer.','Dark oak and steel with a ram\'s head.','A is a small change from today.'),
('support','Warden Mage','The stone arch, now iced over.','A rune-carved dais ringed with tall ice.','B covers the mage\'s back in ice, so pale robes blend in a little.'),
('trapsmith','Trapsmith','The open smithy with a mossy roof.','A stone workshop with a bear trap for a sign.',''),
('goldworks','Gold Works','The stone mint with coins at the door.','A gold dome, with molten gold pouring out of the side.','B is much shorter than today\'s, about two thirds the height.'),
('riverwatch','River Watch','The dock and hut you have.','A boathouse with a lantern tower.','Both are shown on grass here. In the game they stand in the water.'),
('falconry','Falconry','A cream tower with ivy and perches.','A timber tower with nests under the eaves.','A\'s perches are thin and easy to miss.'),
('assassin',"Assassin's Covert",'The dusk-violet tent.','A canvas between dead trees over a hidden stair.','B is dark all over and could look like it belongs to the Hollowfen.'),
('gunpowder','Powder Works','The stone store with a red door and a gun deck.','A brick bastion with a copper powder tank.',''),
('sunforge','Sunforge','The black horns, now holding a small sun.','A brass sun engine with a glowing lens.','Nobody mans this one, today or here.'),
('band',"King's Band",'The bandstand with the blue shell.','A stone stage with banners and a gold crown.','B is crowded. The players hide most of the crown.')]
MN=[('knight','Garrison knight','Knight Garrison',''),('mage','Mage','Wizard Spire',''),('warden','Frost mage','Warden Mage','I dropped today\'s bishop-style hat in A for a wizard\'s hat, to keep religious looks out.'),
('engineer','Engineer','Catapult and Bladewheel',''),('smith','Trap maker','Trapsmith',''),('bombardier','Bombardier','Powder Works',''),('musketeer','Musketeer','Powder Works',''),
('clerk','Mint clerk','Gold Works',''),('alchemist','Alchemist','Gold Works, on the Transmuter path',''),('watchman','Watchman','River Watch',''),('skiff','Skiff crew','River Watch','B\'s two people are smaller than everyone else.'),
('falconer','Falconer','Falconry',''),('blade','Assassin',"Assassin's Covert",'B\'s white mask looks close to a skull.'),
('drummer','Drummer',"King's Band",''),('bass','Bass drummer',"King's Band",''),('fife','Fifer / trumpeter',"King's Band",'A plays a fife, B a trumpet.'),('major','Band leader',"King's Band",'')]
def radios(k): return ''.join(f'<label><input type="radio" name="{k}" id="{k}-{v}" value="{v}"><span>{t}</span></label>' for v,t in (('A','Pick A'),('B','Pick B'),('none','Neither')))
H=[]
for k,n,a,b,w in TN:
    T=Image.open(f'sc/T_{k}.png').convert('RGBA')
    A,B=[Image.open(f'sc/{x}_{k}.png').convert('RGBA') for x in 'AB']
    bb=[]
    for S,C,Mn in ((TA,CA,MA),(TB,CB,MB)):
        c=Image.new('RGBA',(164,196)); q=g(S[k]); c.alpha_composite(q,(82-q.width//2,182-q.height))
        for who,x,y in C[k]: stand(c,g(Mn[who]),82+x,182-y,sh=False)
        bb.append(c.getbbox())
    tt=crop(op(f'today/{k}_1.png')); bb.append((82-tt.width//2,182-tt.height,82+tt.width//2,182))
    hw=min(82,max(max(82-b[0],b[2]-82) for b in bb)+6); y0=max(0,min(b[1] for b in bb)-8)
    tr=lambda i:i.crop((82-hw,y0,82+hw,192))
    o=strip(others(TA[k],'A',3)+others(TB[k],'B',3),122,150)
    H.append(f'''<section class="row" id="t-{k}"><h3>{n}</h3><div class="three"><figure>{img(tr(T),2,n+' today')}<figcaption><b>Today</b></figcaption></figure><figure>{img(tr(A),2,n+' version A')}<figcaption><b>A</b> {a}</figcaption></figure><figure>{img(tr(B),2,n+' version B')}<figcaption><b>B</b> {b}</figcaption></figure></div>{f'<p class="weak">{w}</p>' if w else ''}<fieldset><legend class="sr">{n}</legend>{radios(n)}</fieldset><details><summary>Other tries: three of A, then three of B (some are cut off at the edge)</summary><div class="scroll">{img(o,1,'Other tries for '+n,'full')}</div></details></section>''')
M=[]
for k,n,wh,w in MN:
    big=k=='skiff'; W,h=(100,78) if big else (72,78)
    def one(im): c=turf(W,h); stand(c,im,W//2,h-8); return c
    t=crop(op(f'tfig/{TF[k]}.png'))
    o=strip(others(MA[k],'A',5)+others(MB[k],'B',5),96 if big else 62,72)
    M.append(f'''<section class="row man" id="m-{k}"><h3>{n}</h3><p class="where">{wh}</p><div class="three"><figure>{img(one(t),3,n+' today')}<figcaption><b>Today</b></figcaption></figure><figure>{img(one(g(MA[k])),3,n+' version A')}<figcaption><b>A</b></figcaption></figure><figure>{img(one(g(MB[k])),3,n+' version B')}<figcaption><b>B</b></figcaption></figure></div>{f'<p class="weak">{w}</p>' if w else ''}<fieldset><legend class="sr">{n}</legend>{radios(n)}</fieldset><details><summary>Other tries: five of A, then five of B</summary><div class="scroll">{img(o,2,'Other tries for '+n)}</div></details></section>''')
LA,LB=[Image.open(f'sc/line{x}.png').convert('RGBA') for x in 'AB']; AR=Image.open('sc/A_archer.png').convert('RGBA').crop((0,14,164,196))
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Towers and Crews (PixelLab)</title>
<meta name="claude:search" content="Pixel-art concept page for the tower defense game Crownguard. Every tower and every crew member shown three ways, today, A (updated) and B (fresh take), with buttons to pick one and copy the picks.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#f3ead6,#23291f);--card:light-dark(#fffaf0,#2e3628);--ink:light-dark(#2b2118,#f0ead9);--dim:light-dark(#6a5a47,#bdb8a2);--red:light-dark(#9c2f24,#d4574a);--line:light-dark(#d9c9a8,#465040);--weak:light-dark(#8a4a10,#efb27a)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-padding-top:16px}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif;overflow-x:clip;padding-bottom:88px}}
h1,h2,h3{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0;text-wrap:balance}}h1{{font-size:clamp(36px,6vw,52px)}}h2{{font-size:38px;margin:56px 0 8px}}h3{{font-size:28px}}
main,header>div{{max-width:1120px;margin:auto;padding:0 16px}}header>div{{padding-block:28px 18px}}p{{margin:8px 0;max-width:68ch}}img{{image-rendering:pixelated;display:block;max-width:none}}
.hero{{background:#82b256}}.hero .scroll{{max-width:1212px;margin:auto}}.hero img{{width:100%;min-width:760px;height:auto}}.scroll{{overflow-x:auto}}
.tabs{{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 0}}.tabs button,.bar button{{font:inherit;min-height:44px;padding:8px 16px;border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:6px;cursor:pointer}}.tabs button[aria-pressed=true]{{background:var(--red);border-color:var(--red);color:#fff}}
.row{{background:var(--card);border-radius:8px;padding:18px;margin:16px 0}}.three{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0 4px;max-width:1010px}}.three img{{width:100%;height:auto;border-radius:6px}}figure{{margin:0}}figcaption{{font-size:15px;margin-top:6px;color:var(--dim)}}figcaption b{{color:var(--ink)}}
.men{{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}.men .row{{margin:0}}.where{{color:var(--dim);margin:2px 0;font-size:15px}}.weak{{color:var(--weak);font-size:15px}}
fieldset{{border:0;padding:0;margin:10px 0 4px;display:flex;flex-wrap:wrap;gap:8px}}label{{cursor:pointer}}label input{{position:absolute;opacity:0}}label span{{display:flex;align-items:center;min-height:44px;padding:0 18px;border:2px solid var(--line);border-radius:6px}}label input:checked+span{{background:var(--red);border-color:var(--red);color:#fff}}label input:focus-visible+span,button:focus-visible,summary:focus-visible{{outline:3px solid var(--ink);outline-offset:2px}}
summary{{cursor:pointer;padding:10px 0;color:var(--dim);font-size:15px}}details .scroll{{border-radius:6px}}details .full{{width:732px}}
.done{{display:grid;grid-template-columns:minmax(0,328px) 1fr;gap:20px;align-items:center}}.done img{{width:100%;height:auto;border-radius:6px}}
.bar{{position:fixed;inset:auto 0 0;background:var(--card);border-top:2px solid var(--line);padding:10px 16px;display:flex;gap:12px;align-items:center;justify-content:center;z-index:2}}.bar button{{background:var(--red);border-color:var(--red);color:#fff}}textarea{{width:100%;height:180px;font:15px/1.4 ui-monospace,monospace;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:6px;padding:10px}}
.sr{{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}}ul{{padding-left:20px;max-width:68ch}}
@media(max-width:760px){{.men{{grid-template-columns:minmax(0,1fr)}}.row{{padding:12px}}.three{{gap:6px}}figcaption{{font-size:13px}}.done{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body>
<header><div><h1>All the towers and their crews</h1><p>Every tower (at level 3) and everyone who works one, drawn by PixelLab in the style of your heroes. <b>A</b> is what you have today, updated. <b>B</b> is a fresh take. Nothing here is in the game yet.</p><div class="tabs" role="group" aria-label="Line-up"><button id="la" aria-pressed="true">Everything as A</button><button id="lb" aria-pressed="false">Everything as B</button></div></div></header>
<div class="hero"><div class="scroll"><div id="lineA">{img(LA,1,'All fourteen towers as version A with their crews, the five heroes and the Greenwood horde')}</div><div id="lineB" hidden>{img(LB,1,'All fourteen towers as version B with their crews, the five heroes and the Greenwood horde')}</div></div></div>
<main><p>All at the same scale, with your heroes and the Greenwood horde. The grass is a stand-in, not a real board.</p>
<h2>Towers</h2><section class="row done">{img(AR,2,'The approved archer tower with green archers')}<div><h3>Archer hall</h3><p>You already picked this one: the round stone tower with the green archers. I left it alone.</p></div></section>
{''.join(H)}
<h2>Crews</h2><p>You can mix: an A tower can take a B crew.</p><div class="men">{''.join(M)}</div>
<h2>Good to know</h2><ul><li>Everyone only stands here. Walking, shooting and working get animated after you pick.</li><li>Only level 3 is drawn. The other levels and the upgrade paths grow from the version you pick, including the Paladins, Knights Errant and Champion.</li><li>Some new towers are a little wider than today's, so a few need trimming before they go in.</li></ul>
<h2>Your picks</h2><p id="hint">Tap Pick A, Pick B or Neither above and the list fills in here. Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your picks"></textarea></main>
<div class="bar"><span id="n">0 of {len(TN)+len(MN)} picked</span><button id="copy">Copy my picks</button></div>
<script>{{
const $=i=>document.getElementById(i),R=[...document.querySelectorAll('input[type=radio]')],names=[...new Set(R.map(r=>r.name))],KEY='cg-towers-r1';
let P={{}};try{{P=JSON.parse(localStorage.getItem(KEY))||{{}}}}catch(e){{}}
const show=()=>{{const d=names.filter(n=>P[n]);$('n').textContent=d.length+' of '+names.length+' picked';$('out').value=d.map(n=>n+': '+(P[n]==='none'?'neither':P[n])).join('\\n')}};
R.forEach(r=>{{r.checked=P[r.name]===r.value;r.onchange=()=>{{P[r.name]=r.value;try{{localStorage.setItem(KEY,JSON.stringify(P))}}catch(e){{}}show()}}}});show();
$('copy').onclick=async()=>{{const b=$('copy');try{{await navigator.clipboard.writeText($('out').value);b.textContent='Copied'}}catch(e){{$('out').focus();$('out').select();b.textContent='Select and copy below'}}setTimeout(()=>b.textContent='Copy my picks',2500)}};
const line=x=>{{$('lineA').hidden=x!=='A';$('lineB').hidden=x!=='B';$('la').setAttribute('aria-pressed',x==='A');$('lb').setAttribute('aria-pressed',x==='B')}};$('la').onclick=()=>line('A');$('lb').onclick=()=>line('B');
}}</script></body></html>'''
os.makedirs('page',exist_ok=True); open('page/index.html','w').write(P); print(len(P)//1024,'KB',P.count('data:image'))
