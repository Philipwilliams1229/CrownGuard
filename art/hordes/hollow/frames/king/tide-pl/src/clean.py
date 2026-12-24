"""Cleaning only: PixelLab's frames snapped to king-3's own colours, no soft pixels, no loose specks; his own head (crown + skull) copied back."""
import sys,math
from pathlib import Path
import numpy as np
from PIL import Image
sys.dont_write_bytecode=True
from pal import C,L
H=Path(__file__).resolve().parent;KING=H.parents[1]
OX,OY=34,72;W,Hh=200,192                            # still pixel (x, y) stands at (x+OX, y+OY); his soles on row 185
def lab(a):
    a=np.asarray(a,float)/255;a=np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92)
    x=a@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/np.array([.9505,1,1.089])
    f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
KS=[k for k in C if k not in 'W'];PL=lab([C[k] for k in KS])
def snap(im):
    a=np.array(im.convert('RGBA'));d=lab(a[...,:3])[:,:,None]-PL;d[...,0]*=.8
    i=(d**2).sum(-1).argmin(-1);return {(x,y):KS[i[y,x]] for y,x in zip(*np.nonzero(a[...,3]>127))}
def nb8(q):return [(q[0]+a,q[1]+b) for a in(-1,0,1) for b in(-1,0,1) if a or b]
def loose(g,n=10):
    seen=set()
    for k in list(g):
        if k in seen:continue
        st=[k];c=[];seen.add(k)
        while st:
            a=st.pop();c.append(a)
            for q in nb8(a):
                if q in g and q not in seen:seen.add(q);st.append(q)
        if len(c)<n and not(len(c)>2 and all(g[a] in 'otuv' for a in c)):
            for a in c:g.pop(a)
    return g
def edge(g):                                       # a pale fringe pixel on the outline becomes ink; flame keeps its own edge
    o=dict(g)
    for (x,y),c in g.items():
        if c in 'otuvkKghbcde':continue
        if any(q not in g for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1))):o[x,y]='K'
    return o
_h=Image.open(KING/'parts/side-head.png').convert('RGBA')
HEAD={(x,y):L[_h.getpixel((x,y))[:3]] for x in range(_h.width) for y in range(_h.height) if _h.getpixel((x,y))[3]}
def img(g,w=W,h=Hh):
    i=Image.new('RGBA',(w,h),(0,0,0,0))
    for (x,y),c in g.items():
        if 0<=x<w and 0<=y<h:i.putpixel((x,y),C[c]+(255,))
    return i
def find(g,near,r=6):
    """where his head is in frame g: best fit of the approved head round `near`"""
    best=None;HL={q:lab(C[c]) for q,c in HEAD.items()}
    CL={k:lab(C[k]) for k in C}
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            e=0
            for (x,y),c in HEAD.items():
                k=g.get((x+near[0]+dx,y+near[1]+dy));e+=1500 if k is None else min(1500,((CL[k]-CL[c])**2).sum())
            e=e/len(HEAD)+.3*(abs(dx)+abs(dy))
            if best is None or e<best[0]:best=(e,near[0]+dx,near[1]+dy)
    return best
def head(g,at):
    for (x,y),c in HEAD.items():g[x+at[0],y+at[1]]=c
    return g
# the three keys: guide head shift (ch + head) from tide/src/tide.py
KEYS={'key1':('key1-try2',(-6+3,0+2)),'key2':('key2-try2',(14,13)),'key3':('key3-try1',(8,8))}
if __name__=='__main__':
    for n,(f,(dx,dy)) in KEYS.items():
        g=edge(loose(snap(Image.open(H/f'raw/{f}.png'))))
        b=find(g,(41+OX+dx,24+OY+dy),6);print(n,b);head(g,b[1:]);img(g).save(H/f'{n}.png')
        g=[y for x,y in g];print(' lowest',max(g)-185)
