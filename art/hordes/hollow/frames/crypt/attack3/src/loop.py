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
def headstamp():
    """frame 2's helmet and skull, one clean piece"""
    return region(load('F2.png'),lambda x,y:77<=y<=98 and x<=105 and x>=(89 if y<90 else 93))
def newhead(b,dx,dy,x0=83,cut=89,rx=100,cy=98):
    erase(b,lambda x,y,c:(y<cut and x>=x0) or(x>=rx and y<cy));
    nk=new();q=nk.load()                              # his neck in the shadow of the helmet, the hood running down to the shoulder
    for y in range(86,104):
        for x in range(84,110):
            if x>=95-(y-86)*1.0 and x<=105:q[x,y]=(29,30,36,255) if x>93 or y>89 else RAMP[1]+(255,)
    return stack(nk,shift(headstamp(),dx,dy),b)
def ispurple(c):return c[3] and c[0]>c[1]+12 and c[2]>c[1]+6
def cloth():
    """the rest pose's own tabard: the widest clean rows, each row of purple with its two edges"""
    r=body_rest();q=r.load();rows=[]
    for y in range(120,156):
        xs=[x for x in range(98,114) if ispurple(q[x,y])]
        if xs:rows.append((y,min(xs),max(xs)))
    return r,rows
def unpurple(o,fill,box=(0,0,208,208)):
    q=o.load()
    for y in range(box[1],box[3]):
        for x in range(box[0],box[2]):
            if ispurple(q[x,y]):q[x,y]=(29,30,36,255) if fill else (0,0,0,0)
def tabard(o,x,y,sway=0,drop=0):
    """his tabard as in frame 0, its top left at x,y; sway px at the hem"""
    r,rows=cloth();q=r.load();p=o.load();full=[k for k in rows if k[2]-k[1]>=6];X0=min(k[1] for k in full);X1=max(k[2] for k in full);n=len(rows)
    done=[]
    for j,(yy,a,b) in enumerate(rows):
        src=yy
        if b-a<6 and j<n//2:src=full[0][0]            # rows the old hand hid
        e=round(sway*(j/n)**1.3)
        for X in range(X0,X1+1):
            c=q[X,src]
            if ispurple(c) and (src!=yy or a<=X<=b):p[x+X-X0+e,y+j]=c;done.append((x+X-X0+e,y+j))
    S_=set(done)
    for (u,v) in done:
        for m in((u-1,v),(u+1,v),(u,v+1)):
            if m not in S_ and v>y+1:p[m]=OUT
_a=new();_a.alpha_composite(load('grip.png'),(16,32));_a=np.array(region(_a,lambda x,y:109<=x<=118 and 106<=y<=120)).copy()
A8=epx(epx(epx(_a.view(np.uint32)[...,0])))
def sleeve(o,p0,p1,dark=0,wide=1.0):
    """his own plated forearm with its gold band (from the rest pose's far arm), laid from p0 to p1"""
    dx,dy=p1[0]-p0[0],p1[1]-p0[1];n=math.hypot(dx,dy);dx/=n;dy/=n;q=o.load()
    for y in range(208):
        for x in range(208):
            ax,ay=x+.5-p0[0],y+.5-p0[1];a=ax*dx+ay*dy;b=(ax*-dy+ay*dx)*-1/wide
            if dy<0:b=-b
            if not(0<=a<=n and abs(b)<=4.6):continue
            t=a if a<12.5 else 25-a if a<20 else a-15
            X,Y=int((113.6+b)*8),int((107.2+max(0,t))*8)
            if abs(b)>3.7:q[x,y]=OUT;continue
            v=int(A8[Y,X])
            if v>>24:q[x,y]=shade(tuple(int(k) for k in np.frombuffer(np.uint32(v).tobytes(),np.uint8)),dark)
def cloak(ax,ay,deg,n,w0=4.5,w1=8,wave=0):
    """his cloak, a strip of cloth from (ax,ay) towards deg (180 = straight back, 90 = hanging)"""
    HEM=[0,1,3,4,2,0,-2,-1,1,3,2,0,-3,-2,0,1,0,0];cc=new();cl=cc.load();c,s_=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    for y in range(70,166):
        for x in range(30,130):
            dx,dy=x+.5-ax,y+.5-ay;u=dx*c+dy*s_;w=-dx*s_+dy*c+2.2*math.sin(u/n*3+wave);hw=w0+(w1-w0)*max(0,u)/n
            if u<-3 or abs(w)>hw or u>n+HEM[int(w+hw)%18]*.8:continue
            f=math.sin(w*1.05+u*.06);cl[x,y]=((74,90,80) if f>.8 else (58,70,64) if f>.1 else (44,55,49) if f>-.6 else (34,45,41))+(255,)
    e=[(x,y) for y in range(70,166) for x in range(30,130) if cl[x,y][3] and not(cl[x-1,y][3] and cl[x,y-1][3] and cl[x,y+1][3] and cl[x+1,y][3])]
    for m in e:cl[m]=OUT
    return cc
