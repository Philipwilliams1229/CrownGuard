from b1sc import *
import base64,io,html,re,sys
src=open('fpage.py').read(); exec(src[src.index('def uri'):src.index("SH=")])
btn=lambda k: ''.join(f'<label><input type="radio" name="{html.escape(k)}" value="{v}"><span>{v}</span></label>' for v in ('Keep','Change'))
N=dict(archer=dict(t='Archer Tower',r=['Levels','Ranger path','Longbow path'],f=[('1','Level 1','A low lookout with a practice target. One archer'),('2','Level 2','A taller deck and a barrel of arrows. Two archers'),('3','Level 3','The one you picked'),
 ('a','Ranger Company','Ivy, green banner, the same three archers'),('aa','Briar Rangers','Thorns, a poison cauldron and plum hoods'),('ab','Hawkeye Conclave','A crow’s nest and sharp-eyed scouts in blue'),
 ('b','Master Longbowman','A taller stone tower for one old master'),('ba','Ballista','Iron-banded walls. The engineer works the siege bow'),('bb','Dragonslayer','A dragon skull, big horns and a man in red scales')]),
 spiker=dict(t='Bladewheel',r=['Levels','Blade path','Fire path'],f=[('1','Level 1','The wheel on a wooden post in a pile of rocks'),('2','Level 2','A rough stone drum'),('3','Level 3','The one you picked'),
 ('a','Razor Gale','A wind wheel drives it'),('aa','Steel Tempest','Two polished steel wheels'),('ab','Hamstringer','Barbed hooks, shackles and a jaw trap'),
 ('b','Brazier Wheel','A brick furnace with a burning rim'),('ba','Solar Crown','Gold trim and a captive sun'),('bb','Wildheart Pyre','Living roots hold up the fire')]),
 catapult=dict(t='Catapult',r=['Levels','Trebuchet path','Log path'],f=[('1','Level 1','Bare new timber'),('2','Level 2','Iron bands and a flag, no ram’s head yet'),('3','Level 3','The one you picked'),
 ('a','Trebuchet','A long arm, a counterweight and a sling'),('aa','Earthshaker','A huge granite weight and cracked ground'),('ab','Comet Sling','Charred timber and a burning stone'),
 ('b','The Log Roller','The log waits at the top of its ramp'),('ba','The Iron Drum','A riveted iron drum'),('bb','The Powder Keg Run','A red powder keg and spares')]),
 support=dict(t='Warden Mage',r=['Levels','Ice path','Healing path'],f=[('1','Level 1','Bare steps and a little ice'),('2','Level 2','Braziers lit, the ice half grown'),('3','Level 3','The one you picked'),
 ('a','Rimecaller','Snow and white frost. She gets an ice crown'),('aa','Absolute Zero','Black ice and a robe full of stars'),('ab','Permafrost Heart','A frozen heart held in ice claws'),
 ('b','Lifebinder','Living trees and warm light'),('ba','Guardian’s Grace','A golden shield of light'),('bb','High Cathedral','A bell tower and a flower window')]))
