#!/usr/bin/env python3
"""walkcast-bonesetter.py <raw mend dir>: the Bonesetter's stitch from the front and the back, and the stitch while walking.
<raw mend dir> holds PixelLab's own south/ and north/ frames of animation group 2f61907c (character ZIP, animations/mend).
Writes frames/bonesetter/mend/{south,north} (13 frames: the side stitch's timing, taut at 9), mendWalk/{south-east,south,north}
and eyes.json. mendWalk = the cast's upper body, yoke, skulls and needle over the approved walk's robe and feet.
Never writes mend/south-east or walk."""
import sys,os,json,shutil
from PIL import Image
RAW=sys.argv[1]
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','frames','bonesetter')
W=H=76
def hx(s): return tuple(int(s[i:i+2],16) for i in(0,2,4))
ROBE={hx(c) for c in '39444a 4a5557 4f5e4d 2e3840 435046 626773 432d4f 53375c 2d213c 5e4069'.split()}
EYE=hx('1c656b')+(255,); INK=hx('0e142a')+(255,); T1=hx('1bf2ca')+(255,); T2=hx('a8f2e5')+(255,)
def load(p):
    im=Image.open(p).convert('RGBA'); return {(x,y):im.getpixel((x,y)) for x in range(W) for y in range(H) if im.getpixel((x,y))[3]}
def save(px,p):
    im=Image.new('RGBA',(W,H)); [im.putpixel(k,v) for k,v in px.items() if 0<=k[0]<W and 0<=k[1]<H]; im.save(p)
def dark(p): return max(p[:3])<43
def teal(p): return p[1]>p[0]*1.25 and p[2]>p[0]*1.2 and p[1]>95
N4=((1,0),(-1,0),(0,1),(0,-1)); N8=N4+((1,1),(1,-1),(-1,1),(-1,-1))
def comps(keys,nb):
    keys=set(keys); out=[]
    while keys:
        s=[keys.pop()]; c=set(s)
        while s:
            x,y=s.pop()
            for a,b in nb:
                q=(x+a,y+b)
                if q in keys: keys.discard(q); c.add(q); s.append(q)
        out.append(c)
    return out
def robe(px,y0,box,feet,big=14):
    """the robe below row y0 inside box (x0,x1), with its outline, plus the feet box [x0,x1,y0]"""
    r=set()
    for c in comps([k for k,p in px.items() if k[1]>=y0 and box[0]<=k[0]<=box[1] and p[:3] in ROBE],N4):
        if len(c)>=big: r|=c
    out=set(r)
    for x,y in r:
        for a,b in N8:
            q=(x+a,y+b)
            if q in px and dark(px[q]) and q[1]>=y0: out.add(q)
    for x,y in px:
        if feet[0]<=x<=feet[1] and y>=feet[2]: out.add((x,y))
    # what the outline encloses (folds)
    for y in range(y0,feet[2]):
        xs=[x for x,yy in r if yy==y]
        if xs:
            for x in range(min(xs),max(xs)+1):
                if (x,y) in px and dark(px[(x,y)]): out.add((x,y))
    return out
def crumbs(px,n=4):
    for c in comps(px,N8):
        if len(c)<n: [px.pop(k) for k in c]
    return px
def shift(px,dx,dy): return {(x+dx,y+dy):p for (x,y),p in px.items()}
def threadto(px,col,y,far=5):
    """a taut thread keeps its foot on the road whatever the body's bob"""
    ys=[b for (a,b),p in px.items() if a==col and teal(p)]
    if not ys: return
    m=max(ys)
    for b in range(y+1,m+1): px.pop((col,b),None)
    for b in range(m+1,y+1): px[(col,b)]=px[(col,m)]

# ---------------------------------------------------------------- the standing stitch, front and back
def south(n):
    p=load(f'{RAW}/south/frame_{n:03d}.png')
    for k in list(p):
        if 28<=k[0]<=46 and 20<=k[1]<=36 and teal(p[k]): p[k]=EYE
    return p
def north(n): return load(f'{RAW}/north/frame_{n:03d}.png')
def cut(p,y): 
    for k in [k for k in p if k[1]>y and teal(p[k])]: p.pop(k)
    return p
S0=south(0)
rise=south(1)
for k in [k for k in rise if teal(rise[k]) and k[0]>46]: rise.pop(k)
for y in range(36,64): rise[(59,y)]=T1 if y>52 or y<39 else T2
rest=south(12)
for k in [k for k in rest if teal(rest[k]) and k[0]>46]: rest.pop(k)
for k,p in S0.items():
    if teal(p) and k[0]>46: rest[k]=p
