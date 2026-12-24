from g5 import *
FIST=None
def fistsprite():
    b=load('B3b.png').load();g=load('guide-B3.png').load();u=new();q=u.load()
    for y in range(50,64):
        for x in range(76,91):
            if b[x,y][3] and b[x,y]!=g[x,y] and not(y>=58 and x<80) and not(y>=59 and x>=84):q[x,y]=b[x,y]
    return u.crop(u.getbbox())
FIST=fistsprite()
def stamp(o,c,flip=False,dark=0):
    f=FIST.transpose(Image.FLIP_LEFT_RIGHT) if flip else FIST.copy();q=f.load()
    for y in range(f.height):
        for x in range(f.width):
            if q[x,y][3]:q[x,y]=shade(q[x,y],dark)
    o.alpha_composite(f,(round(c[0]-f.width/2),round(c[1]-f.height/2)))
def bit(s,co,d,a,b):
    """only the stretch of shaft from a to b px along it"""
    r=math.radians(d);k=s.copy();erase(k,lambda x,y,c:not(a<=(x+.5-co[0])*math.cos(r)+(y+.5-co[1])*math.sin(r)+LEN<=b));return k
def stack(*ls):
    o=new()
    for l in ls:o.alpha_composite(l)
    return o
PATH={};ROW=[97,99,96,97,94,98,99,98,110,111,112,103,95,97];XR=[119]*7+[133]+[156]*3+[126,124,119];KEY_={0:((81.6,124.7),-16)};HEAD={};SH={}
from pathlib import Path
def H(n,pm,d):
    co,h,s=ham_at(pm,d);HEAD[n]=h;KEY_[n]=(pm,d);SH[n]=s;PATH[n]=(co[0]+8.5*math.cos(math.radians(d)),co[1]+8.5*math.sin(math.radians(d)),d);return co,h,s
def f0(n):
    r=body_rest();g=stack(load('grip.png'));gg=new();gg.alpha_composite(load('grip.png'),(16,32))
    arm=region(gg,lambda x,y:(110<=x<=117 and 107<=y<=131) or (117<x<=125 and 116<=y<=129))
    k=arm.load()
    for y in range(116,120):k[125,y]=(0,0,0,0)
    erase(r,lambda x,y,c:109<=x<=121 and 107<=y<=124 and not(x>=120 and y<113));
    PATH[n]=(133,110,-16);return stack(r,shift(arm,-2,-3))
def f1(n):
    r=body_rest();erase(r,lambda x,y,c:x>=119 or(x>=110 and 107<=y<=125))
    r=stack(region(r,lambda x,y:y>=130),shift(region(r,lambda x,y:y<130),0,2))
    co,h,s=H(n,(87,119),30);f=along(co,30,31)
    gg=new();gg.alpha_composite(load('grip.png'),(16,32));arm=region(gg,lambda x,y:110<=x<=116 and 107<=y<=122)
    o=stack(r,bit(s,co,30,0,4),bit(s,co,30,15,60),h);limb(o,(111.5,121),(f[0]-.5,f[1]+2),3.4,3,0,(.75,));o.alpha_composite(shift(arm,-2,1));o=stack(o,bit(s,co,30,24,38))
    under(o,f,30);return o
def f2(n):
    b=load('F2.png');erase(b,lambda x,y,c:(x<86 and y>=128 and not(c[1]>c[0]+3 and c[1]<100)) or(x<87 and y>=147) or (c[2]>150 and y>135 and x<92))
    despeck(b,12);q=b.load()
    for y in range(107,119):
        for x in range(102,114):
            if q[x,y][3] and L(q[x,y])>48 and abs((x-102)*.72+(y-117))<4.5:q[x,y]=RAMP[1 if (x+y)%5 else 2]+(255,)
    co,h,s=H(n,(103,108),130);return stack(s,h,b)
def Fbody():
    b=load('F3.png');erase(b,lambda x,y,c:x<67 or(x<77 and y>=123) or(x<82 and 122<=y<=128 and c[1]<=c[0]+3) or(97<=x<104 and y>=147) or(x>=116 and 119<=y<=125))
    o=new()                                            # lean him back over the back leg, about 10 degrees
    for y in range(208):
        k=max(0,round((126-y)*.18));o.alpha_composite(b.crop((k,y,208,y+1)),(0,y))
    return shift(o,2,0)
def f3(n):
    b=Fbody();co,h,s=H(n,(114,121),170);o=stack(s,h,b,bit(s,co,170,34,46));under(o,along(co,170,38),-10,1);return o
