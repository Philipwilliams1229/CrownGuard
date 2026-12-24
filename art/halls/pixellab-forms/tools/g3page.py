# the new bombardier: six options, each in its three looks and on the tower
import re
from e3sc import *
import base64,io,html
src=open('fpage.py').read(); exec(src[src.index('def uri'):src.index("SH=")])
O=[('grenadier','Grenadier','The musketeer’s partner: same kind of hat, crimson coat, bombs on the belt'),('oldgunner','Old powder man','Grey beard, red cap and a sooty leather apron. My favorite'),('sapper','Sapper','Steel helmet and a thick padded coat'),
('powdergirl','Powder girl','Red headscarf, goggles and a long black braid'),('masked','Powder master','Hood, brass goggles and a scarf over his mouth'),('bruiser','Big guy','Bald, black beard, bare arms')]
def tower(k,f):
    BO[f]=f'forms/bm_g_{k}.png' if f=='3' else f'out/fme_g_{k}_{"a" if f=="aa" else "ab"}_s1/0.png'; return scene3('gunpowder',f)
def looks(k):
    c=turf(180,72)
    for i,p in enumerate((f'forms/bm_g_{k}.png',f'out/fme_g_{k}_a_s1/0.png',f'out/fme_g_{k}_ab_s1/0.png')): stand(c,man(p),32+i*58,66)
    return c
R='/home/user/CrownGuard/art/'; H5=[crop(op(R+f'heroes/{x}-pixellab/frames/idle/frame_000.png')) for x in ('aldric','wren','osric','hale','ysolde')]
L=turf(620,76)
for i,p in enumerate(H5[:2]+[man(MU['3'])]+[man(f'forms/bm_g_{k}.png') for k,_,_ in O]+[man(MU['b'])]): stand(L,p,36+i*61,70)
L.save('r2/g_line.png')
cards=''.join(f'<article class="card"><div class="pic">{img(tower(k,"3"),3,n+" on the level 3 Powder Works beside the musketeer")}</div><div class="pic">{img(looks(k),2,n+": normal, armored, and with a rocket")}</div><h4>{n}</h4><p>{s}</p></article>' for k,n,s in O)
css=open('page.css').read()+re.search(r"css=open\('page.css'\).read\(\)\+'''(.*?)'''",open('b1page.py').read(),re.S).group(1)+'\n.pick{margin:0 0 28px;display:flex;flex-wrap:wrap;gap:8px}\n.card .pic+.pic{margin-top:8px}'
Q='New bombardier'; vs=[n for _,n,_ in O]+['Change']
bt=''.join(f'<label><input type="radio" name="{Q}" value="{v}"><span>{v if v!="Change" else "None of these / change"}</span></label>' for v in vs)
TT='Crownguard New Bombardier (PixelLab)'
js=src[src.index('<script>'):src.index('</script>')+9]; js=eval("f'''"+js+"'''").replace("KEY='cg-forms-r1'","KEY='cg-bomb-1'").replace("P[n]==='Change'&&","P[n]&&").replace("P[n]!=='Change'","!P[n]").replace("What should change?","Anything to change?")
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TT}</title>
<meta name="claude:search" content="Pixel-art options for a new bombardier for the Powder Works tower in the tower defense game Crownguard, each in three outfits, with pick buttons.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>{css}</style></head><body>
<header><div><h1>A new bombardier</h1><p>Six new people for the Powder Works, built like the rest of your crews. Under each tower are the same person’s three looks: normal, armored for the Bombard Yard and Grand Battery, and with a rocket for the Flak Crew.</p></div></header>
<div class="hero"><div class="scroll">{img(L,2,'Aldric, Wren and the musketeer, then the six new bombardiers, then the long musketeer')}</div></div>
<main><p>All at one scale: Aldric, Wren and your musketeer on the left, then the six new ones.</p>
<section><div class="g3">{cards}</div></section>
<h2>Your pick</h2><fieldset class="pick"><legend class="sr">{Q}</legend>{bt}</fieldset>
<h2>Your answer</h2><p>Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your answers"></textarea></main>
<div class="bar"><span id="n"></span><button id="copy">Copy my answers</button></div>
{js}</body></html>'''
os.makedirs('fpage/g1',exist_ok=True); open('fpage/g1/index.html','w').write(P); print(len(P)//1024,'KB')