def nocloak(b,x1,y0,y1):
    erase(b,lambda x,y,c:x<x1 and y0<=y<=y1 and c[1]>c[0]+4 and c[1]>=c[2]);thin(b,(40,y0-3,x1+3,y1+4))
def waist(b,x0,x1,y0,cx):
    """his plain waist as in the rest pose: plate, a dark line, the small gold clasp"""
    q=b.load()
    for y in range(y0,y0+9):
        for x in range(x0,x1):
            if not q[x,y][3] or not(q[x-1,y][3] and q[x+1,y][3]):continue
            k=(x-x0)/(x1-x0);v=2 if .15<k<.6 else 1;j=y-y0
            q[x,y]=OUT if j in(4,) else RAMP[v+(1 if j<2 and .25<k<.5 else 0)-(1 if j>6 else 0)]+(255,)
            if j in(3,4,5) and abs(x-cx)<=2:q[x,y]=GOLD[3 if j==3 else 2 if j==4 else 0]+(255,)
PATH={};ROW=[97,99,97,96,97,94,95,98,99,98,110,111,112,101,95,97];XR=[119]*6+[130,119,119,133]+[156]*3+[126,124,119];KEY_={0:((81.6,124.7),-16)};HEAD={};SH={}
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
def f1b(n):
    up=region(load('N1.png'),lambda x,y:y<=121);r=body_rest();lo=region(r,lambda x,y:y>=122 and x<119)
    hd=region(r,lambda x,y:79<=y<=100 and 95<=x<=109 and not(y>=90 and x<98))
    co,h,s=H(n,(100,96),88)
    return stack(lo,up,bit(s,co,88,28,60),h,hd)
def f2(n):
    b=load('F2.png');erase(b,lambda x,y,c:(x<86 and y>=128 and not(c[1]>c[0]+3 and c[1]<100)) or(x<87 and y>=147) or (c[2]>150 and y>135 and x<92))
    despeck(b,12);q=b.load()
    for y in range(107,119):
        for x in range(102,114):
            if q[x,y][3] and L(q[x,y])>48 and abs((x-102)*.72+(y-117))<4.5:q[x,y]=RAMP[1 if (x+y)%5 else 2]+(255,)
    unpurple(b,True);tabard(b,104,119);co,h,s=H(n,(103,108),130);return stack(s,h,b)
def Fbody():
    b=load('F3.png');erase(b,lambda x,y,c:x<67 or(x<77 and y>=123) or(x<82 and 122<=y<=128 and c[1]<=c[0]+3) or(97<=x<104 and y>=147) or(x>=116 and 119<=y<=125))
    o=new()                                            # lean him back over the back leg, about 10 degrees
    for y in range(208):
        k=max(0,round((126-y)*.18));o.alpha_composite(b.crop((k,y,208,y+1)),(0,y))
    return shift(o,2,0)
def Fclean():
    b=Fbody();b=newhead(b,3,0);unpurple(b,True,(98,115,122,150))
    q=b.load()
    for y in range(101,111):                          # the pale old gem away, his own one in
        for x in range(104,115):
            c=q[x,y]
            if c[3] and c[2]>c[0]+12:q[x,y]=RAMP[2]+(255,)
    gem(b,104,102);tabard(b,105,125);return b
def f3(n):
    b=Fclean();co,h,s=H(n,(114,121),170);o=stack(s,h,b,bit(s,co,170,34,46));under(o,along(co,170,38),-10,1);return o
def f4body():
    b=Fclean();erase(b,lambda x,y,c:x<80 and y>=107 and y<129)
    return stack(region(b,lambda x,y:y>=127),shift(region(b,lambda x,y:y<132),-1,-3))
def f4(n):
    b=f4body()
    co,h,s=H(n,(112,117),197);f=along(co,197,40);o=stack(s,h);sleeve(o,(72,94),(f[0]-1,f[1]+4),1)
    o=stack(o,b,bit(s,co,197,38,46));under(o,f,17,1);return o
