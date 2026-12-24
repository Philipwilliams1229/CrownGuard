from e3sc import *
import base64,io,html,re
src=open('fpage.py').read(); exec(src[src.index('def uri'):src.index("SH=")])
btn=lambda k,vs=('Keep','Change'): ''.join(f'<label><input type="radio" name="{html.escape(k)}" value="{v}"><span>{v}</span></label>' for v in vs)
N=dict(assassin=dict(t='Assassin’s Covert',r=['Levels','Court path','Poison path'],f=[('1','Level 1','A patched little ridge tent'),('2','Level 2','A round tent, still plain canvas'),('3','Level 3','The one you picked'),
 ('a','The Silent Court','Royal purple, gold hem and a gold mask'),('aa','Kingslayer','All black, with a stolen crown on the banner'),('ab','The Open Contract','A notice board full of bounties'),
 ('b','Nightshade Guild','Dark green, hung with poison bottles'),('ba','Widow’s Kiss','Spider silk and a red hourglass'),('bb','Plague Bearer','Rotten green cloth sprouting puffballs')]),
 gunpowder=dict(t='Powder Works',r=['Levels','Bomb path','Musket path'],f=[('1','Level 1','Mossy old stone and one barrel'),('2','Level 2','A torch and the first cannonballs'),('3','Level 3','The one you picked'),
 ('a','The Bombard Yard','A fat bronze mortar and iron-banded walls'),('aa','The Grand Battery','Two big mortars side by side'),('ab','The Flak Crew','A sky mortar and a rack of rockets'),
 ('b','The Long Muskets','A musket rack and a target'),('ba','The Sharpshooters','A telescope and leafy netting on the deck'),('bb','The Grapeshot Crew','A four-barrel gun and sandbags')]),
 sunforge=dict(t='Sunforge',r=['Levels','Sun path','Moon path'],f=[('1','Level 1','Bare stone and one spark'),('2','Level 2','The first small sun'),('3','Level 3','The one you picked'),
 ('a','Solar Lance','A white-hot sun and two gold mirrors'),('aa','Noon Eternal','One great sun with four small ones'),('ab','Sun Spear','A tall gold spear of light'),
 ('b','Moon Prism','Ice-tipped horns round a full moon'),('ba','Gravity Well','A dark hole pulling rocks into the air'),('bb','Eclipse','Half gold, half silver, a black sun')]),
 band=dict(t='King’s Band',r=['Levels','Drum path','Herald path'],f=[('1','Level 1','A plank stage on rocks'),('2','Level 2','A rail and a string of flags'),('3','Level 3','The one you picked'),
 ('a','The Drum Corps','Blue banners and two giant drums'),('aa','The Royal Tattoo','Two tiers, four flags and torches'),('ab','Thunder Drums','The whole stage on wheels'),
 ('b','The King’s Heralds','Red carpet and crossed trumpets'),('ba','The Royal Fanfare','A golden canopy over the stage'),('bb','The War Horn','Grey stone, shields and a great fire')]))
