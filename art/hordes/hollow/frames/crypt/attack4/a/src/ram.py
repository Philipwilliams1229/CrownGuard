"""RAM: draws the hammer back along the hip, then drives its head straight ahead with a step. Run: python3 -B ram.py [outdir]"""
from parts import *
# ---- the parts, once -------------------------------------------------------------------------------------
PA =cut([(60,57),(76,57),(80,61),(81,71),(77,72),(73,69),(68,66),(60,66)])            # near pauldron
UA =cut([(60,64),(68,64),(77,69),(77,72),(75,79),(72,84),(66,84),(60,84)])                    # near upper arm, its lames
FA =cut([(64,81),(74,81),(79,86),(79,88),(75,91),(74,94),(72,91),(64,90)])    # near forearm and gold cuff
NF =cut([(75,88),(84,88),(84,92),(83,96),(75,96),(74,94)])                    # near fist
HEAD=cut([(74,47),(92,47),(92,60),(92,67),(88,68),(80,68),(80,62),(76,59),(74,58)])
FP =cut([(91,53),(101,55),(101,71),(95,71),(91,66)])                          # far pauldron
CH_=cut([(72,66),(97,66),(98,72),(97,80),(94,84),(72,84),(72,72)])            # breastplate with the gem
HM =cut([(102,66),(128,66),(128,96),(105,96),(105,81),(102,79)])                       # hammer head
FF =cut([(97,80),(104,80),(107,84),(107,90),(97,90)])                         # far fist (underhand)
TB =cut([(84,91),(93,91),(93,113),(84,116)])                                  # tabard
CP =cut([(59,95),(74,95),(72,111),(68,117),(59,117)])                         # cape
NT =cut([(73,95),(85,95),(85,113),(71,113),(71,98)])                                  # near thigh + knee
NT.update({(x,113):INK for x in range(74,84)})
NS =cut([(69,113),(84,111),(82,126),(69,126)])                                # near shin
NB =cut([(68,124),(85,124),(85,133),(68,133)])                                # near boot
FT =cut([(92,90),(101,90),(103,111),(92,111)])                                # far thigh + knee
FS =text(88,108,[                                                             # far shin, redrawn whole (the tabard hides it at rest)
 '.aiqqBqqda','aiqqBBBqia','aipyyyppda','aiqqqqppia','aiqqBBqqia','aiqqBBBqia','aiqqBBBqia','aiqqBBBqia','aiqqBBBqa.','aiqqBBqqa.','.aiqBBqia.','.aiqqBqia.','.aiqqqqia.'])
FB =cut([(84,120),(103,120),(103,129),(84,129)])
for k in [k for k,c in TB.items() if c[:3] in [C[i][:3] for i in 'gmpwyF']]: del TB[k]
HMG=dict(HM)                                                                  # the head without its gem, for the level frames
for y in range(75,84):
    for x in range(116,124):
        if (x,y) in HM and HM[x,y] in [C[i] for i in 'adfjrsAD']: HMG[x,y]=C['H' if x<120 else 'B']
GEM=text(-2,-4,['.jj..','jsAj.','jDAj.','jDDAj','jsDAj','.jsAj','..jj.'])
HIP=text(73,84,[
 'aaaaaaaaaaaaaaaaaaaaaaaaaa',
 'abiiqqqqqqqqqqqyyypqqqqqia',
 'abiqqqqBBBBBqqpFFyypqqqqia',
 'abiiiiqqqqqqiiyyypiiiiiiia',
 'aaaaaaaaaaaaaaaaaaaaaaaaaa',
 'abiqqBBBqqqabkoouokbaiqqqa',
 'aiiqqBBHBqqabkouookbaiqqqa',
 'aiiqqBBBBqqabkouookbaiiqqa',
 'aiiqqqBBBqqabkoouokbaiqqqa',
 'aiiiqqqqqiiabkoouokbaaaaaa',
 '.aaaaaaaaaaa.kouookb......'])