def f4(n):
    b=Fbody();erase(b,lambda x,y,c:x<80 and y>=107 and y<129)
    b=stack(region(b,lambda x,y:y>=127),shift(region(b,lambda x,y:y<132),-1,-3))
    co,h,s=H(n,(112,117),197);f=along(co,197,40);o=stack(s,h);limb(o,(72,97),(f[0],f[1]+5),4.6,3.6,1,(.8,))
    o=stack(o,b,bit(s,co,197,38,46));under(o,f,17,1);return o
def Tbody():
    b=load('T2.png');erase(b,lambda x,y,c:(y<76 and x<86) or(84<=x<94 and y<81) or(82<=x<86 and y<79));b=shift(b,5,0)
    belt(b,96,116);return b
def belt(b,x0,y0):                                    # his small gold clasp, not a buckle
    q=b.load()
    for y in range(y0,y0+9):
        for x in range(x0,x0+12):
            r_,g_,b_,a=q[x,y]
            if a:
                if 3<=y-y0<=5 and 3<=x-x0<=8:q[x,y]=GOLD[3-(y-y0-3)]+(255,)
                else:q[x,y]=OUT if y-y0 in(0,8) else RAMP[2 if y-y0<4 else 1]+(255,)
def top(n,d,dx):
    b=Tbody()
    if dx:b=stack(region(b,lambda x,y:y>=126),shift(region(b,lambda x,y:y<126),dx,1))
    co,h,s=H(n,(91+dx,80+abs(dx)),d);na,fa=along(co,d,6),along(co,d,19)
    o=stack(s,h);limb(o,(102+dx,80),(fa[0]+4,fa[1]+3.5),3.8,3.1,1,(.5,.93));stamp(o,fa,True,1)
    o.alpha_composite(b);stamp(o,na);return o
def f5(n):return top(n,231,0)
def f6(n):return top(n,226,-1)
def f7(n):
    b=load('F7.png');erase(b,lambda x,y,c:(y<93 and x>=129) or(y<88 and x>=127))
    leg=region(b,lambda x,y:y>=126 and x>=101 and x>101+(y-126)*.35);erase(b,lambda x,y,c:y>=126 and x>=101 and x>101+(y-126)*.35)
    q=leg.load();l2=new();p=l2.load()
    for y in range(126,170):
        for x in range(101,150):
            if q[x,y][3]:p[x-min(13,round((y-126)*.42)),y-(1 if y>140 else 0)]=q[x,y]
    b=shift(stack(l2,b),20,0);co,h,s=H(n,(126.5,111),315)
    erase(b,lambda x,y,c:(x>=129 and 94<=y<=99) or(x>=132 and 94<=y<=105));belt(b,107,113)
    return stack(s,h,b,bit(s,co,315,11,24))
def Ibody():
    b=load('I3.png');q=b.load()
    erase(b,lambda x,y,c:x>=157 or(x>=141 and y>=130 and y<152) or (x>=150 and y>=125 and y<160 and False))
    sk=body_rest().crop((99,88,109,101))
    for y in range(101,120):
        for x in range(133,152):
            c=q[x,y]
            if c[3] and max(c[:3])-min(c[:3])<52 and L(c)>112:q[x,y]=(29,30,36,255)
    k=sk.load()
    for y in range(13):
        for x in range(10):
            c=k[x,y]
            if c[3] and max(c[:3])-min(c[:3])<50:q[137+x,104+y]=c
    purple(b);return b
def hit(n,sink):
    b=Ibody()
    if sink:b=stack(region(b,lambda x,y:y>=140),shift(region(b,lambda x,y:y<140),0,sink))
    co,h,s=H(n,(116,126+sink*.5),24-sink*.5);o=stack(b,s,h);limb(o,(143.5,127+sink),(143.5,139),3.4,3.2,0,(.15,));o=stack(o,bit(s,co,24-sink*.5,22,40))
    under(o,along(co,24-sink*.5,30),24);return o
def f11(n):
    b=load('F11.png');erase(b,lambda x,y,c:x>=134 or(x>=126 and 122<=y<148 and x>=126+(y-122)*0));purple(b)
    co,h,s=H(n,(106,118),26);o=stack(b,s,h);f=along(co,26,29);limb(o,(126.5,118),(f[0],f[1]+2),3.4,3.1,0);o=stack(o,bit(s,co,26,22,40));under(o,f,26);return o
def f12(n):
    b=load('D1.png');erase(b,lambda x,y,c:x>=109 and y>=119);erase(b,lambda x,y,c:102<=x and y>=117 and y<126 and x>=104)
    gem(b,83,102);purple(b);b=shift(b,24,0);erase(b,lambda x,y,c:x>=126 and 123<=y<=129);co,h,s=H(n,(101,112),12);o=stack(b,s,h);under(o,along(co,12,28),12);return o
