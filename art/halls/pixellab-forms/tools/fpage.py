from fscenes import *
import base64,io,html,glob
def uri(im):
    b=io.BytesIO(); im.convert('RGB').quantize(255,dither=0).save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
def img(im,z,alt,x=''): return f'<img {x} src="{uri(im)}" width="{im.width*z}" height="{im.height*z}" alt="{html.escape(alt)}">'
SH='/home/user/CrownGuard/.shots/f9_%s.png'
def today(h,i,W,H):
    s=Image.open(SH%h).convert('RGBA'); cw,ch=s.width//5,s.height//2; c=s.crop((i%5*cw,i//5*ch,(i%5+1)*cw,(i//5+1)*ch)).resize((cw//2,ch//2),0)
    o=turf(W,H); m=Image.new('L',c.size,0); 
    # drop the lab's own turf: everything close to its greens
    a=np.array(c).astype(int); g_=np.array([[130,178,86],[118,165,78],[143,189,96]]); near=np.min([np.abs(a[...,:3]-q).sum(-1) for q in g_],0)<14
    a[near]=0; c=Image.fromarray(a.astype(np.uint8)); b=c.getbbox(); c=c.crop(b); o.alpha_composite(c,((W-c.width)//2,H-(28 if h=='knight' else 10)-c.height)); return o
N=dict(wizard=dict(t='Wizard Spire',f=[('1','Level 1',"An apprentice with a floating orb"),('2','Level 2',"He's grown a beard and earned a staff"),('3','Level 3',"The one you picked"),
 ('a','Pyromancer','Red stone, live braziers'),('aa','Inferno Throne','A burning throne behind him'),('ab','Dragonbreath','Sooty stone and horned skulls'),
 ('b','Stormcaller','Blue slate and a lightning rod'),('ba','Tempest Court','Two copper coils sparking to each other'),('bb','Thunder Sovereign','A gold ring of lightning')]),
 knight=dict(t='Knight Garrison',f=[('1','Level 1','A small house and a training dummy'),('2','Level 2','A weapon rack and a fire'),('3','Level 3','The one you picked'),
 ('a','Paladin Order','White walls, blue roofs, gold suns'),('aa','Grand Champion','A gold-topped tower and his great hammer'),('ab','Radiant Basilica','A gold dome and glowing windows'),
 ('b','Knights Errant','Dark stone, green roofs, crossed swords'),('ba','Lancer Order','A stable, with banners on tall lances'),('bb','Crossbow Company','A stone lookout and an archery target')]))
ROW=dict(wizard=['Levels','Fire path','Storm path'],knight=['Levels','Paladin path','Knights Errant path'])
def btn(k): return ''.join(f'<label><input type="radio" name="{html.escape(k)}" value="{v}"><span>{v}</span></label>' for v in ('Keep','Change'))
out=[]; keys=[]
for h in ('knight','wizard'):
    W,H=(212,184) if h=='knight' else (124,250); X=(212-W)//2; cards=[]
    for i,(f,n,d) in enumerate(N[h]['f']):
        im=one(h,f,H=H).crop((X,0,X+W,H)); y0=(8 if h=='knight' else 14); im=im.crop((0,y0,W,H-(6 if h=='knight' else 18))); T=today(h,i,im.width,im.height)
        if i%3==0: cards.append(('</div>' if i else '')+f'<h3>{ROW[h][i//3]}</h3><div class="g3">')
        k=f'{N[h]["t"]}: {n}'; keys.append(k)
        cards.append(f'<article class="card"><div class="pic">{img(im,2,n+", new",chr(99)+"lass=new")}{img(T,2,n+", today","class=old hidden")}</div><h4>{n}</h4><p>{d}</p>'+(f'<fieldset><legend class="sr">{n}</legend>{btn(k)}</fieldset>' if f!='3' else '')+'</article>')
    alts=[]
    for f in N[h]['f']:
        s=sorted(glob.glob(f'out/fe_{h}_{f[0]}_s*/0.png')); alts+=[q for q in s if q!=FT[h][f[0]] and not (f[0]in('a','ab') and h=='knight' and q.endswith('_s1/0.png'))]
    c=turf(118*len(alts),200 if h=='wizard' else 156)
    for i,q in enumerate(alts): t=cl(op(q)); c.alpha_composite(t,(118*i+3,c.height-6-t.height+4)) if t.height<=c.height else None
    out.append(f'<section id="{h}"><h2>{N[h]["t"]}</h2><div class="tabs" role="group" aria-label="{N[h]["t"]}: new or today"><button data-h="{h}" data-v="new" aria-pressed="true">New</button><button data-h="{h}" data-v="old" aria-pressed="false">Today in the game</button></div>{"".join(cards)}</div><details><summary>The second try of each building</summary><div class="scroll">{img(c,1,"Second tries for "+N[h]["t"])}</div></details></section>')
MN=[('paladin','Paladin',''),('champion','Grand Champion','Hero-sized, like you asked for him before.'),('errant','Knight Errant',''),('lancer','Lancer','His rider is soldier-sized.'),('errantbow','Crossbow Company archer',''),
('m1','Apprentice','Level 1'),('m2','Adept','Level 2'),('ma','Pyromancer',''),('maa','Inferno Throne mage',''),('mab','Dragonbreath mage','Dragon horns and a skull staff.'),('mb','Stormcaller',''),('mba','Tempest Court mage',''),('mbb','Thunder Sovereign','')]
SRC=dict(paladin='fm_paladin',champion='fm_champion',errant='fm_errant',lancer='fm_lancer',errantbow='fm_errantbow',m1='fm_mage1',m2='fm_mage2',ma='fm_mage_a',maa='fm_mage_aaE_s1',mab='fm_mage_ab',mb='fm_mage_b',mba='fm_mage_ba',mbb='fm_mage_bb')
men=[]
for k,n,d in MN:
    c=turf(84,80); stand(c,crop(op(FM[k])),42,72)
    fs=[q for q in sorted(glob.glob(f'out/{SRC[k]}/*.png'),key=lambda q:int(q.split('/')[-1][:-4])) if q!=FM[k]][:6]
    ims=[crop(op(q)) for q in fs]; w=max(i.width for i in ims)+8; s=turf(w*len(ims),max(i.height for i in ims)+12)
    for i,m in enumerate(ims): stand(s,m,w*i+w//2,s.height-5)
    key='Crew: '+n; keys.append(key)
    men.append(f'<article class="card"><div class="pic">{img(c,3,n)}</div><h4>{n}</h4>{f"<p>{d}</p>" if d else ""}<fieldset><legend class="sr">{n}</legend>{btn(key)}</fieldset><details><summary>Other tries</summary><div class="scroll">{img(s,2,"Other tries for "+n)}</div></details></article>')
W0,W1=[scene(g('rs/r_tB_support_3'),[('w',0,30)],{'w':w}).crop((30,60,134,192)) for w in ('forms/bward','out/fm_ward_s1/0')]
keys.append('Warden Mage: darker robe')
# everything at the game's size, with the heroes
R='/home/user/CrownGuard/art/'
H5=[crop(op(R+f'heroes/{x}-pixellab/frames/idle/frame_000.png')) for x in ('aldric','wren','osric','hale','ysolde')]
L=turf(1010,300); a=np.array(L); a[226:288]=(200,164,108,255); a[226]=a[288]=(140,110,70,255); L=Image.fromarray(a)
for i,p in enumerate(H5+[crop(op(FM[k])) for k in ('knight','paladin','champion','errant','lancer','errantbow','m1','m2','m3','ma','maa','mab','mb','mba','mbb')]): stand(L,p,30+i*50,278)
for i,(h,f) in enumerate([('knight','a'),('knight','ab'),('knight','aa'),('knight','b'),('knight','ba'),('knight','bb'),('wizard','aa'),('wizard','ab'),('wizard','ba'),('wizard','bb')][:9]):
    t=op(FT[h][f]) if (h,f)==('knight','ab') else cl(op(FT[h][f])); shadow(L,62+i*110+3,207,44,10); L.alpha_composite(t.crop(t.getbbox()),(62+i*110-(t.getbbox()[2]-t.getbbox()[0])//2,212-(t.getbbox()[3]-t.getbbox()[1])))
css=open('page.css').read()+'''
.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:10px 0 28px}.men4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-top:14px}
.card{background:var(--card);border-radius:8px;padding:10px 12px 12px}.card .pic{background:#82b256;border-radius:6px;overflow:hidden}.card .pic img{width:100%;height:auto}.card p{margin:2px 0;font-size:15px;color:var(--dim)}h4{font:400 25px/1.05 "Jersey 15",system-ui,sans-serif;margin:10px 0 0}
section h3{margin-top:22px}[hidden]{display:none!important}.two{display:grid;grid-template-columns:repeat(2,minmax(0,312px));gap:14px}.two img{width:100%;height:auto;border-radius:6px}label span{padding:0 14px}
textarea.note{flex:1 0 100%;height:auto;min-height:76px;font:16px/1.4 system-ui,sans-serif;resize:vertical}textarea:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
@media(max-width:900px){.men4{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:640px){.g3{grid-template-columns:minmax(0,1fr)}.men4{gap:8px}label span{padding:0 10px}}'''
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Garrison and Spire, Every Form (PixelLab)</title>
<meta name="claude:search" content="Pixel-art concept page for the tower defense game Crownguard: all nine forms of the Knight Garrison and the Wizard Spire with their crews, buttons to keep or change each one.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>{css}</style></head><body>
<header><div><h1>Garrison and Spire, every form</h1><p>All nine looks of the Knight Garrison and the Wizard Spire, grown from the versions you picked, with their crews. Nothing here is in the game yet.</p></div></header>
<div class="hero"><div class="scroll">{img(L,1,'Nine of the new towers and all the crews at one scale beside the five heroes')}</div></div>
<main><p>All at one scale. The first five on the road are your heroes, for size.</p>{''.join(out)}
<section id="crew"><h2>The new crews</h2><div class="men4">{''.join(men)}</div></section>
<section><h2>Warden Mage's robe</h2><p>Darker blue, so she stands out from the ice.</p><div class="two"><figure>{img(W0,3,'Warden Mage before')}<figcaption><b>Before</b></figcaption></figure><figure>{img(W1,3,'Warden Mage after')}<figcaption><b>Darker robe</b></figcaption></figure></div><fieldset><legend class="sr">Darker robe</legend>{btn('Warden Mage: darker robe')}</fieldset></section>
<h2>Your answers</h2><p>Tap Keep or Change above and the list fills in here, notes included. Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your answers"></textarea></main>
<div class="bar"><span id="n"></span><button id="copy">Copy my answers</button></div>
<script>{{const $=i=>document.getElementById(i),R=[...document.querySelectorAll('input[type=radio]')],names=[...new Set(R.map(r=>r.name))],KEY='cg-forms-r1';let P={{}},C={{}};try{{P=JSON.parse(localStorage.getItem(KEY))||{{}};C=JSON.parse(localStorage.getItem(KEY+'-notes'))||{{}}}}catch(e){{}}
const keep=()=>{{try{{localStorage.setItem(KEY,JSON.stringify(P));localStorage.setItem(KEY+'-notes',JSON.stringify(C))}}catch(e){{}}}},note=n=>P[n]==='Change'&&(C[n]||'').trim().replace(/\\s+/g,' '),box={{}}
const show=()=>{{const d=names.filter(n=>P[n]);$('n').textContent=d.length+' of '+names.length+' answered';$('out').value=d.map(n=>n+': '+P[n]+(note(n)?' - '+note(n):'')).join('\\n');names.forEach(n=>box[n].hidden=P[n]!=='Change')}};
names.forEach(n=>{{const t=document.createElement('textarea');t.className='note';t.rows=3;t.placeholder='What should change?';t.setAttribute('aria-label','What to change: '+n);t.value=C[n]||'';t.oninput=()=>{{C[n]=t.value;keep();show()}};R.find(r=>r.name===n).closest('fieldset').append(t);box[n]=t}});
R.forEach(r=>{{r.checked=P[r.name]===r.value;r.onchange=()=>{{P[r.name]=r.value;keep();show()}}}});show();
$('copy').onclick=async()=>{{const b=$('copy');try{{await navigator.clipboard.writeText($('out').value);b.textContent='Copied'}}catch(e){{$('out').focus();$('out').select();b.textContent='Select and copy below'}}setTimeout(()=>b.textContent='Copy my answers',2500)}};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{{const s=$(b.dataset.h);s.querySelectorAll('img.new').forEach(i=>i.hidden=b.dataset.v!=='new');s.querySelectorAll('img.old').forEach(i=>i.hidden=b.dataset.v!=='old');s.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',x===b))}});
}}</script></body></html>'''
open('fpage/index.html','w').write(P); print(len(P)//1024,'KB',P.count('data:image'))
