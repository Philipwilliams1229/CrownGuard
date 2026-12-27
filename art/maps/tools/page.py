src=open('/tmp/claude-0/s/550394989274/scratchpad/build3.py').read(); a=src.index("ROCKS="); exec(src[:a])
import glob
PL='/tmp/claude-0/s/550394989274/scratchpad/pl/'; GR=(110,180,80)
def anim(n):
    st=Image.open(f'{R}tries/animals/{n}.png').convert('RGBA'); fr=[]; bb=[st.crop((i*64,0,i*64+64,64)).getbbox() for i in range(16)]; 
    for i in range(16): c=Image.new('RGBA',(64,64),GR+(255,)); c.alpha_composite(st.crop((i*64,0,i*64+64,64))); fr.append(c.convert('RGB').crop((6,10,58,62)).resize((208,208),0))
    return loop(fr,{'run':45,'walk':80,'hop':60,'peck':95}.get(n.split('_')[1],170))
def allof(n,w,cols):
    k=len(glob.glob(f'{PL}out/an_{n}/*.png')); o=Image.new('RGB',(cols*w,((k-1)//cols+1)*w),GR)
    for i in range(k): f=Image.open(f'{PL}out/an_{n}/{i}.png').convert('RGBA'); o.paste(f,(i%cols*w,i//cols*w),f)
    o=o.resize((o.width*2,o.height*2),0); b=io.BytesIO(); o.save(b,'WEBP',lossless=True); return u(b.getvalue())
def pic(p,z=2):
    f=Image.open(p).convert('RGBA'); f=f.crop(f.getbbox()); o=Image.new('RGB',(f.width+16,f.height+16),GR); o.paste(f,(8,8),f); o=o.resize((o.width*z,o.height*z),0); b=io.BytesIO(); o.save(b,'WEBP',lossless=True); return u(b.getvalue())
N=dict(low=film('rl',16,237),vil=film('av',64,188),vale=film('ag',64,188),deer=film('ad',100,188),run=film('ar',70,188),gw=shot('f_gw'),ml=shot('f_ml'),wf=shot('f_wf'),gn=shot('f_gn'),gl=shot('f_gl'))
for k in 'TABC': N['c'+k]=save(Image.open(SH+f'cs{k}.png').convert('RGB').resize((960,1080),0),90)
CL=[('deer_graze','Doe grazing'),('deer_walk','Doe walking'),('deer_run','Doe running'),('stag_graze','Stag grazing'),('stag_walk','Stag walking'),('hen_peck','White hen pecking'),('hen_walk','White hen strutting'),('henb_peck','Brown hen pecking'),('rooster_crow','Rooster crowing'),('chick_peck','Chick'),('cat_tail','Cat washing'),('rabbit_nibble','Rabbit'),('rabbit_hop','Rabbit hopping'),('duck_paddle','Duck'),('sheep_graze','Sheep'),('goat_graze','Goat'),('pig_root','Pig'),('fox_sniff','Fox, not placed yet')]
for n,_ in CL: N['m_'+n]=anim(n)
for n,w,c in (('deer',48,9),('stag',50,9),('hen',32,13),('rabbit',32,13),('cat',32,13),('duck',32,13)): N['v_'+n]=allof(n,w,c)
for k,p in dict(A='casA/0',B='casB/0',C='casC/0',B2='casB2/0',C2='casC2/0').items(): N['k'+k]=pic(f'{PL}out/{p}.png',1)
css=re.search(r'<style>.*?</style>',open(D+'base.html').read(),re.S).group(0)
cmp=lambda i,a,b,l,r,alt,mx='':f'<div class="cmp"{mx}><img data-p="{b}" alt="{alt}, {r}"><div class="top"><img data-p="{a}" alt="{alt}, {l}"></div><b class="l">{l}</b><b class="r">{r}</b><input id="s-{i}" type="range" min="0" max="100" value="50" aria-label="Slide between {l} and {r}: {alt}"></div>'
sec=lambda i,h,p,x:f'<section class="opt" id="{i}"><h2>{h}</h2><p>{p}</p>{x}</section>'
img=lambda k,alt,w=1240:f'<img class="px" data-p="{k}" alt="{alt}" style="max-width:{w}px;width:100%">'
fig=lambda k,t,alt:f'<figure><img class="px" data-p="{k}" alt="{alt}"><figcaption>{t}</figcaption></figure>'
clips=''.join(fig('m_'+n,t,t+', playing') for n,t in CL)
var=''.join(f'<h3>{t}</h3>'+img('v_'+n,t+', every one PixelLab sent',w) for n,t,w in (('deer','Doe: 25','860'),('stag','Stag: 25','900'),('hen','Hen: 64','832'),('cat','Cat: 64, and it threw in a whole farm','832'),('rabbit','Rabbit: 64','832'),('duck','Duck: 64','832')))
opts=''.join(sec('c'+k.lower(),h,p,img('c'+k,h+' on The Vale Road, with every crew on it',960)) for k,h,p in (
 ('A','Castle A: today\'s castle, repainted','Every wall and tower stands exactly where it does now, with blue roofs. The safest, and the busiest.'),
 ('B','Castle B: round towers','Round towers and a timbered keep. Weak: the gate is too narrow, and the crews miss the round tops, so it would need another try.'),
 ('C','Castle C: the old storybook castle','My pick. Big calm stones, wide sandy floors the crews show up on, ivy, blue roofs and a timbered keep. The gate arch is a bit narrower than the road.')))
body=f'''<h1>The Greenwood's maps, painted by PixelLab</h1>
<p>New: three castles to choose from, your animals are back, and wave 8 now rolls in straight. None of this is in your game yet.</p>
{sec('low','Wave 8, rolling in straight','You were right: PixelLab drew wave 8 coming in on a diagonal while every other wave came straight in. It is the same wave, now turned to match. It is on the big rock near the middle.',img('low','Waves breaking on the rocks, moving',1280))}
<section id="today"><h2>The castle: three to pick from</h2><p>All on The Vale Road (Greenwood 1), with every castle upgrade bought so you can see the crews. This is today's for comparison:</p>{img('cT','The castle the game has today',960)}</section>
{opts}
{sec('cmaps','Castle C on four maps','One PixelLab picture, cut to fit any map. If you move a road, the castle follows for no generations. The Vale Road (Greenwood 1):',img('gw','The Vale Road with castle C')+'<p style="margin-top:18px">Millrace (Greenwood 4):</p>'+img('ml','Millrace with castle C')+'<p style="margin-top:18px">Wolfrun Ford (Greenwood 9):</p>'+img('wf','Wolfrun Ford with castle C')+'<p style="margin-top:18px">Gullwick Sands (Greenwood 3), midday against golden hour:</p>'+cmp('gl','gn','gl','Midday','Golden hour','Gullwick Sands with castle C'))}
{sec('village','The village animals','They were never deleted, my test page had just switched them off. PixelLab has now redrawn them so they match. Millrace (Greenwood 4):',img('vil','A farmyard with hens, a rooster, chicks and sheep, moving',1140)+'<p style="margin-top:18px">The Vale Road (Greenwood 1):</p>'+img('vale','A cottage yard with hens, a goat, a pig, a cat and a rabbit, moving',1080))}
{sec('deer','The deer','They step out of the trees, graze, wander, and go back in.',img('deer','Deer walking out of the woods and grazing, moving',1140)+'<p style="margin-top:18px">When the goblins come, they bolt for the trees:</p>'+img('run','Deer running into the woods as goblins march past, moving',1140))}
{sec('clips','Every animation','18 of them. The robins, butterflies, squirrel, owl and fireflies are still the ones your game has now.','<div class="grid">'+clips+'</div>')}
{sec('variants','Everything PixelLab sent back','All the animals, untouched. Tell me if you like a different one, or want any of the extras.',var)}
{sec('castles','Every castle PixelLab sent back','Five pictures. The first B and C did not line up with the road, so I ran each once more.','<div class="grid big">'+fig('kA','A','Castle A as drawn')+fig('kB','B, first try','Castle B, first try')+fig('kB2','B, second try','Castle B, second try')+fig('kC','C, first try','Castle C, first try')+fig('kC2','C, second try','Castle C, second try')+'</div>')}
<section id="locked"><h2>Locked in</h2><ul><li>The low wave on the sea rocks, with wave 8 on some of the big ones.</li><li>Light maps on the ruins and trees, and black in the darkest shadows.</li><li>Plain dense forest as the entrance on every map.</li><li>Quiet road, the river, and Sea 2. Sea 4 is saved for the Rimewater.</li><li>Oaks, green evergreens and willows, no birches.</li><li>Ruins, small pieces, cottages, the 4th mill and the bridges.</li></ul></section>
<section id="cost"><h2>Generations</h2><table><tr><th>What</th><th>Generations</th></tr><tr><td>Everything before today's castle and animals</td><td>448</td></tr><tr><td>Five castle pictures</td><td>125</td></tr><tr><td>Animals: 306 drawings, 7 redrawn smaller, 18 animations</td><td>LEFTA</td></tr><tr><td>Left now, refills January 23</td><td>LEFTB</td></tr></table></section>
<section id="weak"><h2>What is not right yet</h2><ul><li>The castles have no light maps yet, so at golden hour the stone stays in midday colours.</li><li>Castle C still needs its damaged looks for when you lose hearts, its gate torches, and its flags.</li><li>A few crew spots have to move to suit it. The guard on the back walk stands on a wall face for now.</li><li>The bridges and the ground shadows are still the old art.</li><li>Rain, fog, the Blood Moon, a phone and an iPad are not checked.</li></ul></section>'''
import sys
body=body.replace('LEFTA',sys.argv[1]).replace('LEFTB',sys.argv[2])
css=css.replace('</style>','h3{margin:18px 0 6px;font-size:20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.grid.big{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.grid figure{margin:0}.grid img{width:100%;display:block;border-radius:6px}.grid figcaption{margin-top:6px;font-size:15px}</style>')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Greenwood maps by PixelLab</title>
<meta name="claude:search" content="Review page for a tower defence game's map art. Pick one of three pixel-art castles shown on real game maps, watch farm animals and deer moving, slide a map between midday and golden hour, see every drawing returned, and leave a comment under each section. Dark green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap">{css}</head><body><main>{body}</main>
<script>{{const P={json.dumps(N)};document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p]);document.querySelectorAll('.cmp input').forEach(r=>r.oninput=()=>r.parentElement.style.setProperty('--v',r.value+'%'))}}</script></body></html>'''
open(D+'base5.html','w').write(html); print(len(html)/1e6)
