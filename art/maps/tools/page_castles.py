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
N=dict(run=cut('q1',0,54,237),back=cut('q1',112,196,237),mill=cut('q2',10,62,237),gull=shot('gG'),vale=shot('nG'))
CAS=[('D','1','The twin gate towers','Grey stone with steep blue roofs and a drawbridge.'),
('G','2','The timber gate','My pick. The same castle family with open oak doors, lanterns and a timbered room over the gate. It has the same stone, wood and blue as your towers and cottages.'),
('H','3','The great keep','Warm sandstone with the clearest gate of the five, big crown banners, and the most open tower tops for crews. It is close to the road in colour.'),
('E','4','The white castle','A proper fairytale palace. The most detailed one, so it pulls your eye the most, and it has the least room for crews.'),
('F','5','The hill castle','A keep on a mossy hill with a stone stair. The gate is small and stands above the road, so the hill would need a ramp.')]
for k,*_ in CAS: N['g'+k]=save(Image.open(SH+f'n{k}.png').convert('RGB').crop((960,0,1680,960)),90)
for n in 'D E F G G2 H'.split(): N['r'+n]=pic(f'{PL}out/cas3{n}/0.png',1)
CL=[('farmer_hoe','Farmer hoeing'),('farmer_walk','Farmer walking'),('farmer_run','Farmer running'),('wife_feed','Farm wife scattering grain'),('wife_walk','Farm wife walking'),('wife_run','Farm wife running'),('child_play','Child jumping'),('child_walk','Child skipping'),('child_run','Child running'),('dog_wag','Collie sniffing'),('dog_run','Collie running'),('dog_bark','Collie barking'),('hound_wag','Hound sniffing'),('hound_run','Hound running'),('hound_bark','Hound howling')]
for n,_ in CL: N['m_'+n]=anim(n)
V=[('vp_farmer','Farmer: 25',48,9),('vp_wife','Farm wife: 25',48,9),('vp_child2','Child: 25',48,9),('vp_child','Child, first try, with the feet cut off: 25',43,10),('vp_dog','Collie: 64',32,13),('vp_hound','Hound: 25',48,9)]
for n,_,w,c in V: N['v_'+n]=sent(n,w,c)
css=re.search(r'<style>.*?</style>',open(D+'base.html').read(),re.S).group(0)
sec=lambda i,h,p,x:f'<section class="opt" id="{i}"><h2>{h}</h2><p>{p}</p>{x}</section>'
img=lambda k,alt,w=1240:f'<img class="px" data-p="{k}" alt="{alt}" style="max-width:{w}px;width:100%">'
fig=lambda k,t,alt:f'<figure><img class="px" data-p="{k}" alt="{alt}"><figcaption>{t}</figcaption></figure>'
p2=lambda t:f'<p style="margin-top:18px">{t}</p>'
body=f'''<h1>The Greenwood's maps, painted by PixelLab</h1>
<p>New: a whole fresh round of castles, plus villagers and dogs who run and hide from the goblins. None of this is in your game yet.</p>
<section id="fresh"><h2>The castles, started over</h2><p>You said the last ones were bad, and I think I see why. They were drawn from almost straight overhead, like a floor plan, while your towers, trees and cottages all stand up. I threw out the old layout. These five are drawn from the same angle as your towers.</p><p>All five are on The Vale Road (Greenwood 1), with your archers standing on them. The castle no longer has to fill the whole right side, so forest takes the rest.</p></section>
{''.join(sec('c'+n,f'Castle {n}: {t}',d,img('g'+k,f'Castle {n} at the end of The Vale Road',720)) for k,n,t,d in CAS)}
{sec('whole','Castle 2 on whole maps','The Vale Road (Greenwood 1):',img('vale','The Vale Road with castle 2')+p2("Gullwick Sands (Greenwood 3). This map's gate is very high up, so the castle's top runs off the screen:")+img('gull','Gullwick Sands with castle 2'))}
{sec('hide','Villagers and dogs, running from the goblins','When one of them spots a goblin, the whole house runs. The hound barks first, then follows them in. The Vale Road (Greenwood 1):',img('run','A farmer, his wife and a hound run into their cottage as goblins march past, moving',1000)+p2('When it has been quiet for a while they come back out, one at a time:')+img('back','The family and hound come back out of the cottage, moving',1000)+p2('Millrace (Greenwood 4), with a child and a collie:')+img('mill','A family and a collie run into their cottage, moving',1140))}
{sec('people','Every new animation','15 of them.','<div class="grid">'+''.join(fig('m_'+n,t,t+', playing') for n,t in CL)+'</div>')}
{sec('sentp','Every villager and dog PixelLab sent back','All untouched. Tell me if you like a different one.',''.join(f'<h3>{t}</h3>'+img('v_'+n,t+', every one PixelLab sent',w*c*2) for n,t,w,c in V))}
{sec('sentc','Every new castle PixelLab sent back','Six pictures. The first timber gate came back sliced off at the edges, so I ran it once more.','<div class="grid big">'+''.join(fig('r'+k,t,t+' as drawn') for k,t in (('D','1'),('G2','2'),('G','2, first try'),('H','3'),('E','4'),('F','5')))+'</div>')}
<section id="locked"><h2>Locked in</h2><ul><li>The deer, and how they run away.</li><li>The low wave on the sea rocks, with wave 8 on some of the big ones.</li><li>Light maps on the ruins and trees, and black in the darkest shadows.</li><li>Plain dense forest as the entrance on every map.</li><li>Quiet road, the river, and Sea 2. Sea 4 is saved for the Rimewater.</li><li>Oaks, green evergreens and willows, no birches.</li><li>Ruins, small pieces, cottages, the 4th mill and the bridges.</li></ul></section>
<section id="later"><h2>Saved for later</h2><ul><li>Your idea: sometimes the farmer grabs his hoe and joins the fight, like a militia man.</li></ul></section>
<section id="cost"><h2>Generations</h2><table><tr><th>What</th><th>Generations</th></tr><tr><td>Everything before this round</td><td>676</td></tr><tr><td>Six new castle pictures</td><td>150</td></tr><tr><td>Villagers and dogs: 189 drawings, 4 redrawn smaller, 15 animations</td><td>LEFTA</td></tr><tr><td>Left now, refills January 23</td><td>LEFTB</td></tr></table></section>
<section id="weak"><h2>What is not right yet</h2><ul><li>Every gate is narrower than the road, so the outside enemies would walk into the towers beside it. The one you pick gets a wider gate.</li><li>The archers are only stood there by hand. The ballistas, wizards and gate guards still need their places.</li><li>The bottom of castles 1, 2, 3 and 5 is hidden behind trees where the picture ended.</li><li>No light maps, damaged looks, flags or torches yet. Those come after you pick.</li><li>People are taller than the cottage doors, so they fade out at the step.</li><li>Rain, fog, the Blood Moon, a phone and an iPad are not checked.</li></ul></section>'''
import sys
body=body.replace('LEFTA',sys.argv[1]).replace('LEFTB',sys.argv[2])
css=css.replace('</style>','h3{margin:18px 0 6px;font-size:20px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}.grid.big{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}.grid figure{margin:0}.grid img{width:100%;display:block;border-radius:6px}.grid figcaption{margin-top:6px;font-size:15px}</style>')
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Greenwood maps by PixelLab</title>
<meta name="claude:search" content="Review page for a tower defence game's map art. Pick one of five new pixel-art castles shown at the end of a real game road, watch a farm family and their dogs run into their cottage from goblins, see every drawing returned, and leave a comment under each section. Dark green page.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jersey+15&family=Figtree:wght@400;600&display=swap">{css}</head><body><main>{body}</main>
<script>{{const P={json.dumps(N)};document.querySelectorAll('[data-p]').forEach(i=>i.src=P[i.dataset.p])}}</script></body></html>'''
open(D+'base6.html','w').write(html); print(len(html)/1e6)
