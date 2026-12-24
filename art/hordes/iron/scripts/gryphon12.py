import numpy as np,sys
from PIL import Image
from pathlib import Path
from scipy import ndimage as nd
S=1.2;INK=(12,11,28)
R={ # one palette over every view: dark -> light, hard steps
 'brown':['1f1420','3b2428','5c3325','85492a','b0713f','d0954f','ecc48c','fbe9c6'],
 'red':['3a0c1c','6e1222','a81c2a','d8402c'],
 'steel':['26262f','474a55','74777f','a8abb1','e2e4e8']}
R={k:np.array([[int(c[i:i+2],16) for i in (0,2,4)] for c in v],float) for k,v in R.items()}
MAT=list(R);Y=np.array([.3,.59,.11])
CUT={k:((v@Y)[1:]+(v@Y)[:-1])/2 for k,v in R.items()}
def rd(f):return np.asarray(Image.open(f).convert("RGBA")).astype(float)
def classify(a):
    r,g,b=a[...,0],a[...,1],a[...,2];mx=a[...,:3].max(-1);mn=a[...,:3].min(-1);sat=(mx-mn)/np.maximum(mx,1)
    m=np.zeros(r.shape,int);m[((sat<.2)|(b>=r-2))&(mx-b<9)]=2;m[(m==2)&(mx<44)]=0
    m[(r>70)&(r>2.3*g)&(g<b*1.6)&(g<75)]=1
    m[(r>45)&(r<=70)&(r>2.2*g)]=1
    return m
def fill(v,ok):
    i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);return v[tuple(i)]
def epx(L):   # scale2x on labels
    p=np.pad(L,1,mode='edge');A,D,B,C=p[:-2,1:-1],p[2:,1:-1],p[1:-1,2:],p[1:-1,:-2]
    o=np.repeat(np.repeat(L,2,0),2,1)
    o[::2,::2]=np.where((C==A)&(C!=D)&(A!=B),A,L);o[::2,1::2]=np.where((A==B)&(A!=C)&(B!=D),B,L)
    o[1::2,::2]=np.where((D==C)&(D!=B)&(C!=A),C,L);o[1::2,1::2]=np.where((B==D)&(B!=A)&(D!=C),D,L);return o
def votes(L,n,shape):   # share of each label under each new pixel (box filter on a 24x smooth enlargement)
    big=np.repeat(np.repeat(epx(epx(L)),6,0),6,1);k=20;H,W=shape
    big=big[:H*k,:W*k];big=np.pad(big,((0,H*k-big.shape[0]),(0,W*k-big.shape[1])),mode='edge')
    return np.stack([(big==i).reshape(H,k,W,k).mean((1,3)) for i in range(n)],-1)
def zoom(F,shape):
    yy,xx=np.mgrid[:shape[0],:shape[1]];return nd.map_coordinates(F,[(yy+.5)/S-.5,(xx+.5)/S-.5],order=3,mode='nearest')
def flow(z,n=3,mix=.8):   # smooth ALONG the feather, never across it: speckle becomes strokes
    gy=nd.gaussian_filter(z,.7,order=(1,0));gx=nd.gaussian_filter(z,.7,order=(0,1));s=2.2
    xx,yy,xy=(nd.gaussian_filter(v,s) for v in (gx*gx,gy*gy,gx*gy));th=.5*np.arctan2(2*xy,xx-yy)+np.pi/2
    dy,dx=np.sin(th),np.cos(th);Yy,Xx=np.mgrid[:z.shape[0],:z.shape[1]]
    q=sum(nd.map_coordinates(z,[Yy+t*dy,Xx+t*dx],order=1,mode='nearest')*np.exp(-t*t/5) for t in range(-n,n+1))/sum(np.exp(-t*t/5) for t in range(-n,n+1))
    return z+mix*(q-z)
