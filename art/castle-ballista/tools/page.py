"""page.py <out.html>: round 1's review page (then scripts/page-comments.py sel=".opt" pick=".opt"). Scenes are the real game with no ballista, 2 px an art px."""
import sys,os,io,base64,html
from PIL import Image
import numpy as np
R=os.path.dirname(os.path.abspath(__file__))+'/../round1/'
SRC=open(R+'../../castle-people/round1/tools/page.py').read(); CSS=SRC[SRC.index('*{{box-sizing'):SRC.index('</style></head>')].replace('{{','{').replace('}}','}')
O=[('Oak and steel','The old ballista done properly: a steel bow on a golden oak stock and post.','Its bolt is hard to see behind the bow, and the hook on the last upgrade is small.',['A_post/2','1_breaker/0','1_harpoon/0']),
 ('The great engine','A heavy timber frame with rope springs. The biggest and roughest of the four.','It is turned toward us more than the others, so swinging it to its target will show the least.',['B_carriage/14','2_breaker/0','2_harpoon/0']),
 ('Royal blue','Blue and gold like the castle\'s crossbowmen and flags, on an iron turntable.','',['C_royal/4','3_breaker/0','3_harpoon/0']),
 ('The golden lion','The same blue and gold, with a lion\'s head that the bolt flies out of.','The shield-breaker looks nearly the same as the first one, and the steel plates came out blotchy. I would redraw that step.',['C_royal/8','4_breaker/0','4_harpoon/0'])]
ST=['Levels 1 and 2','Shield-breaker','Chain harpoon']
def pic(p): a=np.array(Image.open(R+'tries/'+p+'.png').convert('RGBA')); a[a[...,3]<110]=0; a[a[...,3]>0,3]=255; return Image.fromarray(a)
def shade(c,x,y,rx,ry,a=80):
    yy,xx=np.mgrid[0:c.height,0:c.width]; s=np.zeros((c.height,c.width,4),np.uint8); s[((xx-x)/rx)**2+((yy-y)/ry)**2<=1]=(42,28,44,a); c.alpha_composite(Image.fromarray(s))
def stand(c,im,x,y,z=2):
    b=im.getbbox(); a=np.array(im)[...,3]>0; f=np.where(a[b[3]-14:b[3]].any(0))[0]; fx=(f.min()+f.max())/2; w=(f.max()-f.min())/2
    shade(c,x+4,y-4*z,int(w*z)+4,7*z); c.alpha_composite(im.resize((im.width*z,)*2,0),(int(x-fx*z),int(y-b[3]*z)))
SP=dict(iron=[(352,256),(352,703)],city=[(1112-600,424)]); BOX=dict(iron=(100,60,600,760),city=(120,150,600,730))
def scene(k,p):
    c=Image.open(R+f'scenes/{k}_{"t" if p is None else "e"}.png').convert('RGBA')
    if p: [stand(c,pic(p),x,y) for x,y in SP[k]]
    return c.crop(BOX[k])
def uri(im,q=None): b=io.BytesIO(); im.convert('RGB').save(b,'WEBP',method=6,**(dict(quality=q) if q else dict(lossless=True))); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def img(im,z,alt,q=None,x=''): return f'<img {x} src="{uri(im,q)}" width="{im.width*z}" height="{im.height*z}" alt="{html.escape(alt)}">'
def tile(p):
    c=Image.open(R+'scenes/iron_e.png').convert('RGBA').crop((272,140,472,300)).resize((100,80),0)
    c=Image.new('RGBA',(76,72),(178,167,146,255)); a=np.array(c); a[::18]=(160,149,130,255)
    for r in range(4): a[r*18:r*18+18,(r%2*14+8)::28]=(160,149,130,255)
    c=Image.fromarray(a); stand(c,pic(p),38,69,1); return c
def pair(p,t,x=''): return f'<div class="pr" {x}>{img(scene("iron",p),1,t+" on the gate towers of the stone castle",90)}{img(scene("city",p),1,t+" on the gate tower of the Forest Town",90)}</div>'
B=[]
for i,(n,d,w,L) in enumerate(O):
    B.append(f'<section class="opt who"><h2>{i+1}. {n}</h2><p>{d}</p><div class="tr">'+''.join(f'<figure>{img(tile(p),4,f"{n}, {s.lower()}")}<figcaption>{s}</figcaption></figure>' for p,s in zip(L,ST))+'</div>'
     +f'<p class="on">On the castle</p><div class="vs" role="group" aria-label="Which upgrade of {html.escape(n)}">'+''.join(f'<button class="v" aria-pressed="{str(j==0).lower()}">{s}</button>' for j,s in enumerate(ST))+'</div>'
     +''.join(pair(p,f'{n}, {ST[j].lower()},','' if j==0 else 'hidden') for j,p in enumerate(L))+(f'<p class="weak"><b>Weak spot:</b> {w}</p>' if w else '')+'</section>')
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Gate Ballista (PixelLab)</title>
<meta name="claude:search" content="Pixel-art concept page for the tower defense game Crownguard: four new designs for the ballistae on the castle wall, each in three upgrade steps, shown close up and standing on the stone castle and the Forest Town, with a comment box and pick button under each.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#e9e2cf,#1c2438);--card:light-dark(#fbf7ea,#28324b);--ink:light-dark(#1d2438,#f1ead6);--blue:#24468f;--gold:#e8b53c;--weak:light-dark(#83400c,#f2bd84)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
{CSS}
.pr{{display:grid;grid-template-columns:minmax(0,500fr) minmax(0,480fr);gap:14px;align-items:start;max-width:994px}}.pr[hidden]{{display:none}}.pr img{{border-radius:6px}}
.tr{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;max-width:940px;margin:14px 0 20px}}figure{{margin:0}}figure img{{border-radius:6px}}figcaption{{margin-top:6px}}
.who{{padding:20px;margin:0 0 28px}}.who h2{{font-size:40px}}.who>p{{max-width:66ch;margin:6px 0 0}}.who .on{{font-weight:600;margin:0 0 8px}}.who button.v{{border-color:var(--blue);color:var(--ink)}}.who button.v[aria-pressed=true]{{background:var(--gold);border-color:var(--gold);color:#1d2438}}.who button.v:focus-visible{{outline-color:var(--blue)}}
main{{padding-top:28px}}@media(max-width:600px){{.tr{{gap:8px}}figcaption{{font-size:15px;line-height:1.25}}button.v{{font-size:20px;padding:6px 12px}}.who{{padding:14px}}}}
</style></head><body><div class="top"><div class="in"><h1>New ballistae for the wall</h1>
<p>Four designs to choose from. Today the ballista looks the same at every level, so each design now changes with the last two upgrades. You can also mix them, for example 1 for the early levels and 3 for the last one. Nothing here is in the game yet.</p></div></div>
<main><section class="who"><h2>Today</h2><p>The same machine at every level.</p><div style="height:14px"></div>{pair(None,"Today's ballista")}</section>{''.join(B)}</main>
<script>document.querySelectorAll('.opt').forEach(o=>{{const b=[...o.querySelectorAll('button.v')],p=[...o.querySelectorAll('.pr')];b.forEach((x,i)=>x.addEventListener('click',()=>{{b.forEach((y,j)=>y.setAttribute('aria-pressed',j===i));p.forEach((y,j)=>y.hidden=j!==i)}}))}})</script></body></html>'''
open(sys.argv[1],'w').write(P); print(len(P)//1024,'KB')
