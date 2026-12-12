import json, base64, os, io
from PIL import Image
S='/home/user/CrownGuard/.shots/'
PICS={}
def clip(tag,name):
    p=f'{S}hs_{tag}_{name}.png'
    if not os.path.exists(p): return None
    m=json.load(open(f'{S}hs_{tag}_meta.json'))['clips'].get(name)
    if not m: return None
    k=f'{tag}_{name}'; PICS[k]='data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
    return dict(k=k,w=m['w'],h=m['h'],n=m['n'],ms=m['ms'])
def card(title,c,note='',weak=''):
    if not c: return ''
    return f'''<figure class="card"><canvas class="loop" data-k="{c['k']}" data-w="{c['w']}" data-h="{c['h']}" data-n="{c['n']}" data-ms="{c['ms']}"></canvas>
<canvas class="small" data-k="{c['k']}" data-w="{c['w']}" data-h="{c['h']}" data-n="{c['n']}" data-ms="{c['ms']}"></canvas>
<figcaption><b>{title}</b>{('<p>'+note+'</p>') if note else ''}{('<p class="weak"><span>Weak</span> '+weak+'</p>') if weak else ''}</figcaption></figure>'''
H=[]
H.append('<section><h2>Sir Aldric: two new poses</h2><p class="lede">The Aldric you picked was drawn very close to the stock reference picture, so it could not ship as it was. These are two fresh drawings of him in the same style, same armour, plume, thin T visor and colours. Pick one (or say what to mix) and his walks and attack get drawn on it.</p><div class="row">')
H.append(card('Your pick (for comparison)',clip('aldric_new','idle'),'Too close to the reference to ship.'))
H.append(card('Pose 1: sword raised, shield at his side',clip('aldric_pose1','idle'),'Square to us, sword upright in the right hand, shield with the gold chevron.','A stiff parade stance; a small stray red scrap beside the helm.'))
H.append(card('Pose 2: turned, cape and sword forward',clip('aldric_pose2','idle'),'Turned to the right, red cape behind, sword held upright in front, shield on the far arm.','The sword fist is small; legs are plain tubes; the breastplate is boxy; the shield is mostly hidden.'))
H.append('</div></section>')
HER=[('wren','Wren','wren_eyes2',
  ['The knee reads as a lit stripe; cloak and quiver do not sway.',
   "The bow's lower limb and string run down among the legs, so the legs are busy; the shoulder is line-heavy.",
   'The cloak hangs down one side only; the head is a little square.']),
 ('osric','Brother Osric','osric_eyes',
  ['He carries the mace a few pixels off the ground while walking (standing, it rests on the ground).',
   'The mace arm is a thin dark stick; the mace reads as a small gold blob at game size.',
   'Reads almost straight-on; the cowl reads as a V more than a hood.']),
 ('hale','Captain Hale','hale_face3',
  ['The far arm and cloak hang still.',
   'Fixed once (arm moved back, lit leg plates), but the steel breastplate still shows only a little under the shoulder plate.',
   'The back plate looks like the breastplate; a big plain steel area under the brim.']),
 ('ysolde','Ysolde','ysolde_mouth2',
  ['The steps are subtle: dark boots under a dark hem.',
   'A faint stride; the grey shoulder cape hardly shows; a plainer robe.',
   'The far arm does not swing; the cape is flat; the back of the head is a plain pale dome.'])]
