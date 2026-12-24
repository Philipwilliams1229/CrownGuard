"""The tithe: five souls, each PixelLab's drawing (raw/soul-mid, raw/soul-small: 8-frame loops, raw/soul-tiny came out as a smudge, so the last size is the small one's core), flown by this script along curved
paths from the right into his fist and then his ribs. No line joins them; the tail is the trail. A soul nearing the fist changes to the next smaller
DRAWING (never scaled) and its tail is leaned to its path by sliding whole columns, so the face stays as drawn. Threads: wisps-threads.py.
frame(i, heart) -> {(x, y): letter} on PixelLab's 168 x 128 canvas."""
import math;from pathlib import Path
from pal import *
RAW=Path(__file__).resolve().parent/'raw'
import numpy as np
T='otuvK'
def soul(f,drop=0):
    im=Image.open(RAW/f).convert('RGBA');g={}
    for y in range(im.height):
        for x in range(im.width):
            p=im.getpixel((x,y))
            if p[3]>127:g[x,y]=min(T,key=lambda k:sum((a-b)**2 for a,b in zip(C[k],p[:3])))
    x0=min(x for x,y in g);ys=[y for x,y in g if x<x0+8]
    cy=(min(ys)+max(ys))//2
    o={(x-x0,y-cy):c for (x,y),c in g.items()}
    return {q:('v' if c=='K' and q[0]>9 else c) for q,c in o.items()}      # (0, 0) = the front of the head
def wail(G,mid):
    """the grin PixelLab gave them becomes a wail: sockets two pixels deep, the mouth short. Nothing else is touched"""
    e=sorted(q for q,c in G.items() if c=='K' and q[1]<2 and q[0]<6)[:2]
    for x,y in e:G[x,y+1]='K' if mid else 'v'
    for x,y in sorted(q for q,c in G.items() if c=='K' and q[1]>e[0][1]+1)[:1]:G[x,y]='v'
    return G
MID=[wail(soul(f'soul-mid/{k}.png'),1) for k in range(8)];SMALL=[wail(soul(f'soul-small/{k}.png'),0) for k in range(8)]
TINY={(x-1,y):('o' if c=='K' or c=='v' and x<5 else c) for (x,y),c in SMALL[4].items() if 1<=x<=9 and -2<=y<=2 and not(abs(y)==2 and x<4) and not(y and x==1)}   # squeezed: the small one's own heart
FIST={6:(126,63),7:(126,63),8:(127,64),9:(122,65),10:(98,68),11:(78,69),12:(82,66),13:(84,63)}
X1=206
# (start y, bulge, size, loop offset, {frame: how far along: 1 = the fist, 2 = his ribs})
ST=[(34,-10,2,0,{6:.10,7:.50,8:.97,9:1.45,10:1.9}),
    (92,12,2,3,{7:.16,8:.58,9:.97,10:1.5}),
    (60,-6,1,5,{7:.05,8:.34,9:.72,10:1.0,11:1.6}),
    (16,-8,2,6,{8:.06,9:.40,10:.74,11:1.05}),
    (82,10,1,2,{9:.16,10:.50,11:.82,12:1.3})]
SLOPE=(-.6,-.3,0,.3,.6)
def way(y0,b,i,h):
    f=FIST[i]
    def p(s):
        if s<=1:return X1+(f[0]-X1)*s,f[1]+(y0-f[1])*(1-s)**1.25+b*math.sin(math.pi*s)
        u=min(1,s-1);return f[0]+(h[0]+2-f[0])*u,f[1]+(h[1]-f[1])*u
    return p
def frame(i,h):
    o={}
    for y0,b,z,k,when in ST:
        if i not in when:continue
        s=when[i];p=way(y0,b,i,h);x,y=p(s);x2,y2=p(max(0,s-.12))
        G=TINY if s>1.1 else SMALL[(i+k)%8] if s>.8 or z<2 else MID[(i*2+k)%8]
        if s>.8 and z<2 and s<=1.1:G=SMALL[(i+k)%8]
        m=(y2-y)/max(1,x2-x) if s<=1 else 0;m=min(SLOPE,key=lambda v:abs(v-m))
        for (a,c),l in G.items():o[round(x)+a,round(y)+c+round(m*max(0,a-6))]=l
    return o
