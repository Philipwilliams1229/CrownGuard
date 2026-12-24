#!/usr/bin/env python3
"""Make a foe crisp WITHOUT redrawing it (owner, 2026-12-24: "crispier like the other big foes", "I really love these animations
though so try to keep them intact"). The approved frames themselves: ONE small palette found over every clip together (so a patch keeps its
tone from frame to frame and view to view), more contrast, lone pixels joined to their neighbours, the edge a dark one-pixel ink.
Every frame's silhouette is untouched (checked). Glows (fire, smoke, eyes: strong colour the figure's materials do not wear) are kept as painted.

    python3 scripts/crisp-frames.py game=art/hordes/rime/game/huscarl.json out=<dir> [k=16] [boost=1.25] [glow=red|green|blue|none] [share=<other game json>] [ink=40]
      -> <dir>/<clip>/<same file names>, and <dir>/sheet.png (before over after, first 4 frames a clip). Measure with crisp-measure.py.
    ink: tones darker than this become the line's ink. A dark figure (the huscarl's mail) wants k=26 boost=1.08 ink=24, or his mail goes black.
    share= another json of the same creature (berserker + berserkerRage): one palette for both.
Look at 1x, 2x, 4x; k 12-20 and boost 1.1-1.35 are the dials. Then hand-fix what it cannot know, and point the game json at the new frames.
"""
import json, sys
import numpy as np
from PIL import Image
from pathlib import Path
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    M1=np.array([[.4122,.5363,.0514],[.2119,.6807,.1074],[.0883,.2817,.63]]);M2=np.array([[.2105,.7936,-.0041],[1.978,-2.4286,.4506],[.0259,.7828,-.8087]])
    return np.cbrt(c@M1.T)@M2.T
def glowing(a,glow):
    r,g,b=(a[...,i].astype(int) for i in range(3))
    return {'red':(r>70)&(r>2.6*np.maximum(g,b)),'green':(g>120)&(g>1.35*r)&(g>b),'blue':(b>150)&(b>1.35*r)}.get(glow,np.zeros(a.shape[:2],bool))&(a[...,3]>0)
def run(A,K=16,boost=1.25,glow='none',fit=None,ink=40):
    G=[glowing(a,glow) for a in A];P=np.concatenate([a[(a[...,3]>200)&~glowing(a,glow)][:,:3] for a in (fit or A)]);U,n=np.unique(P,axis=0,return_counts=True);L=lab(U)
    W=L*np.array([1.0,2.2,2.2]);w=n**.6
    C=[W[n.argmax()]]
    for _ in range(K-1):
        d=np.min([((W-c)**2).sum(1) for c in C],0);C.append(W[(d*w).argmax()])
    C=np.array(C)
    for _ in range(30):
        a=((W[:,None]-C[None])**2).sum(2).argmin(1)
        for k in range(K):
            if (a==k).any():C[k]=np.average(W[a==k],axis=0,weights=w[a==k])
    col=np.array([np.average(U[a==k],axis=0,weights=w[a==k]) if (a==k).any() else [0,0,0] for k in range(K)])
    m=np.average(P@[.3,.59,.11]);g=col@[.3,.59,.11];t=np.clip(m+(g-m)*boost,6,250);col=np.clip(col*(t/np.maximum(g,1))[:,None],0,255)
    dk=t<ink;col[dk]=[30,26,44]
    out=[]
    for a,gl in zip(A,G):
        body=a[...,3]>200;on=body&~gl;ix=np.full(on.shape,-1);ix[on]=((lab(a[on][:,:3])*[1,2.2,2.2])[:,None]-C[None]).__pow__(2).sum(2).argmin(1)
        e=np.pad(body,1);edge=on&~(e[:-2,1:-1]&e[2:,1:-1]&e[1:-1,:-2]&e[1:-1,2:])
        for _ in range(2):   # lone pixels join the tone most of their neighbours wear
            I=np.pad(ix,1,constant_values=-1);N=np.stack([I[:-2,1:-1],I[2:,1:-1],I[1:-1,:-2],I[1:-1,2:]],-1)
            same=(N==ix[...,None]).sum(-1);new=ix.copy()
            for y,x in zip(*np.where(on&(same==0)&~edge)):
                v=N[y,x][N[y,x]>=0]
                if len(v):
                    q=np.bincount(v)
                    if q.max()>1:new[y,x]=q.argmax()
            ix=new
        o=np.zeros_like(a);o[on,:3]=col[ix[on]];o[on,3]=255
        ed=edge&((o[...,:3]@[.3,.59,.11])<95);o[ed,:3]=[30,26,44]
        keep=(a[...,3]>0)&~on;o[keep]=a[keep]
        assert ((o[...,3]>0)==(a[...,3]>0)).all()
        out.append(Image.fromarray(o))
    return out
def frames(p):
    p=Path(p).resolve();j=json.loads(p.read_text());root=p.parents[4]
    return {c:sorted((root/j["base"]/w["dir"]).glob("*.png")) for c,w in j["clips"].items()}
if __name__=="__main__":
    o=dict(a.split("=",1) for a in sys.argv[1:]);rd=lambda f:np.asarray(Image.open(f).convert("RGBA")).copy()
    fr=frames(o["game"]);flat=[(c,f) for c,v in fr.items() for f in v];A=[rd(f) for _,f in flat]
    fit=A+[rd(f) for v in frames(o["share"]).values() for f in v] if "share" in o else A
    B=run(A,int(o.get("k",16)),float(o.get("boost",1.25)),o.get("glow","none"),sorted(fit,key=lambda a:a.tobytes()),float(o.get("ink",40)))
    out=Path(o["out"]);rows={}
    for (c,f),a,b in zip(flat,A,B):
        (out/c).mkdir(parents=True,exist_ok=True);b.save(out/c/f.name);rows.setdefault(c,[]).append((Image.fromarray(a),b))
    Z=3;cw=max(i.width for r in rows.values() for i,_ in r)*Z;ch=max(i.height for r in rows.values() for i,_ in r)*Z
    s=Image.new("RGB",(cw*4,ch*2*len(rows)),(120,160,90))
    for y,r in enumerate(rows.values()):
        for x,p in enumerate(r[::max(1,len(r)//4)][:4]):
            for z,i in enumerate(p):k=i.resize((i.width*Z,i.height*Z),0);s.paste(k,(x*cw,(y*2+z)*ch),k)
    s.save(out/"sheet.png");print(len(flat),"frames,",len(rows),"clips ->",out)
