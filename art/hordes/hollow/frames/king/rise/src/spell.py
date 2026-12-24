"""THE HOLLOW KING'S SPELL LIGHT: grave fire out of cracks in the road, and the light it throws on him. Used by all his specials.
Pixels are dicts {(x, y): letter} in pal.py's letters and the still's own coordinates (his soles on row 113); no canvas, no alpha, no blur.

    from spell import Cracks, ground_fire, edge_light
    CR = Cracks(at=(93, 112), reach=84, seed=229)             # once: where the blow lands, how far it runs
    under, over = ground_fire(CR, k, front=.6, fire=1, heat=1)  # every frame -> two layers; draw under, then him, then over
    g = edge_light(g, CR, power=1.0, front=.6, skip=head)       # his finished frame -> the same frame with teal on the edges that face it

k      frame number: the tongues sway and climb with it (their loop is 8 frames).
front  0..1 how far along the arms the light has run. START: .15, .4, .7, 1 over 3-5 frames, white-hot at its head.
fire   0..1.3 height of the tongues. HOLD about .8, PEAK 1.2-1.3. 0 = the cracks glow but nothing stands in them.
heat   1..0 the cracks themselves. DIE: first fire 1 -> 0 (tongues sink, the far ones first), then heat 1 -> 0 (white, teal, dark teal,
       black, and the black cracks close from their ends).
power  0..1.3 edge_light's strength: .4 as the cracks open, .7 hold, 1.2 at the peak. It reaches 44 px up him at 1, 60 at the peak, in three hard tones.
clear  (x0, x1): his footprint; tongues in front of it stay 6 px low, so his boots and the light on them show.
under  holds the cracks and the tongues that stand behind his feet; over holds only tongues nearer to us than `split` (row 113)."""
import math,random
FLAT=.36                                           # how flat the road lies
MAIN=((6,1.0),(52,.60),(-46,.42),(172,.70))     # one long one down the road, two unequal ones beside it, one back under his feet
class Cracks:
    def __init__(s,at,reach=84,n=None,seed=229,arc=None,flat=FLAT,main=MAIN):
        """main = the uneven few: (degrees, length 0..1), 0 = forward along the road, 90 = at us, 180 = back under him. Never evenly spread: it
        would read as a star. n + arc instead scatters n arms round `at` (for a small burst). arms of jagged crack round `at`. arc = (from, to) degrees if it runs one way only (0 = right, 90 = at us, 180 = left)"""
        r=random.Random(seed);s.at=at;s.reach=reach;s.arms=[]
        if n is None:
            for a,l in main:s._arm(r,at,a,reach*l,0,flat,True)
            return
        a0,a1=arc or(0,360);full=arc is None
        for i in range(n):
            a=a0+(a1-a0)*(i+.5+r.uniform(-.28,.28))/n if not full else a0+360*(i+r.uniform(-.32,.32))/n
            s._arm(r,at,a,reach*r.uniform(.55,1),0,flat,True)
    def _arm(s,r,p,a,L,d0,flat,fork):
        x,y=p;path=[];d=d0;side=r.choice((-1,1))
        while d-d0<L:
            seg=r.uniform(4,11);b=math.radians(a+side*r.uniform(14,52));side=-side
            for _ in range(int(seg*2)):
                x+=.5*math.cos(b);y+=.5*math.sin(b)*flat;d+=.5
                q=(round(x),round(y))
                if not path or path[-1][0]!=q:
                    if len(path)>1 and abs(path[-2][0][0]-q[0])<=1 and abs(path[-2][0][1]-q[1])<=1:path.pop()   # no stair corners
                    path.append((q,d))
            if fork and r.random()<.34 and 12<d-d0<L*.8:s._arm(r,(x,y),a+r.choice((-1,1))*r.uniform(28,55),(L-d+d0)*r.uniform(.3,.65),d,flat,False)
        s.arms.append([(q,e/s.reach) for q,e in path])
