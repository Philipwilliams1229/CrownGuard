"""Crypt Warden, attack pattern B: the LOW SWEEP. Cut from attack4/rest.png and posed by script, every colour one of rest.png's own.
    python3 art/hordes/hollow/frames/crypt/attack4/b/src/sweep.py      (writes ../frame_*.png, strip.png, loop.gif, overlay.png, anchor.json)"""
import sys,math,json;sys.dont_write_bytecode=True
from pathlib import Path
from collections import Counter
from PIL import Image,ImageDraw
SRC=Path(__file__).resolve().parent;B=SRC.parent;REST=Image.open(B.parent/'rest.png').convert('RGBA')
N=208;OX,OY=16,24                                    # canvas, and where rest.png's own 176 x 176 sits on it
PAL=sorted((c[1] for c in REST.getcolors(9999) if c[1][3]),key=lambda c:sum(c[:3]))
LET='#abcdefghijklmnopqrstuvwxyzABCDEFGHIJK';COL={}
for c in PAL:                                         # letters: # ink, h p A G K steel, f o x E gold, i q cloak, j n t tabard, r z C gem
    COL[LET[len(COL)]]=c
NAME={v:k for k,v in COL.items()}
R0=REST.load();RESTC={(x+OX,y+OY):R0[x,y] for x in range(176) for y in range(176) if R0[x,y][3]}
# parts are {(x,y):colour} in canvas coordinates; I(i,y) is the letter-map column i of the brief's own dump (x = 58 + i)
I=lambda i:i+58+OX
def cut(f):return {(x,y):c for (x,y),c in RESTC.items() if f(x-I(0),y-OY)}
def rows(y0,i0,txt):
    d={}
    for j,l in enumerate(txt.strip('\n').split('\n')):
        for k,ch in enumerate(l):
            if ch not in ' .':d[I(i0+k),y0+j+OY]=COL[ch]
    return d
def ink(d):                                           # close a cut part with a 1-px line inside its edge
    e=[(x,y) for (x,y) in d if any((x+a,y+b) not in d for a,b in((1,0),(-1,0),(0,1),(0,-1)))]
    for m in e:d[m]=COL['#']
    return d
def mv(d,dx,dy):return {(x+dx,y+dy):c for (x,y),c in d.items()}
# ---- the parts
HELM=cut(lambda i,y:y<=68 and ((y<57 and 15<=i<=35) or (57<=y<=62 and (62-y)+12<=i<=34 and not(i<20 and y>59)) or (59<=y<=68 and 21<=i<=33 and not(i>31 and y>66))))
FARP=cut(lambda i,y:55<=y<=70 and i>=(33 if y>58 else 36) and i<=42 or (y in(56,57) and i==35))
def nearp():
    d=cut(lambda i,y:57<=y<=71 and 3<=i<=(20 if y<71 else 14) and not(y<61 and i>19) and not(y==57 and i<13))
    for (x,y) in list(d):
        i,yy=x-I(0),y-OY
        if yy>=69 and i>=17:del d[x,y]
    return d
NEARP=nearp()
REDGE={71:37,72:37,73:37,74:37,75:37,76:36,77:36,78:36,79:35,80:35,81:35,82:34,83:33,84:32}
def chest():
    d=cut(lambda i,y:61<=y<=84 and i>=16 and i<=REDGE.get(y,35))
    for y in range(60,85):
        for i in range(13,18 if y>66 else 24):
            if y<67 or i<17:
                k=(I(i),y+OY);l=max(13,13+(y-79)) if y>78 else 13
                if i<l:d.pop(k,None);continue
                d[k]=COL['h' if i>l+1 else 'c' if i>l else '#']
    for y,e in REDGE.items():d[I(e),y+OY]=COL['#']
    for i in range(18,33):d[I(i),84+OY]=COL['#']
    d.pop((I(13),84+OY),None)
    return d
