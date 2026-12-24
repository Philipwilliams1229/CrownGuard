"""PixelLab's frames -> the clip. Only cleaning: his own colours, painted streaks / dust / a stray hand taken off, the one sword copied to its
place while it is planted, his approved head copied over a smeared one, the far boot copied where dust hid it. python3 finish.py"""
import sys,json
from pathlib import Path
sys.path[:0]=[str(Path(__file__).resolve().parents[2]/'rise'/'src')]
from snap import *
from sword import SWORD
from headfix import head
OX,OY=48,14                                        # the 160 px working crop inside the 232 x 176 canvas
SW={(x+OX,y+OY):c for (x,y),c in SWORD.items()}
W,H=232,176
# frame: raw picture, planted?, extra cleaning
SEQ=[('in/full-king3.png',0),('raw/lift-1/1.png',0),('raw/lift-1/4.png',0),('in/full-raised.png',0),
 ('raw/drive-2/2.png',1),('raw/drive-2/4.png',1),('raw/drive-2/5.png',1),('raw/drive-2/6.png',1),('in/full-kneel.png',1),
 ('raw/rise-1/1.png',1),('raw/rise-1/3.png',1),('raw/rise-1/5.png',1),('raw/rise-1/7.png',1),('in/full-peak.png',1),('in/full-peak.png',1),
 ('raw/pull-1/3.png',1),('raw/pull-1/5.png',0),('raw/pull-1/6.png',0),('in/full-king3.png',0)]
FACE={f for f,_ in SEQ if 'rise-1' in f or 'pull-1/3' in f or 'pull-1/6' in f or 'drive-2/2' in f}
CREAM=set('ABC1');TEAL=set('otuv')
def parts(g):
    left=set(g);o=[]
    while left:
        st=[left.pop()];p=list(st)
        while st:
            x,y=st.pop()
            for a in(-1,0,1):
                for b in(-1,0,1):
                    q=(x+a,y+b)
                    if q in left:left.discard(q);st.append(q);p.append(q)
        o.append(p)
    return o
TRAIL={'raw/pull-1/5.png':((145,88),(196,113)),'raw/pull-1/6.png':((141,93),(186,55))}   # the blade's line in the two frames with a painted slash
HEADS={}
def place(g):
    from headfix import HD
    best=(0,)
    ys=[q[1] for q in g if g[q] in 'ab' and 110<=q[0]<=150]
    for ay in range(min(ys)-4,min(ys)+8):
        for ax in range(100,136):
            for nod in(-2,-1,0,1,2,3):
                n=0
                for (x,y),c in HD.items():
                    if y>17:continue
                    d=g.get((ax+x+round(nod*((22-y)/22-.15)),ay+y));n+=2 if d==c else 1 if d and M[d]==M[c] else 0
                if n>best[0]:best=(n,ax,ay,nod)
    return best
def faced(g,f):
    """his approved head over PixelLab's, where the two agree on the place"""
    from headfix import HD
    best=place(g)
    n,ax,ay,nod=best;HEADS[f]=best;o=dict(g)
    for (x,y),c in HD.items():
        q=(ax+x+round(nod*((22-y)/22-.15)),ay+y)
        if y<=17 or g.get(q,'k') in 'KkABCD':o[q]=c
    for q in g:                                    # crumbs of the old crown above and beside the new one
        if q[1]<ay+9 and ax-3<=q[0]<=ax+17 and q not in {(ax+x+round(nod*((22-y)/22-.15)),ay+y) for (x,y) in HD} and g[q] in 'abcdeghAB1':o.pop(q,None)
    return o
def clean(i,g):
    f,pl=SEQ[i];g=dict(g)
    if 'drive' in f:                               # white streaks and dust
        for q in list(g):
            if g[q] in CREAM and (q[0]>=152 and q not in SW or q[1]>=134 and q[0]>=136):del g[q]
    if pl:g.update(SW)
    if 'rise-1/1' in f or 'rise-1/2' in f:         # a stray teal hand beyond the sword
        for q in list(g):
            if q[0]>=158 and q not in SW and q[1]>95:del g[q]
    if f in TRAIL:
        (x0,y0),(x1,y1)=TRAIL[f];l=((x1-x0)**2+(y1-y0)**2)**.5
        for q in list(g):
            t=((q[0]-x0)*(x1-x0)+(q[1]-y0)*(y1-y0))/l;d=abs((q[0]-x0)*(y1-y0)-(q[1]-y0)*(x1-x0))/l
            if q[0]>x0+4 and (d>7 or t>l+3 or (d>4.5 and t>l-14)) and not(q[0]<156 and g[q] not in TEAL):del g[q]
    if f in FACE:g=faced(g,f)
    if 'rise-1' in f or 'peak' in f:                 # the white of the fire in his ribs came back as bone white
        ay=place(g)[2]+22;st=[q for q in g if g[q] in 'tu' and 112<=q[0]<=138 and ay<=q[1]<=ay+11]
        seen=set()
        while st:
            x,y=st.pop()
            for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if g.get(q) in('A','B','1') and q not in seen and ay-1<=q[1]<=ay+8 and 112<=q[0]<=138:seen.add(q);st.append(q);g[q]='o' if g[q]=='A' else 't'
    ps=parts(g);big=max(ps,key=len)
    for p in ps:
        if p is not big:
            for q in p:del g[q]
    return g
def frames():
    o=[]
    for i,(f,pl) in enumerate(SEQ):
        g,_=load(f) if f.startswith('in/') else snap(f)
        o.append(clean(i,g))
    return o
