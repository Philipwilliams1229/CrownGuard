# The review page as last built (2026-12-27). Reads base.html (the page of round 1) and the lab shots from the session scratchpad: a record of the layout, adjust D before reuse.
from PIL import Image; import base64,io,json,re
D='/tmp/claude-0/s/550394989274/scratchpad/page/'; R='/home/user/CrownGuard/art/maps/greenwood/round1/'; SH='/home/user/CrownGuard/.shots/pxmap_'
u=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
def shot(t): b=io.BytesIO(); Image.open(SH+t+'.png').convert('RGB').save(b,'WEBP',quality=86,method=6); return u(b.getvalue())
def film(t,n,ms): fr=[Image.open(f'{SH}{t}_{i}.png').convert('RGB') for i in range(n)]; assert len({x.tobytes() for x in fr})==n; b=io.BytesIO(); fr[0].save(b,'WEBP',save_all=True,append_images=fr[1:],duration=ms,loop=0,quality=76,method=4); return u(b.getvalue())
def sheet(L,cols,cell):
    rows=(len(L)+cols-1)//cols; s=Image.new('RGB',(cols*cell[0],rows*cell[1]),(104,170,58))
    for i,p in enumerate(L):
        im=Image.open(p).convert('RGBA'); s.paste(im,((i%cols)*cell[0]+(cell[0]-im.width)//2,(i//cols)*cell[1]+cell[1]-im.height-2),im)
    s=s.resize((s.width*2,s.height*2),0); b=io.BytesIO(); s.save(b,'WEBP',lossless=True); return u(b.getvalue())
N={}; t=lambda k,ix:[R+f'tone5/tries/{k}/{i}.png' for i in ix]; r4=range(4)
for k,v in dict(trees=(t('oakA',r4)+t('oakB',r4)+t('pine',r4)+t('willow',r4),4,(130,146)),ruins=(t('ruintower',r4)+t('ruincastle',r4),4,(170,170)),houses=(t('cottage',r4)+t('mill',r4),4,(130,130)),props=(t('small',range(16))+t('rocks',range(8)),8,(68,68)),later=(t('bridge',r4),4,(172,170)),woods=(t('wood',range(3)),3,(260,236))).items(): N[k+'5']=sheet(*v)
for k,a in(('mr','mw'),('gw','gw'),('gu','uw'),('wf','ww')):
    N[k+'b1']=u(open(f'{D}{k}_t1.webp','rb').read())
    for n in '56': N[k+'b'+n]=shot(a+n)
for n in '56': N['lr'+n]=film('lr'+n,16,110)
N['lr1']=u(open(D+'lr_t1.webp','rb').read())
for i in '1234': N['e'+i]=film('e'+i,28,90)
N['wgold']=shot('wgold'); N['wrise']=shot('wrise'); N['wday']=N['wfb5']
SEA=[('Lagoon','Sea 1: calm lagoon','The simplest and brightest. My pick.'),('River','Sea 2: like your river','Clear shallows with stones and rocks.'),('Free',"Sea 3: PixelLab's own idea",'Dark deeps with weed under the water.'),('Rollers','Sea 4: big rollers','Weak: the foam gets messy partway through the loop.')]
for k,_,_ in SEA: N['sea'+k]=u(open(f'{D}sea{k}.webp','rb').read())
s=open(D+'base.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r('Nothing here is in your game yet. Drag each slider to compare.</p>','''Nothing here is in your game yet. Drag each slider to compare.</p>
<p><strong>New, from your notes.</strong> The goblins come out of dense forest instead of caves. The road is quieter, two ways. The birches are gone, the evergreens are green, and your 4th mill is on Millrace. Further down: the sunset, and four fresh seas.</p>
<div class="tone" role="group" aria-label="Road version"><button data-t="1">Brighter 1</button><button data-t="5">Quiet road</button><button data-t="6">Plain road</button></div>
<p id="tn"></p>''')
r('table{border-collapse','.tone{position:sticky;top:0;z-index:9;display:flex;flex-wrap:wrap;gap:8px;background:#16301f;padding:10px 0;margin-bottom:8px}.tone button{font:600 16px Figtree,system-ui,sans-serif;color:#f3efdc;background:#2b4a34;border:2px solid #46654b;border-radius:6px;padding:7px 12px;min-height:44px;cursor:pointer}@media(max-width:520px){.tone{gap:6px}.tone button{font-size:14px;padding:6px 9px}}.tone button[aria-pressed=true]{background:#ffd257;color:#16301f;border-color:#ffd257}.tone button:focus-visible{outline:3px solid #fff;outline-offset:2px}\ntable{border-collapse')
r('The bridges, the cave and the big castle on the right are still the old art.','The bridges and the big castle on the right are still the old art.')
m=re.search(r'<section class="opt" id="wf">.*?</section>',s,re.S).group(0); c=re.search(r'<div class="cmp">.*?</div>\s*<b class="l">.*?</div>',m,re.S).group(0)
def cmp(k,i,alt,lab):
    x=c.replace('data-p="wfb"',f'data-p="{k}"').replace('data-p="wfa"','data-p="wday"').replace('s-wf',f's-{i}').replace('>Today<','>Midday<').replace('>PixelLab<',f'>{lab}<')
    return re.sub(r'alt="[^"]*"',f'alt="Wolfrun Ford, {alt}"',x)
ENT=[('1','Entrance 1: plain dense forest','Just our trees, packed over the road. It fits every map and costs nothing. My pick for most maps.'),('2','Entrance 2: the oak arch','Two old oaks leaning together. Shown on The Vale Road (Greenwood 1).'),('3','Entrance 3: the leaf tunnel','A hole in the leaves with vines and small eyes in the dark. Shown on Millrace (Greenwood 4).'),('4','Entrance 4: the hollow','Big roots round a deep dark hollow. Shown on Wolfrun Ford (Greenwood 9). Its skull and banner fall off the edge of the board there.')]
ent='<section><h2>Forest entrances instead of caves</h2><p>Four ways out of the wood, playing. PixelLab designed the last three for 30 generations. The same map can use any of them.</p></section>'+''.join(f'<section class="opt" id="ent{i}"><h2>{a}</h2><p>{b}</p><img class="px" data-p="e{i}" alt="{a}, goblins walking out" style="max-width:560px;width:100%"></section>' for i,a,b in ENT)+'<section><p>The three PixelLab designs up close:</p><img class="px" data-p="woods" alt="The oak arch, the leaf tunnel and the hollow"></section>'
light='<section class="opt" id="light"><h2>The sunset on these drawings</h2><p>You asked how the lighting would work. This is the game\'s own lighting switched on over PixelLab\'s pictures. Trees, rocks and bridges cast long shadows, the light turns warm, and edges facing the sun catch it. Ruins do the same.</p>'+cmp('wgold','gold','golden hour','Golden hour')+'<p style="margin-top:18px">At sunrise the light comes from the other side, so the trees and rocks are flipped to match.</p>'+cmp('wrise','rise','sunrise','Sunrise')+'<p>The shading painted on each picture stays put. Your heroes go a step further, with PixelLab light maps that reshade them for any sun. Ruins and trees could have the same for a few more generations.</p></section>'
a=s.index('<section id="moving"'); b=s.index('</section>',a)+10
s=s[:a]+ent+light+'<section id="moving" class="opt"><h2>The river moves</h2><p>The current is animated by PixelLab.</p><img class="px" data-p="lr" alt="River flowing past a farm" style="max-width:560px;width:100%"></section><section><h2>Four fresh seas</h2><p>PixelLab designed these on its own. Each is a painted sample with its own motion. The one you pick gets laid along the real coast.</p></section>'+''.join(f'<section class="opt" id="sea{k}"><h2>{t_}</h2><p>{d}</p><img class="px" data-p="sea{k}" alt="{t_}" style="max-width:512px;width:100%"></section>' for k,t_,d in SEA)+s[b:]
r('<p>The beach, the sea and two ruins.</p>','<p>The beach and two ruins. This is still the sea you turned down, until you pick a new one above.</p>')
s=re.sub(r'<p>Oaks, old forest oaks, spruce, birch and willow\.[^<]*</p>','<p>Oaks, old forest oaks, evergreens and willow. The birches are out of the Greenwood and the evergreens are green instead of blue.</p>',s)
s=re.sub(r'(<section class="opt" id="later">)<h2>[^<]*</h2><p>[^<]*</p>',r'\1<h2>Bridges (not used yet)</h2><p>You said these look great. They go in once your map layouts settle.</p>',s)
r('<li>The bridges, the cave and the castle wall are the old art and now look plainer than the ground around them.</li>','<li>The bridges and the castle wall are the old art and now look plainer than the ground around them.</li>')
r('<li>Only seen at midday. Sunrise, sunset, rain and fog are not checked.</li>','<li>Rain and fog are not checked.</li><li>Under a low sun the wood\'s big shadow over the meadow is heavy on the left side.</li>')
r('<tr><td>This round, spent</td><td>281</td></tr>','<tr><td>First round, spent</td><td>281</td></tr><tr><td>Four new seas and their motion, spent</td><td>48</td></tr><tr><td>Three forest entrances, spent</td><td>30</td></tr><tr><td>Colours, quieter road, greener evergreens, sunset, plain forest entrance (done by our code)</td><td>0</td></tr>')
r('bridges, cave, castle wall','bridges, castle wall'); r('<td>3,096</td>','<td>3,018</td>')
r("<script>{const P={","<script>{const P={"+json.dumps(N)[1:-1]+",")
r("document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p]);","const W={1:'The one you liked, as you last saw it, caves and all.',5:'Most stones gone and the light and dark patches softened. This is my pick.',6:'The road is almost one colour.'};const tone=t=>{document.querySelectorAll('[data-p]').forEach(i=>{const k=i.dataset.p,u=P[k+t]||P[k+'5']||P[k];if(i.src!==u)i.src=u});document.querySelectorAll('.tone button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));document.getElementById('tn').textContent=W[t]};document.querySelectorAll('.tone button').forEach(b=>b.onclick=()=>tone(b.dataset.t));tone('5');")
open(D+'base2.html','w').write(s)