G0=(79,91); LEVEL=-18                  # near fist on the shaft at rest, the shaft's slope at rest
COLL=30.0; FARG=23.5; BUTT=11.0        # from the near fist: to the head's collar, to the far fist, back to the pommel
def on(g,deg,d): t=math.radians(deg); return (g[0]+d*math.cos(t),g[1]+d*math.sin(t))
def smooth(o):
    """close one-pixel notches in a turned outline and drop one-pixel burrs"""
    nb=lambda k:sum((k[0]+i,k[1]+j) in o for i in(-1,0,1) for j in(-1,0,1) if i or j)
    for _ in range(2):
        e={(x+i,y+j) for x,y in o for i in(-1,0,1) for j in(-1,0,1)}-set(o)
        for k in [k for k in e if nb(k)>=5]: o[k]=INK
        for k in [k for k in o if nb(k)<=2]: del o[k]
def shaft(g,deg):
    o={};t=math.radians(deg);c,s=math.cos(t),math.sin(t)
    for y in range(int(g[1])-22,int(g[1])+22):
        for x in range(int(g[0])-16,int(g[0])+40):
            a=(x-g[0])*c+(y-g[1])*s;b=(x-g[0])*s-(y-g[1])*c          # b>0 = up, the lit side
            if -BUTT-1.2<=a<=COLL+3 and abs(b)<=2.5:
                pom=a<-BUTT+4.5
                if abs(b)<=1.5 and a>-BUTT: o[x,y]=C[('y' if b>.5 else 'p' if b>-.5 else 'm') if pom else ('B' if b>.5 else 'q' if b>-.5 else 'i')]
                else: o[x,y]=INK
    for k in [k for k in o if o[k]!=INK and k[0]<g[0] and any((k[0]+i,k[1]+j) not in o for i,j in((1,0),(-1,0),(0,1),(0,-1)))]: o[k]=INK
    return o
def leg(im,hip,ank,th,sh,bt,h0,k0,sk,sa,a0,l0,l1,tag):
    """two bones, the knee always to the front (screen right)"""
    kn=bones(hip,ank,l0,l1,-1)
    put(im,turn(tag+'s',sh,sa,wrap(ang(kn,ank)-ang(sk,sa)),ank))
    put(im,bt,round(ank[0]-a0[0]),round(ank[1]-a0[1]))
    put(im,turn(tag+'t',th,k0,wrap(ang(hip,kn)-ang(h0,k0)),kn))
def cape(im,dx,dy,sw):
    o={}
    for y in range(72,117):
        row={x:c for (x,yy),c in CP.items() if yy==y and c[:3] not in[C[k][:3] for k in 'gpyF']} if y>=97 else {}
        if not row:
            if y>=97: continue
            l=round(69-(y-72)*.16); row={x:C['a' if x==l else 'd' if x==l+1 else 'r' if x==l+5 and y%7<4 else 'f' if x>72 else 'j'] for x in range(l,79)}
        k=max(0,(y-78)/38); s=round(sw*k**1.3)
        for x,c in row.items(): o[x+s,y]=c
    put(im,o,dx,dy)
def tabard(im,dx,dy,sw):
    put(im,{(x+round(sw*max(0,(y-92)/22)),y):c for (x,y),c in TB.items()},dx,dy)