def edge(m):p=np.pad(m,1);return m&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:])
def make(a,sharp=.55,wide=.3):
    H,W=a.shape[:2];sh=(int(np.ceil(H*S)),int(np.ceil(W*S)))
    on=a[...,3]>128;L=a[...,:3]@Y;line=edge(on)&(L<42);core=on&~line
    m=classify(a);m[L<20]=0
    for q,most in((2,3),(1,6)):   # a stray grey or red pixel or two in the feathers is a feather
        c,n=nd.label((m==q)&on,np.ones((3,3)))
        for i,b in enumerate(nd.find_objects(c),1):
            z=c==i
            if z.sum()<=most and (m[nd.binary_dilation(z,np.ones((3,3)))&~z&on]==0).mean()>.6:m[z]=0
    m=fill(m,core&(L>=20)) if core.any() else m
    lab=np.where(on,np.where(line,1,m+2),0);V=votes(lab,5,sh)
    C=V[...,2:].sum(-1);solid=(C>=.5)                       # the coloured part, enlarged
    near=nd.binary_dilation(solid,nd.generate_binary_structure(2,1))
    S0=(1-V[...,0])>=.5
    thin=S0&~nd.binary_dilation(solid,np.ones((3,3)))       # claws, lance: line with nothing in it
    sil=near|thin
    M=V[...,2:].argmax(-1);M=fill(M,solid)
    out=np.zeros(sh+(4,));lum=np.zeros(sh)
    F=np.zeros(sh+(3,))
    for i,k in enumerate(MAT):
        ok=core&(m==i)
        if not ok.any():continue
        f=fill(L,ok);wt=ok.astype(float)
        z=zoom(f,sh);z=flow(z) if k=='brown' else z
        z=z+sharp*2*(z-nd.gaussian_filter(z,1.1))+wide*(z-nd.gaussian_filter(z,2.8));t=np.digitize(z,CUT[k]);s=M==i;out[s,:3]=R[k][t[s]];lum[s]=t[s]
    e=edge(sil);out[e,:3]=INK;out[~sil]=0;out[sil,3]=255
    return out.astype(np.uint8),M,sil&~e
def despeck(o,body):   # a lone pixel joins the tone most neighbours wear
    for _ in range(2):
        c=(o[...,0].astype(int)<<16)|(o[...,1].astype(int)<<8)|o[...,2];p=np.pad(c,1);n=o.copy()
        N=np.stack([p[1+dy:p.shape[0]-1+dy,1+dx:p.shape[1]-1+dx] for dy in(-1,0,1) for dx in(-1,0,1) if dy or dx],-1)
        for y,x in zip(*np.where(body&((N==c[...,None]).sum(-1)==0))):
            q=[v for v in N[y,x] if v and v!=0x0c0b1c]
            if q:
                v=max(set(q),key=lambda t:(q.count(t),t));lumd=abs(o[y,x,:3]@Y-np.array([v>>16,v>>8&255,v&255])@Y)
                if lumd<70:n[y,x,:3]=[v>>16,v>>8&255,v&255]
        o=n
    return o
BOB={'fly/east':[0,-1,-3,-5,-6,-5,-3,-1],'fly2/south':[0,-3,-7,-9,-7,-4,0,3],'fly2/north':[0,-2,-3,-4,-3,-1,0,2],'riderless/east':[0],'riderless/south':[3],'riderless/north':[2]}
PAD=10   # 10 source rows = 12 new rows exactly
def frame(root,clip,k):   # worked in the body's own coordinates (the bob taken out), so the still parts land on the same pixels every frame
    a=rd(root/clip/f'frame_{k:03d}.png');a=np.pad(a,((PAD,PAD),(0,0),(0,0)));b=BOB[clip][k];a=np.roll(a,-b,0)
    o,M,body=make(a);o=despeck(o,body);o=stamps(o,a,clip,k,root)
    return np.roll(o,round(b*S),0)[12:12+125]
#PARTS
# ---- hand-pixelled pieces of the side view (new pixels, body at rest). '.' leaves the script's pixel. '#' line, 0-7 browns, r-u reds, v-z steel, A amber
PAL={'#':INK,'A':(255,184,46)}
for _k,_l in zip(MAT,('01234567','rstu','vwxyz')):
    for _c,_h in zip(R[_k],_l):PAL[_h]=tuple(int(v) for v in _c)