def f4b(n):
    b=load('N4.png');erase(b,lambda x,y,c:y<82 and x<88 or (x<88 and y<88 and x>74 and y<84) or (89<=x<=109 and y<96));despeck(b,20)
    nk=new();q=nk.load()
    for y in range(85,106):
        for x in range(86,109):
            if x>=100-(y-85)*1.1:q[x,y]=(29,30,36,255) if x>=97 else OUT if x<101.2-(y-85)*1.1 else RAMP[1 if x<94 else 2]+(255,)
    q=b.load()
    for y in range(94,107):
        for x in range(96,107):
            if q[x,y][3] and q[x,y][2]>q[x,y][0]+12:q[x,y]=q[95 if y<101 else 94,y]
    gem(b,103,103);unpurple(b,True);tabard(b,103,124)
    co,h,s=H(n,(89,86),215);fa=along(co,215,20);o=stack(s,h);sleeve(o,(98,84),(fa[0]+3,fa[1]+1),1);stamp(o,fa,True,1)
    o=stack(o,nk,b,shift(headstamp(),5,2));stamp(o,along(co,215,6));return o
def Tbody():
    b=load('T2.png');erase(b,lambda x,y,c:(y<76 and x<86) or(84<=x<94 and y<81) or(82<=x<86 and y<79));b=shift(b,5,0)
    waist(b,86,114,116,101);unpurple(b,True);tabard(b,99,125);return b
def top(n,d,dx):
    b=Tbody()
    if dx:b=stack(region(b,lambda x,y:y>=126),shift(region(b,lambda x,y:y<126),dx,1))
    co,h,s=H(n,(91+dx,80+abs(dx)),d);na,fa=along(co,d,6),along(co,d,19)
    o=stack(s,h);sleeve(o,(103+dx,80),(fa[0]+3,fa[1]+2.5),1);stamp(o,fa,True,1)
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
    erase(b,lambda x,y,c:(x>=129 and 94<=y<=99) or(x>=132 and 94<=y<=105));waist(b,100,126,115,114);unpurple(b,True);tabard(b,111,125,-2)
    gg=new();gem(gg,113,105);erase(gg,lambda x,y,c:y<108);b=stack(b,gg)      # the gem looks out from under his forearm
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
    nocloak(b,104,108,142);unpurple(b,True,(0,0,208,133));unpurple(b,False);thin(b,(98,130,123,153));thin(b,(98,130,123,153));despeck(b,20);return b
def hit(n,sink):
    """the blow held: hammer and boots locked, the trunk dips 1 px a frame, cloth settles"""
    b=Ibody();b=stack(region(b,lambda x,y:y>=140),shift(region(b,lambda x,y:y<140),0,sink)) if sink else b
    b=stack(cloak(99,119+sink,(177,163,147)[sink],25,wave=(0,.7,1.5)[sink]),b);tabard(b,109,127+sink,(-4,-1,1)[sink])
    co,h,s=H(n,(116,126),24);f=along(co,24,30);o=stack(b,s,h);sleeve(o,(143.8,122+sink),(143.6,137));o=stack(o,bit(s,co,24,22,40))
    under(o,f,24);return o
def Dbody():
    b=load('D1.png');erase(b,lambda x,y,c:x>=109 and y>=119);gem(b,83,102);b=shift(b,24,0)
    erase(b,lambda x,y,c:x>=126 and 123<=y<=129);unpurple(b,True);return b