SOUTH=[S0]+[cut(south(i),63) for i in(1,2,3,4,5,5,6)]+[rise,cut(south(9),63),cut(south(10),63),cut(south(11),50),rest]
def up4(p):
    """the needle beside his hem reached 5 px below his feet: four rows out of its shank"""
    nd={k:v for k,v in p.items() if k[1]>=54 and 24<=k[0]<=29 and (k[1]>=62 or k[0]>=26) and not (k[0]>=28 and k[1]<62 and v[:3] in ROBE and (k[0]+1,k[1]) in p and (k[0]+2,k[1]) in p)}
    q={k:v for k,v in p.items() if k not in nd}
    for (x,y),v in nd.items():
        if y>=58 and (x,y-4) not in q: q[(x,y-4)]=v
        elif y<54: q[(x,y)]=v
    return q
NORTH=[cut(north(0),64),north(1),cut(north(2),64)]+[up4(north(i)) for i in(3,3,4,5,5)]+[cut(north(i),64) for i in(6,7,9,10,12)]
def weld(p,keys,col):
    """one needle, one thread: close the 1-2 px gaps PixelLab left in the shank and in the thread"""
    for _ in range(4):
        cs=sorted((c for c in comps(keys(p),N8) if len(c)>4 or col==T1),key=len)
        if len(cs)<2: return p
        a,b=min(((a,b) for a in cs[0] for c in cs[1:] for b in c),key=lambda t:max(abs(t[0][0]-t[1][0]),abs(t[0][1]-t[1][1]))*10+abs(t[0][0]-t[1][0])+abs(t[0][1]-t[1][1]))
        n=max(abs(a[0]-b[0]),abs(a[1]-b[1]))
        if n>2: return p
        for i in range(1,n): p.setdefault((round(a[0]+(b[0]-a[0])*i/n),round(a[1]+(b[1]-a[1])*i/n)),col)
    return p
def thread(p): return [k for k,v in p.items() if teal(v) and not (28<=k[0]<=46 and 20<=k[1]<=36)]
for L in(SOUTH,NORTH):
    for i,p in enumerate(L): L[i]=weld(weld(crumbs(dict(p),2),thread,T1),lambda q:[k for k,v in q.items() if not teal(v)],hx('4a5557')+(255,))
for d,fr in(('south',SOUTH),('north',NORTH)):
    os.makedirs(f'{F}/mend/{d}',exist_ok=True)
    for i,p in enumerate(fr): save(crumbs(dict(p),2),f'{F}/mend/{d}/frame_{i:03d}.png')

# ---------------------------------------------------------------- the stitch while walking
def walk(d,n): return load(f'{F}/walk/{d}/frame_{n:03d}.png')
def lower(d,n,y0,box,feet):
    w=walk(d,n); m=robe(w,y0,box,feet)
    for _ in range(3):  # pin-holes: odd-coloured pixels inside the cloth
        m|={k for k in w if k not in m and k[1]>=y0 and sum((k[0]+a,k[1]+b) in m for a,b in N8)>=6}
    return crumbs({k:w[k] for k in m})
def sink(lo,n):
    """he stoops: the cloth comes down n rows over his feet, which stay on the road"""
    if not n: return lo
    cloth=set()
    for c in comps([k for k,v in lo.items() if v[:3] in ROBE and k[1]<60],N4):
        if min(y for x,y in c)<54: cloth|=c
    foot={k for k,v in lo.items() if k not in cloth and not dark(v) and k[1]>=56 or k[1]>=60}
    for x,y in list(foot):
        for a,b in N8:
            q=(x+a,y+b)
            if q in lo and dark(lo[q]) and q[1]>=57: foot.add(q)
    out={k:lo[k] for k in foot}
    for (x,y),v in lo.items():
        if (x,y) in cloth or (x,y) not in foot: out[(x,y+n)]=v
    return out
def upper(p,y0,box,feet):
    m=robe(p,y0,box,feet); return crumbs({k:v for k,v in p.items() if k not in m})
def put(d,frames):
    o=f'{F}/mendWalk/{d}'; shutil.rmtree(o,ignore_errors=True); os.makedirs(o)
    for i,p in enumerate(frames): save(p,f'{o}/frame_{i:03d}.png')
