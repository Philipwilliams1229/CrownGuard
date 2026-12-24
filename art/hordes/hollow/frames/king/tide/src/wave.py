"""The wave of GRAVE TIDE: a rolling breaker of teal fire with skulls in it, travelling right. ROUGH: only k=0 is judged;
frame(k) turns the streaks round the curl once in 8 frames. python3 wave.py <out folder>"""
import sys,math
from rig import *
W,Hh=64,38;N=8
SK=['...KKKKKK...',
    '..KBAAAAAK..',
    '.KCBAAAAAAK.',
    '.KCBAAAAAAK.',
    '.KCBAAAAAAK.',
    '.KDBBAAABAK.',
    '.KDKKKBKKKK.',
    '.KDKtoAKtoK.',
    '.KDKKuAKKuK.',
    '.KKCBAKABBK.',
    '..KKCBAAAK..',
    '..KCKAKAKK..',
    '..KDKAKAKK..',
    '...KCBBBK...',
    '....KKKK....']                       # his own face in small, without the crown
SKULL={(x,y):c for y,r in enumerate(SK) for x,c in enumerate(r) if c!='.'}
def spline(P,m=10):
    o=[];n=len(P)
    for i in range(n):
        a,b,c,d=P[i-1],P[i],P[(i+1)%n],P[(i+2)%n]
        for j in range(m):
            t=j/m;o.append(tuple(.5*(2*b[z]+(c[z]-a[z])*t+(2*a[z]-5*b[z]+4*c[z]-d[z])*t*t+(3*b[z]-a[z]-3*c[z]+d[z])*t**3) for z in(0,1)))
    return o
# the breaker's outline: long back, crest thrown forward, its lip curling down over a hollow, foot running out ahead
BODY=[(1,37),(2,33),(12,30),(20,23),(29,15),(39,9),(49,7),(57,11),(61,18),(60,23),(58,20),(54,17),(51,19),(50,25),(53,31),(62,35),(62,37),(32,38)]
# torn tongues off its back: root, control, tip, half width
TONG=[((14,31),(9,25),(2,26),3),((22,25),(15,18),(7,17),3.6),((31,17),(24,9),(13,9),4),((40,12),(34,3),(23,2),4),((49,10),(45,2),(36,0),3.2),((55,33),(59,30),(63,31),2)]
CUR=(53,21)                                # what it all turns round
def body():
    s=set();p=spline(BODY)
    for y in range(Hh):
        for x in range(W):
            if poly(p,x+.01,y+.01):s.add((x,y))
    for a,b,c,w in TONG:
        for i in range(81):
            t=i/80;x=a[0]*(1-t)**2+2*b[0]*t*(1-t)+c[0]*t*t;y=a[1]*(1-t)**2+2*b[1]*t*(1-t)+c[1]*t*t;r=w*(1-t)**.75
            for u in range(-5,6):
                for v in range(-5,6):
                    q=(round(x)+u,round(y)+v)
                    if math.hypot(q[0]-x,q[1]-y)<=r and 0<=q[0]<W and 0<=q[1]<Hh:s.add(q)
    return s
def depth(s):
    d={};cur=set(s);n=0
    while cur:
        e={q for q in cur if any((q[0]+a,q[1]+b) not in cur and q[1]+b<Hh for a,b in((1,0),(-1,0),(0,1),(0,-1)))} or set(cur)
        for q in e:d[q]=n
        cur-=e;n+=1
    return d
def frame(k=0):
    s=body();d=depth(s);n=noise(5);g={}
    for (x,y),e in d.items():
        r=math.hypot(x-CUR[0],(y-CUR[1])*1.25);th=math.atan2(y-CUR[1],x-CUR[0])+math.pi   # 0 = straight left, grows over the top
        u=th*4/math.pi+k                                      # 8 cells round, a cell a frame
        v=.65*n(r/3.3,(u%8))+.35*n(r/1.5+50,(u*2)%16)
        h=(37-y)/34
        z=v+.10*min(e,3)-.20-.06*h-(.22 if y>22 else 0)
        g[x,y]='v' if e==0 else 'X' if z<.15 and e>1 else 'v' if z<.26 else 'u' if z<.56 else 't' if z<.82 else 'o'
    for x,y,a in SKULLS:g.update(stamp(SKULL,(6,7),a,(x,y)))
    for x0,w,h in LAP:                                        # low licks lapping over their chins
        for i in range(-w,w+1):
            hh=h*(1-abs(i)/w)**.7+n(x0+i,k)*2
            for j in range(int(hh)):
                q=(x0+i-round((j/h)**1.6*7),37-j)
                if q in s:g[q]='v' if j>=hh-1.2 or abs(i)==w-1 and j>1 else 'u' if j>hh*.62 or abs(i)>w*.6 else 't' if j>hh*.25 or abs(i)>1 else 'o' if w>5 else 't'
    for _ in range(2):                                        # no single pixels of another tone
        o=dict(g)
        for (x,y),c in o.items():
            if c in 'otuvX' and y<37:
                m=[o.get((x+a,y+b)) for a,b in((1,0),(-1,0),(0,1),(0,-1))]
                if c not in m:
                    m=[q for q in m if q and q in 'tuv']
                    if len(m)>2 and not any(q in 'Kk' for q in [o.get((x+a,y+b),'.') for a in(-1,0,1) for b in(-1,0,1)]):g[x,y]=max(sorted(set(m)),key=m.count)
    return g
SKULLS=[(14,27,-36),(28,23,-20),(43,18,8)]
LAP=[(4,4,7),(21,7,13),(12,5,8),(37,8,16),(30,4,8),(51,6,10),(45,4,7),(58,4,5)]
def im(g):
    i=Image.new('RGBA',(W,Hh),(0,0,0,0))
    for (x,y),c in g.items():
        if 0<=x<W and 0<=y<Hh:i.putpixel((x,y),C[c]+(255,))
    return i
if __name__=='__main__':
    q=im(frame());q.save(H.parent/'wave/key.png');print(q.getbbox())
    a=Image.new('RGBA',(W*9,Hh*6),(110,125,80,255))
    a.alpha_composite(q.resize((W*6,Hh*6),0));a.alpha_composite(q.resize((W*2,Hh*2),0),(W*6,0));a.alpha_composite(q,(W*8,0))
    a.save(sys.argv[1]+'/wave.png')