CHEST=chest()
HIPS=rows(83,16,'''
.################...
#hpppppppphhhhhhhc#...
#hppppppccaaaxxoc#p#..
#pppppppppoEExa#hppp#.
#hhpppppphhhoxo#hppph#
.#aaaaaaaa#####apphpph#
..............#hppphph#
...............#hppphh#
''')
NLEG=cut(lambda i,y:y>=97 and 12<=i<=25 and not(y<100 and i<15) and not(i<13 and y<113) and not(y<113 and i<14))
NLEG|=rows(88,15,'''
.#haaaaaa##
#hppAAApph#
#hppAGApph#
#hpAAGApph#
#hppAGAAph#
#hppAAAAph#
#hhpAAAAph#
#hhpAAAAph#
#hhpAAAAph#
''')
FLEG=cut(lambda i,y:y>=93 and i>=(34 if y<111 else 29 if y>112 else 33) and i<=44 or (y>=113 and 27<=i<=44))
FLEG={k:c for k,c in FLEG.items() if not(NAME[c] in 'jnt')}
FLEG|=rows(88,33,'''
aa###a..
apphppa.
appphpp#
apphpppa
appAppp#
''')|rows(109,30,'''
cccchh
cchhpp
.chhpp
..chhp
''')
TAB=cut(lambda i,y:92<=y<=114 and 26<=i<=34 and NAME[R0[i+58,y]] in 'jnt')
TAB|=rows(88,27,'''
.jjjj.
jnnnnj
jnnnnj
jnnnnj
''')
GROIN=rows(88,24,'\n'.join(['#'+'c'*10+'#']*8+['.'+'c'*8+'.']*6+['..'+'a'*6]*4))
CLOAK=cut(lambda i,y:y>=97 and i<=16 and NAME[R0[i+58,y]] in 'iq')
CLOAK|=rows(86,8,'''
..iiiii
..iiiiii
.iiiiiii
.iiiiiii
.iiiiiiii
iiiiiiiii
iiiiiiiii
iiiiiiiii
iiiiiiiii
iiiiiiiii
iiiiiiiii
''')
# ---- turning a part cleanly: 8x epx, then the commonest colour under each pixel
def epx(g,w,h):
    o={}
    for y in range(h):
        for x in range(w):
            P=g.get((x,y));a,b,c,d=g.get((x,y-1)),g.get((x+1,y)),g.get((x-1,y)),g.get((x,y+1))
            o[2*x,2*y]=a if c==a and c!=d and a!=b else P;o[2*x+1,2*y]=b if a==b and a!=c and b!=d else P
            o[2*x,2*y+1]=c if d==c and d!=b and c!=a else P;o[2*x+1,2*y+1]=d if b==d and b!=a and d!=c else P
    return o,w*2,h*2
class Turn:
    def __init__(s,d,piv,deg0):
        x0=min(x for x,_ in d)-2;y0=min(y for _,y in d)-2;w=max(x for x,_ in d)-x0+3;h=max(y for _,y in d)-y0+3
        g={(x-x0,y-y0):c for (x,y),c in d.items()}
        for _ in range(3):g,w,h=epx(g,w,h)
        s.g,s.p,s.a=g,(piv[0]-x0,piv[1]-y0),deg0;s.r=int(max(w,h)/8)+4;s.src=d;s.piv=piv
    def at(s,c,deg):
        t=math.radians(deg-s.a);cs,sn=math.cos(-t),math.sin(-t);o={}
        for y in range(int(c[1])-s.r,int(c[1])+s.r):
            for x in range(int(c[0])-s.r,int(c[0])+s.r):
                v=Counter()
                for sy in(.17,.5,.83):
                    for sx in(.17,.5,.83):
                        dx,dy=x+sx-c[0],y+sy-c[1];v[s.g.get((int((dx*cs-dy*sn+s.p[0])*8),int((dx*sn+dy*cs+s.p[1])*8)))]+=1
                if v[None]>=5:continue
                del v[None];o[x,y]=v.most_common(1)[0][0]
        return o
