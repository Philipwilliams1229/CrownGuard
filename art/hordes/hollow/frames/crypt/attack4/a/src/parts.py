"""The Warden cut into parts from ../../rest.png (rest coordinates), turned and placed on whole pixels only."""
import sys; sys.dont_write_bytecode=True
import math, pathlib
from collections import Counter
from PIL import Image
HERE=pathlib.Path(__file__).resolve().parent
REST=Image.open(HERE.parents[1]/'rest.png').convert('RGBA')
N=176
COLS=sorted([c for n,c in REST.getcolors() if c[3]],key=lambda c:sum(c[:3]))
CH='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
C={CH[i]:c for i,c in enumerate(COLS)}
INK=C['a']
P0=REST.load()
def inpoly(x,y,p):
    x+=.5;y+=.5;r=False;j=len(p)-1
    for i in range(len(p)):
        (a,b),(c,d)=p[i],p[j]
        if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a: r=not r
        j=i
    return r
def cut(poly):
    return {(x,y):P0[x,y] for y in range(N) for x in range(N) if P0[x,y][3] and inpoly(x,y,poly)}
def text(x0,y0,rows):
    return {(x0+i,y0+j):C[c] for j,r in enumerate(rows) for i,c in enumerate(r) if c not in '. '}
def epx(g,w,h):
    o={}
    G=lambda x,y:g.get((x,y))
    for y in range(-1,h+1):
        for x in range(-1,w+1):
            p=G(x,y);a,b,c,d=G(x,y-1),G(x+1,y),G(x-1,y),G(x,y+1)
            for k,v in (((0,0),a if c==a and c!=d and a!=b else p),((1,0),b if a==b and a!=c and b!=d else p),((0,1),c if d==c and d!=b and c!=a else p),((1,1),d if b==d and b!=a and d!=c else p)):
                if v: o[2*x+k[0],2*y+k[1]]=v
    return o
_c={}
def turn(name,part,piv,deg,to,ink=True):
    """part turned by deg about piv, piv landing on `to` (whole-pixel moves when deg is 0)"""
    if abs(deg)<4: 
        dx,dy=round(to[0]-piv[0]),round(to[1]-piv[1]); return {(x+dx,y+dy):c for (x,y),c in part.items()}
    deg=round(deg/3)*3
    if (name,deg) not in _c:
        xs=[p[0] for p in part];ys=[p[1] for p in part];x0,y0=min(xs),min(ys);w,h=max(xs)-x0+1,max(ys)-y0+1
        g={(x-x0,y-y0):c for (x,y),c in part.items()};s=1
        for _ in range(3): g=epx(g,w*s,h*s);s*=2
        px,py=round(piv[0]),round(piv[1]);t=math.radians(deg);cs,sn=math.cos(t),math.sin(t);r=int(math.hypot(w,h))+4;o={}
        for y in range(-r,r+1):
            for x in range(-r,r+1):
                v=Counter()
                for sy in(.1,.3,.5,.7,.9):
                    for sx in(.1,.3,.5,.7,.9):
                        a,b=x+sx-.5,y+sy-.5;u,q=a*cs+b*sn,-a*sn+b*cs
                        v[g.get((math.floor((u+px+.5-x0)*8),math.floor((q+py+.5-y0)*8)))]+=1
                if v[None]>12: continue
                del v[None]
                o[x,y]=v.most_common(1)[0][0]
        if ink:
            for (x,y) in [k for k in o if any((k[0]+i,k[1]+j) not in o for i,j in((1,0),(-1,0),(0,1),(0,-1)))]:
                if sum(o[x,y][:3])>70: o[x,y]=INK
        _c[name,deg]=o
    tx,ty=round(to[0]),round(to[1])
    return {(x+tx,y+ty):c for (x,y),c in _c[name,deg].items()}
def put(im,part,dx=0,dy=0):
    q=im.load()
    for (x,y),c in part.items():
        if 0<=x+dx<N and 0<=y+dy<N: q[x+dx,y+dy]=c
def tube(p0,p1,w0,w1,ramp='diqB',bands=(),lames=(),hi=.1,hot=None):
    """a plated limb: hard tones, ink edge, gold bands / dark lame lines at px along it"""
    o={};dx,dy=p1[0]-p0[0],p1[1]-p0[1];n=math.hypot(dx,dy) or 1;dx/=n;dy/=n;nx,ny=-dy,dx
    if nx*-.35+ny*-.93<0:nx,ny=-nx,-ny
    for y in range(int(min(p0[1],p1[1]))-9,int(max(p0[1],p1[1]))+10):
        for x in range(int(min(p0[0],p1[0]))-9,int(max(p0[0],p1[0]))+10):
            ax,ay=x-p0[0],y-p0[1];a=ax*dx+ay*dy;b=ax*nx+ay*ny;t=min(1,max(0,a/n));w=w0+(w1-w0)*t
            e=max(0,-a,a-n)
            r=math.hypot(b,e)
            if r>w+1: continue
            if r>w: o[x,y]=INK;continue
            v=b/w;k=3 if hi<v<.66 else 2 if v>-.35 else 1 if v>-.8 else 0
            c=hot if hot and .2<v<.5 else ramp[k]
            for f in lames:
                if abs(a-f)<.55:c='a'
            for f in bands:
                if abs(a-f)<.95:c='gpyF'[k]
            o[x,y]=C[c]
    return o
def bones(a,b,l0,l1,side):
    """the joint between a and b; side=+1 puts it to the left of a->b as seen on screen (y down)"""
    dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy);d1=min(d,l0+l1-.01);k=(l0*l0-l1*l1+d1*d1)/(2*d1);h=math.sqrt(max(0,l0*l0-k*k))
    ux,uy=dx/d,dy/d
    return (a[0]+ux*k-uy*h*side,a[1]+uy*k+ux*h*side)
def ang(a,b): return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
def wrap(d): return (d+180)%360-180
