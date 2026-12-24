"""SOUL TITHE, ROUGH (key poses only: no spell light, no wisps yet). rig2's parts, with the sword in the FAR hand alone and the near arm free
(open, clawed, clenched). python3 -B tithe.py [out folder]"""
import sys
from rig2 import *
import hands
def hand(kind,at,a):
    rows,(wx,wy)=getattr(hands,kind)
    G={(x,y):c for y,r in enumerate(rows) for x,c in enumerate(r) if c!='.'}
    if abs(a)<=24:return {(x-wx+round(at[0]),y-wy+round(at[1])):c for (x,y),c in G.items()}
    return limb(G,(wx,wy),0,a,at)
def pose3(p,blade=True):
    g={}
    def lay(L):
        for k,c in L.items():g[k]=c
    ch,hp,sh=p['ch'],p['hip'],p.get('sh',0);lean=p['lean'];s=p.get('s',1)
    low=p['low'];hilt=along(low,lean,p.get('gr',8))   # gr: his far fist slides up to the guard once it holds the sword alone
    lay(cape(p))
    step=p.get('ff',(0,0))[0]>3
    fl,i1=leg(*((GT,GS,FF_,(58,69),(58,89)) if step else (FT,FS,FF_,(57,69),(58,89))),(57,103),(61,110),(hp[0]+p.get('hF',(0,0))[0],hp[1]+p.get('hF',(0,0))[1]),p.get('ff',(0,0)),p.get('heF',0))
    nl_,i2=leg(NT,NS,NF if not p.get('heel') else {k:({'A':'3','b':'4','c':'4'}.get(c,c) if k[1]==104 else c) for k,c in NF.items()},(39,70),(38,91),(36,105),(39,112),(hp[0]+p.get('hN',(0,0))[0],hp[1]+p.get('hN',(0,0))[1]),(0,0),p.get('heel',0))
    lay(fl);tb=sheared(TAB,66,104,hp,p.get('tab',(0,0)),pw=1.2)
    for (x,y),c in list(tb.items()):
        if hp[1]<0 and (x,y+1) not in tb and (x,y+2) in tb:tb[x,y+1]=c
    lay(tb);lay(nl_)
    def tr(L,ex=0):
        o={}
        for (x,y),c in sorted(L.items(),key=lambda k:-k[0][1]):
            t=min(1,max(0,(66-y)/20));dx=hp[0]+(ch[0]-hp[0])*t+ex;dy=hp[1]+(ch[1]-hp[1])*t
            o[x+round(dx),y+round(dy)]=c
            if ch[1]<hp[1]:o.setdefault((x+round(dx),y+round(dy)+1),c)
        return o
    T=tr(TRK);HL={k:c for k,c in tr(HOLE,p.get('hole',round(sh*.3))).items() if k in T};T.update(HL)
    mv=lambda L,d:{(x+ch[0]+d[0],y+ch[1]+d[1]):c for (x,y),c in L.items()}
    pN,pF=p.get('pN',(sh,0)),p.get('pF',(-round(sh*.5),0))
    PN,PF=mv(PADN,pN),mv(PADF,pF);HD=mv(HEAD,p.get('head',(0,0)))
    sN=(36+ch[0]+pN[0]+p.get('sN',(0,0))[0],51+ch[1]+pN[1]+p.get('sN',(0,0))[1]);sF=(62+ch[0]+pF[0]+p.get('sF',(0,0))[0],49+ch[1]+pF[1]+p.get('sF',(0,0))[1])
    Fa=arm(sF,low,p.get('eF',-1),True,ua=p.get('uF',14),fa=p.get('fF',17))
    k=p.get('hand','GRIP');wr=hilt if k=='GRIP' else p['wr']
    Na=arm(sN,wr,p.get('eN',1),ua=p.get('uN',13),fa=p.get('fN',18 if k=='GRIP' else 16))
    lay(Fa[0]);lay(T);lay(PF);lay(PN);lay(HD);lay(Fa[1]);lay(Fa[2])
    sw=sword2(hilt,lean,s) if blade else {}
    lay({q:c for q,c in sw.items() if q not in HD})
    lay(fistat(FL,(53,73),True,Fa[3],low))
    lay(Na[0]);lay(PN);lay({q:c for q,c in HD.items() if q not in sw})
    lay(Na[1]);lay(Na[2])
    lay(fistat(FU,(57,65),False,Na[3],hilt) if k=='GRIP' else hand(k,wr,Na[3]))
    seen=set()
    for q0 in list(g):
        if q0 in seen:continue
        st=[q0];comp=[];seen.add(q0)
        while st:
            a=st.pop();comp.append(a)
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    q=(a[0]+dx,a[1]+dy)
                    if q in g and q not in seen:seen.add(q);st.append(q)
        if len(comp)<9:
            for a in comp:g.pop(a)
    tip=along(hilt,lean,64*s)
    p['_']=dict(oN=round(Na[5],1),oF=round(Fa[5],1),aN=round(Na[3]),far=i1,near=i2,face=sum(g.get(q)!=c for q,c in HD.items()),tip=[round(v) for v in tip],heart=[round(sum(k[i] for k in HL)/len(HL)) for i in(0,1)])
    return g
