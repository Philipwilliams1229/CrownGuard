"""PixelLab's frames -> the clip: king-3's colours, loose bits off, his own head copied back, the spell light and the wisps. python3 -B build.py"""
import sys,math,random,json;from pathlib import Path
sys.dont_write_bytecode=True
H=Path(__file__).resolve().parent;sys.path.insert(0,str(H))
import numpy as np
from pal import *
from spell import edge_light
import wisps
K=H.parents[2];K=H.parents[1]
STILL,_=load(K.parents[1]/'king/pick/king-3.png');HD0,_=load(K/'parts/side-head.png')
W,HH=244,136;PX,PY=4,4                    # PixelLab's 168 x 128 canvas sits at (4, 4); still + (22, 12) inside it
SX,SY=PX+22,PY+12;OX,OY=SX+46,SY+114
SEQ=['rest','back/11','back/9','lunge/2','lunge/4','lunge/6','lunge/7','reach-3','haul/2','pull/2','pull/3','haul-2','back/1','back/3','back/9','back/11','rest']
HIT=8;MS=2040
FLARE=[0,0,0,0,0,0,0,0,1,1,1,2,3,3,1,0,0]
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    x=c@np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]).T/np.array([.9505,1,1.089]);f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
    return np.stack([116*f[...,1]-16,1.6*500*(f[...,0]-f[...,1]),1.6*200*(f[...,1]-f[...,2])],-1)
KEYS=sorted(set(STILL.values()));PL=lab([C[k] for k in KEYS]);LB={k:lab(C[k]) for k in KEYS}
def snap(n):
    a=np.array(Image.open(H/f'raw/{n}.png').convert('RGBA'));m=a[...,3]>127
    i=np.argmin(((lab(a[...,:3])[...,None,:]-PL)**2).sum(-1),-1)
    g={(int(x),int(y)):KEYS[i[y,x]] for y,x in zip(*np.nonzero(m))}
    seen=set();keep=set()                                  # the biggest piece is him
    for q in g:
        if q in seen:continue
        st=[q];seen.add(q);co=[q]
        while st:
            x,y=st.pop()
            for u in(-1,0,1):
                for v in(-1,0,1):
                    r=(x+u,y+v)
                    if r in g and r not in seen:seen.add(r);st.append(r);co.append(r)
        if len(co)>len(keep):keep=set(co)
    g={k:c for k,c in g.items() if k in keep};o=dict(g)
    for (x,y),c in g.items():                              # lone specks
        nb=[g.get((x+u,y+v)) for u in(-1,0,1) for v in(-1,0,1) if u or v]
        if None in nb:
            e=[g.get(q) for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1))]
            if None in e and c in '12ABC' and sum(z is not None for z in nb)>3:o[x,y]='4' if c in '12' else c   # the cut-out's pale fringe
            continue
        d=[((LB[c]-LB[z])**2).sum() for z in nb]
        if min(d)>20**2:o[x,y]=max(sorted(set(nb)),key=nb.count)
    return despeck(o)
def find(g,cx,cy,r=4):
    best=None
    for dy in range(cy-r,cy+r+1):
        for dx in range(cx-r,cx+r+1):
            e=0
            for (x,y),c in HD0.items():
                z=g.get((x+dx,y+dy));e+=1500 if z is None else min(1500,((LB[c]-LB[z])**2).sum())
            if best is None or e<best[0]:best=(e,dx,dy)
    return best
def crown(g):                                             # first guess: the gold on top
    q=[(x,y) for (x,y),c in g.items() if c in 'abcd' and any(True for _ in(0,))];
    c0=[(x,y) for x,y in q if sum((x+u,y+v) in g and g[x+u,y+v] in 'abcd' for u in range(-4,5) for v in range(-3,4))>28]
    t=min(y for x,y in c0);xs=[x for x,y in c0 if y<t+6];return round(sum(xs)/len(xs))-7,t-4
def frame(n):
    if n=='rest':
        g={(x+22,y+12):c for (x,y),c in STILL.items()};return g,{(x+63,y+36) for x,y in HD0},(63,36)
    g=snap(n);e,dx,dy=find(g,*crown(g),r=6)
    for q in [q for q in g if dx<=q[0]<dx+15 and dy-3<=q[1]<dy+9 and (q[0]-dx,q[1]-dy) not in HD0]:g.pop(q)   # no second set of crown spikes
    for (x,y),c in HD0.items():g[x+dx,y+dy]=c
    print(n,'head',round(e/len(HD0)),dx,dy,'low',max(y for x,y in g))
    return g,{(x+dx,y+dy) for x,y in HD0},(dx,dy)
def heart(g,hd):
    q=[k for k,c in g.items() if c in 'otuv' and hd[0]-6<=k[0]<=hd[0]+17 and hd[1]+21<=k[1]<=hd[1]+35]
    return (round(sum(x for x,y in q)/len(q)),round(sum(y for x,y in q)/len(q))) if q else (hd[0]+9,hd[1]+27)
