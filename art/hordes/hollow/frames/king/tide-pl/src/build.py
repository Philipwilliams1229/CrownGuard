"""PixelLab's frames -> south-east/frame_000..015. Hands only clean: his own colours, his approved head and sword copied back, PixelLab's flat
white slash taken off (torn licks of his own flame instead), the fire on the blade grown for the wind-up."""
import json,random
from clean import *
from spell import tongue
sys.path.append(str(KING/'parts'))
from turn import turn
LT={v:k for k,v in C.items()}
def sword(at,lean):
    im,(ax,ay)=turn(str(KING/'parts/sword.png'),(6.7,66.6),(lean+180)%360-180)
    return {(x+round(at[0])-ax,y+round(at[1])-ay):LT[im.getpixel((x,y))[:3]] for x in range(im.width) for y in range(im.height) if im.getpixel((x,y))[3]}
def along(at,lean,d):t=math.radians(lean);return at[0]+d*math.sin(t),at[1]-d*math.cos(t)
#      frame: source, where his head is about, grip (middle of the upper fist) and lean of the blade, growth of its fire
S='still'
SEQ=[(S,),('raise1/1',),('raise1/2',),('raise1/3',),('lower1/4',),('lower1/2',),('key1',),('cleave2/2',),('cleave2/3',),('cleave2/4',),('cleave2/6',),('cleave2/9',),('key3',),('haul1/2',),('haul1/3',),(S,)]
def src(n):
    if n==S:return snap(Image.open(H/'guide/g00.png'))
    p=H/f'{n}.png' if n.startswith('key') else H/f'raw/{n}.png'
    return edge(loose(snap(Image.open(p))))
def crown(g):                                      # first guess of the head: the topmost run of gold wide enough to be the crown
    best=None
    for y in range(20,140):
        for x in range(50,115):
            n=sum(g.get((x+i,y+j)) in tuple('abcd') for i in range(1,14) for j in range(6,10))
            if best is None or n>best[0]:best=(n,x,y)
    return best[1:]
FIT=[None,(98,145,19),(99,147,19),(97,130,14),(84,82,-1),(80,83,-13),(70,87,-34),(67,86,-48),(94,85,-55),(112,156,113),(112,156,113),(112,156,113),(106,152,106),(101,146,70),(97,143,40),None]
HAT=[None,(78,101),(79,104),(77,100),(75,96),(73,97),(68,98),(68,98),(81,100),(91,111),(89,109),(89,109),(83,104),(80,101),(78,99),None]
GROW={3:-1,4:0,5:0,6:1,7:1,8:1}                   # the wind-up: how much bigger the flames on the blade are
CW,CH,AT=272,204,(157,135)                          # canvas; where the burst's 128 x 68 picture lies on it
def headback(g,at,arms):
    for (x,y),c in HEAD.items():
        q=(x+at[0],y+at[1]);k=g.get(q)
        if arms and y<11 and k and k in '12345' and c not in '12345':continue      # an arm in front of the crown stays in front
        g[q]=c
    return g
FLAMES={}
def flame(size,v):
    """one of PixelLab's own flames off the burst, as a stamp standing on (0, 0). size 0 small .. 3 tall; v = which drawing of it"""
    if (size,v) not in FLAMES:
        n=('burst-grow/4','burst-die/1','burst-die/2')[v];x0,x1,y1=((97,104,49),(85,93,50),(71,83,50),(50,63,50))[size];P=lab([C[k] for k in 'otuv'])
        a=np.array(Image.open(H/f'raw/{n}.png').convert('RGBA'));g={}
        for x in range(x0,x1+1):
            for y in range(10,y1+1):
                r=a[y,x]
                if r[3]>127 and int(r[1])>70:g[x,y]='otuv'[int(((P-lab(r[:3]))**2).sum(-1).argmin())]
        loose(g,12);b=max(y for x,y in g);r=[x for x,y in g if y>=b-3];m=round(sum(r)/len(r));FLAMES[size,v]={(x-m,y-b):c for (x,y),c in g.items()}
    return FLAMES[size,v]
