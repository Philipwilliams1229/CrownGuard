"""Second pass: the same parts, but the body does the swing. Trunk and head lean and turn, legs are two-bone, the cape is bent per frame,
the blade runs on a flat ellipse in front of his shins. Uses rig.py's parts and arm stamps; loop.py holds the 16 poses."""
from rig import *
import numpy as np
OY2=30;W2,H2=232,172
K=.67                                              # how flat the plane of the cut lies
def ell(az):
    """blade on the plane of the cut: az 0 = straight back (left), 90 = at us, 180 = straight ahead. -> lean, length factor"""
    a=math.radians(az);x,y=-math.cos(a),K*math.sin(a)
    l=math.degrees(math.atan2(x,-y))
    while l>0 or (az>90 and l>-180):l-=360
    return l,math.hypot(x,y)
# ---------------------------------------------------------------- trunk layers
PNP=[(25,53.5),(25,45),(29,41),(31,37),(35,34.5),(42.5,34.5),(46.5,39),(46.5,46.5),(43.5,49.5),(40.5,53.5)]
PADN={k:c for k,c in body.items() if poly(PNP,k[0]+.1,k[1]+.1) and k not in HEAD and not(k[1]>=52 and body[k] in 'QRSkP') and not(k[0]>43 and c in '3245' and k[1]>45)}
PADF={k:c for k,c in body.items() if 55<=k[0]<=66 and 36<=k[1]<=51 and k not in HEAD and not(k[0]<58 and k[1]>45)}
TRK={k:c for k,c in body.items() if 24<=k[0]<=59 and 35<=k[1]<=66 and k not in PADN and k not in PADF and k not in HEAD and not(k[0]<=34 and k[1]>=45) and not(k[0]<=40 and k[1]>=57 and c=='k') and not(k[1]>=52 and c in 'QRSP') and not(k[0]<37 and k[1]>=49)}
for y in range(36,56):                                # plate and shadow under the shoulder pieces
    for x in range(34 if y>42 else 38,60):
        if (x,y) not in TRK and (x,y) in body and not(x>56 and y<47) and not(y<40 and (x,y) not in HEAD):TRK[x,y]='K' if (x,y) in HEAD or x>56 else ('4' if (x*3+y*2)%11>3 else '5')
HOLE={k:c for k,c in TRK.items() if 46<=k[0]<=57 and 46<=k[1]<=58}
# ---------------------------------------------------------------- legs in three parts
def part(src,y0,y1):return {k:c for k,c in src.items() if y0<=k[1]<=y1}
NT,NS,NF=part(LEGN,69,90),part(LEGN,88,105),part(LEGN,103,114)
LEGF={k:c for k,c in LEGF.items() if c not in 'WXY'}
FT,FS,FF_=part(LEGF,68,89),part(LEGF,86,104),part(LEGF,102,112)
DK={'1':'2','2':'3','3':'4','C':'2','a':'b','b':'c'}              # the stepping leg: his near leg's plates, a tone darker (the still hides half of the far one)
GT={(x+20,y-2):DK.get(c,c) for (x,y),c in NT.items()};GS={(x+21,y-2):DK.get(c,c) for (x,y),c in NS.items() if y<104}
NS={k:c for k,c in NS.items() if k[1]<104}
def leg(T,S,F,hip,knee,ank,toe,h,foot,heel,bend=1):
    """h = hip shift, foot = foot shift, heel = degrees the heel is up about the toe"""
    a=math.radians(heel);ox,oy=ank[0]-toe[0],ank[1]-toe[1]
    A=(toe[0]+foot[0]+ox*math.cos(a)-oy*math.sin(a),toe[1]+foot[1]+ox*math.sin(a)+oy*math.cos(a))
    H0=(hip[0]+h[0],hip[1]+h[1]);l1=math.dist(hip,knee);l2=math.dist(knee,ank)
    Kn,over=ik(H0,A,l1+.05,l2+.05,-bend)
    o={}
    f=stamp(F,toe,heel,(toe[0]+foot[0],toe[1]+foot[1])) if heel else {(x+foot[0],y+foot[1]):c for (x,y),c in F.items()}
    t0,t1=deg(hip,knee),deg(H0,Kn);s0,s1=deg(knee,ank),deg(Kn,A)
    r=lambda P,p,d,at:stamp(P,p,d,at) if abs(d)>2.5 else {(x+round(at[0]-p[0]),y+round(at[1]-p[1])):c for (x,y),c in P.items()}
    o.update(f);o.update(r(S,knee,s1-s0,Kn))
    th=r(T,hip,t1-t0,H0)
    cop=r({k:c for k,c in S.items() if k[1]<=94},knee,(s1-s0)*.5+(t1-t0)*.5,Kn)
    o.update(th);o.update(cop)
    if abs(h[0])+abs(h[1])>1:                          # close the ink line round the bent leg
        for q in [(x+a,y+b) for (x,y),c in list(o.items()) if c not in 'Kk' and y<ank[1]+foot[1] for a,b in((1,0),(-1,0),(0,1),(0,-1))]:o.setdefault(q,'K')
    return o,dict(over=round(over,1),knee=[round(v) for v in Kn],bend=round(abs(((s1-t1)+180)%360-180)))