def ground_fire(cr,k,front=1,fire=1,heat=1,split=113,clear=None):
    under,over={},{}
    if front<=0:return under,over
    base=[];feet=[]
    for ai,arm in enumerate(cr.arms):
        end=arm[-1][1]
        for i,((x,y),d) in enumerate(arm):
            if d>front or heat<.34 and d>end*(heat/.34):continue
            hot=heat*(1.12-.62*d/max(end,.01))
            if front<1 and front-d<.10:hot=1.2      # the head of the light, running out
            flick=((x*7+y*3+k*5)%11==0)*.18
            v=hot-flick;c='o' if v>1.02 else 't' if v>.62 else 'u' if v>.40 else 'v' if v>.16 else 'k'
            wide=d<end*.55
            for q,z in(((x,y-1),'K'),((x,y+1),'v' if v>.5 and wide else 'K'))+((((x,y+2),'K'),) if v>.5 and wide else()):
                if z=='K' and q in under and under[q]!='K':continue
                under[q]=z
            base.append(((x,y),c))
            if fire>0 and (i+ai*4)%13 in((0,4) if fire>=.85 else(0,)):
                rr=random.Random(ai*97+i);size=((i+ai*4)%13==0 and rr.uniform(.75,1.1) or rr.uniform(.3,.55))*(1.05-.55*d/max(end,.01))*min(1,(front-d)*7+.25)
                h=fire*21*size*(1 if fire>=1 else max(0,1-(1-fire)*d/max(end,.01)))
                if clear and clear[0]<=x<=clear[1] and y>=split:h=min(h,6)
                near=any(abs(x-X)<4+h*.16 and abs(y-Y)<3 for X,Y in feet)   # road shows between the flames
                if h>=(4 if fire>.4 else 3) and not near:feet.append((x,y));base.append(((x,y),('T',h,rr.randrange(8),rr.choice((-1,1)))))
    for q,c in base:
        if isinstance(c,str):under[q]=c
    for (x,y),c in sorted([b for b in base if not isinstance(b[1],str)],key=lambda b:b[0][1]):
        lay=over if y>=split else under
        for q,z in tongue(c[1],k+c[2],c[3]).items():lay[x+q[0],y+q[1]]=z
    return under,over
def _lick(o,x0,h,t,side,main):
    n=max(2,round(h))
    for j in range(n):
        u=j/max(1,n-1)
        cx=x0+side*(math.sin(u*4.2-t)*u*(1+h*.07)+u*u*h*.10)
        hw=(1.0+h*.085)*(math.sin(math.pi*min(1,.30+u*.72))**.8)
        a,b=math.ceil(cx-hw),math.floor(cx+hw)
        if b<a:a=b=round(cx)
        for x in range(a,b+1):
            f=(x-a)/max(1,b-a) if b>a else .5
            c='v' if (b>a and (f==0 if side>0 else f==1)) or u>.9 else 'u' if u>.62 or (f==1 if side>0 else f==0) else 't'
            if main and u<.30 and h>9 and c=='t' and x==round(cx):c='o'
            o[x,-j]=c
def tongue(h,k,side=1):
    """one flame, foot at (0, 0), in the manner of the flame on his sword: thin torn streaks, dark teal on the lee side, a white thread low in the
    tall ones, a smaller lick beside it with road showing between, a scrap torn off above. 8-frame loop"""
    o={};t=k%8/8*2*math.pi;h=h*(1+.15*math.sin(t+side))
    if h>6:_lick(o,-side*round(2+h*.10),h*(.46+.16*math.sin(t*1+2)),t+2,-side,False)
    _lick(o,0,h,t,side,True)
    if h>8 and k%8<6:
        top=min(y for x,y in o);x=[q[0] for q in o if q[1]==top][0]
        j=top-2-(k%8)//2;o[x+side,j]='u';o[x+side,j-1]='v'
        if k%8<3:o[x,j+1]='u'
    return o
PLATE=set('12345ABCDabcdegh');CLOTH=set('PQRSWXY');INK=set('Kk')
def edge_light(g,cr,power=1.0,front=1.0,skip=(),reach=44,ground=113):
    """teal on the under-edges of plate, gold, cape hem and boots. Three hard tones by height over the road and distance from the nearest
    lit crack; 1 px, 2 px where it is strongest. Never on `skip` (his head), never on his own flame."""
    if power<=0:return g
    reach*=max(.7,power)
    lit=[q for a in cr.arms for q,d in a if d<=front]
    if not lit:return g
    xs=sorted({x for x,y in lit});lo,hi=xs[0],xs[-1]
    def side(x):                                    # which way most of the light lies
        l=sum(1 for v in xs if x-26<v<x-3);r=sum(1 for v in xs if x+3<v<x+26);return 1 if r>=l else -1
    out=dict(g);mark={}
    kind=lambda q:None if q not in g else 'p' if g[q] in PLATE else 'c' if g[q] in CLOTH else 'i' if g[q] in INK else 'f'
    for (x,y),c in g.items():
        a=kind((x,y))
        if a not in('p','c') or (x,y) in skip:continue
        dn=kind((x,y+1));sd=kind((x+side(x),y));off=max(0,lo-x,x-hi)
        s=power*(1-(ground-y)/reach)-off*.05
        if a=='c':s-=.12
        if s<=.08:continue
        if dn in(None,'i') and not (kind((x,y+1))=='i' and kind((x,y+2))==a and kind((x,y-1))=='i'):mark[x,y]=s
        elif sd in(None,'i') and dn==a and s>.45 and (a=='p' or ground-y<9):mark[x,y]=s*.62
    for (x,y),s in mark.items():                    # an edge is at least two pixels long, or it is a speck
        if not any((x+i,y+j) in mark for i in(-1,0,1) for j in(-1,0,1) if i or j):continue
        out[x,y]='t' if s>.78 else 'u' if s>.42 else 'v'
        if s>.78 and kind((x,y-1)) in('p','c') and (x,y-1) not in mark and (x,y-1) not in skip:out[x,y-1]='v'
    return out