def grow(g,at,lean,lv,k):
    """the fire on the blade grown: PixelLab's own flames standing on the burning edge, behind blade, arms and head"""
    t=math.radians(lean);o={}
    ft=[(r,z) for r,z in zip((14,23,32,41,50,59),(1,2,3,2,3,1))]
    for j,(r,z) in enumerate(ft):
        z=max(0,min(3,z+lv));x,y=along(at,lean,r);d=2+3*max(0,math.cos(t))**2;x+=d*math.cos(t);y+=d*math.sin(t)+1
        for (a,b),c in flame(z,(k+j)%3 if z<3 else (k+j)%2).items():o[round(x+a),round(y+b)]=c
    for q,c in o.items():g.setdefault(q,c)
    return g
def noise(seed):
    G={}
    def n(u,v):
        i,j=math.floor(u),math.floor(v);a,b=u-i,v-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
        z=lambda p:G.setdefault(p,random.Random(p[0]*7919+p[1]*104729+seed).random())
        return (z((i,j))*(1-a)+z((i+1,j))*a)*(1-b)+(z((i,j+1))*(1-a)+z((i+1,j+1))*a)*b
    return n
def trail(p0,p1,seed,rmin,span):
    """torn licks left along the arc the blade came down (rig.py of the approved attack)"""
    (h0,l0),(h1,l1)=p0,p1;n=noise(seed);o={}
    for r2 in range(rmin*2,130):
        r=r2/2;f=(r-rmin)/(65-rmin);reach=span*(.30+.70*min(1,f*1.25))*(1 if f<.93 else .72);arc=abs(math.radians(l1-l0))*r
        for i in range(int(arc*2)+1):
            t=i/2/arc
            if t>reach:break
            q=t/reach;v=n(r/3.4,i/34)*.62+n(r/1.8+40,i/16)*.38
            if v<.10+q*.62:continue
            h=(h0[0]+(h1[0]-h0[0])*(1-t),h0[1]+(h1[1]-h0[1])*(1-t));x,y=along(h,l0+(l1-l0)*(1-t),r);m=v-(.10+q*.62)
            o.setdefault((round(x),round(y)),'o' if m>.60 and q<.14 else 't' if m>.34 and q<.5 else 'u' if m>.10 else 'v')
    for _ in range(2):o={k:c for k,c in o.items() if sum((k[0]+a,k[1]+b) in o for a,b in((1,0),(-1,0),(0,1),(0,-1)))>1}
    return o
def frame(i):
    n=SEQ[i][0];g=src(n)
    if n==S:return g
    hx,hy=HAT[i]
    if i in(8,9):                                  # PixelLab drew a flat slash for the blade: off with it, his own sword back in the same fists
        near={(x,y) for x in range(hx-2,hx+20) for y in range(hy+8,hy+42)}
        for q,c in list(g.items()):
            if c in 'otuv' and q not in near:g.pop(q)
        if i==8:
            for q in [q for q in g if q[1]<83 and q[0]<91]:g.pop(q)
        else:
            for q in [q for q in g if q[0]>120]:g.pop(q)
        fists=dict(g);sw=sword(FIT[i][:2],FIT[i][2])
        g.update({q:c for q,c in sw.items() if not(q in fists and math.hypot(q[0]-FIT[i][0],q[1]-FIT[i][1])<8)})
        loose(g,14)
    headback(g,HAT[i],3<=i<=8)
    for (x,y),c in list(g.items()):                # ink specks inside the flame
        if c in 'Kk' and (y<hy or x>hx+24) and sum(g.get(q,'.') in 'otuv' for q in nb8((x,y)))>4:g[x,y]='u'
    if i in GROW:grow(g,FIT[i][:2],FIT[i][2],GROW[i],i)
    if i==9:
        for q,c in trail(((92,83),-38),((112,156),113),8,20,.92).items():g.setdefault(q,c)
    if i==10:
        for q,c in trail(((112,150),60),((112,156),113),9,34,.8).items():g.setdefault(q,c)
    return g
