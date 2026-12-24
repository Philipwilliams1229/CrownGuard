from kit import *; from PIL import ImageDraw; import random, math
W,H=400,380; OFF=(40,30)          # body canvas (256) sits at OFF on the fx canvas
INK=(18,13,9,255); PIT=(34,22,14,255); SIDE=(74,57,40,255); TOP=(138,113,82,255); LIT=(184,158,118,255)
S1=(72,75,79,255);S2=(112,116,120,255);S3=(160,164,167,255)
RED=(0xb9,0x18,0x26,255);DRED=(0x65,0x0b,0x19,255);GOLD=(0xe2,0x96,0x2e,255);HOT=(0xfa,0xc8,0x7d,255)
HIT=7
def crack(start,ang,L,seed,sq):
    """zigzag points along `ang` on the ground plane, squashed sq in y"""
    R=random.Random(seed); pts=[start]; d=0; side=1; x,y=0,0
    while d<L:
        st=R.uniform(7,14); d+=st; side=-side; off=side*R.uniform(2,6)*(1-d/L*.5)
        gx=math.cos(ang)*d-math.sin(ang)*off; gy=math.sin(ang)*d+math.cos(ang)*off
        pts.append((start[0]+gx,start[1]+gy*sq))
    return pts
def cut(pts,f):
    n=(len(pts)-1)*f; k=int(n); o=pts[:k+1]
    if k<len(pts)-1:
        a,b=pts[k],pts[k+1]; t=n-k; o=o+[(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)]
    return o
def ribbon(d,pts,w0,w1,col,dy=0):
    n=len(pts)
    for i in range(n-1):
        a,b=pts[i],pts[i+1]
        for s in range(13):
            t=s/12; x=a[0]+(b[0]-a[0])*t; y=a[1]+(b[1]-a[1])*t; w=w0+(w1-w0)*((i+t)/max(1,n-1))
            d.ellipse((x-w,y-w*.6+dy,x+w,y+w*.6+dy),fill=col)
def stone(d,x,y,r,seed):
    R=random.Random(seed); n=6; P=[(x+math.cos(i/n*6.283+.4)*r*R.uniform(.8,1.12),y+math.sin(i/n*6.283+.4)*r*.85*R.uniform(.8,1.1)) for i in range(n)]
    d.polygon(P,fill=S1,outline=INK)
    c=(x-r*.1,y-r*.15); d.polygon([P[3],P[4],c],fill=S3); d.polygon([P[4],P[5],c],fill=S2); d.polygon([P[2],P[3],c],fill=S2)
    d.line(P+[P[0]],fill=INK)
def slab(d,x,y,w,h,lean):
    """a wedge of road heaved up beside the crack"""
    if h<1: return
    d.polygon([(x-w,y),(x+w,y+1),(x+w*.6+lean,y-h),(x-w*.5+lean,y-h*1.15)],fill=SIDE,outline=INK)
    d.polygon([(x-w*.5+lean,y-h*1.15),(x+w*.6+lean,y-h),(x+w*.2+lean*1.6,y-h-3),(x-w*.7+lean*1.6,y-h*1.15-2)],fill=TOP,outline=INK)
    d.line([(x-w*.5+lean,y-h*1.15),(x+w*.6+lean,y-h)],fill=LIT)
def ring(im,c,r,step,seed):
    """broken shock ring, 0.55 tall: white-gold when new, red and in dashes as it dies"""
    p=im.load(); col=[(HOT,GOLD),(GOLD,GOLD),(GOLD,RED),(RED,DRED)][step]; R=random.Random(seed); gaps=[R.uniform(0,6.283) for _ in range(5)]
    th=[4,4,3,2][step]
    for i in range(int(r*14)):
        a=i/(r*14)*6.283
        g=min(abs((a-b+3.1416)%6.283-3.1416) for b in gaps)
        if g<[.06,.16,.3,.45][step]: continue
        for t in range(th):
            x=int(c[0]+math.cos(a)*(r-t)); y=int(c[1]+math.sin(a)*(r-t)*.55)
            if 0<=x<W and 0<=y<H: p[x,y]=col[0] if t<th/2 else col[1]