SEQ=[f0,f1,f2,f3,f4,f5,f6,f7,lambda n:hit(n,0),lambda n:hit(n,1),lambda n:hit(n,2),f11,f12]
if __name__=='__main__':
    fr=[]
    for n,f in enumerate(SEQ):
        o=f(n)
        if n:despeck(o,14)
        o.save(P+f'L{n:02d}.png');fr.append(o)
    PATH[13]=PATH[0];fr.append(fr[0].copy());fr[0].save(P+'L13.png')
    OUTD=Path(R)/'attack3';D_=OUTD/'south-east';D_.mkdir(parents=True,exist_ok=True)
    for i,o in enumerate(fr):o.save(D_/f'frame_{i:03d}.png')
    bx=(40,24,184,168);w,h=144,144;z=3
    S=Image.new('RGBA',(w*z*7,h*z*2),(120,140,90,255));d=ImageDraw.Draw(S)
    for i,o in enumerate(fr):
        S.alpha_composite(o.crop(bx).resize((w*z,h*z),0),(i%7*w*z,i//7*h*z));d.text((i%7*w*z+4,i//7*h*z+4),f'{i}'+(' HIT' if i==8 else ''),fill='white')
    S.convert('RGB').save(OUTD/'strip-3x.png')
    G=[]
    for o in fr:
        g=Image.new('RGBA',(w*3,h*3),(120,140,90,255));g.alpha_composite(o.crop(bx).resize((w*3,h*3),0));G.append(g.convert('RGB').quantize(128,dither=0))
    G[0].save(OUTD/'attack3.gif',save_all=True,append_images=G[1:],duration=[90,90,100,100,90,90,90,90,90,90,100,100,90,90],loop=0)
    z=6;A_=Image.new('RGBA',(w*z,h*z),(120,140,90,255))
    for i in(5,8,0):
        k=fr[i].crop(bx).copy();k.putalpha(k.getchannel('A').point(lambda v:v*(.55 if i==0 else .28)));A_.alpha_composite(k.resize((w*z,h*z),0))
    d=ImageDraw.Draw(A_);pts=[((PATH[i][0]-bx[0])*z,(PATH[i][1]-bx[1])*z) for i in range(13)]
    KP=[KEY_[i] for i in range(13)];cur=[]          # the path between the dots: butt and angle eased from frame to frame
    for (p0,d0),(p1,d1) in zip(KP,KP[1:]+[(KP[0][0],KP[0][1])]):
        if d1<d0-180:d1+=360
        for t in range(13):
            t/=12;dd=math.radians(d0+(d1-d0)*t);cur.append(((p0[0]+(p1[0]-p0[0])*t+(LEN+8.5)*math.cos(dd)-bx[0])*z,(p0[1]+(p1[1]-p0[1])*t+(LEN+8.5)*math.sin(dd)-bx[1])*z))
    d.line(cur,fill=(255,255,255,255),width=2)
    for i,(x,y) in enumerate(pts):
        d.ellipse((x-8,y-8,x+8,y+8),fill=(200,40,30,255) if i==8 else (250,210,60,255),outline='black');d.text((x+10,y-14),str(i),fill='white')
    A_.convert('RGB').save(OUTD/'arc.png')
    # measures
    for i,o in enumerate(fr):
        a=np.array(o)[...,3]>0;c=PATH[i];yy,xx=np.mgrid[0:208,0:208];r=math.radians(c[2])
        u=(xx+.5-c[0])*math.cos(r)+(yy+.5-c[1])*math.sin(r);v=-(xx+.5-c[0])*math.sin(r)+(yy+.5-c[1])*math.cos(r)
        hd=a&(abs(u)<12)&(abs(v)<17) if i in(0,13) else np.array(HEAD[i])[...,3]>0
        b=a&~hd;b[:, :]&=~((np.array(SH[i])[...,3]>0)) if i in SH else True
        ys=np.where(b[:,60:160].any(1))[0];best=0
        def width(y):
            xs=np.where(b[y])[0];runs=np.split(xs,np.where(np.diff(xs)>3)[0]+1);return max(len(q) for q in runs) if len(xs) else 0
        print(i,'head px',int(hd.sum()),'u',round(float(np.ptp(u[hd])),1),'v',round(float(np.ptp(v[hd])),1),'angle',c[2],'centre',round(c[0]),round(c[1]),'body px',int(b.sum()),'shoulders',*(lambda q:(int(q[-1]-q[0]+1),))(np.where(b[ROW[i],:XR[i]])[0]),'near boot',int(np.where(a[160])[0][0]))