def old(h,f,W,H):
    t=op(f'td/{h}_{f}.png'); H=max(H,t.height+18); o=turf(W,H); o.alpha_composite(t,((W-t.width)//2,max(0,H-14-t.height))); return o
TOP=json.load(open('e3top.json')) if os.path.exists('e3top.json') else {}
WIDE=('assassin',)
out=[]
for h,d in N.items():
    c=[]
    for i,(f,n,s) in enumerate(d['f']):
        im=scene3(h,f); im=im.crop((0,TOP.get(h,[0,0,0])[i//3],*im.size)); T_=old(h,f,*im.size); z=2 if h in WIDE else 3
        if i%3==0: c.append(('</div>' if i else '')+f'<h3>{d["r"][i//3]}</h3><div class="g3">')
        k=f'{d["t"]}: {n}'
        c.append(f'<article class="card"><div class="pic">{img(im,z,n+", new","class=new")}{img(T_,z,n+", today","class=old hidden")}</div><h4>{n}</h4><p>{s}</p>'+(f'<fieldset><legend class="sr">{k}</legend>{btn(k)}</fieldset>' if f!='3' else '')+'</article>')
    out.append(f'<section id="{h}"><h2>{d["t"]}</h2><div class="tabs" role="group" aria-label="{d["t"]}: new or today"><button data-h="{h}" data-v="new" aria-pressed="true">New</button><button data-h="{h}" data-v="old" aria-pressed="false">Today in the game</button></div>{"".join(c)}</div></section>')
# the owner's changes on batch 2
def card(im,z,n,s,k=None,vs=('Keep','Change')): return f'<article class="card"><div class="pic">{img(im,z,n)}</div><h4>{n}</h4><p>{s}</p>'+(f'<fieldset><legend class="sr">{k}</legend>{btn(k,vs)}</fieldset>' if k else '')+'</article>'
def dock(p,sk,f): TF2['riverwatch'][f]=p; SK[f]=sk; return scene2('riverwatch',f).crop((0,34,204,212))
def boat(p):
    c=water(116,96,30); stand(c,man(p),58,88,sh=False); return c
def sky(p): m=crop(op(p)); c=turf(116,108); c.alpha_composite(m,((116-m.width)//2,(108-m.height)//2)); return c
HP='Fix: Harbour Patrol'; SKN='Fix: Skyknight'
fx='<h3>Harbour Patrol: pick a roof</h3><div class="g2">'+card(dock('r2/river_a.png','r2/skiff_a.png','a'),2,'Slate roof','No blue left on the dock. My favorite')+card(dock('out/fe_river_a_s2/0.png','r2/skiff_a.png','a'),2,'Blue roof','The dock you saw, with the new wooden boat')+f'</div><fieldset class="pick"><legend class="sr">{HP}</legend>{btn(HP,("Slate roof","Blue roof","Change"))}</fieldset>'
fx+='<h3>The boats and the navy</h3><div class="g3">'+card(dock('r2/river_aa.png','r2/skiff_aa.png','aa'),2,'The Crown Navy','The mast is gone. Slate and gold roofs, two cannons and a golden lion on the pier','Fix: The Crown Navy')+card(boat('r2/skiff_a.png'),3,'Patrol skiff','Plain wood with a white stripe','Fix: Patrol skiff')+card(boat('r2/skiff_aa.png'),3,'Navy skiff','Red-brown wood with gold trim. Same crew','Fix: Navy skiff')+'</div>'
fx+='<h3>Skyknight: it’s her now. Pick one</h3><div class="g3">'+card(man(FC['a']) and (lambda c:(stand(c,man(FC['a']),58,96),c)[1])(turf(116,108)),3,'The royal falconer','For comparison: her on the ground')+card(sky('out/fo_sky2/2.png'),3,'Sword ready','Wings up, sword in front. My favorite')+card(sky('out/fo_sky2/3.png'),3,'Sword high','Wings down, sword over her head')+f'</div><fieldset class="pick"><legend class="sr">{SKN}</legend>{btn(SKN,("Sword ready","Sword high","Change"))}</fieldset>'
men=[]
for n,p in [('Silent Court blade',BL['a']),('Kingslayer blade',BL['aa']),('Open Contract blade',BL['ab']),('Nightshade blade',BL['b']),('Widow’s Kiss blade',BL['ba']),('Plague Bearer blade',BL['bb']),('Armored bombardier',BO['a']),('Flak bombardier',BO['ab']),('Long musketeer',MU['b']),('Sharpshooter',MU['ba']),('Grapeshot musketeer',MU['bb']),('Kettle drummer',kt),('King’s herald',tr),('War horn herald',hn)]:
    c=turf(84,76); stand(c,man(p),42,68); k='Crew: '+n; men.append(f'<article class="card"><div class="pic">{img(c,4,n)}</div><h4>{n}</h4><fieldset><legend class="sr">{k}</legend>{btn(k)}</fieldset></article>')
R='/home/user/CrownGuard/art/'; H5=[crop(op(R+f'heroes/{x}-pixellab/frames/idle/frame_000.png')) for x in ('aldric','wren','osric','hale','ysolde')]
L=turf(1180,340); a=np.array(L); a[262:326]=(200,164,108,255); a[262]=a[326]=(140,110,70,255); L=Image.fromarray(a); X=64
for h,f in (('assassin','aa'),('assassin','ba'),('assassin','bb'),('gunpowder','aa'),('gunpowder','ab'),('gunpowder','ba'),('sunforge','aa'),('sunforge','ab'),('sunforge','bb'),('band','ba')):
    t=crop(op(TF3[h][f])); shadow(L,X+3,247,42,10); L.alpha_composite(t,(X-t.width//2,250-t.height)); X+=117
X=50
for p in H5+[man(q) for q in (BL['a'],BL['aa'],BL['b'],BL['ba'],BL['bb'],BO['a'],BO['ab'],MU['b'],MU['ba'],MU['bb'],dr,ff,mj,tr,hn)]: stand(L,p,X,318); X+=57
L.save('r2/hero3.png')
css=open('page.css').read()+re.search(r"css=open\('page.css'\).read\(\)\+'''(.*?)'''",open('b1page.py').read(),re.S).group(1)+'\n.pick{margin:-12px 0 28px}\n.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:0 0 28px;max-width:860px}@media(max-width:640px){.g2{grid-template-columns:1fr}}'
TT='Crownguard Covert, Powder Works, Sunforge, King’s Band, Every Form (PixelLab)'
js=src[src.index('<script>'):src.index('</script>')+9]; js=eval("f'''"+js+"'''").replace("KEY='cg-forms-r1'","KEY='cg-forms-b3'")
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TT}</title>
<meta name="claude:search" content="Pixel-art review page for the tower defense game Crownguard: fixes to the River Watch and Skyknight, and all nine forms of the Assassin's Covert, Powder Works, Sunforge and King's Band with their crews, keep or change buttons and notes.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>{css}</style></head><body>
<header><div><h1>Your fixes, and the last four towers</h1><p>First the changes you asked for, then all nine looks of the Assassin’s Covert, Powder Works, Sunforge and King’s Band. Nothing here is in the game yet.</p></div></header>
<div class="hero"><div class="scroll">{img(L,1,'Ten of the new final forms above the five heroes and the crews, all at one scale')}</div></div>
<main><p>All at one scale. The first five on the road are your heroes, for size.</p><nav aria-label="Sections"><a href="#fixes">Your fixes</a>{''.join(f'<a href="#{h}">{d["t"]}</a>' for h,d in N.items())}<a href="#crew">Crew</a></nav>
<section id="fixes"><h2>Your fixes</h2>{fx}</section>{''.join(out)}
<section id="crew"><h2>The new crew</h2><p>The level 1 to 3 crews are the ones you picked. These are the new outfits for the paths. The Sunforge has nobody on it.</p><div class="men5">{''.join(men)}</div></section>
<h2>Your answers</h2><p>Tap your answers above and the list fills in here, notes included. Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your answers"></textarea></main>
<div class="bar"><span id="n"></span><button id="copy">Copy my answers</button></div>
{js}</body></html>'''
os.makedirs('fpage/b3',exist_ok=True); open('fpage/b3/index.html','w').write(P); print(len(P)//1024,'KB',P.count('data:image'))