def frame(p):
    im=Image.new('RGBA',(N,N));bx,by=p['b'];hx,hy=p['h'];g=p['g'];deg=p['deg'];turnby=deg-LEVEL
    fx,fy=p.get('ff',(0,0));nx,ny=p.get('nf',(0,0))
    cape(im,bx,by,p.get('cape',0))
    put(im,tube((94+hx,91+hy),bones((95+hx,91+hy),(91+fx,120+fy),16,13.7,-1),4.6,4,'diqB'))
    leg(im,(95+hx,91+hy),(91+fx,120+fy),FT,FS,FB,(95,91),(95,107),(92,107),(92,120),(91,120),16,13.7,'f')
    leg_n=lambda: leg(im,(79+hx,92+hy),(76+nx,124+ny),NT,NS,NB,(79,92),(78,109),(78,109),(76,124),(76,124),17.1,15.2,'n')
    tabard(im,hx,hy,p.get('tab',0)); leg_n()
    put(im,HIP,hx,hy)
    # far arm: the shoulder under the far pauldron
    fg=on(g,deg,FARG); s=(97+bx,69+by); cu=(fg[0]-2,fg[1]+3)
    e=p.get('fe') or bones(s,cu,15,13,1)
    up=tube(s,e,4.2,3.6,'dhiq',lames=(6,)); lo=tube(e,cu,3.6,3.0,'diqB',bands=(math.dist(e,cu)-4.5,))
    if not p.get('farfront'): put(im,up)
    put(im,CH_,bx,by);put(im,FP,bx,by)
    hdx,hdy=p.get('head',(0,0)); put(im,{k:c for k,c in HEAD.items() if k[1]>62},bx,by); put(im,HEAD,bx+hdx,by+hdy)
    put(im,lo)
    put(im,shaft(g,deg))
    col=on(g,deg,COLL); c0=on(G0,LEVEL,COLL)
    hm=turn('hm%d'%(turnby<9),HM if turnby<9 else HMG,c0,turnby,col); smooth(hm); put(im,hm)
    if turnby>=9:
        t=math.radians(turnby);u,w=119.5-c0[0],79-c0[1]; put(im,GEM,round(col[0]+u*math.cos(t)-w*math.sin(t)),round(col[1]+u*math.sin(t)+w*math.cos(t)))
    put(im,turn('ff',FF,on(G0,LEVEL,FARG),turnby,fg))
    # near arm
    sx,sy=p.get('sh',(0,0))
    S=(70+bx+sx,67+by+sy); W=(g[0]-1,g[1]-1); s0,e0,w0=(70,67),(67,82),(78,90)
    cutx=0
    if p.get('reach'):                                       # the arm driven out: drawn, plate by plate
        A=(S[0]+1,S[1]+2);B=(W[0]-3,W[1]-1);E=bones(A,B,13,11,1); cutx=69
        put(im,tube(A,E,6.6,5.4,'iqqB',lames=(3.8,),bands=(7.2,),hi=.0,hot='H'))
        put(im,tube(E,B,5.0,3.9,'iqqB',lames=(3.0,),bands=(math.dist(E,B)-1,),hi=.0,hot='H'))
    else:
        E=bones(S,W,math.dist(s0,e0),math.dist(e0,w0),1); q=wrap(ang(S,E)-ang(s0,e0))
        if q<-1: cutx=65
        put(im,turn('ua',UA,e0,q,E))
        put(im,turn('fa',FA,e0,wrap(ang(E,W)-ang(e0,w0)),E))
    put(im,turn('nf',NF,G0,turnby,g))
    pa={k:c for k,c in PA.items() if not (k[1]>=63 and k[0]<cutx)}
    if cutx:
        smooth(pa); ed={k for k in pa if any((k[0]+i,k[1]+j) not in pa for i,j in((-1,0),(0,1)))}
        pa={k:INK if k in ed and k[1]>=60 and k[0]<77 else c for k,c in pa.items()}
    put(im,pa,bx+sx,by+sy)
    q=im.load()                                              # no bright pixel on the legs' outline
    for x,y in [(x,y) for y in range(98,131) for x in range(1,N-1) if q[x,y][3] and sum(q[x,y][:3])>190 and not(q[x-1,y][3] and q[x+1,y][3] and q[x,y-1][3] and q[x,y+1][3])]: q[x,y]=INK
    for y in range(48,131):                                  # a pinhole between two plates is a joint, not sky
        for x in range(40,N-2):
            if not q[x,y][3]:
                st=[(x,y)];sn={(x,y)}
                while st and len(sn)<5:
                    a,b=st.pop()
                    for k in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                        if k not in sn and not q[k][3]: sn.add(k);st.append(k)
                if len(sn)<5:
                    for k in sn: q[k]=INK
    return im
