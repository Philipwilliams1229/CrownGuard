"""GRAVE TIDE: the burning sword raised high in both hands, a straight cleave down in front of him, the haul back up.
Parts, legs, cape and arm stamps are copies of the attack's rig.py / rig2.py. ROUGH: poses only, no extra fire yet.
python3 tide.py <out folder for the sheets>"""
import sys
from rig2 import *
OX,OY2=62,72;W2,H2=236,192
UN_,FN_,UF_,FF__=14,19,14,18                       # his bones, the same in every frame
def tpose(p,blade=True):
    g={}
    def lay(L):
        for k,c in L.items():g[k]=c
    ch,hp,sh=p['ch'],p['hip'],p.get('sh',0);hilt,lean=p['hilt'],p['lean'];low=along(hilt,lean,-8)
    lay(cape(p))
    step=p.get('ff',(0,0))[0]>3
    fl,i1=leg(*((GT,GS,FF_,(58,69),(58,89)) if step else (FT,FS,FF_,(57,69),(58,89))),(57,103),(61,110),(hp[0]+p.get('hF',(0,0))[0],hp[1]+p.get('hF',(0,0))[1]),p.get('ff',(0,0)),p.get('heF',0))
    nl_,i2=leg(NT,NS,NF if not p.get('heel') else {k:({'A':'3','b':'4','c':'4'}.get(c,c) if k[1]==104 else c) for k,c in NF.items()},(39,70),(38,91),(36,105),(39,112),(hp[0]+p.get('hN',(0,0))[0],hp[1]+p.get('hN',(0,0))[1]),(0,0),p.get('heel',0))
    lay(fl);lay(sheared(TAB,66,104,hp,p.get('tab',(0,0)),pw=1.2));lay(nl_)
    def tr(L,ex=0):
        o={}
        for (x,y),c in sorted(L.items(),key=lambda k:-k[0][1]):
            t=min(1,max(0,(66-y)/20));dx=hp[0]+(ch[0]-hp[0])*t+ex;dy=hp[1]+(ch[1]-hp[1])*t
            o[x+round(dx),y+round(dy)]=c
            if ch[1]<hp[1]:o.setdefault((x+round(dx),y+round(dy)+1),c)
        return o
    T=tr(TRK);T.update({k:c for k,c in tr(HOLE,p.get('hole',round(sh*.3))).items() if k in T})
    mv=lambda L,d:{(x+ch[0]+d[0],y+ch[1]+d[1]):c for (x,y),c in L.items()}
    pN,pF=p.get('pN',(sh,0)),p.get('pF',(-round(sh*.5),0))
    PN,PF=mv(PADN,pN),mv(PADF,pF);HD=mv(HEAD,p.get('head',(0,0)))
    sN=(36+ch[0]+pN[0]+p.get('sN',(0,0))[0],51+ch[1]+pN[1]+p.get('sN',(0,0))[1]);sF=(62+ch[0]+pF[0]+p.get('sF',(0,0))[0],49+ch[1]+pF[1]+p.get('sF',(0,0))[1])
    Fa=arm(sF,low,p.get('eF',-1),True,ua=p.get('uF',UF_),fa=p.get('fF',FF__));Na=arm(sN,hilt,p.get('eN',1),ua=UN_,fa=FN_)
    sw=sword(hilt,lean) if blade else {}
    fl_=fistat(FL,(53,73),True,Fa[3],low);fu=fistat(FU,(57,65),False,Na[3],hilt)
    if p.get('over'):                              # both fists over the crown: far arm behind the head, near arm beside it
        lay(T);lay({k:'5' if c in '12345' else 'k' for k,c in mv(PADN,(pN[0],0)).items()});lay(PF);lay(Fa[0]);lay(Fa[1]);lay(Fa[2]);lay(sw);lay(HD);lay(PN);lay(HD);lay(fl_);lay(Na[0]);lay(Na[1]);lay(Na[2]);lay(fu)
    else:
        if p.get('cross'):lay(T);lay(Fa[0])
        else:lay(Fa[0]);lay(T)
        lay(PF);lay(Fa[1]);lay(Fa[2]);lay(PN);lay(HD);lay(sw);lay(fl_)
        lay(Na[0]);lay(PN);lay({k:c for k,c in HD.items() if k not in sw});lay(Na[1]);lay(Na[2]);lay(fu)
    seen=set()                                     # nothing loose
    for k in list(g):
        if k in seen:continue
        st=[k];comp=[];seen.add(k)
        while st:
            a=st.pop();comp.append(a)
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    q=(a[0]+dx,a[1]+dy)
                    if q in g and q not in seen:seen.add(q);st.append(q)
        if len(comp)<9:
            for a in comp:g.pop(a)
    r=lambda v:[round(c) for c in v]
    p['_']=dict(oN=round(Na[5],1),oF=round(Fa[5],1),eN=r(Na[4]),eF=r(Fa[4]),far=i1,near=i2,face=sum(g.get(k)!=c for k,c in HD.items()),tip=r(along(hilt,lean,64)))
    return g
