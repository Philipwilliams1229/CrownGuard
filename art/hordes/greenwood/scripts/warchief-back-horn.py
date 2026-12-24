#!/usr/bin/env python3
"""REPLACED 2026-12-24 by PixelLab's own drawing (redo/warchief-horn-back/a, "have pixel lab do the drawing always"): do not run it over the game's frames.
The Warchief's horn from BEHIND (owner, 2026-12-24: "So close, just his horn is now different in the behind view"): the same gold trumpet as
in the side and front views, in step with them: hand off the pole, trumpet at the hip, up, blown away from us, down, pole again.
    python3 art/hordes/greenwood/scripts/warchief-back-horn.py      (after casts-build.py, whose own back view it replaces: frames/hobgoblin-big/horn/north)
raw/warchief-back-horn/: f0, f8 = the back view as it was (rest, blowing the old horn); e2, e3 = PixelLab's arm at his mouth and at his hip
(inpaint_image_pro_flash c7225c7f, edit_image_pro_flash cf785e31); u2, u3 = the lift between (animate_image_pixminimax 7f4b32ae).
The trumpet at hip and mouth is laid on by trumpet.py; body, kilt and sword stay the rest frame's or the old blowing frame's own."""
import glob, os
import numpy as np
from PIL import Image
import trumpet
os.chdir(os.path.dirname(os.path.abspath(__file__)) + "/..")
E = lambda n: np.asarray(Image.open(f"raw/warchief-back-horn/{n}.png").convert("RGBA")).copy()
F = {0: E("f0"), 8: E("f8")}
H,W=F[0].shape[:2];Y,X=np.mgrid[:H,:W]
B=np.where(((F[0][...,3]>0)&(((Y<67)&(X<53)|(Y<62)&(X<57))|(Y>=67)&(X<49)|(Y>=129)&(X<52)))[...,None],F[0],0)
for y in range(95,105):B[y]=0;B[y,45:49]=F[0][93,45:49]
def comps(m):
    seen=np.zeros_like(m);C=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]:continue
        q=[(y,x)];seen[y,x]=True
        for a,b in q:
            for p in(-1,0,1):
                for r in(-1,0,1):
                    u,v=a+p,b+r
                    if 0<=u<H and 0<=v<W and m[u,v] and not seen[u,v]:seen[u,v]=True;q.append((u,v))
        C.append(q)
    return C
def body(k):
    a=F[k].copy();a[(a==B).all(-1)&(X<53)]=0
    for c in comps(a[...,3]>0):
        if len(c)<60:
            for p in c:a[p]=0
    return a
def gold(a):
    r,g,b=[a[...,i].astype(int) for i in range(3)];return (a[...,3]>0)&((r-b>110)&(r>165)&(g>90)&(r-g<110)&(r-g>34)|(r>225)&(g>215))
def over(u,o):
    r=Image.fromarray(u);r.alpha_composite(Image.fromarray(o));return np.asarray(r).copy()
def armpatch():      # e2's raised forearm and fist, without its horn
    a=E("e2");p=np.zeros_like(a);m=((X>=50)&(X<=59)&(Y>=66)&(Y<77)|(X>=46)&(X<=58)&(Y>=77)&(Y<84));p[m]=a[m]
    g=gold(p);p[g&(Y<77)&(X<52)]=(17,15,20,255)
    ink=lambda pts,c:[p.__setitem__((y,x),c+(255,)) for x,y in pts if p[y,x,3]]
    ink([(x,y) for y in(69,72) for x in(51,52,53,54)],(70,58,22))
    return p
def raised(k,dx=0,dy=0,deg=172,nx=51,ny=71):
    e=E("e2") if k==8 else body(k).copy()
    c=e.copy();c[(X<50)&(Y<77)]=0;c[(X>=50)&(X<70)&(Y<77)]=0
    # the helm's far horn, hidden behind the old one: the near one's mirror image
    s=E("e2");h=np.zeros_like(c)
    for y in range(63,78):
        for x in range(84,92):h[y,155-x]=s[y,x]
    h[(Y>=72)&(X>70)]=0
    c=over(h,c);trumpet.draw(c,nx+dx,ny+dy,deg,17);return over(c,armpatch())
