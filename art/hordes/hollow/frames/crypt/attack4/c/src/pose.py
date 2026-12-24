import sys; sys.dont_write_bytecode=True
from parts import *
from collections import Counter
ORD=''.join(PAL)
def arr(g): return np.array([[0 if k=='.' else ORD.index(k)+1 for k in r] for r in g],np.int32)
def epx(a):
    h,w=a.shape; o=np.repeat(np.repeat(a,2,0),2,1)
    p=np.pad(a,1,mode='constant');A=p[:-2,1:-1];B=p[1:-1,2:];C=p[1:-1,:-2];D=p[2:,1:-1]
    o[0::2,0::2]=np.where((C==A)&(C!=D)&(A!=B),A,a);o[0::2,1::2]=np.where((A==B)&(A!=C)&(B!=D),B,a)
    o[1::2,0::2]=np.where((D==C)&(D!=B)&(C!=A),C,a);o[1::2,1::2]=np.where((B==D)&(B!=A)&(D!=C),D,a)
    return o
def e8(g): return epx(epx(epx(np.pad(arr(g),2))))
def turn(o,s8,piv,at,deg,shade=None):
    """lay sprite s8 (8x, 2 px pad) on canvas o, its point piv on at, turned deg clockwise"""
    t=math.radians(deg);c,s=math.cos(t),math.sin(t);H,W=s8.shape
    r=int(max(H,W)/8*1.5)+2; dk=arr([['d']])[0,0]
    for y in range(max(0,int(at[1])-r),min(N,int(at[1])+r)):
        for x in range(max(0,int(at[0])-r),min(N,int(at[0])+r)):
            v=Counter()
            for sy in(.17,.5,.83):
                for sx in(.17,.5,.83):
                    dx,dy=x+sx-at[0],y+sy-at[1];u,w=dx*c+dy*s,-dx*s+dy*c
                    X,Y=int(math.floor((u+piv[0]+2)*8)),int(math.floor((w+piv[1]+2)*8))
                    v[int(s8[Y,X]) if 0<=X<W and 0<=Y<H else 0]+=1
            if v[0]>=5: continue
            k=max((q,kk) for kk,q in v.items() if kk)[1]
            k=ORD[k-1]; o[y][x]=(shade or {}).get(k,k)
def over(o,l,dx=0,dy=0):
    for y in range(N):
        for x in range(N):
            k=l[y][x]
            if k!='.' and 0<=y+dy<N and 0<=x+dx<N: o[y+dy][x+dx]=k
DARK={'n':'g','F':'c','z':'c','g':'c','c':'a','t':'a','a':'b','b':'f','p':'j','j':'h','h':'m'}
# --- hammer: the head is rest.png's own, turned about the collar ------------------------------------------
def headsrc():
    b=blank()
    for y in range(66,97):
        for x in range(103,128):
            i,j=x-54,y-49
            if (i>=50 and j<=33) or i>=55 or(i>=54 and j>=43): b[y][x]=G[y][x]
    for j in range(33,46):
        a=round(51.5+(j-33)*.33)
        for i in range(a,60):
            k=b[j+49][i+54]
            if k=='.' or (i<56 and k in 'defmx'): b[j+49][i+54]='d' if i==a else 'a'
    for y in range(75,83):                    # the gem comes off: it is set whole, last, so it never turns into a cross
        for x in range(116,122):
            if b[y][x] in 'qwHrsifl' or (x>=117 and b[y][x] in 'hbI' and 76<=y<=81): b[y][x]='c'
    return b
_h=headsrc(); HEAD=[r[100:130] for r in _h[64:98]]; H8=e8(HEAD)
A0=-18.4; PIV=(111.5-100,85-64); LEN=45
def edge(o,l):
    pass
