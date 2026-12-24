"""RISE, MY COURT: the attack's parts (rig.py, rig2.py) plus a kneel, a sword standing in the road, a flame that climbs, an open hand.
poses.py holds the frames; python3 poses.py [out dir] writes frames, fx, strip, gif, anchor."""
from rig2 import *
OX,OY2=72,34;W2,H2=232,176
GY=112                                             # the road under the sword
SW,_=load(P/'sword.png')
STEEL={k:c for k,c in SW.items() if c not in 'otuv'}
_b=Image.new('RGBA',(34,84),(0,0,0,0))
for (x,y),c in STEEL.items():_b.putpixel((x,y),C[c]+(255,))
BLIMG=_b.copy()
def blade(at,lean,k,cut=None,power=1.0,side=1):
    """his sword turned from its one drawing (steel only), flame laid on its edge by script so it always climbs. cut = road row"""
    im,(ax,ay)=turn(BLIMG,(6.7,66.6),(lean+180)%360-180,flip=side<0)
    st={}
    for y in range(im.height):
        for x in range(im.width):
            q=im.getpixel((x,y))
            if q[3]:st[x+round(at[0])-ax,y+round(at[1])-ay]=L_[q[:3]]
    t=math.radians(lean);ux,uy=math.sin(t),-math.cos(t);nx,ny=-uy*side,ux*side   # n = the burning edge
    vx,vy=nx*.55,ny*.55-.8;q=vx*nx+vy*ny               # the lick: up, and off the edge
    if q<.42:vx+=nx*(.42-q);vy+=ny*(.42-q)
    n1=noise(77);fl={}
    for y in range(round(at[1])-80,round(at[1])+80):
        for x in range(round(at[0])-80,round(at[0])+80):
            X,Y=x-at[0],y-at[1]
            if abs(X*nx+Y*ny)>14 or not -4<X*ux+Y*uy<76:continue
            best=None
            for s in range(0,9):                      # s px back along the lick (down and toward the blade)
                bx,by=X-vx*s,Y-vy*s
                r=bx*ux+by*uy;d=bx*nx+by*ny
                if 9<r<63 and 1.2<=d<=3.1:
                    h=(n1(r/1.7+40,(k*.6+r*.05))*.7+n1(r/4.3+9,k*.4)*.45-.12)*11*power*(.55+.45*min(1,(r-9)/14))*min(1,(66-r)/9)
                    if s<=h and (best is None or h-s>best[0]):best=(h-s,s,h)
            if best:
                m,s,h=best
                fl[x,y]='o' if s<1 and h>7.6*power else 't' if m>3.4 else 'u' if m>1.0 else 'v'
    fl=despk({q:c for q,c in fl.items() if q not in st})
    if cut is not None:
        jag=lambda x:cut+((x*5)%3==0)
        st={q:c for q,c in st.items() if q[1]<=jag(q[0])};fl={q:c for q,c in fl.items() if q[1]<=cut-1}
    return st,fl
# open gauntlet, palm up, wrist at (1,5) pointing right; fingers curl up at the end
OPEN=scut(0,0,['........KK..',
               '..KK...K1K..',
               '..K1K.K21KK.',
               '..K21KK2K1K.',
               'KK32111221K.',
               'cb4322112K..',
               'cb544333K...',
               'KK55444K....',
               '..KKKKK.....'])
def turnhead(d,nod,L,dim=False):
    """nod = px the crown goes forward of the chin (rows slide, nothing is turned: his face stays his face)"""
    o={}
    for (x,y),c in L.items():
        t=(46-y)/22;o[x+d[0]+round(nod*(t-.15)),y+d[1]]={'t':'v','o':'u','u':'v'}.get(c,c) if dim else c
    return o
def kcape(p):
    """rig2's cape; with 'pool' (0..1) it falls steeply from the shoulder and lies in folds on the road"""
    w=p.get('pool',0)
    if not w:return cape(p)
    ch,hem=p['ch'],p.get('hem',(0,0));o={}
    def DL(x,y):
        t=min(1,max(0,(y-50)/58));e=t**1.25
        return ch[0]*(1-t)+hem[0]*e+w*5*math.sin(math.pi*t),ch[1]*(1-t**1.6)
    def DR(x,y):
        t=min(1,max(0,(y-51)/56));return (ch[0]-1)*(1-t)+hem[0]*.45*t+w*6*t,ch[1]*(1-t**1.6)
    l=bend(CL,(-60,44,64,118),DL);r=bend(CR,(40,44,110,118),DR)
    for y in range(52+ch[1],109):
        a=[x for (x,yy) in l if yy==y];b=[x for (x,yy) in r if yy==y]
        x0=max(a) if a else 30+ch[0];x1=min(b) if b else 62+ch[0]
        for x in range(x0,x1+1):
            if y<=97+round(w*5)+(0,1,3,4,2,0,0,2,5,6,3,1,0,4,3)[x%15]:o[x,y]='k'
    o.update(r);o.update(l);return o
