from PIL import Image; import base64,io,json,re
D='/tmp/claude-0/s/550394989274/scratchpad/page/'; R='/home/user/CrownGuard/art/maps/greenwood/round1/'; SH='/home/user/CrownGuard/.shots/pxmap_'
u=lambda b:'data:image/webp;base64,'+base64.b64encode(b).decode()
def save(im,q=86,**k): b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6,**k); return u(b.getvalue())
shot=lambda t,c=None,z=1:(lambda im:save(im.resize((im.width*z,im.height*z),0) if z>1 else im,88))(Image.open(SH+t+'.png').convert('RGB').crop(c or (0,0,1680,1120)))
def film(t,n,ms): fr=[Image.open(f'{SH}{t}_{i}.png').convert('RGB') for i in range(n)]; assert len({x.tobytes() for x in fr})==n; b=io.BytesIO(); fr[0].save(b,'WEBP',save_all=True,append_images=fr[1:],duration=ms,loop=0,quality=80,method=4); return u(b.getvalue())
def sheet(t):
    L=[('oakA',1),('oakB',0),('oakB',3),('pine',0),('willow',0),('ruintower',2),('ruintower',0),('ruincastle',0),('ruincastle',1),('rocks',2),('cottage',1),('mill',3)]; s=Image.new('RGB',(6*174,2*172),(106,172,60))
    for i,(k,n) in enumerate(L): im=Image.open(f'{R}{t}/tries/{k}/{n}.png').convert('RGBA'); s.paste(im,((i%6)*174+(174-im.width)//2,(i//6)*172+168-im.height),im)
    s=s.resize((s.width*2,s.height*2),0); b=io.BytesIO(); s.save(b,'WEBP',lossless=True); return u(b.getvalue())
Q=R+'seas/rocks/'; WAT=(40,96,117)
def loop(fr,ms=150): b=io.BytesIO(); fr[0].save(b,'WEBP',save_all=True,append_images=fr[1:],duration=ms,loop=0,lossless=True,method=4); return u(b.getvalue())
def rock(n):
    st=Image.open(Q+n+'.png').convert('RGBA'); out=[]
    for i in range(16): c=Image.new('RGBA',(64,64),WAT+(255,)); c.alpha_composite(st.crop((i*64,0,i*64+64,64))); out.append(c.convert('RGB').resize((256,256),0))
    return loop(out)
ROCKS=[('a2',1),('big1',1),('big3',2),('dark3',2),('a3',0),('b3',0),('c3',0),('big2',0),('big2s',0),('a1',0),('b2',0),('c2',0),('dark2',0)]
N=dict(low=film('rl',16,150),spl=film('rs',16,150),day=shot('rm'),gold=shot('rg'),rise=shot('rr'))
for k in 'ABC': N['t'+k]=loop([Image.open(f'{Q}rk{k}/{i}.png').convert('RGB').resize((512,512),0) for i in range(16)])
for n,_ in ROCKS: N['r_'+n]=rock(n)
css=re.search(r'<style>.*?</style>',open(D+'base.html').read(),re.S).group(0)
cmp=lambda i,a,b,l,r,alt,mx='':f'<div class="cmp"{mx}><img data-p="{b}" alt="{alt}, {r}"><div class="top"><img data-p="{a}" alt="{alt}, {l}"></div><b class="l">{l}</b><b class="r">{r}</b><input id="s-{i}" type="range" min="0" max="100" value="50" aria-label="Slide between {l} and {r}: {alt}"></div>'
sec=lambda i,h,p,x:f'<section class="opt" id="{i}"><h2>{h}</h2><p>{p}</p>{x}</section>'
img=lambda k,alt,w=1240:f'<img class="px" data-p="{k}" alt="{alt}" style="max-width:{w}px;width:100%">'
USE={1:'Used in 1 and 2',2:'Used in 2',0:'Not used'}; USE1={'a2':'Used in both','big1':'Used in 1'}
fig=lambda k,t,alt:f'<figure><img class="px" data-p="{k}" alt="{alt}"><figcaption>{t}</figcaption></figure>'
grid=''.join(fig('r_'+n,f'<b>{i+1}</b> {USE1.get(n,USE[v])}',f'Rock wave {i+1}, playing') for i,(n,v) in enumerate(ROCKS))
seas=''.join(fig('t'+k,f'<b>{k}</b> {t}',f'Whole sea try {k}, playing') for k,t in (('A','One huge splash'),('B','Splashes, then rings again'),('C','A rolling wave, but still rings')))
body=f'''<h1>The Greenwood's maps, painted by PixelLab</h1>
<p>New since your last notes: waves break on the sea rocks, with no more circles. Pick a strength. Below that is every version PixelLab sent back. None of this is in your game yet.</p>
<section><h2>Waves on the rocks: pick one</h2><p>Gullwick Sands (Greenwood 3) in the real game. A wave comes in from the sea, breaks on the front of each rock, splits round it and runs on to the beach. The rocks are hit at different moments. The stones under the water no longer repeat as mirror images.</p></section>
{sec('low','1. Low wave','The calmer one. I would use this for the Greenwood, so the towers keep the attention.',img('low','A low wave breaking on the rocks, moving',1280))}
{sec('spl','2. Big splash','The big rocks throw up tall spray. The small rocks are the same as in 1.',img('spl','A big splash on the rocks, moving',1280))}
{sec('tries','Every rock wave PixelLab drew','All 13, untouched, playing. Most of them close into a ring at the end. On the ones I used, I wiped the part of the ring that sat on the sea side. If you like one I left out, tell me its number.','<div class="grid">'+grid+'</div>')}
{sec('whole','The whole-sea versions','First I asked PixelLab to redo the whole sea with waves hitting the rocks. These came back too wild, or brought the rings back, so I moved to one rock at a time.','<div class="grid big">'+seas+'</div>')}
{sec('map','The whole map with it','Low wave, midday against golden hour:',cmp('gold','day','gold','Midday','Golden hour','Gullwick Sands')+'<p style="margin-top:18px">And sunrise:</p>'+cmp('rise','day','rise','Midday','Sunrise','Gullwick Sands'))}
<section id="locked"><h2>Locked in</h2><ul><li>Light maps on the ruins and trees.</li><li>Black in the darkest shadows.</li><li>Plain dense forest as the entrance on every map. The oak arch, leaf tunnel and hollow are dropped.</li><li>Quiet road, and the river.</li><li>Sea 2 for the Greenwood. Sea 4, the big rollers, is saved for the Rimewater.</li><li>Oaks, green evergreens and willows, no birches.</li><li>Ruins, small pieces, cottages, the 4th mill and the bridges.</li></ul></section>
<section id="cost"><h2>Generations</h2><table><tr><th>What</th><th>Generations</th></tr><tr><td>Everything before today's rocks</td><td>412</td></tr><tr><td>13 rock waves, 3 whole seas, 2 tries at the sea without rocks</td><td>36</td></tr><tr><td>Left now, refills January 23</td><td>2,929</td></tr></table></section>
<section id="weak"><h2>What is not right yet</h2><ul><li>Rocks stand only where the shore runs across the screen. Round the bend on the left there are none, because the waves are drawn coming from below.</li><li>The sea's middle is plain dark water.</li><li>The shadows things throw on the ground still come from the old system. They need updating for these drawings, as you said.</li><li>The beach follows a slightly smoother line than the game's real shore, so the two need matching before it goes in.</li><li>The bridges and the castle wall are still the old art.</li><li>Rain, fog, a phone and an iPad are not checked.</li></ul></section>'''
css=css.replace('</style>','.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.grid.big{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}.grid figure{margin:0}.grid img{width:100%;display:block;border-radius:6px}.grid figcaption{margin-top:6px;font-size:15px}</style>')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Greenwood maps by PixelLab</title>
<meta name="claude:search" content="Review page for a tower defence game's map art. Watch waves break on sea rocks in two strengths, compare every version drawn, slide maps between midday, golden hour and sunrise, and leave a comment under each section. Dark green page with large pixel-art game maps.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap">{css}</head><body><main>{body}</main>
<script>{{const P={json.dumps(N)};document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p]);document.querySelectorAll('.cmp input').forEach(r=>r.oninput=()=>r.parentElement.style.setProperty('--v',r.value+'%'))}}</script></body></html>'''
open(D+'base4.html','w').write(html); print(len(html)/1e6)
