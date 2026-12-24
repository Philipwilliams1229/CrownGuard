from d3sc import *
import base64,io,html,re
src=open('fpage.py').read(); exec(src[src.index('def uri'):src.index("SH=")])
btn=lambda k,vs=('Keep','Change'): ''.join(f'<label><input type="radio" name="{html.escape(k)}" value="{v}"><span>{v}</span></label>' for v in vs)
N=dict(trapsmith=dict(t='Trapsmith',r=['Levels','Jaw path','Mine path'],f=[('1','Level 1','A patched awning over a little forge'),('2','Level 2','Plank walls and roof'),('3','Level 3','The one you picked'),
 ('a','Springworks','A big cog on the roof, springs stacked outside'),('aa','Guillotine Gate','The blade stands at the corner'),('ab','Caltrop Field','A hopper full of spikes with a chute'),
 ('b','Blastworks','Clay jars and iron balls behind sandbags'),('ba','Minefield Doctrine','A map of the road and a big brass horn'),('bb','The Aerostat Yard','A balloon lifting a bomb off the roof')]),
 goldworks=dict(t='Gold Works',r=['Levels','Mint path','Alchemist path'],f=[('1','Level 1','A squat stone furnace'),('2','Level 2','A red roof and a flag'),('3','Level 3','The one you picked'),
 ('a','Royal Mint','White stone, blue roof and a coin press'),('aa','Dragon’s Hoard','A little dragon asleep on the gold'),('ab','Philosopher’s Stone','The stone floats on its pedestal'),
 ('b','Transmuter','The alchemist moves in with a copper still'),('ba','Midas Cannon','A gold cannon and a goblin it already hit'),('bb','Lead to Gold','A boiling cauldron and bars turning to gold')]),
 riverwatch=dict(t='River Watch',r=['Levels','Patrol path','Fire path'],f=[('1','Level 1','A bare pier with a lantern'),('2','Level 2','A bell and barrels'),('3','Level 3','The one you picked'),
 ('a','Harbour Patrol','White trim, blue roofs, a blue skiff'),('aa','The Crown Navy','A ship’s mast and a gold-trimmed skiff'),('ab','Harpooners','A harpoon gun on the pier and on the boat'),
 ('b','Fireship Wharf','Black tar, red roofs and a pitch pot'),('ba','The Hellburner','A fire basket on the tower'),('bb','The Chain Boom','A winch full of heavy chain')]),
 falconry=dict(t='Falconry',r=['Levels','Aviary path','Warhawk path'],f=[('1','Level 1','An open timber lookout'),('2','Level 2','Stone base and plaster walls'),('3','Level 3','The one you picked'),
 ('a','Royal Aviary','Blue timbers and golden cages'),('aa','Skyknight','A giant nest. The rider is under Crew'),('ab','Storm Falcons','Slate blue with a lightning rod'),
 ('b','Warhawk Court','Dark wood and purple cloth'),('ba','Kingsight','A golden hawk and an all-seeing eye'),('bb','Talon Rain','Giant iron talons on the deck')]))