eyes={}
def teals(p,b): return sorted([x,y] for (x,y),v in p.items() if b[0]<=x<=b[2] and b[1]<=y<=b[3] and (teal(v) or v[:3] in(hx('1c656b'),hx('399181'),hx('619ba1'),hx('52b7af'))))

# side: 12 frames, the walk's whole stride from its longest step; the cast is the approved side stitch
SDY=[0,0,1,1,1,0,0,0,1,1,1,0]; SDX=[0,0,0,0,1,1,1,1,1,1,0,0]
FX=[29,29,29,25,25,28,30,30,31,31,31,30]
CAST=[0,1,2,3,5,6,7,8,9,10,11,12]
CUT=[39,39,41,42,42,42,42,42,40,39,39,39,39]
SIDE=[]
for i in range(12):
    w=(i+2)%12; c=CAST[i]
    lo=lower('south-east',w,37,(26,50),(FX[w],54,56))
    # the walk's own hand on the hip comes off, the robe closes over it
    ww=walk('south-east',w)
    for y in range(37,45):
        xs=sorted(x for x,yy in lo if yy==y and lo[(x,yy)][:3] in ROBE)
        if not xs: continue
        for x in range(30,38):
            if (x,y) in ww and ((x,y) not in lo or dark(lo[(x,y)])) and x>=31:
                lo[(x,y)]=hx('4a5557' if x>32 else '39444a')+(255,)
        l=min(x for x,yy in lo if yy==y); lo[(l,y)]=INK
    m=load(f'{F}/mend/south-east/frame_{c:03d}.png')
    up=shift(upper(m,CUT[c],(29,47),(31,46,58)),SDX[w],SDY[w])
    if 7<=c<=10:
        col=max({x for x,y in up if teal(up[(x,y)])},key=lambda x:sum(1 for y in range(76) if (x,y) in up and teal(up[(x,y)])))
        threadto(up,col,63)
    SIDE.append({k:v for k,v in {**lo,**up}.items() if k[1]<=63 or k in lo})
put('south-east',SIDE)

# front and back: 18 frames, each of the walk's 9 pictures held for two, so the legs keep the walk's own pictures and the arm stays smooth
BEAT=[0,1,1,2,3,4,5,5,6,7,7,8,9,9,10,11,11,12]  # taut (9) from 12/18
def two(d,first,DX,DY,start,cast,drop,cuts,box,feetc,feetw,ground,col):
    out=[]
    for i in range(18):
        w=(i//2+start)%9; c=BEAT[i]
        lo=sink(lower(d,first+w,37,(24,48),feetw),drop[c])
        up=shift(upper(cast[c],cuts[c],box,feetc),DX[w],DY[w])
        if c in(8,9,10): threadto(up,col[c]+DX[w],ground)
        out.append({**lo,**up})
    put(d,out); return out
FRONT=two('south',1,[0,-1,-1,-1,-1,0,0,0,0],[0,1,1,0,0,0,1,1,0],1,SOUTH,[0,0,1,1,1,1,1,1,0,0,0,0,0],[40,40,43,43,44,44,44,43,40,39,39,39,39],(24,46),(28,42,58),(26,46,57),63,{8:59,9:55,10:55})
two('north',0,[0,0,1,1,1,1,0,0,0],[0,0,0,-1,-1,0,0,-1,-1],1,NORTH,[0,0,2,2,2,2,2,2,1,0,0,0,0],[40,41,44,46,46,46,46,46,42,39,39,39,39],(26,50),(31,46,58),(28,48,57),64,{8:26,9:26,10:26})

# ---------------------------------------------------------------- eyes
def ey(name,frames,b): eyes[name]=[teals(p,b) for p in frames]
ey('walk/south-east',[walk('south-east',i) for i in range(13)],(36,20,47,36))
ey('walk/south',[walk('south',i) for i in range(13)],(30,21,43,33))
ey('attack/south-east',[load(f'{F}/attack/south-east/frame_{i:03d}.png') for i in range(13)],(36,20,47,40))
ey('mend/south-east',[load(f'{F}/mend/south-east/frame_{i:03d}.png') for i in range(13)],(36,20,51,36))
ey('mend/south',SOUTH,(28,20,46,36)); ey('mendWalk/south-east',SIDE,(36,20,51,37)); ey('mendWalk/south',FRONT,(27,20,47,37))
json.dump(eyes,open(f'{F}/eyes.json','w'))
for k,v in eyes.items(): print(k,v)