POSES=[None,
 dict(b=(-2,0),h=(-1,0),g=(74,91),deg=-12,cape=1,tab=1,fe=(98,81)),
 dict(b=(-4,1),h=(-3,1),g=(68,92),deg=-6,cape=2,tab=2,fe=(97,83)),
 dict(b=(-5,2),h=(-4,2),g=(65,93),deg=-6,cape=2,tab=1,fe=(96,84)),
 dict(b=(3,1),h=(2,1),g=(84,91),deg=-6,ff=(8,-4),cape=-5,tab=-3,fe=(102,83)),
 dict(b=(13,3),h=(9,3),head=(1,0),g=(105,90),deg=-6,ff=(15,0),cape=-12,tab=-4,reach=1,sh=(2,1)),
 dict(b=(14,4),h=(10,4),head=(1,1),g=(106,91),deg=-6,ff=(15,0),cape=-9,tab=-1,reach=1,sh=(2,1)),
 dict(b=(10,3),h=(8,3),g=(93,92),deg=-6,ff=(15,0),cape=-3,tab=2),
 dict(b=(3,1),h=(2,1),g=(83,92),deg=-12,ff=(7,-3),cape=2,tab=1,fe=(102,82)),
 None]
MS,HIT=1100,5
OX,OY=90.02,132        # the walk's anchor (rest.png lies on the walk's canvas)
def build(): return [frame(p) if p else REST.copy() for p in POSES]
def sheet(fr,z,box,cols,out):
    w,h=(box[2]-box[0])*z,(box[3]-box[1])*z;T=Image.new('RGBA',(w*cols,h*((len(fr)+cols-1)//cols)),(120,140,90,255))
    for i,f in enumerate(fr):
        c=f.crop(box).resize((w,h),0);T.alpha_composite(c,(i%cols*w,i//cols*h))
    T.convert('RGB').save(out)
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='map':
    T=Image.new('RGBA',(N*3,N),(120,140,90,255))
    im=Image.new('RGBA',(N,N))
    for i,p in enumerate([CP,FT,FS,FB,TB,NT,NS,NB,CH_,FP,HEAD,HM,FF,UA,FA,NF,PA]):
        put(im,p); 
        col=[(230,60,60),(60,200,60),(80,80,240),(230,200,40),(200,60,200),(40,200,200)][i%6]+(255,)
        m=Image.new('RGBA',(N,N));put(m,{k:col for k in p});T.alpha_composite(m,(N,0))
    T.alpha_composite(im);l=Image.new('RGBA',(N,N))
    q=l.load();r=im.load()
    for y in range(N):
        for x in range(N):
            if P0[x,y][3] and not r[x,y][3]:q[x,y]=P0[x,y]
    T.alpha_composite(l,(2*N,0))
    o=Image.new('RGBA',(80*3,90))
    for k in range(3):o.paste(T.crop((k*N+54,44,k*N+134,134)),(k*80,0))
    o.resize((o.width*7,o.height*7),0).save(sys.argv[2])
elif __name__=='__main__':
    import json
    fr=build();out=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parent
    for i,f in enumerate(fr): f.save(out/f'frame_{i:03d}.png')
    json.dump(dict(ox=OX,oy=OY,ms=MS,hit=HIT),open(out/'anchor.json','w'))
    box=(48,40,160,136);sheet(fr,3,box,5,out/'strip.png')
    gs=[]
    for f in fr:
        g=Image.new('RGBA',(N,N),(120,140,90,255));g.alpha_composite(f);gs.append(g.crop(box).resize(((box[2]-box[0])*4,(box[3]-box[1])*4),0).convert('RGB').quantize(64,dither=0))
    gs[0].save(out/'loop.gif',save_all=True,append_images=gs[1:-1],duration=[MS//len(fr)*2]+[MS//len(fr)]*(len(fr)-2),loop=0)