def hip():
    e=body(0);e[(Y<62)]=0;q=E("e3");z=(X<62)&(Y>=84)&(Y<118)|(X<53)&(Y<142);e[z]=q[z];arm=e.copy();arm[(X<54)&(Y>=118)&~((X>=53)&(Y>=121))]=0;arm[(X<51)&(Y<104)&(Y>=99)&(X<50)]=0;arm[(X>=50)&(X<54)&(Y>=113)&(Y<119)&gold(arm)]=0
    for y in(104,105,106):
        for x in(45,46,47):
            if arm[y,x,3]:arm[y,x]=(115,64,47,255) if x>45 else (17,15,20,255)
    arm[gold(arm)&(X<62)&(Y>=100)&~((X>=49)&(Y<107))]=0;f=arm.copy();f[~((X<53)&(Y<120))]=0;f[(X<45)&(Y>=117)|(X>=51)&(Y>=113)]=0;rest=arm.copy();rest[(X<53)&(Y<120)&(X<53)]=0
    z=(Y>=118)&(X<62);rest[z]=body(0)[z]
    trumpet.draw(rest,47.5,117,270,17);return over(rest,f)
pal=np.unique(np.concatenate([a[a[...,3]>0][:,:3] for a in (np.asarray(Image.open(f)) for f in glob.glob("frames/hobgoblin-big/walk/*/*.png")+glob.glob("frames/hobgoblin-big/attack/*/*.png")+glob.glob('raw/warchief-back-horn/f0.png')+glob.glob("frames/hobgoblin-big/horn/s*/*.png"))]),axis=0).astype(int)
def hard(a):
    a=a.copy();a[...,3]=np.where(a[...,3]>=128,255,0);a[a[...,3]==0]=0
    m=a[...,3]>0;c=a[m][:,:3].astype(int);a[m,:3]=pal[np.abs(c[:,None]-pal[None]).sum(-1).argmin(1)]
    for q in comps(a[...,3]>0):
        if len(q)<60:
            for p in q:a[p]=0
    return a
b0=body(0);b0[(Y<62)]=0
K8=hard(raised(8));K2=hard(hip())
low=lambda a:np.where((Y>106)[...,None],a,np.where((Y==0)[...,None],0,np.roll(a,1,0))).astype(np.uint8)
def rel():   # his hand has let go of the pole and hangs empty
    e=E("e3");r=b0.copy();z=(X<62)&(Y>=84)&(Y<118)|(X<53)&(Y<142);r[z]=e[z];r[(X<54)&(Y>=118)]=0;r[(X>=53)&(X<62)&(Y>=118)]=b0[(X>=53)&(X<62)&(Y>=118)]
    r[(X<50)&(Y>=99)&(Y<104)]=0;r[gold(r)&(X<54)&(Y>=99)&~((X>=49)&(Y<107))]=0;r[(X<45)&(Y>=117)|(X>=51)&(X<54)&(Y>=113)]=0;z=(Y>=118)&(X<62);r[z]=b0[z];return hard(r)
def u(i):
    a=hard(E("u%d"%i));m=(X>=66)&(Y>=100) if i>2 else (X>=62);a[m]=b0[m];return a
U2,U3=u(2),u(3);R1=rel();K6=hard(low(raised(8,deg=183)))
P7=low(K8)
seq=[None,R1,K2,K2,U2,U3,K6,K8,P7,K8,P7,K8,K6,U3,U2,R1,None]
Bn=Image.fromarray(B)
out=[]
for i,a in enumerate(seq):
    if a is None:out.append(Image.fromarray(F[0]));continue
    im=Bn.copy();im.alpha_composite(Image.fromarray(a));im=Image.fromarray(np.asarray(im));out.append(im)
for i, im in enumerate(out): im.save(f"frames/hobgoblin-big/horn/north/frame_{i:03d}.png")
