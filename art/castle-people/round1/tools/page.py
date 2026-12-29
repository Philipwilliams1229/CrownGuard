"""page.py <out.html>: the round's review page (run from art/castle-people/round1). Also writes castle/{today,1,2}.png and lineup.png."""
import sys,base64,io,html,os
from PIL import Image
import numpy as np
R='../../'
PICK={ # what is shown: option 1, 2 (, 3); then the earlier pair drawn before the owner's note
'guard':(['K1_guard/8','H2_guard/0'],['A_guard/2','B_guard/0']),'plateguard':(['K1_plateguard/13','K2_plateguard/2'],['A_plateguard/4','B_plateguard/3']),
'farmer':(['H1_farmer/6','H2_farmer/1'],['r_A_farmer/10','B_farmer/1']),'yeoman':(['H1_yeoman/6','H2_yeoman/1'],['r_A_yeoman/0','B_yeoman/9']),
'levybow':(['H1_levybow/6','H2_levybow/0'],['A_levybow/4','B_levybow/15']),'levyknight':(['H1_levyknight/6','H2_levyknight/12'],['r_A_levyknight/0','B_levyknight/8']),
'wallbow':(['H1_wallbow/0','A_wallbow/1','B_wallbow/0'],[]),'wallcross':(['K1_wallcross/1','A_wallcross/1','B_wallcross/14'],[]),
'court':(['H1_court/2','A_court/0','B_court/8'],[]),'archmage':(['H1_archmage/0','A_archmage/1','B_archmage/15'],[])}
def cl(p):
    a=np.array(Image.open(p).convert('RGBA')); a[a[...,3]<110]=0; a[a[...,3]>0,3]=255; i=Image.fromarray(a); return i.crop(i.getbbox())
def today(k): return cl(f'today/{ {"plateguard":"guard","wallcross":"wallcross"}.get(k,k)}.png')
def fig(k,v): return today(k) if v=='today' else cl(f'tries/{PICK[k][0][int(v)-1]}.png')
def shade(c,x,y,rx,ry,a=84):
    yy,xx=np.mgrid[0:c.height,0:c.width]; m=((xx-x)/rx)**2+((yy-y)/ry)**2<=1
    s=np.zeros((c.height,c.width,4),np.uint8); s[m]=(42,28,44,a); c.alpha_composite(Image.fromarray(s))
def turf(w,h):
    a=np.zeros((h,w,4),np.uint8); a[:]=(130,178,86,255); y,x=np.mgrid[0:h,0:w]; b=np.sin(x/31+np.sin(y/17)*1.4)+np.sin(y/13+x/57); a[b>1]=(138,186,92,255); a[b<-1.1]=(121,168,80,255); return Image.fromarray(a)
def stand(c,im,x,y,z=1,left=False):
    if left: im=im.transpose(Image.FLIP_LEFT_RIGHT)
    # his feet: the middle of the lowest rows' body, not the weapon's butt
    a=np.array(im)[...,3]>0; cols=a[int(im.height*.45):int(im.height*.8)].sum(0); w=np.arange(im.width); fx=(cols*w).sum()/cols.sum()
    im=im.resize((im.width*z,im.height*z),0); shade(c,x+2*z,y-2*z,11*z,3*z); c.alpha_composite(im,(int(x-fx*z),int(y-im.height)))
# --- the castle with everyone on it (the real game's empty castle, 4 screen px a board unit = 2 an art px)
E0,E1=[Image.open(f'castle/empty{i}.png').convert('RGBA') for i in (0,1)]
box=(850,790,940,970); E0.paste(E1.crop(box),box)      # the old sentry painted out with the same stones from a later moment
SPOT=[('wallbow',735,292),('wallbow',712,571),('wallcross',712,763),('court',716,1130),('archmage',694,1345),('guard',888,960),
 ('guard',500,762),('plateguard',415,800),('guard',500,888),('farmer',315,720),('yeoman',255,790),('levyknight',310,865),('levybow',110,752),('farmer',160,868),('hale',392,935),('aldric',205,655)]
HERO={h:cl(R+f'heroes/{h}-pixellab/frames/idle/frame_000.png') for h in ('aldric','hale')}
SC={}
for v in ('today','1','2'):
    c=E0.copy()
    for k,x,y in sorted(SPOT,key=lambda s:s[2]): stand(c,HERO.get(k) or fig(k,v),x,y,2,True)
    c=c.crop((40,130,960,1400)); c.convert('RGB').save(f'castle/{v}.png'); SC[v]=c
# --- the line-up beside people already in the game
KN=cl(R+'halls/pixellab-round1/tries/r_mB_knight/0.png'); AR=cl(R+'halls/archer-pixellab/round1/small/'+sorted(f for f in os.listdir(R+'halls/archer-pixellab/round1/small') if f.endswith('.png'))[0])
H=[cl(R+f'heroes/{h}-pixellab/frames/idle/frame_000.png') for h in ('aldric','hale')]
def line(v):
    c=turf(560,84)
    for i,k in enumerate(PICK): stand(c,fig(k,v),24+i*41+(0 if i<9 else 6),78)
    for i,im in enumerate([KN]+H): stand(c,im,462+i*36,78)
    return c