UPP=dict(over=1,eN=1,eF=1,pN=(1,-3),pF=(0,-3),head=(3,2),sN=(-3,-2),sF=(-2,-1))
LOW=dict(uF=11,fF=13)                              # far arm reaching away from us: drawn foreshortened
F=[None,
 dict(ch=(3,5),hip=(1,4),sh=2,hem=(-2,0),hilt=(58,73),lean=27),
 dict(ch=(0,1),hip=(0,2),hem=(1,0),hilt=(66,52),lean=24,tab=(1,0),uF=11,fF=11),
 dict(ch=(0,-2),hip=(1,0),hem=(3,0),lift=1,hilt=(42,13),lean=2,tab=(1,0),**UPP),
 dict(ch=(-3,-1),hip=(2,0),hem=(4,0),lift=1,hilt=(39,14),lean=-18,tab=(2,0),**UPP),
 dict(ch=(-6,0),hip=(3,1),hem=(5,0),lift=1,wave=1,hilt=(36,15),lean=-34,tab=(3,0),**UPP),
 dict(ch=(-8,1),hip=(3,2),hem=(6,0),lift=1,wave=1,ph=1,hilt=(33,16),lean=-46,tab=(4,0),**UPP),
 dict(ch=(0,3),hip=(6,4),hem=(3,0),lift=1,wave=1,ph=2,ff=(9,-4),heel=8,hilt=(40,18),lean=-52,tab=(-2,0),**UPP),
 dict(ch=(11,5),hip=(7,6),sh=4,hem=(-4,0),lift=4,wave=2,ff=(13,0),heel=14,hilt=(81,55),lean=66,tab=(-5,0),uF=9,fF=9),
 dict(ch=(14,13),hip=(8,10),sh=6,hem=(-9,0),lift=9,wave=2,ph=1,ff=(13,0),heel=24,hilt=(78,84),lean=113,tab=(-5,0),**LOW),
 dict(ch=(14,15),hip=(8,11),sh=6,hem=(-8,0),lift=11,wave=2,ph=2,ff=(13,0),heel=25,hilt=(78,85),lean=109,tab=(1,0),**LOW),
 dict(ch=(13,15),hip=(8,11),sh=6,hem=(-4,0),lift=6,wave=2,ph=3,ff=(13,0),heel=25,hilt=(78,86),lean=111,tab=(3,0),**LOW),
 dict(ch=(8,8),hip=(6,8),sh=5,hem=(0,0),lift=2,wave=1,ph=4,ff=(13,0),heel=18,hilt=(72,80),lean=106,tab=(3,0),**LOW),
 dict(ch=(4,4),hip=(3,5),sh=3,hem=(3,0),wave=1,ph=5,ff=(6,-3),heel=0,hilt=(68,71),lean=74,uF=11,fF=12),
 dict(ch=(0,1),hip=(0,2),sh=1,hem=(4,0),hilt=(62,64),lean=36,tab=(-2,0),uF=11,fF=13),
 None]
MS=1700;HIT=9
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
    S=sys.argv[1] if len(sys.argv)>1 else str(H.parent)
    g=[dict(still) if p is None else tpose(p) for p in F];im=[toimg(q) for q in g]
    for i,p in enumerate(F):
        if p:print(i,p['_'],'low',max(y for x,y in g[i])-113)
    sheet(im,S+'/rough-strip-3x.png',3,8,(20,0,236,192))
    sheet([toimg(dict(still) if p is None else tpose(p,False)) for p in F],S+'/rough-body-3x.png',3,8,(50,60,160,190))
    fr=[]
    for q in im:
        b=Image.new('RGBA',q.size,(110,125,80,255));b.alpha_composite(q);fr.append(b.convert('RGB').resize((W2*2,H2*2),0))
    fr[0].save(S+'/rough.gif',save_all=True,append_images=fr[1:],duration=106,loop=0)