def hammer(o,col,deg,flare=0):
    r=math.radians(deg);dx,dy=math.cos(r),math.sin(r);nx,ny=-dy,dx
    if ny>0 or (abs(ny)<1e-6 and nx>0): nx,ny=-nx,-ny
    for y in range(N):
        for x in range(N):
            ax,ay=x+.5-col[0],y+.5-col[1];a=ax*dx+ay*dy;b=ax*nx+ay*ny
            if -LEN<=a<=2 and abs(b)<=2.6:
                pom=a<-LEN+6
                o[y][x]=('j' if b>.4 else 'h') if pom and abs(b)<=1.55 and a>-LEN+1 else ('c' if b>.5 else 'a' if b>-.6 else 'E') if abs(b)<=1.55 and a>-LEN+1 else 'd'
    l=blank();turn(l,H8,PIV,col,deg-A0)
    m=[[l[y][x]!='.' for x in range(N)] for y in range(N)]
    nb=lambda g,x,y:(g[y-1][x],g[y+1][x],g[y][x-1],g[y][x+1])
    f=[[0<y<N-1 and 0<x<N-1 and m[y][x] and all(nb(m,x,y)) for x in range(N)] for y in range(N)]
    f=[[0<y<N-1 and 0<x<N-1 and f[y][x] and sum(nb(f,x,y))>=2 for x in range(N)] for y in range(N)]
    for y in range(1,N-1):                    # a clean one-pixel line round what is left
        for x in range(1,N-1):
            if f[y][x]:
                if l[y][x] in 'dexfC' and not all(nb(f,x,y)): l[y][x]='b'
                o[y][x]=l[y][x]
            elif any(nb(f,x,y)): o[y][x]='d'
            if not f[y][x]: l[y][x]='.'
    # the gem
    t=math.radians(deg-A0);c,s=math.cos(t),math.sin(t);gu,gw=119.1-111.5,79.6-85
    gx,gy=col[0]+gu*c-gw*s,col[1]+gu*s+gw*c
    for y in range(int(gy)-9,int(gy)+10):
        for x in range(int(gx)-9,int(gx)+10):
            if not(0<=x<N and 0<=y<N) or l[y][x]=='.': continue
            ax,ay=x+.5-gx,y+.5-gy;u,w=ax*c+ay*s,-ax*s+ay*c
            e=(u/1.9)**2+(w/2.9)**2;e2=(u/3)**2+(w/4)**2;e3=(u/4.3)**2+(w/5.3)**2
            if e<=1: o[y][x]=('F' if flare==2 and e<.35 else 'H' if flare or ax+ay<0 else 'q') if (flare or ax+ay<1.6) else 'w'
            elif e2<=1: o[y][x]='q' if flare==2 else 'w' if flare else 'r'
            elif flare==2 and e3<=1 and o[y][x]!='d': o[y][x]='w'
def on(col,deg,d): r=math.radians(deg);return col[0]-d*math.cos(r),col[1]-d*math.sin(r)
def ik(s,f,a,b,side):
    dx,dy=f[0]-s[0],f[1]-s[1];d=math.hypot(dx,dy)
    if d>a+b-.3: print('   STRETCH %.1f of %.1f'%(d,a+b))
    d2=max(abs(a-b)+.2,min(d,a+b-.3));k=(a*a-b*b+d2*d2)/(2*d2);h=math.sqrt(max(0,a*a-k*k));ux,uy=dx/d,dy/d
    return s[0]+ux*k-side*uy*h,s[1]+uy*k+side*ux*h
def ang(p,q): return math.degrees(math.atan2(q[1]-p[1],q[0]-p[0]))
def leg(o,l,foot,knee,hip,k,kd,hipdx):
    """foot planted; the knee goes k forward and kd down (shin rows give way), the thigh runs on up under the belt"""
    for y in range(N-1,-1,-1):
        for x in range(N):
            c=l[y][x]
            if c=='.':continue
            if y>=foot: X,Y=x,y
            elif y>knee:
                f=(foot-y)/(foot-knee);X=x+round(k*f);Y=y+round(kd*f)
            else:
                f=min(1,(knee-y)/(knee-hip));X=x+round(k+(hipdx-k)*f);Y=y+kd
            o[Y][X]=c
def cape(o,dx,dy,sway):
    for y in range(N):
        for x in range(N):
            c=CAPE[y][x]
            if c!='.':
                X=x+dx+round(sway*max(0,(y-86)/30)**1.4)
                if y+dy<N:o[y+dy][X]=c