def frames(imp,ang,L,sq,n=15,seed=5):
    c=(imp[0]+OFF[0],imp[1]+OFF[1]); main=crack(c,ang,L,seed,sq); R=random.Random(seed+1)
    br=[]
    for k,(at,da) in enumerate(((.16,.75),(.3,-.7),(.46,.6),(.6,-.6),(.76,.5))):
        i=int(at*(len(main)-1)); br.append((at,crack(main[i],ang+da,L*R.uniform(.14,.24),seed+9+k,sq)))
    star=[crack(c,ang+a,R.uniform(16,24),seed+30+j,.55) for j,a in enumerate((0.9,2.3,3.8,5.3))]
    slabs=[(R.uniform(.06,.9),R.choice((-1,1)),R.uniform(4,7),R.uniform(4,8)) for _ in range(9)]
    st=[(R.uniform(.05,.95),R.uniform(-14,14),R.uniform(2.6,5.2),R.uniform(16,34),R.uniform(-10,10)) for _ in range(13)]
    out=[]
    LEN=[.3,.68,1,1,1,1,1,1]; GLOW=[3,3,2,1,0,0,0,0]
    for f in range(n):
        im=Image.new('RGBA',(W,H)); k=f-HIT
        if k<0: out.append(im); continue
        d=ImageDraw.Draw(im); ln=LEN[k]; fade=max(0,k-4)/3.6       # closes over the last frames
        if k<4: ring(im,c,[24,46,68,86][k],k,seed+3)
        w=7*(1-fade*.7); m=cut(main,ln)
        BR=[(b,min(1,max(0,(ln-at)*4))) for at,b in br]
        for b,g in BR:
            if g>0: ribbon(d,cut(b,g),3.4*(1-fade*.7),1,INK)
        for s in star: ribbon(d,s,3.4*(1-fade*.7),1,INK)
        ribbon(d,m,w,1.4,INK); ribbon(d,m,w-1.6,.6,LIT if k<6 else TOP,dy=1.6); ribbon(d,m,w-1.8,.5,PIT)
        for b,g in BR:
            if g>0: ribbon(d,cut(b,g),1.8*(1-fade*.6),.3,PIT)
        if GLOW[k]:
            gl=cut(main,ln*[.9,.95,.7,.4][k]); ribbon(d,gl,[3.4,2.8,1.8,1.0][k],.5,RED); 
            if GLOW[k]>=2: ribbon(d,cut(main,ln*[.8,.7,.4,0][k]),[2,1.5,.8,0][k],.3,GOLD)
            if GLOW[k]==3 and k==0: ribbon(d,cut(main,.2),1,.3,HOT)
        rise=[.5,1,1,.85,.7,.45,.2,0][k]
        for at,s,sw,sh in sorted(slabs):
            if at>ln: continue
            q=cut(main,at)[-1]; slab(d,q[0]-math.sin(ang)*s*(6+sw),q[1]+(math.cos(ang)*s*5 if abs(math.cos(ang))>.5 else 2),sw,sh*rise,-s*2)
        for j,(at,off,r,up,dr) in enumerate(st):
            t=(k-at*2.2)/3.2                                    # each stone jumps as the crack reaches it
            if t<=0 or at>ln: continue
            q=cut(main,at)[-1]; tt=min(1,t); hgt=up*4*tt*(1-tt); x=q[0]+dr*tt-math.sin(ang)*off; y=q[1]+off*.5*abs(math.cos(ang))-hgt
            if k>=7 and j%2: continue
            if hgt>3: d.ellipse((x-r*.8,y+hgt+1,x+r*.8,y+hgt+3),fill=PIT)
            stone(d,x,y,r*(1 if k<6 else .8),seed+50+j)
        if k>=6:                                               # breaks up into bits, no see-through
            p=im.load()
            for y in range(H):
                for x in range(W):
                    if p[x,y][3] and ((x//3*7+y//2*5)%(6 if k==6 else 3)==0 or (k==7 and (x//4+y//2)%2)): p[x,y]=(0,0,0,0)
        out.append(im)
    return out
if __name__=='__main__':
    import subprocess
    def go(d,imp,ang,L,sq,seed):
        fr=frames(imp,ang,L,sq,seed=seed); D=f'out/groundbreaker-fx/{d}'; os.makedirs(D,exist_ok=True)
        for i,f in enumerate(fr): f.save(f'{D}/frame_{i:03d}.png')
        r=[]
        for i in range(6,15):
            o=fr[i].copy(); o.alpha_composite(Image.open(f'out/groundbreaker/{d}/frame_{i:03d}.png').convert('RGBA'),OFF); r.append(o)
        return r
    a=go('south-east',(158,213),.10,178,.75,5); b=go('south',(114,229),1.5708,150,.6,11)
    view(a,2,'fxa.png',cols=3,box=(80,100,400,310)); view(b,2,'fxb.png',cols=5,box=(60,90,270,370))
