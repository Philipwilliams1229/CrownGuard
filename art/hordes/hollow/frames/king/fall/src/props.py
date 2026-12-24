"""Loose pieces of the Hollow King for THE CROWN FALLS: everything he is made of, each its own stamp with a middle to turn about.
Cut from king-3 through rig2.py; the bones, the bare skull top and the empty crown are drawn here in his colours."""
from rig2 import *
from collections import Counter
def closed(L):
    o=rim(L);return o
def outl(L):                                        # full ink line, corners left open
    o=dict(L)
    for (x,y) in L:
        for a,b in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+a,y+b) not in L and L[x,y] not in 'Kk':o[x+a,y+b]='K'
    return o
def mid(L):
    xs=[x for x,y in L];ys=[y for x,y in L];return ((min(xs)+max(xs))/2,(min(ys)+max(ys))/2)
G=lambda s:scut(0,0,s.strip('\n').split('\n'))
DEAD={'o':'K','t':'K','u':'K','v':'K'}
CUIR={k:c for k,c in TRK.items() if k[1]>=43 and k[0]>=34 and not(k[0]==59)}
CUIR=outl({k:c for k,c in CUIR.items() if not(k[1]==43 and k[0]<40)})
CUIRD={k:DEAD.get(c,c) for k,c in CUIR.items()}
SKULL={k:c for k,c in HEAD.items() if k[1]>=36}
SKULL.update(scut(40,31,['......KKKKKK......','....KKCBBBBCKK....','...KCCBAAABBBCK...','...K5DCBAAABBBK...','...KK5DCBBBBCBBK..']))
SKULLD={k:DEAD.get(c,c) for k,c in SKULL.items()}
CROWN={k:c for k,c in HEAD.items() if k[1]<=33};CROWN.update(scut(40,34,['...KKeddcccbK.....','.....KKKKKKK......']))
PN_=outl({k:c for k,c in PADN.items() if k!=(26,53) and k[0]<47});PF_=outl({k:c for k,c in PADF.items() if k[0]<62 and k!=(56,36)})
FEM=G("""
.KK...........KK.
KABKKKKKKKKKKKABK
KBABBAAABBBBCBBCK
.KCBCCCCCCDCCBCK.
KBCKKKKKKKKKKKCCK
.KK...........KK.
""")
ARMB=G("""
.KK........KK.
KABKKKKKKKKBAK
KBCBAABBCCBCCK
KCCKKKKKKKKCDK
.KK........KK.
""")
RIB=G("""
...KKKKK..
.KKABBBBK.
KABKKKKCBK
KBK....KCK
KCK.....K.
.K........
""")
def vote(L,f,ss=5):
    """push layer L through f(x,y)->(x,y); every new pixel takes the colour most of it is covered by"""
    V={}
    for (x,y),c in L.items():
        for i in range(ss):
            for j in range(ss):
                X,Y=f(x-.5+(i+.5)/ss,y-.5+(j+.5)/ss);V.setdefault((round(X),round(Y)),Counter())[c]+=1
    return {k:v.most_common(1)[0][0] for k,v in V.items()}
def quad(L,box,TL,TR,BR,BL,bow=0):
    """box of L (x0,y0,x1,y1) laid into a four-cornered patch; bow lifts its middle"""
    x0,y0,x1,y1=box
    def f(x,y):
        u=(x-x0)/(x1-x0);v=(y-y0)/(y1-y0);a=(1-u)*(1-v);b=u*(1-v);c=u*v;d=(1-u)*v
        return a*TL[0]+b*TR[0]+c*BR[0]+d*BL[0],a*TL[1]+b*TR[1]+c*BR[1]+d*BL[1]-bow*4*v*(1-v)
    o=vote(L,f,9)
    for (x,y),c in list(o.items()):
        if c in 'PQRS' and any((x+a,y+b) not in o for a,b in((1,0),(-1,0),(0,1),(0,-1))):o[x,y]='k'
    return o
def at(L,xy,ang=0,flip=False,piv=None):
    if flip:L={(-x,y):c for (x,y),c in L.items()}
    p=piv or mid(L)
    if abs(ang)<2:return {(x+round(xy[0]-p[0]),y+round(xy[1]-p[1])):c for (x,y),c in L.items()}
    return stamp(L,p,ang,xy)