def king(p,arms=True,sw=True):
    g={}
    def lay(L):
        for k,c in L.items():g[k]=c
    ch,hp,sh=p['ch'],p['hip'],p.get('sh',0);lean=p['lean'];hilt=p['hilt'];low=along(hilt,lean,-8);k=p.get('k',0)
    lay(kcape(p))
    step=p.get('ff',(0,0))[0]>3
    fl,i1=leg(*((GT,GS,FF_,(58,69),(58,89)) if step else (FT,FS,FF_,(57,69),(58,89))),(57,103),(61,110),(hp[0]+p.get('hF',(0,0))[0],hp[1]+p.get('hF',(0,0))[1]),p.get('ff',(0,0)),p.get('heF',0))
    nl_,i2=leg(NT,NS,NF if not p.get('heel') else {q:({'A':'3','b':'4','c':'4'}.get(c,c) if q[1]==104 else c) for q,c in NF.items()},(39,70),(38,91),(36,105),(39,112),(hp[0]+p.get('hN',(0,0))[0],hp[1]+p.get('hN',(0,0))[1]),(0,0),p.get('heel',0))
    TB=sheared(TAB,66,104,hp,p.get('tab',(0,0)),pw=1.2)
    lay(TB);lay(fl);lay(nl_)
    def tr(L,ex=0):
        o={}
        for (x,y),c in sorted(L.items(),key=lambda q:-q[0][1]):
            t=min(1,max(0,(66-y)/20));dx=hp[0]+(ch[0]-hp[0])*t+ex;dy=hp[1]+(ch[1]-hp[1])*t
            o[x+round(dx),y+round(dy)]=c
            if ch[1]<hp[1]:o.setdefault((x+round(dx),y+round(dy)+1),c)
        return o
    T=tr(TRK);hole=HOLE
    fr=p.get('flare',0)
    if fr:hole={q:({'t':'o','u':'t','v':'t'}.get(c,c) if fr>0 else {'o':'t','t':'u'}.get(c,c)) for q,c in HOLE.items()}
    T.update({q:c for q,c in tr(hole,p.get('hole',round(sh*.3))).items() if q in T})
    mv=lambda L,d:{(x+ch[0]+d[0],y+ch[1]+d[1]):c for (x,y),c in L.items()}
    pN,pF=p.get('pN',(sh,0)),p.get('pF',(-round(sh*.5),0))
    PN,PF=mv(PADN,pN),mv(PADF,pF);hd=p.get('head',(0,0))
    HD=turnhead((ch[0]+hd[0],ch[1]+hd[1]),p.get('nod',0),HEAD,p.get('dim'))
    sN=(36+ch[0]+pN[0]+p.get('sN',(0,0))[0],51+ch[1]+pN[1]+p.get('sN',(0,0))[1]);sF=(62+ch[0]+pF[0]+p.get('sF',(0,0))[0],49+ch[1]+pF[1]+p.get('sF',(0,0))[1])
    nh=p.get('hand');tgt=nh if nh else hilt
    Fa=arm(sF,low,p.get('eF',-1),True,ua=p.get('uF',14),fa=p.get('fF',17));Na=arm(sN,tgt,p.get('eN',1),ua=p.get('uN',13),fa=p.get('fN',18))
    if not arms:lay(T);lay(PF);lay(HD);lay(PN);lay(HD);return g
    if p.get('cross'):lay(T);lay(Fa[0])
    else:lay(Fa[0]);lay(T)
    lay(PF);lay(Fa[1]);lay(Fa[2]);lay(PN);lay(HD)
    st,fire=blade(hilt,lean,k,p.get('cut'),p.get('power',1.0),p.get('side',1)) if sw else ({},{})
    lay({q:c for q,c in fire.items() if q not in HD});lay(st)
    lay(fistat(FL,(53,73),True,Fa[3],low))
    lay(Na[0]);lay(PN);lay({q:c for q,c in HD.items() if q not in st});lay(Na[1]);lay(Na[2])
    if nh:
        a=Na[3];nh=(nh[0]-3*math.cos(math.radians(a)),nh[1]-3*math.sin(math.radians(a)));d=p.get('palm',0);up=(a+180)%360-180
        cl=lambda v:max(-14,min(14,v))+d              # the palm stays level, whatever the arm does
        if abs(up)>90:lay(stamp({(-x,y):c for (x,y),c in OPEN.items()},(-1,5),cl((up+360)%360-180),nh))
        else:lay(stamp(OPEN,(1,5),cl(up),nh))
    else:lay(fistat(FU,(57,65),False,Na[3],hilt))
    seen=set()
    for q0 in list(g):
        if q0 in seen:continue
        s=[q0];comp=[];seen.add(q0)
        while s:
            a=s.pop();comp.append(a)
            for dx in(-1,0,1):
                for dy in(-1,0,1):
                    q=(a[0]+dx,a[1]+dy)
                    if q in g and q not in seen:seen.add(q);s.append(q)
        if len(comp)<9:
            for a in comp:g.pop(a)
    p['_']=dict(oN=round(Na[5],1),oF=round(Fa[5],1),far=i1,near=i2,eN=[round(v) for v in Na[4]],face=sum(g.get(q)!=c for q,c in HD.items()),low=max(y for x,y in g))
    p['HD']=HD
    return g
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
