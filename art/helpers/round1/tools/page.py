"""page.py <out.html>: the helpers' review page (run in art/helpers/round1); then scripts/page-comments.py on it."""
import sys,base64,io,html,re
sys.path.insert(0,'tools')
from PIL import Image
import numpy as np
P={'squire':['small/R1_squire_10','R2_squire/12'],'archer':['strung/archer_1','strung/archer_2'],'templar':['R1_templar/2','S2_templar/0'],'apprentice':['R1_apprentice/10','R2_apprentice/4'],
'mason':['small/S1_mason_9'],'hod':['R1_hod/0'],'setter':['R1_setter/0']}
SRC=open('../../castle-people/round1/tools/page.py').read()
exec(SRC[SRC.index('def cl('):SRC.index('def today(')]); exec(SRC[SRC.index('def shade('):SRC.index('# --- the castle')]); exec(SRC[SRC.index('def uri('):SRC.index('def card(')])
def fig(k,v): return cl(f'today/{k}.png' if v=='today' else f'tries/{P[k][int(v)-1]}.png')
H={'squire':'aldric','archer':'wren','templar':'osric','apprentice':'ysolde'}
def hero(h): return cl(f'style/{h}.png')
def card(k,v):
    if k in H: c=turf(92,76); stand(c,hero(H[k]),26,69); stand(c,fig(k,v),67,69)
    else: c=turf(60,76); stand(c,fig(k,v),29,69)
    return c
def row(v):
    c=turf(572,164); x=22
    for k,h in list(H.items())[:3]+[('guard','hale')]+list(H.items())[3:]:
        f=cl('../../castle-people/picks/guard.png') if k=='guard' else fig(k,v)
        stand(c,f,x,74); stand(c,hero(h),x+36,74); stand(c,f,x+74,78); x+=112
    x=232
    for k in ('mason','hod','setter'): stand(c,fig(k,'today' if v=='today' else '1'),x,154); x+=52
    return c
R={v:row(v) for v in ('today','1','2')}
def more(k,i):
    d,n=(P[k][i].split('/')+['x'])[:2]; d={'small':n.rsplit('_',1)[0],'strung':'R1_archer' if n.endswith('1') else 'S2_archer'}.get(d,d); c=turf(56*8,68)
    for j in range(8): stand(c,cl(f'tries/{d}/{j*2+1}.png'),25+j*56,63)
    return c
W=[('squire','Squire','joins Sir Aldric at levels 10 and 15',['Blond and bare-headed like a young Aldric, in blue cloth over mail with one steel shoulder.','Steel cap with a blue feather, a breastplate and a short beard.'],''),
('archer','Ranger','joins Wren at levels 10 and 15',['Green hood, laced brown leather and a short beard.','Feathered green cap, red-brown hair, tan leather.'],'1 is close to the green archers on your Archer Tower. 2 stands apart more.'),
('templar','Templar','joins Brother Osric at levels 10 and 15',['Open helmet, long tan coat with a white and gold hem, a gold sun on his round shield.','Plain closed helmet, white shoulders, a tan shield with a gold rim.'],'Both hold the gold mace low, across the legs, so it is small in this pose. It will show in the swing.'),
('apprentice','Apprentice','joins Ysolde at levels 10 and 15',['Dark hair, purple robe, teal sash, a bag of scrolls.','Teal hood, round spectacles, a book on his belt.'],'')]
B=[('mason','Master mason',"Swings the mallet when you build or upgrade a tower. He would also take over from the old masons on the castle wall."),('hod','Labourer','Carries the timber and hands it up.'),('setter','Stone setter','Kneels, lifts the stones and tosses them up.')]
O=[]
for k,n,wh,T,w in W:
    op=''.join(f'<div class="opt"><h3>{n} {i+1}</h3>{img(card(k,str(i+1)),4,f"{H[k]} with {n} {i+1}")}<p>{x}</p></div>' for i,x in enumerate(T))
    mr=''.join(f'<p>Eight more of {i+1}</p><div class="scroll">{img(more(k,i),2,f"More tries of {n} {i+1}")}</div>' for i in range(2))
    O.append(f'''<div class="who"><div class="nm"><h3>{n}</h3><p>{wh[0].upper()+wh[1:]}.</p></div><div class="three n2"><div class="now">{img(card(k,'today'),4,n+' today')}<p><b>Today</b></p></div>{op}</div>{f'<p class="weak">{w}</p>' if w else ''}<details><summary>More tries</summary>{mr}</details></div>''')
O.append('<header class="grp"><h2>The builders</h2><p>One new design each. Say so in the box if you want another try.</p></header><div class="three n2">'+''.join(f'<div class="who opt"><div class="nm"><h3>{n}</h3></div><div class="pair"><div>{img(card(k,"today"),3,n+" today")}<p><b>Today</b></p></div><div>{img(card(k,"1"),3,n+" new")}<p><b>New</b></p></div></div><p>{t}</p></div>' for k,n,t in B)+'</div>')
css=SRC[SRC.index('<link href='):SRC.index('</head>')].replace('{{','{').replace('}}','}').replace('</style>','.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.sr{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}.row{border:4px solid var(--gold);overflow-x:auto}.row img{max-width:none}.row img[hidden]{display:none}@media(max-width:720px){.three.n2:has(.pair){grid-template-columns:1fr}}</style>')
js=re.search(r'<script>.*?</script>',SRC,re.S).group(0).replace('{{','{').replace('}}','}').replace('.cas img','.row img')
page=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Helpers (PixelLab)</title>
<meta name="claude:search" content="Pixel-art concept page for the tower defense game Crownguard: the heroes' followers (squire, ranger, templar, apprentice) and the building crew, each as it is today beside new designs, with a comment box and pick button under each option.">
{css}</head><body><div class="top"><div class="in"><h1>The little helpers, checked</h1>
<p>Captain Hale's men are done: they are his gate guards now. The other four heroes' followers and the building crew were still the old drawings, so here are new ones. Pick a number for each follower. None of these is in the game yet.</p>
<div class="vs" role="group" aria-label="Which helpers to show"><button class="v" data-v="today" aria-pressed="false">Today</button><button class="v" data-v="1" aria-pressed="true">Everyone 1</button><button class="v" data-v="2" aria-pressed="false">Everyone 2</button></div>
<div class="row">{''.join(img(R[v],2,'Each hero between two followers, then the three builders: '+v).replace('<img ',f'<img data-s="{v}" '+('' if v=='1' else 'hidden ')) for v in ('today','1','2'))}</div></div></div>
<main><header class="grp"><h2>The heroes' followers</h2><p>Each one takes after his hero, a little plainer and a little shorter.</p></header>{''.join(O)}</main>{js}</body></html>'''
open(sys.argv[1],'w').write(page); print(len(page)//1024,'KB')