def old(h,f,W,H):
    t=op(f'td/{h}_{f}.png'); H=max(H,t.height+18); o=turf(W,H); o.alpha_composite(t,((W-t.width)//2,max(0,H-14-t.height))); return o
TOP=dict(trapsmith={0:30,3:30,6:0},goldworks={0:12,3:12,6:12},riverwatch={0:34,3:0,6:20},falconry={0:36,3:0,6:0})
out=[]; keys=[]
for h,d in N.items():
    c=[]
    for i,(f,n,s) in enumerate(d['f']):
        im=scene2(h,f); im=im.crop((0,TOP[h][i//3*3],*im.size)); T_=old(h,f,*im.size); z=3 if h=='falconry' else 2
        if i%3==0: c.append(('</div>' if i else '')+f'<h3>{d["r"][i//3]}</h3><div class="g3">')
        k=f'{d["t"]}: {n}'; keys.append(k)
        c.append(f'<article class="card"><div class="pic">{img(im,z,n+", new","class=new")}{img(T_,z,n+", today","class=old hidden")}</div><h4>{n}</h4><p>{s}</p>'+(f'<fieldset><legend class="sr">{k}</legend>{btn(k)}</fieldset>' if f!='3' else '')+'</article>')
    out.append(f'<section id="{h}"><h2>{d["t"]}</h2><div class="tabs" role="group" aria-label="{d["t"]}: new or today"><button data-h="{h}" data-v="new" aria-pressed="true">New</button><button data-h="{h}" data-v="old" aria-pressed="false">Today in the game</button></div>{"".join(c)}</div></section>')
# the owner's six changes on the last four towers
o_=lambda n:Image.open(f'r2/n_{n}.png').convert('RGBA')
def card(im,z,n,s,k=None,vs=('Keep','Change')): return f'<article class="card"><div class="pic">{img(im,z,n)}</div><h4>{n}</h4><p>{s}</p>'+(f'<fieldset><legend class="sr">{k}</legend>{btn(k,vs)}</fieldset>' if k else '')+'</article>'
sp=lambda n:o_(n).crop((0,2,172,172))
fx='<h3>Fixed as you asked</h3><div class="g3">'+card(o_('archer_2').crop((0,44,128,214)),3,'Archer Tower, level 2','They stand on the deck behind the fence now. I did the same on every archer tower','Fix: Archer Tower level 2')+card(sp('spiker_aa'),2,'Steel Tempest','The two wheels sit right on top of each other','Fix: Steel Tempest')+card(sp('spiker_ba'),2,'Solar Crown','No more sun','Fix: Solar Crown')+card(o_('catapult_2').crop((4,40,192,176)),2,'Catapult, level 2','Light wood beams, iron only on the joints and wheels','Fix: Catapult level 2')+'</div>'
HK='Fix: Hamstringer'; BK='Fix: Ballista operator'
fx+='<h3>Hamstringer: pick one</h3><div class="g3">'+card(sp('ham1'),2,'Chains','Spiked balls swing out on chains')+card(sp('ham2'),2,'Sickles','Curved blades like a pinwheel. My favorite')+card(sp('ham3'),2,'Barbs','Harpoon tips and a bucket of caltrops')+f'</div><fieldset class="pick"><legend class="sr">{HK}</legend>{btn(HK,("Chains","Sickles","Barbs","Change"))}</fieldset>'
fx+='<h3>Ballista: who runs it?</h3><div class="g3">'+card(o_('archer_ba').crop((0,2,128,214)),3,'Old gunner','A castle veteran in a steel hat. My favorite')+card(o_('archer_ba2').crop((0,2,128,214)),3,'Green archer','One of the same archers from the other towers')+f'</div><fieldset class="pick"><legend class="sr">{BK}</legend>{btn(BK,("Old gunner","Green archer","Change"))}</fieldset>'
men=[]
for n,p in [('Harbour watchman',WM['a']),('Fire watchman',WM['b']),('Royal falconer',FC['a']),('Warhawk falconer',FC['b']),('Skyknight',EG)]+[(f'{n} skiff',SK[f]) for n,f in (('Patrol','a'),('Navy','aa'),('Harpoon','ab'),('Fireship','b'),('Hellburner','ba'),('Chain Boom','bb'))]:
    big='skiff' in n or n=='Skyknight'; m=man(p); w,h_=(116,96) if big else (84,76); c=water(w,h_,30) if 'skiff' in n else turf(w,h_)
    if n=='Skyknight': c.alpha_composite(m,((w-m.width)//2,(h_-m.height)//2))
    else: stand(c,m,w//2,h_-8,sh='skiff' not in n)
    k='Crew: '+n; keys.append(k); men.append(f'<article class="card"><div class="pic">{img(c,3 if big else 4,n)}</div><h4>{n}</h4><fieldset><legend class="sr">{k}</legend>{btn(k)}</fieldset></article>')
# the line-up
R='/home/user/CrownGuard/art/'; H5=[crop(op(R+f'heroes/{x}-pixellab/frames/idle/frame_000.png')) for x in ('aldric','wren','osric','hale','ysolde')]
L=turf(1180,340); a=np.array(L); a[262:326]=(200,164,108,255); a[262]=a[326]=(140,110,70,255); L=Image.fromarray(a); X=64
for h,f in (('trapsmith','aa'),('trapsmith','ab'),('trapsmith','bb'),('goldworks','aa'),('goldworks','ab'),('goldworks','ba'),('falconry','aa'),('falconry','ab'),('falconry','ba'),('falconry','bb')):
    t=crop(op(TF2[h][f])); shadow(L,X+3,247,42,10); L.alpha_composite(t,(X-t.width//2,250-t.height)); X+=117
for i,p in enumerate(H5+[man(q) for q in (SM,CK,AL,WM['a'],WM['b'],FC['a'],FC['b'])]): stand(L,p,56+i*62,318)
for i,f in enumerate(('aa','ab','ba')): m=man(SK[f]); stand(L,m,850+i*120,318)
L.save('r2/hero2.png')
css=open('page.css').read()+re.search(r"css=open\('page.css'\).read\(\)\+'''(.*?)'''",open('b1page.py').read(),re.S).group(1)+'\n.pick{margin:-12px 0 28px}'
TT='Crownguard Trapsmith, Gold Works, River Watch, Falconry, Every Form (PixelLab)'
js=src[src.index('<script>'):src.index('</script>')+9]; js=eval("f'''"+js+"'''").replace("KEY='cg-forms-r1'","KEY='cg-forms-b2'")
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TT}</title>
<meta name="claude:search" content="Pixel-art review page for the tower defense game Crownguard: fixes to the Archer Tower, Bladewheel and Catapult, and all nine forms of the Trapsmith, Gold Works, River Watch and Falconry with their crews, keep or change buttons and notes.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>{css}</style></head><body>
<header><div><h1>Your fixes, and four more towers</h1><p>First the six changes you asked for, then all nine looks of the Trapsmith, Gold Works, River Watch and Falconry. Nothing here is in the game yet.</p></div></header>
<div class="hero"><div class="scroll">{img(L,1,'Ten of the new final forms above the five heroes and the crews, all at one scale')}</div></div>
<main><p>All at one scale. The first five on the road are your heroes, for size.</p><nav aria-label="Sections"><a href="#fixes">Your fixes</a>{''.join(f'<a href="#{h}">{d["t"]}</a>' for h,d in N.items())}<a href="#crew">Crew</a></nav>
<section id="fixes"><h2>Your fixes</h2>{fx}</section>{''.join(out)}
<section id="crew"><h2>The new crew</h2><p>The trap maker, the clerk and the alchemist you picked stay the same all the way through. The watchman, the falconer and the skiffs change with their path.</p><div class="men5">{''.join(men)}</div></section>
<h2>Your answers</h2><p>Tap your answers above and the list fills in here, notes included. Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your answers"></textarea></main>
<div class="bar"><span id="n"></span><button id="copy">Copy my answers</button></div>
{js}</body></html>'''
os.makedirs('fpage/b2',exist_ok=True); open('fpage/b2/index.html','w').write(P); print(len(P)//1024,'KB',P.count('data:image'))