def flare(g,head,h,lv):
    if not lv:return g
    o=dict(g);near=lambda q,r:math.hypot(q[0]-h[0],(q[1]-h[1]-3)*.8)<=r
    for q in head:
        if g[q] in 'tv':
            o[q]='t'
            for d in ((-1,1) if lv>2 else (-1,) if lv>1 else ()):
                z=(q[0],q[1]+d)
                if z in head and g[z] in 'Kk':o[z]='u'
    up=[None,{'u':'t','v':'u'},{'u':'t','v':'t','t':'o','B':'t','A':'o','C':'u'},{'u':'t','v':'t','t':'o','B':'o','A':'o','C':'t','D':'u','1':'u'}][lv]
    for q,c in g.items():
        if q in head or not(h[0]-6<=q[0]<=h[0]+6 and h[1]-6<=q[1]<=h[1]+10):continue
        if c in up:o[q]=up[c]
    hot={q for q,c in o.items() if c in 'ot' and near(q,11)}
    for x,y in hot:
        for d in((1,0),(-1,0),(0,1),(0,-1)):
            z=(x+d[0],y+d[1])
            if z not in head and g.get(z) in('K','k'):o[z]='u' if lv>2 else 'v'
    class Src:arms=[[((h[0]+i,h[1]+8),0) for i in range(-3,4)]]
    if lv>1:
        zone={q:c for q,c in o.items() if abs(q[0]-h[0])<=22 and h[1]-22<=q[1]<=h[1]+16}
        L=edge_light(zone,Src,power=.55+.25*(lv-1),skip=head,ground=h[1]+17)
        for q,c in L.items():
            if c!=zone[q] and g.get(q) not in('o','t','u','v') and g.get((q[0],q[1]+1)) is not None:
                d=math.hypot(q[0]-h[0],q[1]-h[1]-2)
                if d<(11,15)[lv-2]:o[q]=c if d<8 else 'v' if c=='v' or d>11 else 'u'
    return o
def pic(g,off=(PX,PY)):
    i=Image.new('RGBA',(W,HH),(0,0,0,0))
    for (x,y),c in g.items():
        X,Y=x+off[0],y+off[1]
        if 0<=X<W and 0<=Y<HH:i.putpixel((X,Y),C[c]+(255,))
    return i
if __name__=='__main__':
    out=H.parent;fr=[];fx=[]
    (out/'south-east').mkdir(exist_ok=True);(out/'fx').mkdir(exist_ok=True)
    for d in('south-east','fx'):
        for f in(out/d).glob('*.png'):f.unlink()
    for i,n in enumerate(SEQ):
        g,head,hd=frame(n);h=heart(g,hd);g=flare(g,head,h,FLARE[i]);fr.append(pic(g))
        w=wisps.frame(i,h);print('   soul pixels on his head',len(set(w)&head));fx.append(pic(w));fr[-1].save(out/f'south-east/frame_{i:03}.png');fx[-1].save(out/f'fx/frame_{i:03}.png');print('   heart',h)
    json.dump(dict(frames=len(SEQ),ms=MS,hit=HIT,ox=OX,oy=OY,canvas=[W,HH],note='ox = midway between his feet at rest, oy = the row under his soles; fx/ = the wisps on the same canvas, drawn over him'),open(out/'anchor.json','w'),indent=1)
    both=[Image.alpha_composite(a,b) for a,b in zip(fr,fx)]
    def sheet(im,f,z,n,box=None):
        b=box or(0,0,W,HH);w,h=b[2]-b[0],b[3]-b[1];a=Image.new('RGBA',(w*n,h*-(-len(im)//n)),(120,120,110,255))
        for i,q in enumerate(im):a.alpha_composite(q.crop(b),(i%n*w,i//n*h))
        a.resize((a.width*z,a.height*z),0).save(f)
    sheet(both,out/'strip-3x.png',3,6);sheet([fr[i] for i in(0,3,7,8,11,13)],out/'keys-3x.png',3,3)
    S=Path(sys.argv[1]) if len(sys.argv)>1 else None
    if S:sheet(both,S/'one.png',1,6);sheet([both[i] for i in map(int,sys.argv[2].split(','))],S/'z.png',int(sys.argv[3]),int(sys.argv[4]),(0,0,244,136))
    def gif(ims,f,z=3):
        o=[]
        for q in ims:
            b=Image.new('RGBA',q.size,(110,125,80,255));b.alpha_composite(q);o.append(b.convert('RGB').resize((q.width*z,q.height*z),0))
        o[0].save(f,save_all=True,append_images=o[1:],duration=[120]*(len(o)-1)+[480],loop=0)
    gif(both,out/'loop.gif')
    sys.path.append(str(K/'tithe/src'))
    import tithe as T
    old=[T.toimg(dict(T.still) if p is None else T.pose3(p)) for p in T.F]
    pairs=[]
    for i,q in enumerate(both):
        a=Image.new('RGBA',(232+W,172),(0,0,0,0));a.alpha_composite(old[min(i,len(old)-1)],(0,0));a.alpha_composite(q,(232,144-OY));pairs.append(a)
    gif(pairs,out/'compare.gif',2)
