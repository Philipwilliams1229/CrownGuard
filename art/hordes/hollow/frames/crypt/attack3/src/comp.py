import sys
from guide import *
import guide
RS=R+'soft/attack/south-east/frame_000.png'
RAMP=[(29,30,36),(52,51,50),(88,83,74),(110,102,90),(135,125,108),(168,155,133),(200,185,160),(236,224,200)]
GOLD=[(77,47,22),(122,82,40),(176,122,48),(237,178,85)]
def L(c): return .3*c[0]+.59*c[1]+.11*c[2]
def load(f): return Image.open(P+f).convert('RGBA')
def erase(im,cond):
    q=im.load()
    for y in range(im.height):
        for x in range(im.width):
            if q[x,y][3] and cond(x,y,q[x,y]): q[x,y]=(0,0,0,0)
def despeck(im,n=30):
    q=im.load();seen=set()
    for y in range(im.height):
        for x in range(im.width):
            if q[x,y][3] and (x,y) not in seen:
                st=[(x,y)];comp=[];seen.add((x,y))
                while st:
                    a,b=st.pop();comp.append((a,b))
                    for i in(-1,0,1):
                        for j in(-1,0,1):
                            m=(a+i,b+j)
                            if 0<=m[0]<im.width and 0<=m[1]<im.height and m not in seen and q[m][3]: seen.add(m);st.append(m)
                if len(comp)<n:
                    for m in comp:q[m]=(0,0,0,0)
def thin(im,box):
    """drop lines of ink with nothing beside them"""
    q=im.load();x0,y0,x1,y1=box
    for _ in range(3):
        k=[(x,y) for y in range(y0,y1) for x in range(x0,x1) if q[x,y][3] and L(q[x,y])<30 and not any(q[x+i,y+j][3] and L(q[x+i,y+j])>=30 for i in(-1,0,1) for j in(-1,0,1))]
        for m in k:q[m]=(0,0,0,0)
def limb(im,p0,p1,w0,w1,dark=0,bands=()):
    """a steel sleeve from p0 to p1, half-widths w0,w1; gold bands at fractions"""
    q=im.load();dx,dy=p1[0]-p0[0],p1[1]-p0[1];n=math.hypot(dx,dy);dx/=n;dy/=n;nx,ny=-dy,dx
    if nx*-.5+ny*-.85<0:nx,ny=-nx,-ny
    for y in range(im.height):
        for x in range(im.width):
            ax,ay=x+.5-p0[0],y+.5-p0[1];a=ax*dx+ay*dy;b=ax*nx+ay*ny
            if -1.2<=a<=n+1.2:
                t=min(1,max(0,a/n));w=w0+(w1-w0)*t
                if abs(b)<=w+1:
                    if abs(b)>w or a<-.2 or a>n+.2: q[x,y]=OUT;continue
                    v=b/w; k=5 if .15<v<.6 else 4 if v>=.6 else 3 if v>-.25 else 2 if v>-.65 else 1
                    c=RAMP[max(0,k-dark)]
                    for f in bands:
                        if abs(a/n-f)*n<.9:c=GOLD[max(0,min(3,k-2)-dark)]
                    q[x,y]=c+(255,)
_g=np.array(load('grip.png'));_f=np.zeros_like(_g)
for y in range(84,98):
    for x in range(101,110):
        if _g[y,x,3] and not(x==109 and y<86) and not(x==101 and y>=94): _f[y,x]=_g[y,x]
F8=epx(epx(epx(_f.copy().view(np.uint32)[...,0])))
def under(im,c,deg,dark=0,flipx=False):
    """the underhand fist of the agreed grip, its middle on the shaft at c, turned with the shaft"""
    t=math.radians(deg+18);cs,sn=math.cos(-t),math.sin(-t);q=im.load()
    for y in range(int(c[1])-12,int(c[1])+13):
        for x in range(int(c[0])-12,int(c[0])+13):
            dx,dy=x+.5-c[0],y+.5-c[1];u,w=dx*cs-dy*sn,dx*sn+dy*cs
            if flipx:u=-u
            X,Y=int((u+105.5)*8),int((w+88.5)*8)
            if 0<=X<1408 and 0<=Y<1408 and F8[Y,X]>>24:
                p=tuple(int(v) for v in np.frombuffer(np.uint32(F8[Y,X]).tobytes(),np.uint8));q[x,y]=shade(p,dark)
def shade(p,d):
    if not d or L(p)<35:return p
    k=min(range(8),key=lambda i:abs(L(RAMP[i])-L(p)));return RAMP[max(1,k-d)]+(255,)