RIDER=(49,36,"""
.............####........
............#xyy#........
...........#xyyzy#.......
...........#xyyzzy#......
...........#xyyyzy#......
...........#wxyyyy#......
...........#wx######.....
...........#wxyy#yy#.....
..........##wxxy#yx#.....
........##tt#wxxyx#......
.......#tttuu#wxx#.......
......##xyyt#uu##........
......#xyzzyxsttt#.......
......#xyzyyx#stt##..###.
......#wxyyyxw#s#xyy#xyy#
......##wxxxw#xyzyyx#xxy#
....ssst#www#wxxxxww##ww#
....rsst######wwww##.###.
.....rstts#45######......
......rstt#5674#.........
.......rss###xyy#........
........r#wxyyzyx#.......
.........#wxxyyyy#.......
..........#wxxyzx#.......
...........#wxyyx#.......
............#xyzx#.......
............#wxyyx#......
.............#xyyx#......
.............#xyyw#......
.............#xyxw#......
.............#wxyyx#.....
.............##wxxyy#....
..............#######....""")
HEAD=(71,49,"""
.......#554##....................
.....##56654xx###................
....#4565544xxyyyy##.............
...#4455443#wxyyzzyyy##..........
..#345543344##wwxxyyzzzy#........
.#34543344554##vwwwwxyyyx#.......
.#345334455544###vvwwwwx##6##....
#33433445543345544#vvv#5#6776##..
#33344554334554435#AA##5#677776#.
#23345543345543354##A#55#7777777#
#23344334455433455444455#67777777#
.#23334455443344554444###5#66777#
.#x#234455433445543345555#####67#
#xyx#23344334455433445566666#.#6#
#xyyx#233344455433455#######...#.
#wxyyx##33445543344#.............
""")
CLOTH=(45,68,None)
LEGS=(75,78,"""
...........############........
...........34445555566##.......
...........3344456665566#yw##..
..........#233344444555##xyw#..
.........##2233333444##5#vw#...
....######22223333#44455#w#....
..#566666####2222##.#4455##....
.#4566667766##.##...##345#x#...
.#445555666776##....#w#44#yw#..
.#44444555566676###..##x##xw#..
.#3344444445556665565##.#..##..
.#33#334444445555556665#.......
..##.##3333#34455455#456##.....
......#####.#4456#456#45#yw#...
............##45##x45#.##xw#...
.............#yw#yw##....##....
.............#xw##w#...........
..............#w#.#............
...............#...............""")
TOWER="""zy..yy..yx
zy..yy..yx
zyyyyyyyxx
wwwwwwwwww
.zyyyyyxx.
.zyy##yxx.
.zyy##yxx.
.zyyyyyxx.
.zyyyyyxx.
.zyy##yxx.
zyy####yxx
zyy####yxx""".split()
def grid(p):
    x,y,t=p;return [(x+i,y+j,c) for j,r in enumerate(t.strip('\n').split('\n')) for i,c in enumerate(r) if c!='.']
def cloth():
    P={}
    for y in range(68,89):
        h={83:9,84:9,85:8,86:6,87:4,88:1}.get(y,10);x0,x1=56-h,55+h
        for x in range(x0-1,x1+2):
            e=min(x-x0,x1-x);nx={82:9,83:9,84:8,85:6,86:4,87:1}.get(y,h) if y<88 else 0
            low=not(56-nx<=x<=55+nx)
            if e<0 or y==88:P[x,y]='#'
            elif e==0 or low:P[x,y]='6' if x<56 and y<80 else '5' if x<60 else '4'
            else:P[x,y]='r' if y==68 else 's' if y==69 or e==1 and x>56 else 't'
            if P[x,y]=='t' and x-x0 in(2,3) and y in range(71,81) and x-x0==2:P[x,y]='u'
    for j,r in enumerate(TOWER):
        for i,c in enumerate(r):
            if c!='.':
                P[51+i,71+j]=c
                if i==9 and P.get((61,71+j))=='t':P[61,71+j]='s'
    return [(x,y,c) for (x,y),c in P.items()]
def collar():   # one broad steel gorget band: lit upper edge, three plates with a black gap, rivets
    P=[];n=np.array([-.53,.848])            # across the band (down-left)
    for y in range(54,80):
        for x in range(64,92):
            up=(x-71)*n[0]+(y-57)*n[1];al=(x-71)*.848+(y-57)*.53
            if up<-.4 or up>7.4 or al<-4 or al>25+(up*.12):continue
            c='#' if up<.45 or up>6.6 or al>24 else 'z' if up<1.4 and al%8<4 else 'y' if up<2.3 else 'x' if up<4.4 else 'w'
            if 0<=(al+1)%8<.9 and c!='#':c='#'
            P.append((x,y,c))
    return P
SCALE=["233332","234432","023320","100001"]   # the front view's breast
QUILL={'B':["..433330","..433330","..433320",".4333320",".4333200","4333200.","333200..","22000...","000....."],
       'M':[".433330",".433330",".433320","4333200","333200.","22000..","000...."],'S':[".43330","433320","33200.","2000..","00...."]}
# every breast feather, by hand: x, y of its box, size, how much darker. Uneven rows, tips down and back; painted from the belly up
QUILLS=[(66,59,'M',1),(71,60,'B',0),(77,64,'M',0),(82,70,'M',0),
        (62,64,'B',1),(67,66,'B',1),(73,68,'M',0),(77,70,'B',0),
        (64,73,'M',2),(69,73,'B',1),(75,76,'M',1),(80,77,'B',1),
        (62,79,'B',2),(66,80,'M',2),(71,81,'B',2),(76,82,'M',2),
        (65,86,'M',3),(70,87,'M',3),(75,88,'S',3)]
