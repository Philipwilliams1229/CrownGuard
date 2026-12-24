"""The Hollow King's side view as cut parts of king-3.png, posed by script. Coordinates are the still's own; the canvas adds OX, OY.
body0.png = king-3 without arms and sword (PixelLab inpaint, snapped to his palette); loop.py holds the 14 poses: python3 loop.py"""
import sys,math,random,json
from pathlib import Path
H=Path(__file__).resolve().parent
P=H.parents[1]/'parts'
sys.path[:0]=[str(H),str(P)]
sys.dont_write_bytecode=True
from pal import *
from turn import turn
R=H.parents[3]
W0,H0=232,168;OX,OY=72,26
still,_=load(R/'king/pick/king-3.png')
body,_=load(H/'body0.png')
def poly(p,x,y):
    c=False
    for i in range(len(p)):
        a,b=p[i],p[i-1]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
    return c
# --- mend the armless body: the waist in plain dark plate, the right cloak edge up to the shoulder, no left-over guard
for y in range(52,67):
    for x in range(33,75):
        if x>=57 and y<66 or 34<=x<=59 and y>=57 and not(48<=x<=56 and y<58):body.pop((x,y),None)
put(body,33,52,['....55555544333KKKK......KKKK5Kk',
 '....5k555444434kCKK......KKKk55k',
 '...5kk45k444434kKB......KKKkk5k',
 '...kkk5445444443KCKKBKKCKK4kk5kS',
 '...kkk5544455455KKCCBCCKK45kk5kS',
 '....kkk4455445554kKKCKKK554kk5kSR',
 '....kkk5443444433kKC3CKk4544k5kSR',
 '....kkkk5544333224kKKKk34455kkkSQ',
 '....kkkkk5554444433333444555kkkSQR',
 '....kkkkkKKK5555444444455KKKkkkSQR',
 '....kkkkk554KKKKKKKKKKKKK555kkkSQQ',
 '....kkkkk5443322112233444455kkkSRQ',
 '....kkkk554443333333344444555kkSRQR',
 '....kkkk5K55444444444444555K5kkSRQR',
 '....kkkK5ddKKKKKKKKKKKKKKKdeK5kkSRQR'])
for y in range(67,86):
    n=66+(y-67)//4
    for x in range(61,n+1):
        if body.get((x,y),'k') in 'k5SK' or x>62:body[x,y]='kkSRQQPQQQ'[min(x-60,8)] if x<n else 'k'
    if (n,y) in body:body[n,y]='k'
for y in range(52,67):
    r=[x for x in range(60,75) if (x,y) in body]
    if r:body[max(r)+1,y]='k'
for y in range(44,59):
    for x in range(46,58):
        if (x,y) in still:body[x,y]=still[x,y]
# --- layers
def cut(f):return {k:c for k,c in body.items() if f(*k)}
def nl(x,y):   # near leg
    return y>=69 and (33<=x<=44 if y<76 else (33<=x<=43 if y<84 else (33<=x<=41 if y<93 else (30<=x<=41 if y<104 else 29<=x<=41)))) and not(y<100 and body[x,y]=='k' and (x<=34 and y<93 or x>=43)) and not(body[x,y] in 'k5' and y>=93 and x>=40 and y<104)
def fl(x,y):
    if y>=106 and 50<=x<=53:return body[x,y] not in 'WXYQR'
    return y>=68 and 53<=x<=66 and (x<=59 if y<103 else True) and not(x>=57 and y<103 and body[x,y] in 'k') and not (y>=103 and x>=61 and y<104)
def tab(x,y):return 67<=y<=106 and 43<=x<=54 and not fl(x,y) and not nl(x,y) and body[x,y] in 'WXYK'
LEGN=cut(nl);LEGF=cut(fl);LEGF.update({(50,107):'K',(50,108):'K',(51,109):'K',(51,107):'5',(51,108):'5'});[body.pop((x,y),None) for x in range(44,50) for y in range(106,111) if body.get((x,y),'W') not in 'WXYQR'];TAB=cut(tab)
UP=cut(lambda x,y:y<69 and not(x<=33 and y>=52) and not (x<=30 and y>=51) and not(x>=60 and y>=52) and body[x,y] and not(33<=x<=40 and y>=58 and body[x,y]=='k'))
own=set(LEGN)|set(LEGF)|set(TAB)|set(UP)
CAPE={k:c for k,c in body.items() if k not in own}
HEAD,hs=load(P/'side-head.png');HEAD={(x+41,y+24):c for (x,y),c in HEAD.items()}
for y in range(24,46):                       # the head leaves UP; dark collar behind it
    for x in range(38,58):
        if (x,y) in HEAD:
            UP.pop((x,y),None)
            if y>=36:UP[x,y]='K'
