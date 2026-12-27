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
N=dict(run=cut('q1',0,54,237),mill=cut('q2',10,62,237)) if 0 else {}
C=lambda f,b=None,z=1:(lambda i:(lambda j:j.resize((j.width*z,j.height*z),0))(i.crop(b) if b else i))(Image.open('/home/user/CrownGuard/.shots/'+f).convert('RGB'))
two=C('cnew_pcmp.png'); hw=(two.width-10)//2
N['g0']=save(two.crop((0,0,hw,two.height)),90); N['g1']=save(two.crop((hw+10,0,two.width,two.height)),90)
N['b0']=save(C('pxmap_og.png'),88); N['b1']=save(C('pxmap_w1_0.png'),88); N['mr']=save(C('pxmap_w5_0.png'),86); N['gu']=save(C('pxmap_w4_0.png'),86)
N['r0']=save(C('roofA.png'),92); N['r1']=save(C('roofB.png'),92)
for k,f in (('gold','w2'),('rise','w3')): N['l_'+k]=save(C(f'pxmap_{f}_0.png',(1240,200,1680,860)),90)
N['storm']=save(C('view_r3storm_ir3_0.png',(600,150,932,650)),90); N['moon']=save(C('view_r3moon_bellmarsh_0.png',(600,150,932,650)),90)
for i in (1,2,3): N[f'd{i}']=save(C(f'cnew_pd{i}.png'),88)
fr=[Image.open(f'{SH}r3cf_{i}.png').convert('RGB').resize((800,1000),0) for i in range(40)]; b_=io.BytesIO(); fr[0].save(b_,'WEBP',save_all=True,append_images=fr[1:],duration=187,loop=0,quality=82,method=4); N['live']=u(b_.getvalue())
CL=[('farmer_hoe','Farmer hoeing'),('farmer_walk','Farmer walking'),('farmer_run','Farmer running'),('wife_feed','Farm wife scattering grain'),('wife_walk','Farm wife walking'),('wife_run','Farm wife running'),('child_play','Child jumping'),('child_walk','Child skipping'),('child_run','Child running'),('dog_wag','Collie sniffing'),('dog_run','Collie running'),('dog_bark','Collie barking'),('hound_wag','Hound sniffing'),('hound_run','Hound running'),('hound_bark','Hound howling')]
for n,_ in CL: N['m_'+n]=anim(n)
css=re.search(r'<style>.*?</style>',open(D+'base.html').read(),re.S).group(0)
sec=lambda i,h,p,x:f'<section class="opt" id="{i}"><h2>{h}</h2><p>{p}</p>{x}</section>'
img=lambda k,alt,w=1240:f'<img class="px" data-p="{k}" alt="{alt}" style="max-width:{w}px;width:100%">'
fig=lambda k,t,alt:f'<figure><img class="px" data-p="{k}" alt="{alt}"><figcaption>{t}</figcaption></figure>'
p2=lambda t:f'<p style="margin-top:18px">{t}</p>'
sl=lambda a,b,alt,w:f'<div class="ba" style="max-width:{w}px"><img class="px" data-p="{b}" alt="{alt}, built again"><img class="px top" data-p="{a}" alt="{alt}, today"><span class="l">Today</span><span class="r">New</span><input type="range" min="0" max="100" value="50" aria-label="Slide between today and new"></div>'
body=f'''<h1>The Greenwood's maps</h1>
<p>New: your castle, built again. Same layout, but this time I took real liberties. It is not in your game yet.</p>
<section class="opt" id="c1"><h2>Your castle, built again</h2><p>The wall, walkway, towers, gate and keep are where you had them. The towers are now round, the gate is a real arch you can see into, and there is a town behind the wall. Drag anywhere on the picture.</p>{sl('g0','g1','The castle gate',1120)}</section>
{sec('c0','The roofs','You were right that they were flat triangles. Now they are round, with rows of slates, flared edges, and a sunny side and a shaded side.','<div class="grid roofs">'+fig('r0','Last time','A flat triangle roof')+fig('r1','Now','Round cone roofs with slates')+'</div>')}
{sec('c2','With its crews, moving','The Vale Road (Greenwood 1), at rest between waves.',img('live','The new castle with crews, flags waving, moving',800))}
<section class="opt" id="c3"><h2>On the whole map</h2><p>The Vale Road (Greenwood 1). Drag anywhere on the picture.</p>{sl('b0','b1','The Vale Road',1240)}</section>
{sec('c4','On other maps','It builds itself to fit wherever the road ends. Millrace (Greenwood 4):',img('mr','Millrace with the new castle')+p2('Gullwick Sands (Greenwood 3):')+img('gu','Gullwick Sands with the new castle'))}
{sec('c6','When it gets hurt','The walls, towers, gate and keep each have a battle-damaged drawing, and more of them swap in as you lose hearts.','<div class="grid big">'+fig('d1','Scratched','Light damage')+fig('d2','Hurt','Medium damage')+fig('d3','On fire','Heavy damage, roofs burning and rubble at the gate')+'</div>')}
{sec('c7','Sunset, sunrise, storm and Blood Moon','Tried in the real game. The storm is Ironford (Iron 13) and the Blood Moon is Bellmarsh (Hollowfen 4), so the ground there is still the old art.','<div class="grid big">'+fig('l_gold','Sunset','The castle at sunset')+fig('l_rise','Sunrise','The castle at sunrise')+fig('storm','Storm','The castle in a storm')+fig('moon','Blood Moon','The castle under the Blood Moon')+'</div>')}
{sec('hide','Villagers and dogs, still waiting on your look','When one of them spots a goblin, the whole house runs inside.','<div class="grid">'+''.join(fig('m_'+n,t,t+', playing') for n,t in CL)+'</div>')}
<section id="locked"><h2>Locked in</h2><ul><li>The old castle layout.</li><li>The deer, and how they run away.</li><li>The low wave on the sea rocks, with wave 8 on some of the big ones.</li><li>Light maps on the ruins and trees, and black in the darkest shadows.</li><li>Plain dense forest as the entrance on every map.</li><li>Quiet road, the river, and Sea 2. Sea 4 is saved for the Rimewater.</li><li>Oaks, green evergreens and willows, no birches.</li></ul></section>
<section id="later"><h2>Saved for later</h2><ul><li>Your idea: sometimes the farmer grabs his hoe and joins the fight, like a militia man.</li></ul></section>
<section id="cost"><h2>Generations</h2><p>This castle used LEFTA. You still have LEFTB, and they refill January 23.</p></section>
<section id="weak"><h2>What is not right yet</h2><ul><li>Goblins who get through vanish on the paving, a step before the door. I would walk them right inside when it goes into the game.</li><li>The two ballistas stand a little further apart than before, so their bolts need moving to match.</li><li>The people and ballistas on the walls are still the older drawings.</li><li>At sunset and sunrise the crews turn too orange.</li><li>Behind the wall the town is the same green and blue in every chapter. The snow and swamp chapters would want their own.</li></ul></section>'''
import sys
body=body.replace('LEFTA',sys.argv[1]).replace('LEFTB',sys.argv[2])
css=css.replace('</style>','.grid.roofs{grid-template-columns:repeat(auto-fit,minmax(150px,420px))}.ba{position:relative;overflow:hidden;border-radius:6px}.ba img{display:block;width:100%;max-width:none}.ba .top{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}.ba{touch-action:pan-y;cursor:ew-resize;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.ba *{pointer-events:none;touch-action:pan-y}.ba input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0}.ba:before{content:"\\2194";position:absolute;z-index:1;top:50%;left:var(--x,50%);width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff;color:#14301f;font:600 24px/44px sans-serif;text-align:center;pointer-events:none}.ba:after{content:"";position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;margin-left:-1px;background:#fff;pointer-events:none}.ba span{position:absolute;top:8px;padding:2px 10px;background:#000a;color:#fff;border-radius:4px;font-size:15px}.ba .l{left:8px}.ba .r{right:8px}h3{margin:18px 0 6px;font-size:20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.grid.big{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}.grid figure{margin:0}.grid img{width:100%;display:block;border-radius:6px}.grid figcaption{margin-top:6px;font-size:15px}</style>')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Greenwood maps by PixelLab</title>
<meta name="claude:search" content="Review page for a tower defence game map. Slide between the castle of today and the same castle built again with round towers, cone roofs and a grand gate, see it on three maps, in every light and on fire, and leave a comment under each section. Dark green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap">{css}</head><body><main>{body}</main>
<script>{{const P={json.dumps(N)};document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p]);document.querySelectorAll('.ba').forEach(b=>{{const r=b.querySelector('input'),t=b.querySelector('.top');let on=0;const set=v=>{{v=Math.max(0,Math.min(100,v));r.value=v;b.style.setProperty('--x',v+'%');t.style.clipPath=t.style.webkitClipPath='inset(0 '+(100-v)+'% 0 0)'}},at=e=>{{const q=b.getBoundingClientRect();set((e.clientX-q.left)/q.width*100)}};r.oninput=()=>set(+r.value);b.onpointerdown=e=>{{on=1;try{{b.setPointerCapture(e.pointerId)}}catch(_){{}}at(e)}};b.onpointermove=e=>{{if(on)at(e)}};b.onpointerup=b.onpointercancel=()=>{{on=0}}}})}}</script></body></html>'''
open(D+'base8.html','w').write(html); print(len(html)/1e6)