# ---------------------------------------------------------------- cape, bent per frame
RAG='g5hcb'
CL={k:c for k,c in CAPE.items() if k[0]<=31+(k[1]<60)*1 and k[1]>=50 and (k[0]<=27 or c!='k') and not(k[1]<62 and c in '12345abcdeCD')}
CR={k:c for k,c in CAPE.items() if k[0]>=60 and k[1]>=51}
def bend(L,box,D):
    o={}
    for y in range(box[1],box[3]):
        for x in range(box[0],box[2]):
            sx,sy=x,y
            for _ in range(8):
                dx,dy=D(sx,sy);sx,sy=.5*sx+.5*(x-dx),.5*sy+.5*(y-dy)
            c=L.get((round(sx),round(sy)))
            if c:o[x,y]=c
    e={}
    for (x,y),c in o.items():                         # keep his one-pixel line closed
        if c in 'PQR' and any((x+a,y+b) not in o for a,b in((1,0),(-1,0),(0,1),(0,-1))):e[x,y]='k'
    o.update(e);return o
def cape(p):
    ch,hem,lift=p['ch'],p.get('hem',(0,0)),p.get('lift',0);wv,ph=p.get('wave',0),p.get('ph',0)
    def DL(x,y):
        t=min(1,max(0,(y-50)/58));l=min(1,max(0,(36-x)/34))
        return (ch[0]+p.get('sh',0)*.4)*(1-t)+hem[0]*t**1.25+wv*t*math.sin(t*5+ph), ch[1]*(1-t)-lift*t**1.4*(.35+.65*l)
    rh=p.get('hemR',(hem[0]*.45,0))
    def DR(x,y):
        t=min(1,max(0,(y-51)/56))
        return (ch[0]-1)*(1-t)+rh[0]*t**1.25+wv*.6*t*math.sin(t*5+ph+1), ch[1]*(1-t)+rh[1]*t
    l=bend(CL,(-60,44,60,118),DL);r=bend(CR,(40,44,110,118),DR)
    o={}
    for y in range(52+ch[1],99):                      # black lining between the two halves, ragged below
        a=[x for (x,yy) in l if yy==y];b=[x for (x,yy) in r if yy==y]
        x0=max(a) if a else None;x1=min(b) if b else None
        if x0 is None or x1 is None:
            if y>85:continue
            x0=x0 if x0 is not None else 30+ch[0];x1=x1 if x1 is not None else 62+ch[0]
        for x in range(x0,x1+1):
            if y<=92+(0,1,3,4,2,0,0,2,5,6,3,1,0,4,3)[(x-round(hem[0]*.6))%15]-lift*.4*max(0,1-(x-x0)/14):o[x,y]='k'
    o.update(r);o.update(l);return o
# ---------------------------------------------------------------- blade with a little perspective
_S=None
def sword2(at,lean,s=1.0):
    global _S
    if s>.985:return sword(at,lean)
    if _S is None:
        from turn import scale2
        a=np.array(Image.open(P/'sword.png').convert('RGBA')).astype(np.int64);c=(a[...,0]<<16|a[...,1]<<8|a[...,2])+1;c[a[...,3]<128]=0
        _S=scale2(scale2(scale2(c)))
    b=_S;px,py=6.7,66.6;R=90;n=2*R+1;q=(np.arange(n*8)+.5)/8-R-.5;X,Y=np.meshgrid(q,q)
    t=math.radians(lean);al=X*math.sin(t)-Y*math.cos(t);pe=X*math.cos(t)+Y*math.sin(t)
    al=al/s;d=math.radians(19.3);SX=al*math.sin(d)+pe*math.cos(d);SY=-al*math.cos(d)+pe*math.sin(d)
    u=np.floor((SX+px+.5)*8).astype(int);v=np.floor((SY+py+.5)*8).astype(int)
    ok=(u>=0)&(v>=0)&(u<b.shape[1])&(v<b.shape[0]);big=np.where(ok,b[v.clip(0,b.shape[0]-1),u.clip(0,b.shape[1]-1)],0)
    ce=big.reshape(n,8,n,8).transpose(0,2,1,3).reshape(n,n,64);o={}
    for y,x in zip(*np.where(ce.any(-1))):
        k,m=np.unique(ce[y,x],return_counts=True);e=m[k==0].sum()
        if e<=32:
            k,m=k[k>0],m[k>0];z=int(k[m.argmax()])-1;o[int(x)-R+round(at[0]),int(y)-R+round(at[1])]=L_[(z>>16&255,z>>8&255,z&255)]
    return o