LU={v:line(v) for v in '12'}
two=Image.new('RGBA',(560,168)); two.paste(LU['1'],(0,0)); two.paste(LU['2'],(0,84)); two.convert('RGB').resize((1680,504),0).save('lineup.png')
def uri(im,q=None):
    b=io.BytesIO(); im=im.convert('RGB')
    im.save(b,'WEBP',**(dict(quality=q,method=6) if q else dict(lossless=True,method=6))); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def img(im,z,alt,cls='',q=None): return f'<img class="{cls}" src="{uri(im,q)}" width="{im.width*z}" height="{im.height*z}" alt="{html.escape(alt)}">'
def card(k,v): c=turf(74,80); stand(c,fig(k,v),34,73); return c
def rest(k,v):
    d,i=PICK[k][0][int(v)-1].split('/'); fs=[j for j in range(16) if str(j)!=i][:8]; c=turf(62*8,72)
    for n,j in enumerate(fs): stand(c,cl(f'tries/{d}/{j}.png'),28+n*62,67)
    return c
def early(k):
    c=turf(140,72)
    for n,p in enumerate(PICK[k][1]): stand(c,cl(f'tries/{p}.png'),32+n*70,67)
    return c
N=[('Gate guards, after Captain Hale','They get his steel morion helmet, his red and his halberd. He keeps the white moustache, the plume and the long cloak to himself.',[
 ('guard','Gate guard','Gate Guard levels 1 and 2, and the sentry on the wall',['Red coat, plain breastplate, dark moustache.','Younger, in a leather jerkin with a short red shoulder cape.'],''),
 ('plateguard','Plate guard','Gate Guard levels 3 and 4. Today he looks the same as the first two levels',['Full plate with a closed helmet, a red crest and a red sash.','A bearded sergeant in the open helmet, with a red cape.'],'2 is the closest to Hale himself. If he is too close, the cape is the thing to drop.')]),
('Militia, after Sir Aldric','Each step of the Levy wears more of his blue, gold and steel, from a blue apron up to a full knight with his crown on the shield.',[
 ('farmer','Farmer','The horn at the start, and Levy levels 1 and 2',['Straw hat, beard and a blue apron tied with rope.','A farm wife with a blue headscarf and sash.'],'Both could go in, so the band is a mix.'),
 ('yeoman','Swordsman','Levy level 3',['Bare-headed, blue tabard, one steel shoulder, the crown on a round shield.','A bearded man in an iron cap and blue coat with a bigger round shield.'],''),
 ('levybow','Militia archer','Levy levels 3 and 4',['Blue hood and tunic under a leather vest.','Iron cap, cream jacket and a blue cape.'],''),
 ('levyknight','Levy knight','Levy level 4',['Steel plate, blue plume and the crown on his shield.','Mail and a long blue coat with the crown on his chest.'],'Your Garrison knight already wears blue with a crown shield, so 1 will look related to him.')]),
('Archers on the wall','You did not say who these follow. I carried your idea on and tried them after Wren, beside two others.',[
 ('wallbow','Wall archer','Wall Archers levels 1 to 3',['After Wren: forest green with a steel cap.','Today\'s look redrawn: brown hood, wine-red tunic.','The castle\'s royal blue.'],'1 is close to the green archers on your Archer Tower.'),
 ('wallcross','Wall crossbowman','Wall Archers level 4. Today he is the same archer with a bigger bow',['After Wren: green cloak, wide helmet.','Wine red, a steel cap over the hood.','Royal blue, with a big moustache.'],'')]),
('Mages on the towers','The same idea again, after Ysolde.',[
 ('court','Court wizard','Court Wizards levels 1 and 2',['After Ysolde: plum and teal with a blue crystal.','Today\'s look redrawn: purple robe and star hat.','A stern old lady in royal blue.'],'2 is close to the mage on your Wizard Spire. The wall\'s spell orb is purple today, so with 1 I would turn it blue to match his crystal.'),
 ('archmage','Archmage','Court Wizards levels 3 and 4',['After Ysolde: long white beard, circlet and a teal mantle.','Bigger beard, gold shoulders, a large purple crystal.','Bald, gold circlet, blue and violet robes.'],'')])]