def chest(o):
    br=[tuple(int(v) for v in c) for c in R['brown'][:5]]
    C={(x,y):1 for y in range(60,93) for x in range(64,89)}
    for x0,y0,z,d in reversed(QUILLS):
        for j,r in enumerate(QUILL[z]):
            for i,c in enumerate(r):
                if c!='.':C[x0+i,y0+j]=max(0,int(c)-d) if c=='0' else max(1,int(c)-d)
    return [(x,y,str(k)) for (x,y),k in C.items() if 66<=x<88 and (x-71)*-.53+(y-57)*.848>=6 and o[y,x,3] and tuple(int(v) for v in o[y,x,:3]) in br]
def headfeathers():   # small golden feathers sweeping back from the beak: short light strokes, each with a dark tip
    P=[];H={(x,y):c for x,y,c in grid(HEAD)}
    for (x,y),c in H.items():
        if c not in '345' or x>91 or y<50:continue
        u=x+(y-56)//2;j=(y+40)//3;q=(y+40)%3;i=(u+(j%2)*3)%7
        t=[('4','4','5','5','4','4','3'),('4','5','5','4','4','3','2'),('3','4','4','4','3','2','3')][q][6-i]
        if y>61 or x<73:t=str(max(2,int(t)-1))
        if H.get((x,y-1),'#')=='#' and y<58:t='5'
        P.append((x,y,t))
    return P
def lance(o):
    P=[];y0,y1=50.,43.;red=[tuple(int(v) for v in c) for c in R['red']]
    isred=np.zeros(o.shape[:2],bool)
    for c in red:isred|=(o[...,:3]==c).all(-1)&(o[...,3]>0)
    keep=nd.binary_dilation(isred,np.ones((3,3)));box=np.zeros_like(isred);box[PADN+36:PADN+49,72:]=1
    lit=np.zeros_like(isred)
    for c in R['brown'][3:]:lit|=(o[...,:3]==c).all(-1)&(o[...,3]>0)
    c,n=nd.label(lit&box,np.ones((3,3)))
    for i in range(1,n+1):   # crumbs of the old hand and shaft go; a far wing (big) stays
        if (c==i).sum()<14:lit[c==i]=False
    lit&=box;keep|=nd.binary_dilation(lit,np.ones((3,3)));o[box&~keep]=0;px={}
    for x in range(74,125):
        t=(x-74)/50;y=int(round(y0+(y1-y0)*t))
        if x>=117:hw={117:1,118:1,119:1,120:1,121:0,122:0,123:0}.get(x)
        else:hw=0
        if hw is None:px[x,y]='#';continue
        if hw:px.update({(x,y-2):'#',(x,y-1):'z',(x,y):'y',(x,y+1):'w',(x,y+2):'#'})
        else:px.update({(x,y-1):'#',(x,y):'z' if x%9<3 or x>120 else 'x' if x%9<8 else 'w',(x,y+1):'#'})
    for x in range(116,117):px[x,int(round(y0+(y1-y0)*(x-74)/50))]='#'
    return [(x,y,c) for (x,y),c in px.items() if not isred[y+PADN,x]]
PADN=12
LEGOFF=[(0,0),(0,0),(-1,1),(-1,2),(-1,2),(-1,2),(-1,1),(0,0)]   # the forelegs trail a little behind the bob
def put(o,P,block=None):
    for x,y,c in P:
        yy=y+PADN
        if 0<=yy<o.shape[0] and 0<=x<o.shape[1] and not(block is not None and block[yy,x]):o[yy,x,:3]=PAL[c];o[yy,x,3]=255
_REF={}
# ---- the front and back views' pieces (both are rigid on the bob)
FRONT_RIDER=(60,38,"""
............####............
...........#uuuu#...........
..........#uuuuut#..........
..........#tuutts#..........
..........#tus####..........
..........#ts#xyy##.........
..........#t#xyzzyx#........
..........##wxyyyyx#........
...........#wxxyyxx#........
...........#########........
...........#wxx#yxx#........
...........#wxx#yxx###......
......####.#wwx#yxw#xy#.....
....##uutt##wwx#yxw#yzy#....
...#uuts####t#wxw#t#xyyx#...
..#uut##xyy##tt#tts##wxx#...
.#uut##xyzzy#stttsx#x#ww#...
.#tt#.#xyzyx##sus#xyy###....
.####.#wxyxw#x#s#xyyxw#tt#..
......##www##yyxyyx##stuut#.
.....#wy##w#wxyyxxw#rssttss#
.....#xyyx#.#wwxxw##xyrrsts#
....#xyzyx#.#######wxyy####.
""")
FRONT_FACE=(66,61,"""
.......23332.......
.....235555532.....
....3#########3....
...3#xyyzyyxxw#3...
..3#xyyyzyyxxww#3..
.34#xyyyzyyxxww#43.
.34#wxyyzyyxxww#43.
.344#wxyzyyxww#443.
.34AA##xyzyx##AA43.
.34#AA##yzx##AA#43.
23454##67#76##45432
23455#6677766#55432
2344554#777#4554432
.234554#676#455432.
.233455#676#554332.
..23345#565#54332..
..223344#5#443322..
...222334#433222...
....22322#22322....
""")
def trim():   # the steel trim on the breast, one V under the beak
    P=[]
    for i in range(10):
        for x,c in((66+i,'y' if i%3 else 'z'),(84-i,'x' if i%3 else 'y')):P+=[(x,78+i,c),(x,79+i,'#')]
    return P+[(75,87,'z'),(75,88,'y'),(75,89,'#')]