def trail2(h0,a0,h1,a1,seed,rmin=26,span=1.0):
    """flame left on the plane of the cut between two blade positions (hilt, az): torn licks along the ellipse, fullest at the edge"""
    n=noise(seed);o={}
    for r2 in range(rmin*2,129):
        r=r2/2;f=(r-rmin)/(64-rmin);reach=span*(.30+.70*min(1,f*1.25))*(1 if f<.93 else .72);arc=abs(math.radians(a1-a0))*r
        for i in range(int(arc*2.2)+1):
            t=i/2.2/arc
            if t>reach:break
            q=t/reach;v=n(r/3.1,i/33)*.62+n(r/1.7+40,i/15)*.38
            if v<.10+q*.62:continue
            u=1-t;a=math.radians(a0+(a1-a0)*u);x=h0[0]+(h1[0]-h0[0])*u-r*math.cos(a);y=h0[1]+(h1[1]-h0[1])*u+K*r*math.sin(a)
            m=v-(.10+q*.62);c='t' if m>.36 and q<.5 else 'u' if m>.10 else 'v'
            if m>.64 and q<.10:c='o'
            o.setdefault((round(x),round(y)),c)
    return despk(o)
# ---------------------------------------------------------------- one frame
def pose2(p,arms=True,blade=True):
    g={}
    def lay(L):
        for k,c in L.items():g[k]=c
    ch,hp,sh=p['ch'],p['hip'],p.get('sh',0)
    if 'az' in p:lean,s=ell(p['az'])
    else:lean,s=p['lean'],p.get('s',1)
    hilt=p['hilt'];low=along(hilt,lean,-8*max(.85,s))
    if p.get('raised'):low=(low[0]+3,low[1])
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
    if not arms:lay(T);lay(PF);lay(HD);lay(PN);lay(HD);return g
    sN=(36+ch[0]+pN[0]+p.get('sN',(0,0))[0],51+ch[1]+pN[1]+p.get('sN',(0,0))[1]);sF=(62+ch[0]+pF[0]+p.get('sF',(0,0))[0],49+ch[1]+pF[1]+p.get('sF',(0,0))[1])
    Fa=arm(sF,low,p.get('eF',-1),True,ua=p.get('uF',14),fa=p.get('fF',17));Na=arm(sN,hilt,p.get('eN',1),ua=p.get('uN',13),fa=p.get('fN',18))
    if p.get('raised'):                               # sword overhead: both hands; far arm under the jaw, over collar and chest
        T={k:({'1':'5','2':'5','3':'5','4':'5'}.get(c,c) if k[1]>=57+hp[1] and k not in HD else c) for k,c in T.items()}
        w={k:c for k,c in tr(HOLE,p.get('hole',round(sh*.3))).items() if k in T and T[k] in '4'and c in 'ABCDotuv'};T.update(w)
        lay(T);lay(PF);lay(PN)
        if blade:lay(sword2(hilt,lean,s))
        lay(Na[0]);lay(PN);lay(Fa[0]);lay(Fa[1]);lay(Fa[2]);lay(HD)
        lay(Na[1]);lay(Na[2]);lay(fistat(FL,(53,73),True,Fa[3],low));lay(fistat(FU,(57,65),False,Na[3],hilt))
        for y in range(48+ch[1],62+ch[1]):                # no pinholes between shoulder, arm and cape
            xs=sorted(x for (x,yy) in g if yy==y and x<50)
            for a,b in zip(xs,xs[1:]):
                if 1<b-a<=3:g.update({(x,y):'k' for x in range(a+1,b)})
        p['_']=dict(lean=lean,s=1,oN=round(Na[5],1),oF=round(Fa[5],1),eN=Na[4],eF=Fa[4],face=sum(g.get(k)!=c for k,c in HD.items()));return g
    if p.get('cross'):lay(T);lay(Fa[0])
    else:lay(Fa[0]);lay(T)
    lay(PF);lay(Fa[1]);lay(Fa[2])
    if p.get('nback'):lay(Na[0])
    lay(PN);lay(HD)
    if p.get('trail') and blade:lay({k:c for k,c in trail2(**p['trail']).items() if k not in HD})
    if blade:
        sw=sword2(hilt,lean,s);lay(sw)
    if not p.get('hidFL'):lay(fistat(FL,(53,73),True,Fa[3],low))
    if not p.get('nback'):lay(Na[0]);lay(PN);lay({k:c for k,c in HD.items() if k not in(sw if blade else {})})
    lay(Na[1]);lay(Na[2]);lay(fistat(FU,(57,65),False,Na[3],hilt))
    seen=set()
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
    tip=along(hilt,lean,64*s)
    p['_']=dict(lean=round(lean),s=round(s,2),oN=round(Na[5],1),oF=round(Fa[5],1),far=i1,near=i2,face=sum(g.get(k)!=c for k,c in HD.items()),tip=[round(v) for v in tip])
    return g