def fxpic(n):
    a=np.array(Image.open(H/f'raw/{n}.png').convert('RGBA'));ks='Kotuv';P=lab([C[k] for k in ks]);g={}
    for y,x in zip(*np.nonzero(a[...,3]>127)):g[int(x),int(y)]=ks[int(((P-lab(a[y,x,:3]))**2).sum(-1).argmin())]
    g=loose(g,4);return {(x+AT[0],y+AT[1]):c for (x,y),c in g.items()}
def cracks(front,heat):
    from burstkey import CR
    from spell import ground_fire
    return {(x+AT[0],y+AT[1]):c for (x,y),c in ground_fire(CR,2,front,0,heat,split=48)[0].items()}
def fx(i):
    if i==9:
        g=cracks(.45,1);p=fxpic('burst-grow/1');g.update({q:c for q,c in p.items() if q[1]<AT[1]+47 and q[0]<AT[0]+48 and c!='K'});return g
    f={10:'burst-grow/3',11:'burst-grow/4',12:'burst-die/1',13:'burst-die/2',14:'burst-die/3'}.get(i)
    if f:
        g=fxpic(f)
        if i>12:                                   # the cracks cool under the last flames
            c0=cracks(1,1);c1=cracks(1,{13:.7,14:.42}[i])
            for q in c0:
                if g.get(q)==c0[q] or q in c1 and g.get(q)=='K':g.pop(q,None)
            for q,c in c1.items():g.setdefault(q,c)
        return g
    if i==15:return cracks(1,.2)
    return {}
def sheet(ims,f,z,n,bg=(120,120,110,255),box=None):
    b=box or(0,0)+ims[0].size;w,h=b[2]-b[0],b[3]-b[1];a=Image.new('RGBA',(w*n,h*-(-len(ims)//n)),bg)
    for i,q in enumerate(ims):a.alpha_composite(q.crop(b),(i%n*w,i//n*h))
    a.resize((a.width*z,a.height*z),0).save(f)
def gif(ims,f,z,ms,bg=(110,125,80,255)):
    o=[]
    for q in ims:
        b=Image.new('RGBA',q.size,bg);b.alpha_composite(q);o.append(b.convert('RGB').resize((q.width*z,q.height*z),0).quantize(128,dither=0))
    o[0].save(f,save_all=True,append_images=o[1:],duration=ms,loop=0,disposal=1)
if __name__=='__main__':
    from spell import Cracks,edge_light
    O=H.parent;(O/'south-east').mkdir(exist_ok=True);(O/'fx').mkdir(exist_ok=True)
    LC=Cracks(at=(171,184),reach=100,seed=7,main=((3,1.0),(178,.75)))      # only throws the light: the burst's glow lies along the road to his feet
    PW={9:.7,10:1.2,11:1.1,12:.8,13:.5,14:.25};out=[]
    for i in range(16):
        g=frame(i)
        if i in PW:g=edge_light(g,LC,power=PW[i],front=1,skip={(x+HAT[i][0],y+HAT[i][1]) for x,y in HEAD},ground=185)
        p=img(g,CW,CH);p.save(O/f'south-east/frame_{i:03}.png');u=img(fx(i),CW,CH);u.save(O/f'fx/under_{i:03}.png')
        c=Image.new('RGBA',(CW,CH));c.alpha_composite(u);c.alpha_composite(p);out.append(c)
        print(i,'body low',max(q[1] for q in g if g[q] not in 'otuv')-185,'flame low',max([q[1] for q in g if g[q] in 'otuv'])-185)
    sheet(out,O/'strip-3x.png',3,4);gif(out,O/'loop.gif',3,106)
    keys=[img(src('still'))]+[Image.open(H/f'key{k}.png') for k in(1,2,3)];sheet(keys,O/'keys-3x.png',3,4)
    json.dump(dict(frames=16,ms=1700,hit=9,ox=80,oy=186,canvas=[CW,CH],note='ox = midway between his feet at rest, oy = the row under his soles; fx/under_*.png on the same canvas, under him; blade strikes at x 171'),open(O/'anchor.json','w'),indent=1)