O=[]
for t,p,L in N:
    O.append(f'<header class="grp"><h2>{t}</h2><p>{p}</p></header>')
    for k,n,wh,T,w in L:
        op=''.join(f'<div class="opt"><h3>{n} {i+1}</h3>{img(card(k,str(i+1)),4,f"{n} option {i+1}")}<p>{x}</p></div>' for i,x in enumerate(T))
        more=''.join(f'<p>Eight more of {i+1}</p><div class="scroll">{img(rest(k,str(i+1)),2,f"More tries of {n} {i+1}")}</div>' for i in range(len(T)))
        if PICK[k][1]: more+=f'<p>Drawn before your note about Hale and Aldric</p>{img(early(k),2,"Earlier "+n)}'
        O.append(f'''<div class="who"><div class="nm"><h3>{n}</h3><p>{wh}.</p></div><div class="three n{len(T)}">
<div class="now">{img(card(k,'today'),4,n+' today')}<p><b>Today</b></p></div>{op}</div>
{f'<p class="weak">{w}</p>' if w else ''}<details><summary>More tries</summary>{more}</details></div>''')
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Castle People (PixelLab)</title>
<meta name="claude:search" content="Pixel-art concept page for the tower defense game Crownguard: gate guards, militia, wall archers and court wizards, each shown as they are today beside two or three new designs, the guards after Captain Hale and the militia after Sir Aldric, with a comment box and pick button under each option and a view of all of them standing on the castle.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#e9e2cf,#1c2438);--card:light-dark(#fbf7ea,#28324b);--ink:light-dark(#1d2438,#f1ead6);--blue:#24468f;--gold:#e8b53c;--weak:light-dark(#83400c,#f2bd84)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 system-ui,sans-serif;overflow-x:clip}}
h1,h2,h3,button.v{{font-family:"Jersey 15",system-ui,sans-serif;font-weight:400;line-height:1.05;margin:0}}img{{image-rendering:pixelated;display:block;max-width:100%;height:auto}}
.top{{background:var(--blue);color:#fff;padding:28px 16px 24px}}.in{{max-width:1180px;margin:auto}}h1{{font-size:clamp(38px,7vw,60px)}}.top p{{max-width:62ch;margin:10px 0 18px}}
.vs{{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}}button.v{{font-size:24px;min-height:48px;padding:6px 18px;border:2px solid #fff;border-radius:6px;background:transparent;color:#fff;cursor:pointer}}button.v[aria-pressed=true]{{background:var(--gold);border-color:var(--gold);color:#1d2438}}button.v:focus-visible{{outline:3px solid #fff;outline-offset:3px}}
.cas{{max-width:690px;border:4px solid var(--gold)}}.cas img{{width:100%}}.cas img[hidden]{{display:none}}
main{{max-width:1180px;margin:auto;padding:0 16px 60px}}.grp{{margin:44px 0 14px}}.grp h2{{font-size:44px}}.grp p{{margin:4px 0 0}}.lu{{margin-top:32px}}.lu h2{{font-size:34px}}.lu p{{margin:6px 0 10px;max-width:70ch}}
.scroll{{overflow-x:auto}}.scroll img{{max-width:none}}.who{{background:var(--card);border-radius:10px;padding:18px;margin:0 0 20px}}.nm h3{{font-size:34px}}.nm p{{margin:2px 0 14px}}
.three{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;align-items:start}}.three h3{{font-size:26px;margin-bottom:6px}}.three img{{border-radius:6px}}.three p{{margin:8px 0}}.now{{padding-top:33px}}
.weak{{color:var(--weak);margin:12px 0 0}}summary{{cursor:pointer;min-height:44px;padding-top:12px}}details p{{margin:8px 0 4px}}
@media(min-width:900px){{.hero{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:40px;align-items:center}}}}.three.n3{{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:720px){{.three,.three.n3{{grid-template-columns:1fr 1fr}}.now{{grid-column:1/-1;padding:0;display:flex;gap:12px;align-items:end}}.now img{{width:38%}}}}
</style></head><body><div class="top"><div class="in hero"><div><h1>The castle's people, redrawn</h1>
<p>The gate guards now look like Captain Hale's men, and the militia like Sir Aldric's. Pick a number for each of the ten people below. Nothing here is in the game yet.</p>
<div class="vs" role="group" aria-label="Who stands on the castle"><button class="v" data-v="today" aria-pressed="false">Today</button><button class="v" data-v="1" aria-pressed="true">Everyone 1</button><button class="v" data-v="2" aria-pressed="false">Everyone 2</button></div><p>The castle is a picture from the game. I placed the people on it by hand, at game size, with Hale and Aldric among them.</p></div>
<div class="cas">{''.join(img(SC[v],1,'The castle with '+('today\'s people' if v=='today' else 'everyone as option '+v),q=90).replace('<img ',f'<img data-s="{v}" '+('' if v=='1' else 'hidden ')) for v in ('today','1','2'))}</div></div></div>
<main><div class="lu"><h2>Side by side</h2><p>Option 1 on top, option 2 below. The last three in each row are already in the game: the Garrison knight, Sir Aldric and Captain Hale.</p><div class="scroll">{img(two,2,'All ten people in options 1 and 2 beside the Garrison knight, Sir Aldric and Captain Hale')}</div></div>
{''.join(O)}</main>
<script>{{const B=[...document.querySelectorAll('button.v')],I=[...document.querySelectorAll('.cas img')];B.forEach(b=>b.addEventListener('click',()=>{{B.forEach(x=>x.setAttribute('aria-pressed',x===b));I.forEach(i=>i.hidden=i.dataset.s!==b.dataset.v)}}))}}</script></body></html>'''
open(sys.argv[1],'w').write(P); print(len(P)//1024,'KB')