CROP=dict(archer=(0,6,128,212),spiker=(0,2,172,172),catapult=(4,16,192,176),support=(0,8,128,196))
def old(h,f,W,H):
    t=op(f'td/{h}_{f}.png'); H=max(H,t.height+18); o=turf(W,H); o.alpha_composite(t,((W-t.width)//2,max(0,H-14-t.height))); return o
out=[]; keys=[]
for h,d in N.items():
    c=[]
    for i,(f,n,s) in enumerate(d['f']):
        b=CROP[h]; b=(b[0],b[1]+({'support':56 if i<6 else 0,'archer':34 if i<3 else 0,'spiker':28 if i<3 else 0,'catapult':34 if i<3 or i>5 else 0}[h]),b[2],b[3]); im=one1(h,f).crop(b); T_=old(h,f,*im.size); z=2 if h in('spiker','catapult') else 3
        if i%3==0: c.append(('</div>' if i else '')+f'<h3>{d["r"][i//3]}</h3><div class="g3">')
        k=f'{d["t"]}: {n}'; keys.append(k)
        c.append(f'<article class="card"><div class="pic">{img(im,z,n+", new","class=new")}{img(T_,z,n+", today","class=old hidden")}</div><h4>{n}</h4><p>{s}</p>'+(f'<fieldset><legend class="sr">{k}</legend>{btn(k)}</fieldset>' if f!='3' else '')+'</article>')
    out.append(f'<section id="{h}"><h2>{d["t"]}</h2><div class="tabs" role="group" aria-label="{d["t"]}: new or today"><button data-h="{h}" data-v="new" aria-pressed="true">New</button><button data-h="{h}" data-v="old" aria-pressed="false">Today in the game</button></div>{"".join(c)}</div></section>')
c1=[('Briar Ranger','r2/briar3.png'),('Hawkeye scout','out/fm_hawkeye/1.png'),('Master Longbowman','out/fm_longbow/0.png'),('Dragonslayer','out/fm_dragonslayer/0.png')]
c2=[(n,CR['support'][f][0][0]) for n,f in (('Rimecaller','a'),('Absolute Zero','aa'),('Permafrost Heart','ab'),('Lifebinder','b'),('Guardian’s Grace','ba'),('High Cathedral','bb'))]
men=[]
for n,p in c1+c2:
    c=turf(84,76); stand(c,man(p),42,69); k='Crew: '+n; keys.append(k)
    men.append(f'<article class="card"><div class="pic">{img(c,4,n)}</div><h4>{n}</h4><fieldset><legend class="sr">{k}</legend>{btn(k)}</fieldset></article>')
R='/home/user/CrownGuard/art/'
H5=[crop(op(R+f'heroes/{x}-pixellab/frames/idle/frame_000.png')) for x in ('aldric','wren','osric','hale','ysolde')]
L=turf(1120,330); a=np.array(L); a[250:316]=(200,164,108,255); a[250]=a[316]=(140,110,70,255); L=Image.fromarray(a)
X=60
for h,f in (('archer','aa'),('archer','ab'),('archer','bb'),('spiker','aa'),('spiker','ba'),('catapult','aa'),('catapult','bb'),('support','aa'),('support','ab'),('support','bb')):
    i=one1.__globals__; t=cl(op(TF_[h][f])); shadow(L,X+3,237,40,10)
    L.alpha_composite(t,(X-t.width//2,240-(t.height-6)))
    if h in('archer','support'):
        for p,x,y in sorted(CR[h][f],key=lambda m:-m[2]): stand(L,man(p),X+x,240-y,sh=False)
        if h=='archer':
            a=np.array(t); yy=np.arange(a.shape[0])+240-(t.height-6); a[yy<240-(98 if f[0]=='a' else 122)+RAIL]=0; L.alpha_composite(Image.fromarray(a),(X-t.width//2,240-(t.height-6)))
    X+=111
for i,p in enumerate(H5+[man(eng)]+[man(p) for _,p in c1+c2]): stand(L,p,60+i*66,306)
L.save('r2/hero1.png')
css=open('page.css').read()+'''
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:10px 0 28px}.men5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;margin-top:14px}
.card{background:var(--card);border-radius:8px;padding:10px 12px 12px}.card .pic{background:#82b256;border-radius:6px;overflow:hidden}.card .pic img{width:100%;height:auto}.card p{margin:2px 0;font-size:15px;color:var(--dim)}h4{font:400 25px/1.05 "Jersey 15",system-ui,sans-serif;margin:10px 0 0}
section h3{margin-top:22px}[hidden]{display:none!important}label span{padding:0 14px}nav a{color:inherit;display:inline-flex;align-items:center;min-height:44px;margin-right:18px}
textarea.note{flex:1 0 100%;height:auto;min-height:76px;font:16px/1.4 system-ui,sans-serif;resize:vertical}textarea:focus-visible,a:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
@media(max-width:900px){.men5{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){.g3{grid-template-columns:minmax(0,1fr)}.men5{gap:8px}label span{padding:0 10px}}'''
TT='Crownguard Archer, Bladewheel, Catapult, Warden, Every Form (PixelLab)'
js=src[src.index('<script>'):src.index('</script>')+9]; js=eval("f'''"+js+"'''").replace("KEY='cg-forms-r1'","KEY='cg-forms-b1'")
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TT}</title>
<meta name="claude:search" content="Pixel-art review page for the tower defense game Crownguard: all nine forms of the Archer Tower, Bladewheel, Catapult and Warden Mage with their crews, keep or change buttons and notes.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>{css}</style></head><body>
<header><div><h1>The next four towers, every form</h1><p>All nine looks of the Archer Tower, Bladewheel, Catapult and Warden Mage, grown from the versions you picked. Nothing here is in the game yet.</p></div></header>
<div class="hero"><div class="scroll">{img(L,1,'Ten of the new final forms above the five heroes and the new crews, all at one scale')}</div></div>
<main><p>All at one scale. The first five on the road are your heroes, for size.</p><nav aria-label="Towers">{''.join(f'<a href="#{h}">{d["t"]}</a>' for h,d in N.items())}<a href="#crew">Crew</a></nav>{''.join(out)}
<section id="crew"><h2>The new crew</h2><p>The engineer you picked runs every Bladewheel and Catapult. The Warden is the same woman all the way through.</p><div class="men5">{''.join(men)}</div></section>
<h2>Your answers</h2><p>Tap Keep or Change above and the list fills in here, notes included. Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your answers"></textarea></main>
<div class="bar"><span id="n"></span><button id="copy">Copy my answers</button></div>
{js}</body></html>'''
os.makedirs('fpage/b1',exist_ok=True); open('fpage/b1/index.html','w').write(P); print(len(P)//1024,'KB',P.count('data:image'))