BACK_RIDER=(64,41,"""
..........#####..........
.........#ttuut#.........
.........#tuutt#.........
.........#ttttt#.........
..........#tst#..........
.........##rsr##.........
........#xy#s#yx#........
.......#xyzysyyxw#.......
.......#xzzysyyxw#.......
.......#xyyysyxxw#.......
.......#wxyyxyxww#.......
.......##wxxxxxw##.......
.....###w#######w###.....
...##xyx#xyyyyyx#xyx##...
..#sxyzx#yzyyyxw#sxyxw#..
..#tsyzx#yyyyxxw#sswxw#..
..#tssyw#xyyyxxw#sswxx#..
..#ssrw##wxxxxww##srxw#..
..##rr#x#########x#rr##..
..#rr#wx#wxxyxww#xw#rr#..
..#ww##w#wxxxxww#w##ww#..
..####..#4457544#..####..
........#3456543#........
""")
BACK_TOWER="""z.y.x
zyyyx
wwwww
.zyx.
.z#x.
.z#x.
zy#yx"""
def breast(o):
    P=[];br=[tuple(int(v) for v in c) for c in R['brown'][:6]]
    for y in range(74,95):
        for x in range(66,85):
            if abs(x-75)>9-max(0,y-85) or not o[y+PADN,x,3] or tuple(int(v) for v in o[y+PADN,x,:3]) not in br:continue
            q=y+abs(x-75)//3;j=q//4;c=int(SCALE[q%4][(abs(x-75)+(j%2)*3)%6])-(x>79)-(y>87);P.append((x,y,str(max(0,c))))
    return P
def frontback(o,clip):
    ps=lambda c:tuple(int(v) for v in c)
    ride=clip[0]=='f'
    if clip.endswith('south'):
        st=[ps(c) for c in R['steel']];y0=PADN+74
        for y in range(y0,PADN+95):
            for x in range(64,87):
                if ps(o[y,x,:3]) in st and o[y,x,3]:o[y,x,:3]=R['brown'][1]
        put(o,breast(o));put(o,trim());put(o,grid(FRONT_FACE));put(o,grid(FRONT_RIDER)) if ride else None
    else:
        st=[ps(c) for c in R['steel'][1:]]
        for x0,x1 in((60,70),(82,92)):
            for y in range(PADN+74,PADN+87):
                for x in range(x0,x1):
                    if ps(o[y,x,:3]) in st and o[y,x,3]:o[y,x,:3]=R['red'][2]
        put(o,grid((64,77,BACK_TOWER)));put(o,grid((84,77,BACK_TOWER)));put(o,grid(BACK_RIDER)) if ride else None
    return o
def wingmask(a,root,clip,refs):   # where this frame shows a wing over the still part: it no longer looks like the frames that show it clear
    d=[]
    for k in refs:
        if (clip,k) not in _REF:
            r=rd(root/'fly/east'/f'frame_{k:03d}.png');_REF[clip,k]=np.roll(np.pad(r,((PAD,PAD),(0,0),(0,0))),-BOB['fly/east'][k],0)
        r=_REF[clip,k];q=np.abs((a[...,:3]*(a[...,3:]>0))-(r[...,:3]*(r[...,3:]>0)));d.append(sum(nd.uniform_filter(q[...,i],3) for i in range(3)))
    m=np.min(d,0)>95;m=nd.binary_opening(m,np.ones((2,2)));n=m.astype(int)
    return votes(n,2,(int(np.ceil(m.shape[0]*S)),int(np.ceil(m.shape[1]*S))))[...,1]>=.5