F=[None,
 dict(ch=(-1,1),hip=(-1,1),low=(57,73),lean=30),
 dict(ch=(-3,2),hip=(-2,3),sh=-1,hem=(1,0),low=(66, 73),lean=72,hand='HALF',wr=(47,66),tab=(1,0),uF=12,fF=14,gr=4),
 dict(ch=(-5,4),hip=(-4,5),hF=(0,-3),sh=-3,hem=(3,0),low=(70, 77),lean=110,hand='HALF',wr=(40,66),tab=(2,0),gr=-2,eF=1,sF=(2,1)),
 dict(ch=(2,4),hip=(1,4),sh=2,hem=(3,0),ff=(6,-3),heel=6,low=(75, 78),lean=119,hand='CLAW',wr=(63, 61),tab=(-3,0),gr=-2,eF=1,sF=(2,1),head=(1,0)),
 dict(ch=(9,6),hip=(6,6),sh=6,hem=(-7,0),lift=6,wave=2,ph=1,ff=(12,0),heel=20,low=(79, 78),lean=122,hand='OPEN',wr=(82, 60),tab=(-6,0),gr=-2,eF=1,sF=(2,1),sN=(3, 2),head=(2,1)),
 dict(ch=(10,6),hip=(7,6),sh=7,hem=(-9,0),lift=8,wave=2,ph=2,ff=(12,0),heel=24,low=(80, 78),lean=122,hand='OPEN',wr=(84, 59),tab=(-3,0),gr=-2,eF=1,sF=(2,1),sN=(3, 2),head=(2,1)),
 dict(ch=(10,7),hip=(7,7),sh=7,hem=(-6,0),lift=5,wave=2,ph=3,ff=(12,0),heel=24,low=(80, 79),lean=122,hand='CLAW',wr=(84, 60),tab=(2,0),gr=-2,eF=1,sF=(2,1),sN=(3, 2),head=(2,1)),
 dict(ch=(8,7),hip=(6,7),sh=5,hem=(-3,0),lift=2,wave=1,ph=4,ff=(12,0),heel=18,low=(79, 78),lean=121,hand='FIST',wr=(80, 61),tab=(3,0),gr=-2,eF=1,sF=(2,1),sN=(2, 2),head=(1,1)),
 dict(ch=(4,6),hip=(3,7),sh=2,hem=(1,0),wave=1,ph=5,ff=(12,0),heel=8,low=(77, 78),lean=119,hand='FIST',wr=(70, 63),tab=(3,0),gr=-2,eF=1,sF=(2,1),sN=(1, 1)),
 dict(ch=(-4,5),hip=(-1,7),sh=-2,hem=(5,0),ff=(12,0),low=(72, 77),lean=116,hand='FIST',wr=(55,64),tab=(4,0),gr=-2,eF=1,sF=(2,1),head=(-1,0)),
 dict(ch=(-9,5),hip=(-3,7),sh=-4,hem=(6,0),ff=(12,0),low=(69, 76),lean=114,hand='FIST',wr=(42,67),tab=(3,0),gr=-2,eF=1,sF=(2,1),head=(-1,0)),
 dict(ch=(-3,0),hip=(-1,1),sh=-2,hem=(-2,0),wave=1,ph=2,ff=(5,-2),low=(70, 74),lean=104,hand='FIST',wr=(41,64),tab=(-1,0),gr=-2,eF=1,sF=(2,1),head=(-1,0)),
 dict(ch=(0,-3),hip=(0,-1),sh=0,pN=(-2,-1),pF=(2,-1),hem=(-3,0),lift=2,low=(68, 72),lean=82,hand='FIST',wr=(44,64),tab=(-1,0),gr=4),
 dict(ch=(0,-1),hip=(0,0),hem=(-1,0),low=(58,73),lean=36),
 None]
MS=2000;HIT=8
def toimg(g):
    i=Image.new('RGBA',(W2,H2),(0,0,0,0))
    for (x,y),c in g.items():
        X,Y=x+OX,y+OY2
        if 0<=X<W2 and 0<=Y<H2:i.putpixel((X,Y),C[c]+(255,))
        else:print('OFF CANVAS',X,Y,c)
    return i
def sheet(im,f,z,n,box=None):
    b=box or(0,0,W2,H2);w,h=b[2]-b[0],b[3]-b[1];a=Image.new('RGBA',(w*n,h*-(-len(im)//n)),(120,120,110,255))
    for i,q in enumerate(im):a.alpha_composite(q.crop(b),(i%n*w,i//n*h))
    a.resize((a.width*z,a.height*z),0).save(f)
if __name__=='__main__':
    t=Path(sys.argv[1]) if len(sys.argv)>1 else H.parent;im=[]
    for i,p in enumerate(F):
        g=dict(still) if p is None else pose3(p)
        if p:print(i,p['_'],'lowest',max(y for x,y in g)-113)
        im.append(toimg(g))
    sheet(im,t/'rough-3x.png',3,6,(64,28,216,150))
    sheet([im[i] for i in(3,6,8,11,14)],t/'keys-5x.png',5,5,(64,28,216,150))
    sheet(im,t/'rough-1x.png',1,6,(64,28,216,150))
    fr=[]
    for q in im:
        b=Image.new('RGBA',q.size,(110,125,80,255));b.alpha_composite(q);fr.append(b.convert('RGB').resize((W2*3,H2*3),0))
    fr[0].save(t/'rough.gif',save_all=True,append_images=fr[1:],duration=round(MS/len(fr)/10)*10,loop=0)