A0=-18.4
_h=cut(lambda i,y:66<=y<=95 and i>=43 and not(y>=82 and i<47) and not(80<=y<82 and i<45) and not(y>=86 and i<47))
HP=(I(49)+.5,81.5+OY)                                 # where the shaft enters the head
for m in list(_h):                                    # its gem out of the source: it is stamped back whole after the turn
    i,y=m[0]-I(0),m[1]-OY
    if 72<=y<=81 and 56<=i<=62 and NAME[_h[m]] in 'rzCcei#':_h[m]=COL['G' if i<60 else 'A']
    elif NAME[_h[m]] in 'rzCeiq':_h[m]=COL['A']
HEAD=Turn(_h,HP,A0);GEM=[(118.0+OX+.5-HP[0],77.0+OY+1.0-HP[1])]
NF_=cut(lambda i,y:87<=y<=95 and 16<=i<=24 and not(y<88 and i<17) and not(y>94 and i<18));NF=Turn(ink(dict(NF_)),(I(20)+.5,91.0+OY),A0)
FF_=cut(lambda i,y:79<=y<=89 and 37<=i<=45 and not(y<81 and i>40 and False) and not(y>=88 and i>42) and not(y<=80 and i<39));FF=Turn(ink(dict(FF_)),(I(41)+.5,84.5+OY),A0)
LEN=44
def head(p,deg):
    r=math.radians(deg);col=(p[0]+LEN*math.cos(r),p[1]+LEN*math.sin(r));o=HEAD.at(col,deg)
    for m in[(x,y) for (x,y) in o if any((x+a,y+b) not in o for a,b in((1,0),(-1,0),(0,1),(0,-1)))]:o[m]=COL['#']
    t=math.radians(deg-A0);gx,gy=GEM[0];gx,gy=col[0]+gx*math.cos(t)-gy*math.sin(t),col[1]+gx*math.sin(t)+gy*math.cos(t)
    for (x,y) in o:                                  # the gem stamped whole, a slanted lozenge, so it never breaks up
        dx,dy=x+.5-gx,y+.5-gy;u,w=dx*math.cos(r)+dy*math.sin(r),-dx*math.sin(r)+dy*math.cos(r)
        e,e2=(u/1.8)**2+(w/2.8)**2,(u/2.9)**2+(w/3.9)**2
        if e<=1:o[x,y]=COL['z' if w+u<.6 else 'r']
        elif e2<=1:o[x,y]=COL['#']
    return o
def shaft(p,deg):
    o={};r=math.radians(deg);dx,dy=math.cos(r),math.sin(r);nx,ny=-dy,dx
    if ny>0 or (abs(ny)<1e-6 and nx>0):nx,ny=-nx,-ny
    for y in range(N):
        for x in range(N):
            ax,ay=x+.5-p[0],y+.5-p[1];a,b=ax*dx+ay*dy,ax*nx+ay*ny
            if not(0<=a<=LEN+2 and abs(b)<=2.6):
                if not(-1<=a<=6 and abs(b)<=3.3):continue
            if a<6:o[x,y]=COL['#'] if abs(b)>2.4 or a<.2 else COL['x' if b>-.3 else 'o']
            else:o[x,y]=COL['#'] if abs(b)>1.6 else COL['A' if b>.5 else 'p' if b>-.6 else 'h']
    return o
def fist(c,deg):
    """the far gauntlet: a closed fist round the shaft, four fingers lying across it, the seams turning with it"""
    o={};r=math.radians(deg);dx,dy=math.cos(r),math.sin(r)
    for y in range(int(c[1])-7,int(c[1])+8):
        for x in range(int(c[0])-7,int(c[0])+8):
            ax,ay=x+.5-c[0],y+.5-c[1];u,w=ax*dx+ay*dy,-ax*dy+ay*dx;e=(abs(u)/4.6)**3+(abs(w)/4.3)**3
            if e>1:continue
            if (abs(u)/3.6)**3+(abs(w)/3.3)**3>1:o[x,y]=COL['#'];continue
            l=-.5*ax-.85*ay;f=(u+3.6)%2.4
            o[x,y]=COL['p' if f>1.55 else 'K' if l>2.3 else 'G' if l>.2 else 'A' if l>-2.2 else 'p']
    return o
