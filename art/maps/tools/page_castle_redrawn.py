src=open('/tmp/claude-0/s/550394989274/scratchpad/build4.py').read(); a=src.index("N=dict(low="); exec(src[:a])
def anim(n):
    st=Image.open(f'{R}tries/animals/{n}.png').convert('RGBA'); fr=[]
    for i in range(16): c=Image.new('RGBA',(64,64),GR+(255,)); c.alpha_composite(st.crop((i*64,0,i*64+64,64))); fr.append(c.convert('RGB').crop((2,1,62,61)).resize((240,240),0))
    if n in ('farmer_run','wife_run','child_run','hound_run'): fr=fr[3:16]
    return loop(fr,{'run':45,'walk':80}.get(n.split('_')[1],160))
def cut(t,a,b,ms): fr=[Image.open(f'{SH}{t}_{i}.png').convert('RGB') for i in range(a,b)]; b_=io.BytesIO(); fr[0].save(b_,'WEBP',save_all=True,append_images=fr[1:],duration=ms,loop=0,quality=80,method=4); return u(b_.getvalue())
def sent(n,w,cols):
    k=len(glob.glob(f'{PL}out/{n}/*.png')); o=Image.new('RGB',(cols*w,((k-1)//cols+1)*w),GR)
    for i in range(k): f=Image.open(f'{PL}out/{n}/{i}.png').convert('RGBA'); o.paste(f,(i%cols*w,i//cols*w),f)
    o=o.resize((o.width*2,o.height*2),0); b=io.BytesIO(); o.save(b,'WEBP',lossless=True); return u(b.getvalue())
N=dict(run=cut('q1',0,54,237),mill=cut('q2',10,62,237))
C=lambda f,b=None,z=1:(lambda i:(lambda j:j.resize((j.width*z,j.height*z),0))(i.crop(b) if b else i))(Image.open('/home/user/CrownGuard/.shots/'+f).convert('RGB'))
two=C('cnew_cmp.png'); hw=(two.width-10)//2
N['g0']=save(two.crop((0,0,hw,two.height)),92); N['g1']=save(two.crop((hw+10,0,two.width,two.height)),92)
N['b0']=save(C('pxmap_og.png'),90); N['b1']=save(C('pxmap_ngw.png'),90); N['mr']=save(C('pxmap_nmr.png'),88); N['gu']=save(C('pxmap_ngu.png'),88)
for k in ('gold','rise','red','blue'): N['l_'+k]=save(C(f'pxmap_nc_{k}.png',(200,120,560,900) if k in ('gold','rise') else (240,190,560,690)),92)
for i in (1,2,3): N[f'd{i}']=save(C(f'cnew_dmg{i}.png',None,2),92)
fr=[Image.open(f'{SH}ncf_{i}.png').convert('RGB').resize((800,1000),0) for i in range(40)]; b_=io.BytesIO(); fr[0].save(b_,'WEBP',save_all=True,append_images=fr[1:],duration=187,loop=0,quality=84,method=4); N['live']=u(b_.getvalue())
CL=[('farmer_hoe','Farmer hoeing'),('farmer_walk','Farmer walking'),('farmer_run','Farmer running'),('wife_feed','Farm wife scattering grain'),('wife_walk','Farm wife walking'),('wife_run','Farm wife running'),('child_play','Child jumping'),('child_walk','Child skipping'),('child_run','Child running'),('dog_wag','Collie sniffing'),('dog_run','Collie running'),('dog_bark','Collie barking'),('hound_wag','Hound sniffing'),('hound_run','Hound running'),('hound_bark','Hound howling')]
for n,_ in CL: N['m_'+n]=anim(n)
css=re.search(r'<style>.*?</style>',open(D+'base.html').read(),re.S).group(0)
sec=lambda i,h,p,x:f'<section class="opt" id="{i}"><h2>{h}</h2><p>{p}</p>{x}</section>'
img=lambda k,alt,w=1240:f'<img class="px" data-p="{k}" alt="{alt}" style="max-width:{w}px;width:100%">'
fig=lambda k,t,alt:f'<figure><img class="px" data-p="{k}" alt="{alt}"><figcaption>{t}</figcaption></figure>'
p2=lambda t:f'<p style="margin-top:18px">{t}</p>'
sl=lambda a,b,alt,w:f'<div class="ba" style="max-width:{w}px"><img class="px" data-p="{b}" alt="{alt}, redrawn"><img class="px top" data-p="{a}" alt="{alt}, today"><span class="l">Today</span><span class="r">Redrawn</span><input type="range" min="0" max="100" value="50" aria-label="Slide between today and redrawn"></div>'
body=f'''<h1>The Greenwood's maps</h1>
<p>New: your old castle, redrawn in the new style. The PixelLab castles are off the table. None of this is in your game yet.</p>
<section class="opt" id="c1"><h2>Your castle, redrawn</h2><p>Same layout. The gate, towers, walls and walkways are all where they were, and so are your crews. I took the stone colours from the ruins you liked. Drag the slider.</p>{sl('g0','g1','The castle gate',1120)}</section>
{sec('c2','With its crews, moving','The Vale Road (Greenwood 1), at rest between waves.',img('live','The redrawn castle with crews, flags waving, moving',800))}
<section class="opt" id="c3"><h2>On the whole map</h2><p>The Vale Road (Greenwood 1). Drag the slider.</p>{sl('b0','b1','The Vale Road',1240)}</section>
{sec('c4','On other maps','It fits any map by itself, wherever the road ends. Millrace (Greenwood 4):',img('mr','Millrace with the redrawn castle')+p2('Gullwick Sands (Greenwood 3), where the last castles ran off the top:')+img('gu','Gullwick Sands with the redrawn castle'))}
{sec('c5','Blue roofs or red?','Red is what you have today. I went with blue to match the Knight Garrison and the crown flags.','<div class="grid roofs">'+fig('l_blue','Blue (my pick)','The castle with blue roofs')+fig('l_red','Red','The castle with red roofs')+'</div>')}
{sec('c6','Sunset, sunrise and damage','Your sunset and sunrise light already work on it, and so do the damage stages.','<div class="grid big">'+fig('l_gold','Sunset','The castle at sunset')+fig('l_rise','Sunrise','The castle at sunrise')+fig('d1','Scratched','Light damage')+fig('d2','Hurt','Medium damage')+fig('d3','On fire','Heavy damage, roofs burning')+'</div>')}
{sec('hide','Villagers and dogs, still waiting on your look','When one of them spots a goblin, the whole house runs. The hound barks first, then follows them in. The Vale Road (Greenwood 1):',img('run','A farmer, his wife and a hound run into their cottage as goblins march past, moving',1000)+p2('Millrace (Greenwood 4):')+img('mill','A farm family and a collie run in as wolves pass, moving',1000)+'<h3>Every animation</h3><div class="grid">'+''.join(fig('m_'+n,t,t+', playing') for n,t in CL)+'</div>')}
<section id="locked"><h2>Locked in</h2><ul><li>The old castle layout.</li><li>The deer, and how they run away.</li><li>The low wave on the sea rocks, with wave 8 on some of the big ones.</li><li>Light maps on the ruins and trees, and black in the darkest shadows.</li><li>Plain dense forest as the entrance on every map.</li><li>Quiet road, the river, and Sea 2. Sea 4 is saved for the Rimewater.</li><li>Oaks, green evergreens and willows, no birches.</li></ul></section>
<section id="later"><h2>Saved for later</h2><ul><li>Your idea: sometimes the farmer grabs his hoe and joins the fight, like a militia man.</li></ul></section>
<section id="cost"><h2>Generations</h2><p>This castle used none. You still have LEFTB, and they refill January 23.</p></section>
<section id="weak"><h2>What is not right yet</h2><ul><li>The people and ballistas on the walls are still the older drawings.</li><li>I have not looked at it in a storm, in fog, under the Blood Moon, or on a phone.</li><li>Only the Greenwood is checked. The other chapters would need their own look at it.</li></ul></section>'''
import sys
body=body.replace('LEFTA',sys.argv[1]).replace('LEFTB',sys.argv[2])
css=css.replace('</style>','.grid.roofs{grid-template-columns:repeat(auto-fit,minmax(150px,420px))}.ba{position:relative;overflow:hidden;border-radius:6px}.ba img{display:block;width:100%;max-width:none}.ba .top{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}.ba input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.ba:after{content:"";position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;margin-left:-1px;background:#fff;pointer-events:none}.ba span{position:absolute;top:8px;padding:2px 10px;background:#000a;color:#fff;border-radius:4px;font-size:15px}.ba .l{left:8px}.ba .r{right:8px}h3{margin:18px 0 6px;font-size:20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.grid.big{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.grid figure{margin:0}.grid img{width:100%;display:block;border-radius:6px}.grid figcaption{margin-top:6px;font-size:15px}</style>')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Greenwood maps by PixelLab</title>
<meta name="claude:search" content="Review page for a tower defence game map. Slide between the castle of today and the same castle redrawn in the new pixel style, see it on three maps, at sunset and on fire, choose blue or red roofs, and leave a comment under each section. Dark green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap">{css}</head><body><main>{body}</main>
<script>{{const P={json.dumps(N)};document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p]);document.querySelectorAll('.ba input').forEach(r=>r.oninput=()=>{{r.parentNode.style.setProperty('--x',r.value+'%');r.parentNode.querySelector('.top').style.clipPath='inset(0 '+(100-r.value)+'% 0 0)'}})}}</script></body></html>'''
open(D+'base7.html','w').write(html); print(len(html)/1e6)