def along(col_,deg,d):r=math.radians(deg);return col_[0]-(LEN-d)*math.cos(r),col_[1]-(LEN-d)*math.sin(r)
def fistpatch(src,box,ref=None):
    a=src.crop(box);return a
def new():return Image.new('RGBA',(208,208))
KEYS={}
# ---------- B, top of the arc
def B():
    b=load('B3b.png');g=load('guide-B3.png');gp=g.load();bp=b.load()
    up=new();u=up.load()
    for y in range(50,64):
        for x in range(76,91):
            if bp[x,y][3] and (bp[x,y]!=gp[x,y]) and not(y>=58 and x<80) and not (y>=59 and x>=84): u[x,y]=bp[x,y]
    fist=up.crop(up.getbbox());print('fist',up.getbbox())
    body=load('B3b.png')
    erase(body,lambda x,y,c:(y<78 and not(x>=91 and y>=78)) or (y<82 and 79<=x<88) or (x>=88 and y<81 and not(x>=92 and y>=79)))
    thin(body,(50,95,85,160))
    q=body.load()
    for y in range(112,160):
        for x in range(60,93):
            c=q[x,y]
            if c[3] and L(c)>=22 and x<88-(y-118)*.24 and max(c[:3])-min(c[:3])<34 and y>=120:
                k=L(c);q[x,y]=((74,90,80) if k>66 else (58,70,64) if k>50 else (44,55,49) if k>36 else (34,45,41))+(255,)
    pm,d=(93,75),245;co=(pm[0]+LEN*math.cos(math.radians(d)),pm[1]+LEN*math.sin(math.radians(d)))
    h,s=hammer(co,d);o=new()
    fa=along(co,d,18);na=along(co,d,5)
    limb(o,(103,84),(fa[0]+4,fa[1]+6),3.6,2.8,1,(.86,))          # far forearm, rising behind the helmet
    o.alpha_composite(s);o.alpha_composite(h)
    ff=fist.transpose(Image.FLIP_LEFT_RIGHT);ffp=ff.load()
    for y in range(ff.height):
        for x in range(ff.width):
            if ffp[x,y][3]:ffp[x,y]=shade(ffp[x,y],1)
    o.alpha_composite(ff,(round(fa[0]-ff.width/2),round(fa[1]-ff.height/2)))
    o.alpha_composite(body)
    limb(o,(72,80),(na[0]-4.5,na[1]+2.5),4.6,3.3,0,(.12,.9))
    o.alpha_composite(fist,(round(na[0]-fist.width/2),round(na[1]-fist.height/2)))
    despeck(o);return o
# ---------- A, the haul back
def rim(o,box):
    q=o.load();x0,y0,x1,y1=box;e=[]
    for y in range(y0,y1):
        for x in range(x0,x1):
            if q[x,y][3] and L(q[x,y])>=30 and not(q[x-1,y][3] and q[x+1,y][3] and q[x,y+1][3] and q[x,y-1][3]):e.append((x,y))
    for m in e:q[m]=OUT
def A():
    b=load('A3.png');rest=body_rest()
    erase(b,lambda x,y,c:(x<77 and y>=112) or (x<86 and y>=142) or (x>=98 and y>=150))
    rim(b,(70,112,92,146))
    bt=rest.copy();erase(bt,lambda x,y,c:not(x>=98 and y>=149))
    b2=new();b2.alpha_composite(bt,(4,0));b2.alpha_composite(b);b=b2
    up=b.crop((0,0,208,126));lo=b.copy();erase(lo,lambda x,y,c:y<124);b=new();b.alpha_composite(lo);b.alpha_composite(up,(0,4))   # he sinks into it
    pm,d=(111,117),165;co=(pm[0]+LEN*math.cos(math.radians(d)),pm[1]+LEN*math.sin(math.radians(d)))
    h,s=hammer(co,d);o=new();o.alpha_composite(s);o.alpha_composite(h);o.alpha_composite(b)
    f=along(co,d,29)
    limb(o,(84,110),(f[0]+1.5,f[1]+4),4.2,2.9,1,(.62,))
    # the shaft again in front of the wrist, then the fist from below
    sh=s.copy();erase(sh,lambda x,y,c:not(f[0]-8<=x<=f[0]+3));o.alpha_composite(sh)
    under(o,f,d-180,1);despeck(o)
    return b,o
def body_rest():
    i=Image.open(RS).convert('RGBA');o=new();o.alpha_composite(i,(16,32));return o