def f11(n):
    b=Dbody();nocloak(b,100,118,150)                   # frame 12's own body, sunk 6 at the thighs and 3 forward
    lean=new()                                         # still leaning after the blow: the waist slants, head and shoulders move whole
    for y in range(127):lean.alpha_composite(region(b,lambda x,yy:yy==y) if 0 else b.crop((0,y,184,y+1)),(3+min(5,max(0,(127-y)//3)),y+6))
    b=stack(region(b,lambda x,y:y>=127),lean)
    b=stack(cloak(98,126,128,24),b);tabard(b,111,128,-1)
    co,h,s=H(n,(107,118),25);f=along(co,26,29);o=stack(b,s,h);sleeve(o,(130,116),(f[0]-.5,f[1]-1));o=stack(o,bit(s,co,26,22,40));under(o,f,26);return o
def f12(n):
    b=Dbody();tabard(b,110,122);co,h,s=H(n,(101,112),12);o=stack(b,s,h);under(o,along(co,12,28),12);return o
SEQ=[f0,f1,f1b,f2,f3,f4,f4b,f5,f6,f7,lambda n:hit(n,0),lambda n:hit(n,1),lambda n:hit(n,2),f11,f12]
HIT=10
if __name__=='__main__':
    fr=[]
    for n,f in enumerate(SEQ):
        o=f(n)
        if n:despeck(o,14)
        o.save(P+f'L{n:02d}.png');fr.append(o)
    PATH[15]=PATH[0];fr.append(fr[0].copy());fr[0].save(P+'L15.png')
    OUTD=Path(R)/'attack3';D_=OUTD/'south-east';D_.mkdir(parents=True,exist_ok=True)
    for i,o in enumerate(fr):o.save(D_/f'frame_{i:03d}.png')
    bx=(24,24,184,168);w,h=160,144;z=3
    S=Image.new('RGBA',(w*z*8,h*z*2),(120,140,90,255));d=ImageDraw.Draw(S)
    for i,o in enumerate(fr):
        S.alpha_composite(o.crop(bx).resize((w*z,h*z),0),(i%8*w*z,i//8*h*z));d.text((i%8*w*z+4,i//8*h*z+4),f'{i}'+(' HIT' if i==HIT else ''),fill='white')
    S.convert('RGB').save(OUTD/'strip-3x.png')
    G=[]
    for o in fr:
        g=Image.new('RGBA',(w*3,h*3),(120,140,90,255));g.alpha_composite(o.crop(bx).resize((w*3,h*3),0));G.append(g.convert('RGB').quantize(128,dither=0))
    G[0].save(OUTD/'attack3.gif',save_all=True,append_images=G[1:],duration=[80,80,80,80,90,80,80,80,80,80,80,80,80,90,80,80],loop=0)
    z=6;A_=Image.new('RGBA',(w*z,h*z),(120,140,90,255))
    for i in(7,HIT,0):
        k=fr[i].crop(bx).copy();k.putalpha(k.getchannel('A').point(lambda v:v*(.55 if i==0 else .28)));A_.alpha_composite(k.resize((w*z,h*z),0))
    d=ImageDraw.Draw(A_);pts=[((PATH[i][0]-bx[0])*z,(PATH[i][1]-bx[1])*z) for i in range(15)]
    KP=[KEY_[i] for i in range(15)];cur=[]          # the path between the dots: butt and angle eased from frame to frame
    for (p0,d0),(p1,d1) in zip(KP,KP[1:]+[(KP[0][0],KP[0][1])]):
        if d1<d0-180:d1+=360
        for t in range(13):
            t/=12;dd=math.radians(d0+(d1-d0)*t);cur.append(((p0[0]+(p1[0]-p0[0])*t+(LEN+8.5)*math.cos(dd)-bx[0])*z,(p0[1]+(p1[1]-p0[1])*t+(LEN+8.5)*math.sin(dd)-bx[1])*z))
    d.line(cur,fill=(255,255,255,255),width=2)
    for i,(x,y) in enumerate(pts):
        d.ellipse((x-8,y-8,x+8,y+8),fill=(200,40,30,255) if i==HIT else (250,210,60,255),outline='black');d.text((x+10,y-14),str(i),fill='white')
    A_.convert('RGB').save(OUTD/'arc.png')
    ov=Image.new('RGBA',(w*3*5,h*3*3),(120,140,90,255))      # each frame over the one before at half strength
    for i in range(1,16):
        k=fr[i-1].crop(bx);t=fr[i].crop(bx).copy();t.putalpha(t.getchannel('A').point(lambda v:v//2+20 if v else 0));k=Image.alpha_composite(k,t).resize((w*3,h*3),0)
        ov.alpha_composite(k,((i-1)%5*w*3,(i-1)//5*h*3));ImageDraw.Draw(ov).text(((i-1)%5*w*3+4,(i-1)//5*h*3+4),f'{i-1}>{i}',fill='white')
    ov.convert('RGB').save(OUTD/'overlay.png')
    # measures
    for i,o in enumerate(fr):
        a=np.array(o)[...,3]>0;c=PATH[i];yy,xx=np.mgrid[0:208,0:208];r=math.radians(c[2])
        u=(xx+.5-c[0])*math.cos(r)+(yy+.5-c[1])*math.sin(r);v=-(xx+.5-c[0])*math.sin(r)+(yy+.5-c[1])*math.cos(r)
        hd=a&(abs(u)<12)&(abs(v)<17) if i in(0,15) else np.array(HEAD[i])[...,3]>0
        b=a&~hd;b[:, :]&=~((np.array(SH[i])[...,3]>0)) if i in SH else True
        ys=np.where(b[:,60:160].any(1))[0];best=0
        def width(y):
            xs=np.where(b[y])[0];runs=np.split(xs,np.where(np.diff(xs)>3)[0]+1);return max(len(q) for q in runs) if len(xs) else 0
        print(i,'head px',int(hd.sum()),'u',round(float(np.ptp(u[hd])),1),'v',round(float(np.ptp(v[hd])),1),'angle',c[2],'centre',round(c[0]),round(c[1]),'body px',int(b.sum()),'shoulders',*(lambda q:(int(q[-1]-q[0]+1),))(np.where(b[ROW[i],:XR[i]])[0]),'near boot',int(np.where(a[160])[0][0]))