def tube(p0,p1,w0,w1,lames=(),gold=(),dark=0):
    """one plated bone: rounded steel lit from the upper left, dark seams at `lames`, gold bands at `gold` (px from p0)"""
    o={};dx,dy=p1[0]-p0[0],p1[1]-p0[1];n=math.hypot(dx,dy) or 1;dx/=n;dy/=n;nx,ny=-dy,dx
    if nx*-.55+ny*-.83<0:nx,ny=-nx,-ny
    for y in range(int(min(p0[1],p1[1]))-9,int(max(p0[1],p1[1]))+10):
        for x in range(int(min(p0[0],p1[0]))-9,int(max(p0[0],p1[0]))+10):
            ax,ay=x+.5-p0[0],y+.5-p0[1];a,b=ax*dx+ay*dy,ax*nx+ay*ny;t=min(1,max(0,a/n));w=w0+(w1-w0)*t
            ca=0 if 0<=a<=n else (-a if a<0 else a-n)
            q=math.hypot(b,ca)
            if q>w+1:continue
            if q>w:o[x,y]=COL['#'];continue
            v=b/w;k=(3 if .1<v<.62 else 2 if v>-.12 else 1 if v>-.62 else 0) if v<=.62 else 2
            if k==3 and .22<v<.5 and any(1.6<a-l<3.2 for l in (0,)+tuple(lames)):k=4
            s='hpAGK'[max(0,k-dark)]
            for l in lames:
                if abs(a-l)<.55:s='h' if k>1 else 'c'
            for g in gold:
                if abs(a-g)<1.0:s='foxxE'[max(0,k-dark)]
            o[x,y]=COL[s]
    return o
KNEE=rows(0,0,'''
..####..
.#ppph#.
#ppAApp#
#pAGGAp#
#pAGApp#
#hpAAph#
.#hpph#.
..####..
''')
def couter(c):return mv(KNEE,round(c[0]-4)-I(0),round(c[1]-4)-OY)
def ik(s,h,a,b,side):
    dx,dy=h[0]-s[0],h[1]-s[1];d=math.hypot(dx,dy);assert d>4,(s,h);far=d>a+b-.3;d_=min(d,a+b-.3)
    k=(a*a-b*b+d_*d_)/(2*d_);m=math.sqrt(max(0,a*a-k*k));ux,uy=dx/d,dy/d
    return (s[0]+ux*k-uy*m*side,s[1]+uy*k+ux*m*side),d-(a+b)
def leg(d,hx,sink,fx,fy,top,knee,ank):
    """a leg with its boot at fx,fy and its hip at hx,+sink: whole boot, whole knee, the bend taken out of the plain plate between"""
    o={}
    for (x,y),c in d.items():
        yy=y-OY
        if yy>=ank:X,Y=fx,fy
        elif yy>=knee:
            t=(ank-yy)/(ank-knee);X=fx+(hx-fx)*.5*t+(1.0*sink*.5)*t;Y=fy+(sink*.5-fy*.5)*t
        else:
            t=(knee-yy)/(knee-top);t=min(1,t);X=fx+(hx-fx)*(.5+.5*t)+sink*.5*(1-t);Y=fy*.5*(1-t)+sink*(.5+.5*t)
        o.setdefault((x+round(X),y+round(Y)),c)
    ys={}
    for (x,y) in o:ys.setdefault(x,[]).append(y)
    for x,v in ys.items():                           # close a row the stretch opened
        for y in range(min(v),max(v)):
            if (x,y) not in o and (x,y-1) in o and (x,y+1) in o:o[x,y]=o[x,y-1]
    return o