def clothmask(w):   # a sliver of cloth under the wing is the mask's noise, not cloth
    if w is None:return w
    w=w.copy();b=np.s_[PADN+67:PADN+90,44:68];c,n=nd.label(~w[b])
    for i in range(1,n+1):
        if (c==i).sum()<45:w[b][c==i]=True
    return w
def stamps(o,a,clip,k,root):
    if clip in('fly2/south','fly2/north','riderless/south','riderless/north'):return frontback(o,clip)
    ride=clip=='fly/east';w=wingmask(a,root,clip,(0,1,7)) if ride else None
    b0=o.copy();put(o,chest(o[PADN:]),w)
    if ride:put(o,lance(o))
    put(o,cloth(),clothmask(w));put(o,collar(),None);
    dx,dy=LEGOFF[k];z=np.zeros(o.shape[:2],bool);z[PADN+77:PADN+100,90:]=1
    o[z]=0;put(o,[(x+dx,y+dy,c) for x,y,c in grid(LEGS)]);put(o,grid(HEAD),None)
    put(o,headfeathers(),None)
    if ride:put(o,grid(RIDER),wingmask(a,root,clip,(0,2,3,4)) if k else wingmask(a,root,clip,(2,3,4)))
    return o
# ---- the attack: every piece rides its own offset (source px from fly/east frame 0, tracked on the approved frames)
ATK={0:None,  # the flight's own first frame
 1:dict(head=(-2,-2),chest=(-3,-2),cloth=(-2,-1),legs=(-5,-1),leg=(-2,-2),helm=(-3,-1),pose='wind',tip=(92,24)),
 2:dict(head=(-5,-4),chest=(-3,-5),cloth=(-3,-2),legs=(-11,-3),leg=(-4,-3),helm=(-7,-3),pose='wind',tip=(80,14)),
 3:dict(head=(-6,-5),chest=(-5,-6),cloth=(-5,-3),legs=(-15,-5),leg=(-5,-3),helm=(-9,-4),pose='wind',tip=(79,12)),
 4:dict(head=(-6,-5),chest=(-6,-6),cloth=(-5,-3),legs=(-15,-5),leg=(-5,-3),helm=(-9,-4),pose='wind',tip=(73,11)),
 5:dict(head=(4,3),chest=(4,1),cloth=(3,1),legs=(4,1),leg=(3,1),helm=(6,2),pose='strike',tip=(111,39.5)),
 6:dict(head=(9,5),chest=(8,2),cloth=(7,2),legs=(8,2),leg=(8,2),helm=(15,3),pose='strike',tip=(122,40.5)),
 11:dict(head=(5,3),chest=(4,1),cloth=(4,1),legs=(4,1),leg=(5,2),helm=(7,2),pose='strike',tip=(111,37.5)),
 12:dict(head=(-6,-4),chest=(-7,-4),cloth=(-6,-3),legs=(-9,-3),leg=(-6,-4),helm=(-7,-3),pose='wind',tip=(88,22))}
for _k in(7,8,9,10):ATK[_k]=dict(ATK[6],tip=(120,40.5))
# the near wing in front of him: how far right it reaches, by row (source px, read off each frame); 0 = no wing there
WING={1:{38:35,41:37,44:41,46:47,48:50,50:51,53:51,54:0},2:{44:42,46:46,48:48,50:49,52:48,53:0},3:{35:38,37:41,40:43,43:45,46:47,50:48,53:48,54:0},
 4:{22:41,27:43,32:43,36:44,41:45,46:46,50:48,52:48,53:0},5:{36:41,40:43,44:47,48:50,51:54,54:56,56:56,57:0},6:{52:62,54:61,57:59,60:57,63:54,65:50,67:45,68:0},
 7:{52:61,54:60,58:59,61:58,64:56,67:54,70:51,73:48,76:45},8:{52:61,55:59,58:57,61:55,64:53,67:52,70:51,73:50,76:48},
 9:{43:52,45:54,48:57,51:59,54:60,56:60,57:43,75:40},10:{34:50,37:51,40:52,43:54,46:55,49:57,52:59,55:60,57:60,58:0},
 11:{26:41,30:45,35:49,40:51,44:53,47:55,50:56,54:57,56:57,57:0},12:{37:28,40:32,43:36,45:42,47:46,49:47,51:46,52:0}}
def nearwing(k,shape):
    w=np.zeros(shape,bool);ks=sorted(WING[k])
    for y in range(shape[0]):
        sy=(y-PADN+.5)/S-.5
        if sy<ks[0]-.5:continue
        w[y,:max(0,int(round((np.interp(sy,ks,[WING[k][q] for q in ks])+1)*S)))]=1
    return w