BARE,_=load(P/'sword.png');BARE={k:c for k,c in BARE.items() if c not in 'otuv'}
BARE=outl(BARE)
def bare(hilt,lean):                                # the dead blade: his sword without its fire
    return stamp(BARE,(6.7,66.6),lean-19.3,hilt)
CUIRD=G("""
.........KKKKKKKKKKK......
.......KKKKKKKKKKKKKKK....
....KKK4dKKKKKKKKKKKd4K...
..KK44433bbdKKKKKdbb344K..
.K4443322334dbbbbd32344K..
.K44332112KKKKKKKKK1234K..
K4443211KKCKKKKKKCKK235K..
K444322KKCBKKAAKKBCKK34K..
K444322KCBKKKBBKKKBCK34K..
K444332KBKKBBCCBBKKBK34K..
K544332KKABBKCCKBBBKK34K..
K544433KCKKKKBCKKKKCK45K..
K544433KKBBBBCCBBBCKK45K..
.K544433KCKKKBCKKKCK45K...
.K55444KKKBBBCCBBCKK45K...
.K555444KKKKKCCKKKK445K...
..K555444433KKKK33445K....
..KK55554444333444455K....
...KbbbccKKKKKKKKKcbK.....
...K44433221122334445K....
...K55444433334444455K....
...KdddccKKKKKKKKcddK.....
....KKKKK.......KKKK......
""")
def cloth(T,H,slump=.5,rag=3,seed=1,dark=0,folds=1):
    """purple rag as a fan of folds: T = points along its top, H = the hem points under them; slump > 0 = falls steep, then spreads flat"""
    o={};n=len(T);rnd=random.Random(seed);J=[rnd.uniform(0,1) for _ in range(99)]
    L=int(max(math.dist(a,b) for a,b in zip(T,H))*2.5)+2;W=int(sum(math.dist(H[i],H[i+1]) for i in range(n-1))*2.5)+2
    for i in range(W+1):
        u=i/W*(n-1);a=min(int(u),n-2);f=u-a;s=f*f*(3-2*f)
        lip=lambda A:(A[a][0]+(A[a+1][0]-A[a][0])*f,A[a][1]+(A[a+1][1]-A[a][1])*f)
        t,h=lip(T),lip(H);fr=(u*folds)%1
        cut=J[int(i/6)%99]*.10
        for j in range(L+1):
            v=j/L
            if v>1-cut:break
            x=t[0]+(h[0]-t[0])*v**(1+slump*.7);y=t[1]+(h[1]-t[1])*(1-(1-v)**(1+slump))
            c='P' if fr<.34 else 'Q' if fr<.68 else 'R' if fr<.9 else 'S'
            if v<.10 or dark:c={'P':'Q','Q':'R','R':'S','S':'S'}[c]
            if (1-v)*L/2.5<rag+J[int(i/4)%99]*2:c='g' if fr<.5 else 'h'
            if (1-v)*L/2.5<rag*.5 and J[int(i/3)%99]<.4:continue
            o[round(x),round(y)]=c
    o=outl(o);return {k:('k' if c=='K' else c) for k,c in o.items()}
def skew(L,k,xy):                                   # tilt by whole-pixel steps, lines stay clean
    m=mid(L);return {(x+round(xy[0]-m[0]),y+round(xy[1]-m[1]+(x-m[0])*k)):c for (x,y),c in L.items()}
CUIRD=G("""
.........KKKKKKKKKKK......
.......KKKKKKKKKKKKKKK....
....KKK4dKKKKKKKKKKKd4K...
..KK44433bbdKKKKKdbb344K..
.K4443322334dbbbbd32344K..
.K44332112KKKKKKKK21234K..
K4443211KKKKKKKKKKKK235K..
K444322KKKBBKCCKBBKKK34K..
K444322KKBKKKBBKKKBKK34K..
K444332KKKKKKBCKKKKKK34K..
K544332KKBBBKBCKBBBKK34K..
K544433KKCKKBCCBKKCKK45K..
K544433KKKKKKBCKKKKKK45K..
.K544433KKBBKCCKBBKK45K...
.K55444KKKCKBCCBKCKK45K...
.K555444KKKKKKKKKKK445K...
..K555444433KKKK33445K....
..KK55554444333444455K....
...KbbbccKKKKKKKKKcbK.....
...K44433221122334445K....
...K55444433334444455K....
...KdddccKKKKKKKKcddK.....
....KKKKK.......KKKK......
""")