MS=2400;HIT=13
CRK=dict(at=(94,112),reach=84,seed=229)
#      front fire heat power
FX={4:(.18,.35,1,.35),5:(.36,.5,1,.5),6:(.58,.6,1,.6),7:(.8,.65,1,.7),8:(1,.7,1,.7),9:(1,.8,1,.8),10:(1,.9,1,.9),11:(1,1.0,1,1.05),12:(1,1.15,1,1.25),13:(1,1.3,1,1.45),14:(1,1.2,1,1.35),
    15:(1,.65,.9,.8),16:(1,.3,.62,.4),17:(1,0,.3,0)}
SX,SY=72,34                                        # canvas -> the still's own coordinates, which spell.py speaks
def lit(g,i,CR):
    from spell import edge_light
    from headfix import HD
    if i not in FX or not FX[i][3]:return g
    n,ax,ay,nod=place(g);sk={(ax+x+round(nod*((22-y)/22-.15))-SX,ay+y-SY) for x,y in HD}|{(x-SX,y-SY) for x,y in SW}
    h=edge_light({(x-SX,y-SY):c for (x,y),c in g.items()},CR,FX[i][3],FX[i][0],sk)
    return {(x+SX,y+SY):c for (x,y),c in h.items()}
def im(g,dx=0,dy=0):
    i=Image.new('RGBA',(W,H),(0,0,0,0))
    for (x,y),c in g.items():
        if 0<=x+dx<W and 0<=y+dy<H:i.putpixel((x+dx,y+dy),C[c]+(255,))
        else:print('OFF CANVAS',x+dx,y+dy)
    return i
def road(z=None):
    b=Image.new('RGBA',(W,H),(104,122,72,255))
    for y in range(SY+88,SY+137):
        for x in range(W):b.putpixel((x,y),(150,128,94,255) if (x*13+y*29)%37 else (134,112,82,255))
    return b
if __name__=='__main__':
    from spell import Cracks,ground_fire
    T=Path('/tmp/claude-0/s/094133301992/scratchpad/kingA');out=Path(__file__).resolve().parents[1]
    CR=Cracks(**CRK);gs=frames();fig=[im(lit(g,i,CR)) for i,g in enumerate(gs)];un=[];ov=[]
    for i in range(len(gs)):
        u,o={},{}
        if i in FX:u,o=ground_fire(CR,i,*FX[i][:3],clear=(24,78))
        un.append(im(u,SX,SY));ov.append(im(o,SX,SY))
    for d in('south-east','fx-script','south-east-unlit'):
        (out/d).mkdir(exist_ok=True)
        for f in(out/d).glob('*.png'):f.unlink()
    for i in range(len(gs)):
        fig[i].save(out/f'south-east/frame_{i:03}.png');im(gs[i]).save(out/f'south-east-unlit/frame_{i:03}.png');un[i].save(out/f'fx-script/under_{i:03}.png');ov[i].save(out/f'fx-script/over_{i:03}.png')
    fx=out/'fx' if (out/'fx/under_000.png').exists() else out/'fx-script'
    al=[]
    for i in range(len(gs)):
        q=Image.open(fx/f'under_{i:03}.png').convert('RGBA');q.alpha_composite(fig[i]);q.alpha_composite(Image.open(fx/f'over_{i:03}.png').convert('RGBA'));al.append(q)
    n=6;a=Image.new('RGBA',(W*n,H*-(-len(al)//n)),(120,120,110,255))
    for i,q in enumerate(al):a.alpha_composite(q,(i%n*W,i//n*H))
    a.resize((a.width*3,a.height*3),0).save(out/'strip.png')
    b=[Image.alpha_composite(road(),q) for q in al]
    du=[130,130,120]*6+[130]
    f3=[q.convert('RGB').resize((W*3,H*3),0) for q in b];f3[0].save(out/'loop.gif',save_all=True,append_images=f3[1:],duration=du[:len(b)],loop=0)
    # hand-posed | PixelLab, both on the same clock
    R=out.parent/'rise';h=[]
    for i in range(18):
        q=road()
        for p in('fx/under_%03d','south-east/frame_%03d','fx/over_%03d'):q.alpha_composite(Image.open(R/(p%i+'.png')).convert('RGBA'))
        h.append(q)
    c=[]
    for t in range(0,2400,60):
        q=Image.new('RGBA',(W*2+4,H),(20,20,24,255));q.paste(h[min(17,t*18//2400)],(0,0));q.paste(b[min(len(b)-1,t*len(b)//2400)],(W+4,0));c.append(q.convert('RGB').resize((q.width*2,q.height*2),0))
    c[0].save(out/'compare.gif',save_all=True,append_images=c[1:],duration=60,loop=0)
    K=[(3,'1-raised'),(4,'2-driven-in'),(8,'3-kneel-bowed'),(11,'4-rising-hand'),(13,'5-peak'),(15,'6-grip-again'),(16,'7-pull-free')];(out/'keys').mkdir(exist_ok=True)
    a=Image.new('RGBA',(W*8,H),(120,120,110,255));a.alpha_composite(im(gs[0]),(0,0))
    for j,(i,nm) in enumerate(K):q=im(gs[i]);q.save(out/f'keys/{nm}.png');a.alpha_composite(q,(W*(j+1),0))
    a.resize((a.width*3,a.height*3),0).save(out/'keys-3x.png')
    json.dump(dict(frames=len(gs),ms=MS,hit=HIT,ox=SX+46,oy=SY+114,canvas=[W,H],fx='fx/ (PixelLab) or fx-script/: under_NNN under the crowd, over_NNN over him; same canvas and anchor',note='south-east-unlit = without the teal edge light'),open(out/'anchor.json','w'),indent=1)
    for i,q in enumerate(b):q.save(T/f'f{i:02}.png')