def sway(d,dx,dy,y0,hem,n,lift=0):
    o={}
    for (x,y),c in d.items():
        t=max(0,(y-OY-y0)/n);o[x+dx+round(hem*t**1.3),y+dy-round(lift*t*t)]=c
    return o
def outline(d):
    for m in {(x+a,y+b) for (x,y) in d for a,b in((1,0),(-1,0),(0,1),(0,-1))}-set(d):d[m]=COL['#']
    return d
C=lambda x,y:(x+OX,y+OY)
#      butt x,y  deg    hip(dx,sink) chest dx,dy  head dx,dy  nearP dx,dy  farP dx,dy  near d  far d  far foot dx,dy  cloak hem,lift  tabard hem
K=[None,
 dict(p=(73,86),a=28, hip=(0,1), ch=(0,1), hd=(0,1), np=(0,1), fp=(0,1), n=11,f=33,ft=(0,0),ck=(1,0),tb=0),
 dict(p=(80,78),a=82, hip=(-1,1),ch=(-1,1),hd=(-1,1),np=(-2,1),fp=(-2,2),n=8,f=29,ft=(0,0),ck=(2,0),tb=-1),
 dict(p=(85,75),a=126,hip=(-1,2),ch=(-3,2),hd=(-3,2),np=(-4,1),fp=(-4,3),n=7,f=26,ft=(0,0),ck=(2,0),tb=-2),
 dict(p=(86,76),a=136,hip=(-2,3),ch=(-4,3),hd=(-4,3),np=(-5,2),fp=(-5,5),n=7,f=26,ft=(0,0),ck=(1,0),tb=-2),
 dict(p=(84,77),a=102,hip=(0,3), ch=(-1,3),hd=(-1,3),np=(-1,3),fp=(-2,4),n=8,f=28,ft=(3,-2),ck=(-3,1),tb=-3),
 dict(p=(82,86),a=50, hip=(2,3), ch=(3,3), hd=(3,4), np=(4,4), fp=(3,3), n=8,f=29,ft=(5,0),ck=(-6,3),tb=-2),
 dict(p=(85,95),a=13, hip=(4,5), ch=(7,6), hd=(9,7), np=(9,8), fp=(8,5), n=8,f=31,ft=(6,0),ck=(-8,5),tb=2),
 dict(p=(86,96),a=8,  hip=(4,5), ch=(7,6), hd=(9,7), np=(9,8), fp=(8,5), n=8,f=31,ft=(6,0),ck=(-5,2),tb=3),
 dict(p=(75,92),a=-8, hip=(1,2), ch=(2,2), hd=(2,2), np=(2,2), fp=(2,2), n=9,f=33,fb=(9.5,10.5),fs=1,ft=(3,-1),ck=(-2,0),tb=1)]