WIND=(52,45,"""
..................####...
.................#xyyx#..
...##xyyt#uu##..##xyyx#..
...#xyzzyxsttt#xx#wxxw#..
...#xyzyyx#stt#xyy#ww#...
...#wxyyyxw###xyyx###....
...##wxxxw#xyyyxw#.......
.ssst#www#wxxyxw#........
.rsst######www##.........
..rstts#45######.........
...rstt#5674#............
""")
STRIKE=(52,44,"""
.....................####....
....................#xyyx#...
....##ttu...........#xyzx#...
...#xyytu#uu##..####wxxw#....
..#xyzzyxttt##xxyyyx##w#.....
..#xyzyyx#tt#xyyyyxxw###.....
..#wxyyxw##xyyxxxxw##........
...#wwxw##wwxww####..........
..####ttts#####..............
.#ts#tttr#...................
#ts#ttts#....................
#tr#5675#....................
""")
FIST={'wind':(72,47),'strike':(74,46)}
def shaft(p0,p1):   # the flight's lance (same steel, same bands, same head), laid on any line
    n=int(round(np.hypot(p1[0]-p0[0],p1[1]-p0[1])));C={};H={}
    for i in range(n+1):
        x,y=(int(round(p0[j]+(p1[j]-p0[j])*i/n)) for j in(0,1));r=n-i
        if r==0:continue
        if 4<=r<8:H.update({(x,y-1):'z',(x,y+1):'w'});H[x,y]='y'
        else:H.setdefault((x,y),'#' if r==8 else 'z' if r<4 or i%9<3 else 'x' if i%9<8 else 'w')
    for x,y in H:
        for q in((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
            if q not in H:C[q]='#'
    C.update(H);return C
def attack(root,k):
    if ATK[k] is None:return frame(root,'fly/east',0)
    if k==12:return np.roll(attack(root,1),(-2,-5),(0,1))   # the held wind-up IS frame 1, drawn back (-4,-2)
    T=ATK[k];X=20;a=np.pad(rd(root/'attack/east'/f'frame_{k:03d}.png'),((PAD,PAD),(X,X),(0,0)));bx,by=T['chest'];N=lambda v:round(v*S)
    o,M,body=make(np.roll(a,(-by,-bx),(0,1)));o=np.roll(despeck(o,body),(N(by),N(bx)),(0,1))[:,24:24+154]
    w=nearwing(k,o.shape[:2]);d={q:(N(T[q][0]),N(T[q][1])) for q in('head','chest','cloth','legs','leg','helm')}
    mv=lambda P,q:[(x+d[q][0],y+d[q][1],c) for x,y,c in P]
    put(o,mv(chest(np.roll(o,(-d['chest'][1],-d['chest'][0]),(0,1))[PADN:]),'chest'),w)
    red=np.zeros(o.shape[:2],bool);lit=red.copy()
    for c in R['red']:red|=(o[...,:3]==c).all(-1)&(o[...,3]>0)
    for c in R['brown'][3:]:lit|=(o[...,:3]==c).all(-1)&(o[...,3]>0)
    yy,xx=np.mgrid[:o.shape[0],:154];yy=yy-PADN
    # what is left of the old, smaller helm, the old head plate, and crumbs between him and the eagle
    hx,hy=d['helm']
    if T['pose']=='strike':o[(xx>=68+hx)&(xx<77+hx)&(yy>=35+hy)&(yy<53+hy)]=0
    if k not in(2,3,4):
        top={}
        for x,y,c in mv(grid(HEAD),'head'):top[x]=min(top.get(x,999),y)
        for x,y in top.items():
            z=(xx==x)&(yy<y)&(yy>=y-6)&~red;o[z]=0
    # the old broken shaft and hands
    f=FIST[T['pose']];p0=(f[0]+d['helm'][0],f[1]+d['helm'][1]);p1=((T['tip'][0]+.5)*S,(T['tip'][1]+.5)*S)
    ux,uy=p1[0]-p0[0],p1[1]-p0[1];ln=np.hypot(ux,uy);al=((xx-p0[0])*ux+(yy-p0[1])*uy)/ln;ac=np.abs((xx-p0[0])*uy-(yy-p0[1])*ux)/ln
    box=(al>-4)&(al<ln+6)&(ac<5.5);c,n=nd.label(lit&box,np.ones((3,3)))
    for i in range(1,n+1):
        if (c==i).sum()<14:lit[c==i]=False
    keep=nd.binary_dilation(red|(lit&box),np.ones((3,3)));o[box&~keep]=0
    put(o,[(x,y,c) for (x,y),c in shaft(p0,p1).items() if not red[y+PADN,x]])
    put(o,mv(cloth(),'cloth'),w);put(o,mv(collar(),'head'))
    lx,ly=d['legs'];o[(xx>=90+lx)&(yy>=77+ly)&(yy<100+ly)]=0
    put(o,mv(grid(LEGS),'legs'));put(o,mv(grid(HEAD),'head'));put(o,mv(headfeathers(),'head'))
    G=grid(RIDER);tor=grid(WIND if T['pose']=='wind' else STRIKE)
    if T['pose']=='strike':
        rel=59.5+d['leg'][0]-d['helm'][0]-56.5;tor=[(x+(round(rel*(y-51)/4) if y>51 else 0),y,c) for x,y,c in tor]
    put(o,mv(tor,'helm'),w);put(o,mv([p for p in G if p[1]>=56],'leg'),w)
    put(o,mv([p for p in G if p[1]<=46 and p[0]>=(60 if p[1]<45 else 57)],'helm'),w)
    if T['pose']=='strike':put(o,mv([p for p in tor if p[0]>=69],'helm'))
    cx,cy=d['chest'];st=np.zeros(o.shape[:2],bool)
    for c in R['steel']:st|=(o[...,:3]==c).all(-1)&(o[...,3]>0)
    c,n=nd.label(st,np.ones((3,3)))
    for i in range(1,n+1):
        z=c==i
        if z.sum()<=3 and ((xx[z]>=65+cx)&(xx[z]<90+cx)&(yy[z]>=66+cy)&(yy[z]<92+cy)).all():o[z,:3]=R['brown'][0]
    o=o[PADN:PADN+125];c,n=nd.label(o[...,3]>0,np.ones((3,3)))
    for i in range(1,n+1):
        if (c==i).sum()<12:o[c==i]=0
    return o
def riderless(root,view):   # the flight's own frame, pixel for pixel, with only the rider's place taken from the riderless still
    c,k={'east':('fly/east',0),'south':('fly2/south',7),'north':('fly2/north',7)}[view]
    p=rd(root/c/f'frame_{k:03d}.png');q=rd(root/'riderless'/view/'frame_000.png')
    d=sum(nd.uniform_filter(np.abs(p[...,i]*(p[...,3]>0)-q[...,i]*(q[...,3]>0)),3) for i in range(3))+300*((p[...,3]>0)!=(q[...,3]>0))
    m=d>110;box=np.zeros_like(m)
    if view=='east':
        box[:62,36:]=1;m=nd.binary_dilation(nd.binary_opening(m&box,np.ones((2,2))),np.ones((3,3)))
    elif view=='south':box[:62,47:82]=1;box[62:86,38:82]=1;m=box
    else:box[:59,52:77]=1;m=box
    yy,xx=np.mgrid[:125,:154];big=m[np.clip(((yy+.5)/S).astype(int),0,103),np.clip(((xx+.5)/S).astype(int),0,127)]
    o=np.where(big[...,None],frame(root,'riderless/'+view,0),frame(root,c,k)).astype(np.uint8)
    c,n=nd.label(o[...,3]>0,np.ones((3,3)));z=nd.sum(o[...,3]>0,c,range(1,n+1));o[c!=1+int(np.argmax(z))]=0
    return edgeline(o)
def edgeline(o):   # any place left without its line gets it back
    on=o[...,3]>0;e=edge(on);o[e,:3]=INK;return o
#ENDPARTS
STILLS={'side':('fly/east',0),'side3':('fly/east',3),'front':('fly2/south',0),'back':('fly2/north',0),'riderless':('riderless/east',0)}
# python3 scripts/gryphon12.py [dir]  the five stills;  python3 scripts/gryphon12.py clips  every clip, one 154 x 125 canvas
if __name__=="__main__" and sys.argv[1:]==['clips']:
    g=Path(__file__).resolve().parents[1]/'frames/gryphon'
    def save(im,d,k):(g/d).mkdir(parents=True,exist_ok=True);Image.fromarray(im).save(g/d/f'frame_{k:03d}.png')
    for k in range(8):
        for c,d in(('fly/east','east'),('fly2/south','south'),('fly2/north','north')):save(frame(g,c,k),'fly12/'+d,k)
    for k in range(13):save(attack(g,k),'attack12/east',k)
    for v in('east','south','north'):save(riderless(g,v),'riderless12/'+v,0)
elif __name__=="__main__":
    I=Path(__file__).resolve().parents[1];out=Path(sys.argv[1]) if len(sys.argv)>1 else I/'pass6';out.mkdir(exist_ok=True)
    for k,(c,f) in STILLS.items():Image.fromarray(frame(I/'frames/gryphon',c,f)).save(out/f'gryphon12-{k}.png')
