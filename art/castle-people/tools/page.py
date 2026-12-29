#!/usr/bin/env python3
"""page.py <out.html>: the animation page (every move playing; the castle with everyone on it). Run from anywhere; then scripts/page-comments.py."""
import sys,os,io,json,base64,html
from PIL import Image
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C=json.load(open(H+'/frames/clips.json'))
def uri(im,**k):
    b=io.BytesIO(); im.save(b,'WEBP',method=6,**k); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
S={}
for n,q in C.items():
    for c,v in q.items():
        f=[Image.open(f'{H}/frames/{n}/{c}/frame_{i:02d}.png').convert('RGBA') for i in range(v['n'])]; w,h=f[0].size
        s=Image.new('RGBA',(w*len(f),h)); [s.paste(im,(i*w,0)) for i,im in enumerate(f)]
        S[f'{n}/{c}']=dict(src=uri(s,lossless=True),n=len(f),w=w,h=h,ms=v['ms'],ox=v['ox'],oy=v['oy'])
R=H+'/../heroes/'
for h in ('aldric','hale'):
    im=Image.open(R+f'{h}-pixellab/frames/idle/frame_000.png').convert('RGBA'); b=im.getbbox(); im=im.crop(b); S[h+'/idle']=dict(src=uri(im,lossless=True),n=1,w=im.width,h=im.height,ms=1800,ox=im.width//2,oy=im.height)
E0,E1=[Image.open(f'{H}/round1/castle/empty{i}.png').convert('RGB') for i in (0,1)]; bx=(850,790,940,970); E0.paste(E1.crop(bx),bx); BG=E0.crop((40,130,960,1400))
SPOT=[('wallbow',735,292),('wallbow',712,571),('wallcross',712,763),('court',716,1130),('archmage',694,1345),('guard',888,960),('guard',500,762),('plateguard',415,800),('guard',500,888),('farmer',315,720),('yeoman',255,790),('levyknight',310,865),('levybow',110,752),('farmer',160,868),('hale',392,935),('aldric',205,655)]
SP=[[k,x-40,y-130] for k,x,y in sorted(SPOT,key=lambda s:s[2])]
W5=[('idle','Standing'),('walk','Walking'),('front','Coming down'),('back','Going up'),('attack','Fighting')]
SH=lambda t:[('idle','Standing'),('attack',t)]
G=[('Gate guards',[('guard','Gate guard',W5,'You were right about his face. Coming down the road he has his moustache and shaded eyes again.'),('plateguard','Plate guard',W5,'')]),
('Militia',[('farmer','Farmer',W5,''),('yeoman','Swordsman',W5,'He has one sword in every view the game shows.'),('levybow','Militia archer',W5,'He has his bowstring, and it draws back when he shoots.'),('levyknight','Levy knight',W5,'From behind he had two swords as well. Now he has one.')]),
('On the wall',[('wallbow','Wall archer',SH('Shooting'),'He got a full bowstring too.'),('wallcross','Wall crossbowman',SH('Shooting and reloading'),'Now in royal blue.')]),
('Mages',[('court','Court wizard A',SH('Casting'),'No hat, purple crystal. Pick A or B.'),('court_bald','Court wizard B',SH('Casting'),'The same man, bald on top. He is easier to tell from the archmage.'),('archmage','Archmage',SH('Casting'),'I read your note as purple in his staff too, so his flame is purple.')])]
def person(k,n,cl,w):
    cv=''.join(f'<figure><canvas data-c="{k}/{c}" width="{(96 if S[f"{k}/{c}"]["w"]==96 else 68)}" height="78" role="img" aria-label="{n}: {html.escape(t.lower())}"></canvas><figcaption>{t}</figcaption></figure>' for c,t in cl)
    return f'<div class="who{" opt" if k.startswith("court") else ""}"><h3>{n}</h3>{f"<p>{w}</p>" if w else ""}<div class="mv m{len(cl)}">{cv}</div></div>'
body=''.join(f'<section class="g{len(L[0][2])}"><h2>{t}</h2><div class="ps">{"".join(person(*p) for p in L)}</div></section>' for t,L in G)
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Castle People (PixelLab)</title>
<meta name="claude:search" content="Animation review page for the pixel-art tower defense game Crownguard: the picked gate guards, militia, wall archers and court wizards, each with every move playing, a comment box under each, and all of them on the castle.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#e9e2cf,#1c2438);--card:light-dark(#fbf7ea,#28324b);--ink:light-dark(#1d2438,#f1ead6);--blue:#24468f;--gold:#e8b53c}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif;overflow-x:clip}}
h1,h2,h3,#pp{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}canvas{{image-rendering:pixelated;display:block;max-width:100%;height:auto}}
.top{{background:var(--blue);color:#fff;padding:28px 16px 24px}}.in{{max-width:1180px;margin:auto}}h1{{font-size:clamp(38px,7vw,60px)}}.top p{{max-width:60ch;margin:10px 0 18px}}
#pp{{font-size:24px;min-height:48px;padding:6px 20px;border:0;border-radius:6px;background:var(--gold);color:#1d2438;cursor:pointer}}#pp:focus-visible{{outline:3px solid #fff;outline-offset:3px}}
#cas{{border:4px solid var(--gold);width:100%;margin-top:20px}}main{{max-width:1180px;margin:auto;padding:0 16px 60px}}section{{margin-top:44px}}h2{{font-size:44px;margin-bottom:12px}}
.who{{background:var(--card);border-radius:10px;padding:18px;margin-bottom:20px}}.who h3{{font-size:32px}}.who p{{margin:4px 0 0;max-width:66ch}}.mv{{display:flex;flex-wrap:wrap;gap:12px;margin-top:14px}}figure{{margin:0}}figure canvas{{border-radius:6px;background:#82b256}}figcaption{{margin-top:4px;font-size:15px}}
@media(min-width:900px){{.m5{{flex-wrap:nowrap}}.hero{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:40px;align-items:center}}#cas{{margin:0}}.g2 .ps{{display:grid;grid-template-columns:1fr 1fr;gap:20px}}.g2 .who{{margin:0}}}}
@media(max-width:720px){{.mv{{display:grid;grid-template-columns:1fr 1fr}}figure canvas{{width:100%}}.m5 figure:last-child{{grid-column:1/-1;max-width:260px}}}}
</style></head><body><div class="top"><div class="in hero"><div><h1>The castle's people, moving</h1><p>These are your ten picks with your notes done and every move drawn. Leave a note under anyone who looks wrong. Nothing here is in the game yet.</p><button id="pp" aria-pressed="false">Pause</button></div>
<canvas id="cas" width="920" height="1270" role="img" aria-label="The castle with all the new people standing, shooting, casting and fighting on it, beside Hale and Aldric"></canvas></div></div><main>{body}</main>
<script>const S={json.dumps(S)},SP={json.dumps(SP)},BG=new Image();BG.src="{uri(BG,quality=90)}";
for(const k in S){{S[k].im=new Image();S[k].im.src=S[k].src}}
const fr=(s,t)=>Math.floor((t%s.ms)/s.ms*s.n)%s.n;
function put(c,s,f,x,y,z,left){{c.imageSmoothingEnabled=false;c.fillStyle="rgba(42,28,44,.33)";c.beginPath();c.ellipse(x+2*z,y-2*z,11*z,3*z,0,0,7);c.fill();c.save();c.translate(x,y);if(left)c.scale(-1,1);c.drawImage(s.im,f*s.w,0,s.w,s.h,-s.ox*z,-s.oy*z,s.w*z,s.h*z);c.restore()}}
const cs=[...document.querySelectorAll("canvas[data-c]")].map(e=>{{const s=S[e.dataset.c],w=e.width,h=e.height;e.width=w*3;e.height=h*3;return{{e,s,w,c:e.getContext("2d"),on:true,l:-1}}}});
const io=new IntersectionObserver(L=>L.forEach(x=>{{cs.find(o=>o.e===x.target).on=x.isIntersecting}}));cs.forEach(o=>io.observe(o.e));
const cas=document.getElementById("cas").getContext("2d");let T=0,last=0,run=!matchMedia("(prefers-reduced-motion: reduce)").matches,lc=0;
function draw(){{for(const o of cs){{if(!o.on)continue;const a=o.e.dataset.c.endsWith("attack"),t=a?T%(o.s.ms+500):T,f=a&&t>=o.s.ms?0:fr(o.s,t);if(f===o.l||!o.s.im.complete)continue;o.l=f;o.c.clearRect(0,0,o.e.width,o.e.height);put(o.c,o.s,f,(o.w===96?40:30)*3,74*3,3)}}
if(BG.complete){{cas.drawImage(BG,0,0);SP.forEach(([k,x,y],i)=>{{const a=S[k+"/attack"],d=S[k+"/idle"],P=a?a.ms+3600:1,t=(T+i*1130)%P;if(a&&t<a.ms)put(cas,a,fr(a,t),x,y,2,1);else put(cas,d,fr(d,T+i*310),x,y,2,1)}})}}}}
const pp=document.getElementById("pp"),lab=()=>{{pp.textContent=run?"Pause":"Play";pp.setAttribute("aria-pressed",!run)}};pp.onclick=()=>{{run=!run;lab()}};lab();
function loop(n){{const d=Math.min(100,n-last);last=n;if(run)T+=d;if(n-lc>60){{lc=n;draw()}}requestAnimationFrame(loop)}}requestAnimationFrame(loop);</script></body></html>'''
open(sys.argv[1],'w').write(P); print(len(P)//1024,'KB')