F8,C8,U8,NF8,FF8=map(e8,(FORE,COP,UPPER,NFIST,FFIST))
SN,SF=(69.5,69),(97,70); UA,FA,UB,FB=17,18.5,15,16
def frame(p):
    """p: dx,dy torso; k,kd knees; near = the near fist's place; deg = the shaft; far = how far the far fist sits from the collar"""
    dx,dy=p['dx'],p['dy'];deg=p['deg'];col=on(p['near'],deg,-(LEN-16)); nf=p['near'];ff=on(col,deg,p.get('far',7))
    ln=p.get('lean',0);sh=lambda y:round(ln*max(0,86-y)/36);TT=blank()
    for y in range(N):
        for x in range(N):
            if TORSO[y][x]!='.':TT[y][x+sh(y)]=TORSO[y][x]
    o=blank()
    cape(o,dx,dy,p.get('sway',0))
    s=(SF[0]+dx+sh(70)+p.get('sx',0),SF[1]+dy); t=math.radians(deg+18)
    wr=(ff[0]+(-3.5)*math.cos(t)-2.5*math.sin(t),ff[1]+(-3.5)*math.sin(t)+2.5*math.cos(t))
    e=ik(s,wr,p.get('ub',UB),p.get('fb',FB-3),p.get('fs',1))
    def fararm(s=s,e=e,wr=wr):
        turn(o,F8,(1,6),s,ang(s,e),DARK);turn(o,F8,(4,6),e,ang(e,wr),DARK);turn(o,C8,(4.5,4.5),e,0,DARK)
    if not p.get('front'): fararm()
    leg(o,FLEG,120,108,90,p['k'],p['kd'],dx)
    leg(o,NLEG,124,107,90,p['k'],p['kd'],dx)
    over(o,TAB,dx,dy);over(o,TT,dx,dy)
    if p.get('front'):                        # reaching down past his side: the arm before the body, his far shoulder plate over it
        fararm()
        for y in range(55,72):
            for i in range(33,42):
                k=TORSO[y][X0+i]
                if k!='.': o[y+dy][X0+i+dx+sh(y)]=k
    if p.get('belly'):                        # as at rest: the far forearm comes round before the belly, under the shaft
        b=(p['belly'][0],p['belly'][1]);turn(o,F8,(17-math.hypot(wr[0]-b[0],wr[1]-b[1])-1,6),b,ang(b,wr),DARK)
    hammer(o,col,deg,p.get('flare',0))
    turn(o,FF8,(5,5),ff,deg+18)
    s=(SN[0]+dx+sh(69),SN[1]+dy);t=math.radians(deg+18)
    L2=p.get('fl',FA);e=ik(s,nf,UA,L2,p.get('ns',1))
    a=ang(s,e)
    turn(o,F8,(0,6),(s[0]+2*math.cos(math.radians(a)),s[1]+2*math.sin(math.radians(a))),a)
    turn(o,U8,(6,-1),s,(a-95)*(1 if a>60 else .5+.5*max(0,a)/60))
    turn(o,F8,(17-min(17,L2+1),6),e,ang(e,nf));turn(o,C8,(4.5,4.5),e,0)
    # the shoulder plate back on top of the arm
    for y in range(57,72):
        for i in range(2,20):
            k=TORSO[y][X0+i]
            if k!='.' and i<=(19 if y>60 else 12): o[y+dy][X0+i+dx+sh(y)]=k
    turn(o,NF8,(4.5,4.5),nf,deg+18)
    finish(o)
    for y in range(127,132):                  # planted feet: rest.png's own soles
        for x in range(66,103): o[y][x]=G[y][x]
    print(p.get('n'),'collar',[round(v) for v in col],'far fist',[round(v) for v in ff],'elbow',[round(v) for v in e])
    return o
def finish(o):
    """no holes, no spikes, no loose bits, a dark line all round"""
    def flood(test,st):
        seen=set(st);q=list(st)
        while q:
            x,y=q.pop()
            for a,b in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if 0<=a<N and 0<=b<N and (a,b) not in seen and test(a,b): seen.add((a,b));q.append((a,b))
        return seen
    out=flood(lambda a,b:o[b][a]=='.',[(0,0)])
    done=set()
    for y in range(N):
        for x in range(N):
            if o[y][x]=='.' and (x,y) not in out and (x,y) not in done:
                h=flood(lambda a,b:o[b][a]=='.',[(x,y)]);done|=h
                if len(h)<=12:
                    for a,b in h:o[b][a]='d'
    big=max((flood(lambda a,b:o[b][a]!='.',[(x,y)]) for x,y in((88,75),)),key=len)
    for y in range(N):
        for x in range(N):
            if o[y][x]!='.' and (x,y) not in big:o[y][x]='.'
    for _ in range(2):
        k=[(x,y) for y in range(1,N-1) for x in range(1,N-1) if o[y][x]!='.' and (o[y-1][x],o[y+1][x],o[y][x-1],o[y][x+1]).count('.')>=3]
        for x,y in k:o[y][x]='.'
    k=[(x,y) for y in range(1,N-1) for x in range(1,N-1) if o[y][x]not in'.defxC' and '.' in(o[y-1][x],o[y+1][x],o[y][x-1],o[y][x+1])]
    for x,y in k:o[y][x]='d'
def img(o):
    i=Image.new('RGBA',(N,N))
    for y in range(N):
        for x in range(N):
            if o[y][x]!='.': i.putpixel((x,y),PAL[o[y][x]])
    return i