GEM=[".KKKK.","KTLLTK","KTLTTK","KTTTDK","KTTDDK",".KKKK."]
def gem(o,x,y):
    C={'K':OUT,'T':(0,198,179,255),'L':(0,224,200,255),'D':(0,150,140,255)};q=o.load()
    for j in range(-1,8):
        for i in range(-1,8):
            p=q[x+i-1,y+j-1]
            if p[3] and p[1]-p[0]>40:q[x+i-1,y+j-1]=(88,83,74,255)
    for j,r in enumerate(GEM):
        for i,k in enumerate(r):
            if k!='.':q[x+i,y+j]=C[k]
def ramps(o):
    q=o.load()
    for y in range(208):
        for x in range(208):
            r,g,b,a=q[x,y]
            if a and b>g+12 and b>r-8 and r>g and b>50: 
                k=L((r,g,b)); q[x,y]=((129,83,103) if k>74 else (106,70,87) if k>50 else (76,55,67))+(255,)
            elif a and g>r+4 and g>=b-6 and g<120 and b-r<60: 
                k=L((r,g,b)); q[x,y]=((74,90,80) if k>66 else (58,70,64) if k>52 else (44,55,49) if k>40 else (34,45,41))+(255,)
# ---------- C, the blow
def C():
    b=load('C2.png');q=b.load()
    erase(b,lambda x,y,c:x>=146 or(x>=138 and 134<=y<150))
    erase(b,lambda x,y,c:x<92 and 105<=y<=142 and c[1]>c[0]+5 and not (x>=86 and y>=133))   # the cape it drew: his cloak is a strip
    thin(b,(60,100,96,143))
    erase(b,lambda x,y,c:x<88 and 108<=y<=128 and c[1]>c[0]+2 and L(c)<60)
    cc=new();cl=cc.load();ax,ay,bx,by=93,121,69,122;n=24.
    HEM=[0,1,3,4,2,0,-2,-1,1,3,2,0,-3,-2,0,1,0,0]
    for y in range(100,150):
        for x in range(55,96):
            u=ax-x;w=y-(ay-3*math.sin(u/n*3.0)+u*.18);t=u/n;hw=4.5+4.5*t
            if u<0 or abs(w)>hw or u>n+HEM[int(w+hw)%18]*.8: continue
            f=math.sin(w*1.05+u*.06)
            cl[x,y]=((74,90,80) if f>.8 else (58,70,64) if f>.1 else (44,55,49) if f>-.6 else (34,45,41))+(255,)
    e=[(x,y) for y in range(100,150) for x in range(55,95) if cl[x,y][3] and not(cl[x-1,y][3] and cl[x,y-1][3] and cl[x,y+1][3])]
    for m in e:cl[m]=OUT
    cc.alpha_composite(b);b=cc;q=b.load()
    sk=body_rest().crop((99,88,109,101));
    for y in range(103,118):
        for x in range(127,140):
            c=q[x,y]
            if c[3] and max(c[:3])-min(c[:3])<50 and (L(c)>95 or L(c)<30):q[x,y]=(29,30,36,255) if L(c)>95 else c
    k=sk.load()
    for y in range(sk.height):
        for x in range(sk.width):
            c=k[x,y]
            if c[3] and max(c[:3])-min(c[:3])<50:q[128+x,105+y]=c
    gem(b,119,118);ramps(b)
    pm,d=(108,128),24;co=(pm[0]+LEN*math.cos(math.radians(d)),pm[1]+LEN*math.sin(math.radians(d)))
    h,s=hammer(co,d);o=new();o.alpha_composite(b);o.alpha_composite(s);o.alpha_composite(h)
    f=along(co,d,27);under(o,f,d);despeck(o);return o
def D():
    b=load('D1.png');erase(b,lambda x,y,c:x>=109 and y>=119)
    gem(b,83,102);ramps(b)
    pm,d=(77,111.5),23.5;co=(pm[0]+LEN*math.cos(math.radians(d)),pm[1]+LEN*math.sin(math.radians(d)))
    h,s=hammer(co,d);o=new();o.alpha_composite(b);o.alpha_composite(s);o.alpha_composite(h)
    f=along(co,d,28);under(o,f,d);despeck(o);w=new();w.alpha_composite(o.crop((0,0,184,208)),(24,0));return w   # his near boot on the rest pose's spot
if __name__=='__main__':
    for n,i in dict(A=A()[1],B=B(),C=C(),D=D()).items(): ramps(i) if n in 'A' else 0; i.save(P+f'k{n}.png')
