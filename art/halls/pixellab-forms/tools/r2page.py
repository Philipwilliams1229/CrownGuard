from r2sc import *
import base64,io,html,re
src=open('fpage.py').read(); exec(src[src.index('def uri'):src.index("SH=")])
btn=lambda k,vs=('Keep','Change'): ''.join(f'<label><input type="radio" name="{html.escape(k)}" value="{v}"><span>{v}</span></label>' for v in vs)
def view(h,f,ft,fm,src=None):
    FT0,FM0=dict(FT[h]),dict(FM); FT[h].update(ft); FM.update(fm); im=one(h,f,H=250 if h=='wizard' else 184,src=src); FT[h].update(FT0); FM.update(FM0)
    return im.crop((44,10,168,232)) if h=='wizard' else im.crop((4,42,208,178))
def man(p):
    c=turf(84,80); stand(c,crop(op(p)),42,72); return c
def pair(t,said,a,b,z,note='',key=None):
    return f'<article class="card"><h3>{t}</h3><p class="said">You asked for: {said}</p><div class="ba"><figure>{img(a,z,t+", before")}<figcaption>Before</figcaption></figure><figure>{img(b,z,t+", now")}<figcaption><b>Now</b></figcaption></figure></div>{f"<p>{note}</p>" if note else ""}<fieldset><legend class="sr">{t}</legend>{btn(key or t)}</fieldset></article>'
def pick(t,said,intro,opts,z,cls):
    fs=''.join(f'<figure>{img(im,z,n)}<figcaption><b>{n}</b>{d}</figcaption></figure>' for n,d,im in opts)
    return f'<article class="card"><h3>{t}</h3><p class="said">You asked for: {said}</p><p>{intro}</p><div class="{cls}">{fs}</div><fieldset><legend class="sr">{t}</legend>{btn(t,[o[0] for o in opts]+["Change"])}</fieldset></article>'
kv=lambda f:(view('knight',f,OT['knight'],OM),view('knight',f,{},{})); wv=lambda f:(view('wizard',f,OT['wizard'],OM),view('wizard',f,{},{}))
G=[pair('Garrison level 1','blue tile roof, blue banner, a tad taller.',*kv('1'),2),pair('Garrison level 2','same as level 1.',*kv('2'),2),pair('Garrison level 3','the same changes, in step.',*kv('3'),2),
 pair('Paladin Order','white shingles like the Radiant Basilica, with the tower still blue, and no wings on the helmet.',*kv('a'),2)]
G2=pick('Grand Champion',"a banner instead of the big hammer.","The banner is in. The Paladin Order before it now has a white roof, so pick whether this one stays blue or goes white to match.",[('Blue roof','',view('knight','aa',{},{})),('White roof','',view('knight','aa',{},{},'r2/kaaW_f.png'))],2,'two2')
T=pick('Thunder Sovereign',"something other than the sun behind him.","Four ideas. My pick is the thunderbird: you can tell what it is even at game size.",[(n,'',view('wizard','bb',{},{},s)) for n,s in TH],2,'four')
S_=[pair('Inferno Throne','no fire on top of the seat.',*wv('aa'),2),pair('Stormcaller','no little tesla tower, and robes swapped with the Tempest Court mage.',*wv('b'),2),pair('Tempest Court','robes swapped with the Stormcaller.',*wv('ba'),2,'Each mage kept his own staff.')]
W0,W1=[scene(g('rs/r_tB_support_3'),[('w',0,30)],{'w':w}).crop((20,40,144,192)) for w in ('out/fm_ward_s1/0','r2/ward_navy')]
M=[pair('Paladin','no wings on the helmet.',man(OM['paladin']),man(FM['paladin']),3,key='Paladin helmet'),pair('Warden Mage','a dark blue robe.',W0,W1,2)]
def line(h):
    c=[view(h,f,{},{}) for f in FT[h]]; w=c[0].width; S=Image.new('RGBA',(w*5 if h=='knight' else w*9,c[0].height*(2 if h=='knight' else 1)))
    if h=='knight': S=turf(w*5,c[0].height*2)
    for i,m in enumerate(c): S.paste(m,(w*(i%5),c[0].height*(i//5)) if h=='knight' else (w*i,0))
    return S
css=open('page.css').read()+'''
.card{background:var(--card);border-radius:8px;padding:14px 16px 16px}.g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0}.g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:16px 0}
.card img{width:100%;height:auto;border-radius:6px}.ba,.two2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}.four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:10px}.said{color:var(--dim);font-size:15px;margin:4px 0}.card fieldset{margin-top:12px}
textarea.note{flex:1 0 100%;height:auto;min-height:76px;font:16px/1.4 system-ui,sans-serif;resize:vertical}textarea:focus-visible{outline:3px solid var(--ink);outline-offset:2px}[hidden]{display:none!important}label span{padding:0 14px}.all img{border-radius:6px}
@media(max-width:900px){.g3{grid-template-columns:minmax(0,1fr)}.g3 .ba{max-width:420px}}@media(max-width:700px){.g2{grid-template-columns:minmax(0,1fr)}.four{grid-template-columns:repeat(2,minmax(0,1fr))}.card{padding:12px}}'''
TT='Crownguard Garrison and Spire, Every Form (PixelLab)'
js=src[src.index('<script>'):src.index('</script>')+9]; js=eval("f'''"+js+"'''").replace("KEY='cg-forms-r1'","KEY='cg-forms-r2'"); js=re.sub(r"document\.querySelectorAll\('\.tabs button'\).*?\n",'',js)
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{TT}</title>
<meta name="claude:search" content="Pixel-art review page for the tower defense game Crownguard: the changes asked for on the Knight Garrison and Wizard Spire, before and after, with keep or change buttons and notes.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>{css}</style></head><body>
<header><div><h1>Garrison and Spire: your changes</h1><p>Everything on your list, before and now. Two things need a pick from you: the Grand Champion's roof and what stands behind the Thunder Sovereign.</p></div></header>
<main><h2 style="margin-top:8px">Knight Garrison</h2><div class="g2">{''.join(G)}</div>{G2}
<h2>Wizard Spire</h2>{T}<div class="g3">{''.join(S_)}</div>
<h2>Crew</h2><div class="g2">{''.join(M)}</div>
<h2>All nine of each</h2><p>I raised the walls on every Garrison by the same amount, including the ones you kept. Otherwise the house would shrink when you upgrade it. Nothing else on those changed.</p>
<div class="scroll all">{img(line('knight'),1,'All nine Knight Garrisons with their crews')}</div><div class="scroll all" style="margin-top:12px">{img(line('wizard'),1,'All nine Wizard Spires with their mages')}</div>
<h2>Your answers</h2><p>Tap your answers above and the list fills in here, notes included. Copy it and paste it to me, or just tell me in your own words.</p><textarea id="out" readonly aria-label="Your answers"></textarea></main>
<div class="bar"><span id="n"></span><button id="copy">Copy my answers</button></div>
{js}</body></html>'''
open('fpage/r2.html','w').write(P); print(len(P)//1024,'KB',P.count('data:image'))