HIT=7;INFO=[]
def pose(k):
    if k is None:return dict(RESTC)
    p=C(*k['p']);a=k['a'];r=math.radians(a);on=lambda d:(p[0]+d*math.cos(r),p[1]+d*math.sin(r))
    nh,fh=on(k['n']),on(k['f']);hx,sk=k['hip']
    ns=(C(67,69)[0]+k['np'][0],C(67,69)[1]+k['np'][1]);fs=(C(97,72)[0]+k['fp'][0],C(97,72)[1]+k['fp'][1])
    ne,g1=ik(ns,nh,17,16,1);fe,g2=ik(fs,fh,*k.get('fb',(16,16)),k.get('fs',-1));INFO.append((a,'near arm short by %.1f far %.1f'%(g1,g2),'elbows',[round(v) for v in(*ne,*fe)]))
    L=[outline(sway(CLOAK,hx,sk,92,k['ck'][0],22,k['ck'][1])),mv(GROIN,hx,sk),leg(FLEG,hx,sk,*k['ft'],90,104,118),leg(NLEG,hx,sk,0,0,90,106,120),
       outline(sway(TAB,hx,sk,92,k['tb'],22)),mv(HIPS,round((hx+k['ch'][0])/2),round((sk+k['ch'][1])/2)),mv(CHEST,*k['ch'])]
    farup=tube(fs,fe,4,4,(6,11),(),1);farlo=tube(fe,fh,4,3.2,(5,),(10.5,),0)
    nearup=tube(ns,ne,5,4.6,(7,),(11.6,),0);nearlo=tube(ne,nh,4.4,3.4,(5,),(10.5,),0)
    L+=[farup,mv(FARP,*k['fp']),mv(HELM,*k['hd']),farlo,couter(fe),nearup,nearlo,couter(ne),mv(NEARP,*k['np']),
        shaft(p,a),head(p,a),fist(fh,a),NF.at(nh,a)]
    o={}
    for l in L:o.update(l)
    for m in [(x,y) for (x,y),c in o.items() if c==COL['#'] and sum(q in o for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)))<2]:del o[m]   # no 1-px nubs
    return o
def img(d):
    im=Image.new('RGBA',(N,N));q=im.load()
    for (x,y),c in d.items():
        if 0<=x<N and 0<=y<N:q[x,y]=c
    return im
def main():
    fr=[]
    for n,k in enumerate(K):
        im=img(pose(k));im.save(B/f'frame_{n:03d}.png');fr.append(im)
    MS=1100;BG=(118,138,92,255);bx=(46,64,170,170);w,h=bx[2]-bx[0],bx[3]-bx[1]
    def sheet(ims,z,cols,name,lab):
        S=Image.new('RGBA',(w*z*cols,h*z*-(-len(ims)//cols)),BG);dr=ImageDraw.Draw(S)
        for i,o in enumerate(ims):
            at=(i%cols*w*z,i//cols*h*z);S.alpha_composite(o.crop(bx).resize((w*z,h*z),0),at);dr.text((at[0]+4,at[1]+4),lab[i],fill='white')
        S.convert('RGB').save(name)
    sheet(fr,3,5,B/'strip.png',[f'{i}'+(' HIT' if i==HIT else '') for i in range(len(fr))])
    ov=[]
    for i in range(1,len(fr)+1):
        u=fr[i-1].copy();t=fr[i%len(fr)].copy();t.putalpha(t.getchannel('A').point(lambda v:150 if v else 0));ov.append(Image.alpha_composite(u,t))
    sheet(ov,3,5,B/'src'/'overlay.png',[f'{i}>{(i+1)%len(fr)}' for i in range(len(fr))])
    G=[]
    for o in fr:
        g=Image.new('RGBA',(w*3,h*3),BG);g.alpha_composite(o.crop(bx).resize((w*3,h*3),0));G.append(g.convert('RGB').quantize(128,dither=0))
    G[0].save(B/'loop.gif',save_all=True,append_images=G[1:],duration=MS//len(fr),loop=0)
    ax=106.02;(B/'anchor.json').write_text(json.dumps(dict(ox=OX+90.02,oy=OY+132,ms=MS,hit=HIT))+'\n')
    pal={c for c in PAL}
    for n,o in enumerate(fr):
        q=o.load();pts={(x,y) for x in range(N) for y in range(N) if q[x,y][3]};bad=sum(q[m] not in pal for m in pts);comp=[];s=set(pts)
        while s:
            st=[s.pop()];c=1
            while st:
                x,y=st.pop()
                for i in(-1,0,1):
                    for j in(-1,0,1):
                        if (x+i,y+j) in s:s.discard((x+i,y+j));st.append((x+i,y+j));c+=1
            comp.append(c)
        print(n,'pieces',comp,'off-palette',bad,'box',o.getbbox(),INFO[n-1] if n else '')
if __name__=='__main__':main()
