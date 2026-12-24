"""The tithe: torn strands of soul-fire dragged out of the air on the right into his fist, and off it into the fire in his ribs. King-3's four
teals, hard pixels, cut like the flame on his sword. frame(i, heart) -> {(x, y): letter} on PixelLab's 168 x 128 canvas (x may run past it)."""
import math,random
FIST={6:(124,63),7:(124,63),8:(124,64),9:(119,65),10:(94,68),11:(75,69),12:(80,66),13:(84,63)}
X1=207
# (start y, bulge, phase, {frame: (head, tail)} along the way: 1 = the fist, 2 = his ribs, body width)
ST=[(38,-13,.4,{6:(.30,0),7:(.62,.06),8:(1,.30),9:(1.3,.52),10:(2,.74),11:(2,1.1)},3.4),
    (84,15,2.2,{7:(.34,0),8:(.80,.12),9:(1.1,.36),10:(2,.52),11:(2,.80),12:(2,1.2)},3.8),
    (57,-5,3.6,{8:(.42,0),9:(.86,.16),10:(1.6,.36),11:(2,.55),12:(2,.85)},3.0),
    (24,-20,5.0,{9:(.45,0),10:(1.0,.18),11:(2,.40),12:(2,.62),13:(2,1.1)},3.2)]
RANK={'v':1,'u':2,'t':3,'o':4}
def way(n,i,h):
    y0,b,ph,_,_=ST[n];f=FIST[i];late=max(0,i-9)*.3
    def p(s):
        if s<=1:
            env=math.sin(math.pi*s);x=X1+(f[0]-X1)*s
            return x,y0+(f[1]-y0)*s**1.2+env*(b*(1-late*.5)+(2.6+late*4)*math.sin(s*8+ph-i*1.3))
        u=s-1;return f[0]+(h[0]-f[0])*u,f[1]+(h[1]-f[1])*u+math.sin(math.pi*u)*(2,-1,1,-2)[n]
    return p
def strand(o,n,i,h):
    y0,b,ph,when,wd=ST[n]
    if i not in when:return
    a,z=when[i];p=way(n,i,h);N=int(260*(a-z))+2;r=random.Random(n*31+7)
    tears=[r.uniform(.12,.85) for _ in range(4)]
    for k in range(N):
        d=k/(N-1);s=a-(a-z)*d;x,y=p(s);x2,y2=p(max(0,s-.02));L=math.hypot(x2-x,y2-y) or 1;nx,ny=-(y2-y)/L,(x2-x)/L
        w=wd*(min(1,.35+d*6))*(1-d)**.75*(1+.28*math.sin(d*15+ph+i*1.7))
        if s>1:w=min(w,1.3)
        hw=w/2;lo=-hw;hi=hw
        m=int(hw*4)+1
        for q in range(-m,m+1):
            t=q/m*hw;e=abs(q)/m;P=(round(x+nx*t),round(y+ny*t))
            hot=1-d+.18*math.sin(d*22+ph-i*2)
            c='o' if e<.45 and hot>.72 and w>1.4 else 't' if e<.7 and hot>.38 else 'u' if hot>.16 else 'v'
            if q==m and w>2:c='v'
            if RANK[c]>RANK.get(o.get(P),0):o[P]=c
        for j,tv in enumerate(tears):                       # licks torn off the back of it, streaming away to the right
            if s<1 and abs(d-tv)<.5/N*1.01 and a-z>.25:
                sd=1 if (j+n)%2 else -1;ll=5+int(4*(1-tv))+(i+j)%3
                for g in range(ll):
                    u=g/ll;P=(round(x+nx*sd*(hw+u*3.4)+(x2-x)/L*g*1.3),round(y+ny*sd*(hw+u*3.4)+(y2-y)/L*g*1.3))
                    o.setdefault(P,'t' if u<.3 else 'u' if u<.7 else 'v')
    if z<1:                                                 # scraps left behind the tail
        for g in range(3):
            x,y=p(max(0,z-.05-.05*g)) if z>.05*g+.05 else (None,None)
            if x and (i+g+n)%2:o.setdefault((round(x),round(y)),'v');o.setdefault((round(x)+1,round(y)),'v')
def frame(i,h):
    o={}
    for n in range(len(ST)):strand(o,n,i,h)
    return o