# lining: solid behind the legs down to the ragged hem
for y in range(52,101):
    xs=[x for (x,yy) in CAPE if yy==y]
    if not xs:continue
    for x in range(min(xs),max(xs)):
        if y<=95+(x*7//3)%6:CAPE.setdefault((x,y),'k')
def sheared(L,y0,y1,top,bot,drop=0,pw=1.0,fx=None):
    """rows y0..y1 slide from top=(dx,dy) to bot=(dx,dy); drop rows go when the body sinks"""
    o={}
    for (x,y),c in sorted(L.items(),key=lambda k:(k[0][1],k[0][0])):
        t=min(1,max(0,(y-y0)/(y1-y0)))
        dx=top[0]+(bot[0]-top[0])*t**pw;dy=top[1]+(bot[1]-top[1])*t
        if fx:dx+=fx(x,y,t)
        q=(x+round(dx),y+round(dy))
        o[q]=c
    return o
def img(L):
    x0=min(x for x,y in L);y0=min(y for x,y in L);x1=max(x for x,y in L);y1=max(y for x,y in L)
    i=Image.new('RGBA',(x1-x0+1,y1-y0+1),(0,0,0,0))
    for (x,y),c in L.items():i.putpixel((x-x0,y-y0),C[c]+(255,))
    return i,(x0,y0)
def stamp(L,piv,deg,at,flip=False):
    """turn layer L about piv by deg (clockwise on screen) and lay piv on at"""
    i,(x0,y0)=img(L);im,(ax,ay)=turn(i,(piv[0]-x0,piv[1]-y0),deg,flip=flip,drawn=0)
    o={}
    for y in range(im.height):
        for x in range(im.width):
            p=im.getpixel((x,y))
            if p[3]:o[x+round(at[0])-ax,y+round(at[1])-ay]=L2(p)
    return o
def L2(p):return L_[p[:3]]
L_=L.copy() if False else {v:k for k,v in C.items()}
def rim(L,cols='345123'):          # close the ink line round a stamp
    o=dict(L)
    for (x,y),c in L.items():
        if c in 'Kk':continue
        for d in((1,0),(-1,0),(0,1),(0,-1)):
            q=(x+d[0],y+d[1])
            if q not in L:o[q]='K'
    return o
# --- arm parts, from the still
def scut(x0,y0,rows):return {(x0+i,y0+j):c for j,r in enumerate(rows) for i,c in enumerate(r) if c!='.'}
FORE=scut(38,60,['..KKKKKKKKKKKKKK.',
                 '.K444444555555Kec',
                 'K3322334444555Kcb',
                 'K311C33334444Kecb',
                 'K333CCC3334443Keb',
                 'K444333333444Kecb',
                 'K5444444444445Kec',
                 '.K55444554445Kecc',
                 '..KKKKKKKKKKKKKK.'])          # near bracer and gold cuff: elbow end (39,64), wrist (55,64)
UPPER=scut(33,52,['..4444...',
                  'K554444K.',
                  'K543334K.',
                  'K5bC34kK.',
                  'K4433344K',
                  'K5443334K',
                  'K5444344K',
                  '.K44444K.',
                  '.K55455K.',
                  '..KKKKK..'])                   # near upper arm: top (37,52), elbow (37,62)
FOREF={(x,y-(y>62)-(y>66)):c for (x,y),c in FORE.items() if y not in(62,66)}  # the far one, two rows slimmer
COUT=scut(0,0,['..KKK..',
               '.Ka34K.',
               'Kb3114K',
               'Kb2134K',
               'Kc4344K',
               '.Kc55K.',
               '..KKK..'])                        # elbow plate, middle (3,3)
def ld(n,at):
    g,_=load(P/n);return {(x+at[0],y+at[1]):c for (x,y),c in g.items()}
FU=ld('side-fist-upper.png',(52,61));FL=ld('side-fist-lower.png',(49,69));FFA=ld('side-far-forearm.png',(60,62))
UN,FN=13,18
def ik(s,h,a,b,side):
    dx,dy=h[0]-s[0],h[1]-s[1];d=math.hypot(dx,dy);dd=min(max(d,abs(a-b)+1),a+b-.3)
    c=(a*a+dd*dd-b*b)/(2*a*dd);an=math.acos(max(-1,min(1,c)));t=math.atan2(dy,dx)+side*an
    return (s[0]+a*math.cos(t),s[1]+a*math.sin(t)),d-(a+b)
def deg(a,b):return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
def limb(L,piv,ang0,ang,at):
    """L drawn pointing ang0 (screen degrees); lay it pointing ang, lit side up"""
    if ang0==0 and abs((ang+180)%360-180)>90:
        return stamp({(-x,y):c for (x,y),c in L.items()},(-piv[0],piv[1]),(ang-180+180)%360-180,at)
    return stamp(L,piv,(ang-ang0+180)%360-180,at)
def arm(s,h,side,far=False,grip=0,ua=UN,fa=FN):
    e,over=ik(s,h,ua,fa,side)
    up=limb(UPPER,(37,52),90,deg(s,e),s)
    a=deg(e,h);fo=limb(FOREF if far else FORE,(39,63 if far else 64),0,a,e)
    co={(x+round(e[0])-3,y+round(e[1])-3):c for (x,y),c in COUT.items()}
    if far:
        D={'1':'3','2':'3','3':'4','4':'5','C':'3','a':'b','b':'c'}
        up={k:D.get(c,c) for k,c in up.items()};co={k:D.get(c,c) for k,c in co.items()}
        D={'1':'2','C':'3','3':'4','2':'3'}
        fo={k:D.get(c,c) for k,c in fo.items()}
    return up,fo,co,a,e,over
def fistat(F,mid,cuffright,a,at):
    """fist turned with its forearm; a = forearm angle (screen). FU's cuff is on its left, FL's on its right"""
    base=150 if cuffright else 0
    d=(a-base+180)%360-180
    if abs(d)>90:
        F={(-x,y):c for (x,y),c in F.items()};mid=(-mid[0],mid[1]);d=(d-180+180)%360-180
    return stamp(F,mid,d,at)
def sword(at,lean):
    im,(ax,ay)=turn(str(P/'sword.png'),(6.7,66.6),(lean+180)%360-180)
    o={}
    for y in range(im.height):
        for x in range(im.width):
            p=im.getpixel((x,y))
            if p[3]:o[x+round(at[0])-ax,y+round(at[1])-ay]=L_[p[:3]]
    return o
def along(at,lean,d):  # d px from upper fist toward the tip
    t=math.radians(lean);return at[0]+d*math.sin(t),at[1]-d*math.cos(t)
def noise(seed):
    rnd=random.Random(seed);G={}
    def n(u,v):
        i,j=math.floor(u),math.floor(v);a,b=u-i,v-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
        q=lambda p:G.setdefault(p,random.Random(hash((seed,)+p)).random())
        return (q((i,j))*(1-a)+q((i+1,j))*a)*(1-b)+(q((i,j+1))*(1-a)+q((i+1,j+1))*a)*b
    return n
def trail(p0,p1,seed,rmin=26,span=1.0,power=1.0):
    """the flame the edge leaves behind it between two sword poses (hilt,lean): long licks along the arc, full at the blade,
    torn into tongues behind it, longest toward the tip. rmin = where along the blade it starts; span = how much of the arc it fills"""
    (h0,l0),(h1,l1)=p0,p1;n=noise(seed);o={}
    for r2 in range(rmin*2,129):
        r=r2/2;f=(r-rmin)/(64-rmin)
        reach=span*(.30+.70*min(1,f*1.25))*(1 if f<.93 else .72)
        arc=abs(math.radians(l1-l0))*r
        for i in range(int(arc*2)+1):
            s=i/2;t=s/arc                                   # px behind the blade
            if t>reach:break
            q=t/reach
            v=n(r/3.1,s/15)*.62+n(r/1.7+40,s/7)*.38          # streaks: thin across, long along the arc
            if v<.10+q*.62:continue
            h=(h0[0]+(h1[0]-h0[0])*(1-t),h0[1]+(h1[1]-h0[1])*(1-t));l=l0+(l1-l0)*(1-t)
            x,y=along(h,l,r);m=v-(.10+q*.62)
            c='t' if m>.36 and q<.5 else 'u' if m>.10 else 'v'
            if m>.64 and q<.10:c='o'
            k=(round(x),round(y))
            if k not in o:o[k]=c
    return despk(o)
def despk(o):
    for _ in range(2):
        n={}
        for k,c in o.items():
            s=sum((k[0]+a,k[1]+b) in o for a,b in((1,0),(-1,0),(0,1),(0,-1)))
            if s>=2:n[k]=c
        o=n
    return o
def pose(p,parts=False):
    """p: up (dx,dy) of the trunk, hip (dx,dy), fn / ff foot shifts, cape hem lag, shN / shF extra shoulder turn, hilt, lean, head"""
    g={}
    def lay(L,clip=None):
        for k,c in L.items():
            if clip is None or clip(*k):g[k]=c
    up=p.get('up',(0,0));hip=p.get('hip',up);hem=p.get('hem',(0,0));fn=p.get('fn',(0,0));ff=p.get('ff',(0,0))
    wav=p.get('wave',0);ph=p.get('ph',0)
    fx=lambda x,y,t:wav*t*math.sin(t*4.2+ph+(x>50)*.6)
    lay(sheared(CAPE,50,108,up,hem,pw=1.35,fx=fx))
    hilt,lean=p['hilt'],p['lean'];low=along(hilt,lean,-8)
    lay(sheared(LEGF,69,103,hip,ff));lay(sheared(TAB,66,104,hip,p.get('tab',hem),pw=1.3));lay(sheared(LEGN,69,103,hip,fn))
    sN=(36+up[0]+p.get('sN',(0,0))[0],52+up[1]+p.get('sN',(0,0))[1]);sF=((64 if p.get('cross') else 60)+up[0]+p.get('sF',(0,0))[0],49+up[1]+p.get('sF',(0,0))[1])
    Fa=arm(sF,low,p.get('eF',-1),True,ua=p.get('uF',14),fa=p.get('fF',17));Na=arm(sN,hilt,p.get('eN',1))
    hd=p.get('head',(0,0));HD={(x+up[0]+hd[0],y+up[1]+hd[1]):c for (x,y),c in HEAD.items()}
    pn=p.get('pN',(0,0));PN={(x+up[0]+pn[0],y+up[1]+pn[1]):c for (x,y),c in UP.items() if 26<=x<=39 and 43<=y<=52 and not(x>37 and y<46)}
    pf=p.get('pF',(0,0));PF={(x+up[0]+pf[0],y+up[1]+pf[1]):c for (x,y),c in UP.items() if 56<=x<=66 and 37<=y<=52}
    TR={(x+up[0],y+up[1]):c for (x,y),c in UP.items()}
    if p.get('cross'):lay(TR);lay(Fa[0])
    else:lay(Fa[0]);lay(TR)
    lay(PF)
    order=p.get('order','FSN')
    sw=sword(hilt,lean)
    lay(HD)
    lay(Fa[1]);lay(Fa[2])
    if p.get('trail'):
        T=trail(*p['trail'],**p.get('tk',{}));lay({k:c for k,c in T.items() if k not in HD})
    if p.get('nearfirst'):lay(Na[0]);lay(PN);lay(Na[1]);lay(Na[2])
    lay(sw)
    if not p.get('hidFL'):lay(fistat(FL,(53,73),True,Fa[3],low))
    if not p.get('nearfirst'):lay(Na[0]);lay(PN);lay(Na[1]);lay(Na[2])
    lay(fistat(FU,(57,65),False,Na[3],hilt))
    seen=set()
    for k in list(g):
        if k in seen:continue
        st=[k];comp=[]
        seen.add(k)
        while st:
            a=st.pop();comp.append(a)
            for d in((1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)):
                q=(a[0]+d[0],a[1]+d[1])
                if q in g and q not in seen:seen.add(q);st.append(q)
        if len(comp)<9:
            for a in comp:g.pop(a)
    p['_']=dict(overN=round(Na[5],1),overF=round(Fa[5],1),eN=[round(v) for v in Na[4]],eF=[round(v) for v in Fa[4]],face=sum(g.get(k)!=c for k,c in HD.items()))
    return g
def show(gs,f,z=4,bg=(120,120,110,255),box=None):
    x0,y0,x1,y1=box or(0,0,W0,H0)
    a=Image.new('RGBA',((x1-x0)*len(gs),y1-y0),bg)
    for i,g in enumerate(gs):
        for (x,y),c in g.items():
            X,Y=x+OX-x0,y+OY-y0
            if 0<=X<x1-x0 and 0<=Y<y1-y0:a.putpixel((X+i*(x1-x0),Y),C[c]+(255,))
    a.resize((a.width*z,a.height*z),0).save(f)