ATK={'wren':('She takes an arrow from the quiver, draws to the cheek, holds and looses. The arrow in flight is not drawn.','The reach to the quiver is a tangle of hand, hair and feathers; the hand after the loose is still a closed fist.'),
'osric':('The mace goes up and back over his shoulder, then comes down in front with a step.','The body stays fairly upright; the mace jumps a long way between two frames with no blur; at game size it reads as a gold ball on a stick.'),
'hale':('Both hands take the halberd: a level thrust with a step, then a raise and a chop down in front.','The second blow is a downward chop, not a sweep across; the axe head blurs into a round blob when the halberd is level.'),
'ysolde':('She draws the staff in as the crystal brightens, thrusts it forward, and a spark flashes at the tip. The bolt itself is not drawn.','Her free hand hardly shows; the tilted staff is a little ragged up close; the body barely leans.')}
for h,name,pick,wk in HER:
    H.append(f'<section><h2>{name}</h2><div class="row">')
    H.append(card('Your pick (standing, front)',clip(pick,'idle')))
    H.append(card('Walking toward us',clip(h+'_down','walk'),'',wk[0]))
    H.append(card('Side, standing',clip(h+'_side','stand')))
    H.append(card('Side, walking',clip(h+'_side','walk'),'',wk[1]))
    H.append(card('From behind, standing',clip(h+'_bk','stand')))
    H.append(card('From behind, walking away',clip(h+'_bk','walk'),'',wk[2]))
    H.append('</div>')
    a=clip(h+'_atk','attack')
    if a: H.append('<div class="row wide">'+card('Attack (side)',a,ATK[h][0],ATK[h][1])+'</div>')
    H.append('</section>')
html=f'''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Hero Style Concepts, Round 22: Directions and Walks</title>
<style>
:root{{--bg:#1d2028;--panel:#272b35;--ink:#e9e4d6;--mute:#a9a595;--gold:#e0b040;--weak:#e08a5a;--grass:#5f8c50}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}}
main{{max-width:1280px;margin:0 auto;padding:20px 16px 60px}}
h1{{font-size:24px;margin:0 0 6px;text-wrap:balance}}h2{{font-size:19px;color:var(--gold);margin:34px 0 8px}}
.lede{{color:var(--mute);max-width:70ch;margin:0 0 12px}}
.row{{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px}}
.row.wide{{grid-template-columns:repeat(auto-fill,minmax(300px,420px))}}
.card{{margin:0;background:var(--panel);border-radius:8px;padding:10px;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}}
canvas{{image-rendering:pixelated;background:var(--grass);border-radius:4px;max-width:100%}}
figcaption{{font-size:13px;width:100%}}figcaption p{{margin:4px 0 0;color:var(--mute)}}
.weak span{{color:var(--weak);font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:.05em}}
.ask{{background:var(--panel);border-left:4px solid var(--gold);padding:12px 14px;border-radius:6px;margin-top:30px}}
.ask li{{margin:4px 0}}
</style></head><body><main>
<h1>Hero Style Concepts, Round 22: directions and walks</h1>
<p class="lede">Every hero now turns to face four ways and walks. Each card plays its loop large, with the same loop at game size underneath. Side views are drawn facing right only for now. These are still concepts: nothing is in the game. Weak spots are labelled and not yet fixed. Each hero's attack is at the end of their section.</p>
{''.join(H)}
<div class="ask"><b>What I need from you</b><ul>
<li>Aldric: pose 1 or pose 2 (or a mix)?</li>
<li>For each of the other four: do the walks, the side and back views and the attack look right, and which weak spots bother you?</li>
<li>Osric: should the mace rest on the ground when he stands and lift when he walks (as drawn), or be carried always?</li>
<li>Side views facing left: mirror the right-facing drawing (the light flips sides), or draw a separate left-facing one for each hero?</li></ul></div>
</main><script>
const PICS={json.dumps(PICS)};
const imgs={{}};
function img(k){{if(!imgs[k]){{const i=new Image();i.src=PICS[k];imgs[k]=i}}return imgs[k]}}
const cvs=[...document.querySelectorAll('canvas')].map(c=>{{const d=c.dataset,w=+d.w,h=+d.h,z=c.classList.contains('small')?2:4;
 c.width=w;c.height=h;c.style.width=w*z+'px';c.style.aspectRatio=w+'/'+h;return{{c,x:c.getContext('2d'),i:img(d.k),w,h,n:+d.n,ms:+d.ms}}}});
function tick(t){{for(const o of cvs){{if(!o.i.complete)continue;const f=Math.floor((t%o.ms)/o.ms*o.n);o.x.clearRect(0,0,o.w,o.h);o.x.drawImage(o.i,f*o.w,0,o.w,o.h,0,0,o.w,o.h)}}requestAnimationFrame(tick)}}
requestAnimationFrame(tick);
</script></body></html>'''
open('index.html','w').write(html); print(len(html)//1024,'KB',len(PICS))
