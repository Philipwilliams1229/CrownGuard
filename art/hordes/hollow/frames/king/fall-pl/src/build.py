"""PixelLab's in-betweens -> fall-pl, reform-pl, death-pl. Hands only clean: his 28 colours, loose specks, the one still sword, his own crown / head copied back.
python3 build.py"""
from stamps import *
import json
import endkeys as E
KING=lay(np.full((128,160),-1),Q.still)
def faded(L,f):
    return lay(np.full((128,160),-1),f(L))
KEYS=dict(king=KING,k1=E.k1(),k2=E.k2(),heap=E.heap(),half=E.half(),dheap=E.dheap())
def arr(L):
    return [(y+OFF[1],x+OFF[0],KEY.index(c)) for (x,y),c in L.items()]
def find(i,L,at,r=6):
    """where the frame wears this stamp: smallest colour distance near `at` = shift of the stamp"""
    P=arr(L);best=(1e9,0,0)
    for dx in range(at[0]-r,at[0]+r+1):
        for dy in range(at[1]-r,at[1]+r+1):
            e=0
            for y,x,c in P:
                Y,X=y+dy,x+dx
                if not(0<=Y<128 and 0<=X<160) or i[Y,X]<0:e+=2500
                else:e+=min(2500,((PL[c]-PL[i[Y,X]])**2).sum())
            best=min(best,(e/len(P),dx,dy))
    return best
low=lambda L:{k:{'o':'u','t':'u','u':'v','v':'K'}.get(c,c) for k,c in L.items()}
dim=lambda L:{k:{'o':'v','t':'v','u':'K','v':'K'}.get(c,c) for k,c in L.items()}
dead=lambda L:{k:Q.DEAD.get(c,c) for k,c in L.items()}
FIRE={'lit':dict,'low':low,'dim':dim,'dead':dead}
CR0=(60,14)                                         # crown's middle in the crop at king-3
def frame(n,head=None,at=(0,0),sword=False,front=(),hole=None,crownat=None,fire=True,r=6,belt=None,cut=None,skullat=None,cape=False):
    """head: 'lit' 'low' 'dim' 'dead' -> his approved head there; crownat: look for his crown near that middle point; front: boxes that stay before the sword"""
    clip,k=n.split('/');src={'a':'fall-pl','b':'fall-pl','c':'fall-pl','d':'reform-pl','e':'reform-pl','r':'death-pl'}[clip[0]]
    i=load(K/src/'src/raw'/clip/f'{k}.png',fire=fire)
    if belt:                                         # a stray bone at the belt goes back to plate
        x0,y0,x1,y1=belt;b=i[y0:y1,x0:x1];b[np.isin(b,[KEY.index(c) for c in 'ABC1'])]=KEY.index('5')
    if hole:
        L={k:c for k,c in Q.HOLE.items()};e,dx,dy=find(i,{k:c for k,c in L.items() if c not in 'otuv'},at,3)
        for y in range(38,50):                       # fire that strayed up to his collar
            for x in range(52,72):
                if i[y,x] in TEAL:i[y,x]=KEY.index('4')
        lay(i,mv(FIRE[hole](L),dx,dy))
    if cape:                                         # PixelLab left the cape flat: king-3's own folds where both are cape
        cl=[(y,x,c) for y,x,c in arr(Q.CL) if KEY[c] in 'PQRSk'];cloth=[KEY.index(c) for c in 'PQRS']
        e,dx,dy=min((sum(not(0<=y+b<128 and 0<=x+a<160) or i[y+b,x+a] not in cloth for y,x,c in cl if c in cloth),a,b) for a in range(-6,9) for b in range(-3,7))
        for y,x,c in cl:
            if c in cloth and 0<=y+dy<128 and 0<=x+dx<160 and i[y+dy,x+dx] in cloth:i[y+dy,x+dx]=c
        print(n,'cape',e,dx,dy)
    if cut:
        for x0,y0,x1,y1 in cut:i[y0:y1,x0:x1]=-1
    if sword:
        keep=np.zeros((128,160),bool)
        for x0,y0,x1,y1 in front:keep[y0:y1,x0:x1]=1
        keep[78:110,97:]=0                           # only the boot lies before the blade, and only at its foot
        b=i.copy();i[grow(SW,2)&~keep]=-1
        j=i.copy();lay(i,SWORD);i[keep&(b>=0)]=b[keep&(b>=0)]
    if head:
        L=FIRE[head](Q.HEAD);e,dx,dy=find(i,HEADD if head=='dead' else L,at,r);lay(i,mv(L,dx,dy));print(n,'head',round(e),dx,dy)
    if crownat:
        m=Q.mid(Q.CROWN);c0=(crownat[0]-round(m[0])-OFF[0],crownat[1]-round(m[1])-OFF[1])
        e,dx,dy=find(i,Q.CROWN,c0,r);print(n,'crown',round(e),dx,dy)
        g=np.zeros((128,160),bool)
        for y,x,c in arr(mv(Q.CROWN,dx,dy)):
            if 0<=y<128:g[y,x]=1
        ring=grow(g,2)&~g;gold=np.isin(i,[KEY.index(c) for c in 'abcdghe']);i[ring&gold]=-1
        lay(i,mv(Q.CROWN,dx,dy))
    if skullat:
        m=Q.mid(Q.SKULL);c0=(skullat[0]-round(m[0])-OFF[0],skullat[1]-round(m[1])-OFF[1]);e,dx,dy=find(i,Q.SKULL,c0,5);print(n,'skull',round(e),dx,dy)
        g=np.zeros((128,160),bool)
        for y,x,c in arr(mv(Q.SKULL,dx,dy)):g[y,x]=1
        for y,x in zip(*np.nonzero(grow(g,2)&~g)):
            if KEY[i[y,x]] in 'ABC1Do' and i[y,x]>=0 and y<m[1]+OFF[1]+dy+9:i[y,x]=-1
        lay(i,mv(Q.SKULL,dx,dy))
    for c in comps(i>=0):
        if len(c)<(4 if all(i[q] in TEAL for q in c) else 9):
            for q in c:i[q]=-1
    return i
F=dict(fire=False)
KEYS['king-low']=faded(Q.still,low);KEYS['king-dim']=faded(Q.still,lambda L:{k:{'o':'v','t':'v','u':'v'}.get(c,c) for k,c in L.items() if c!='v' or k[0]<62})
FALL=['king','king-low','king-dim',('a1/2',dict(head='dim',hole='dim')),('a1/3',dict(head='dim',hole='dim')),
 ('a1/4',dict(head='dim',hole='dead',sword=1,front=[(70,66,96,92)],cut=[(88,50,101,66),(80,50,90,60)])),
 ('a1/5',dict(head='dead',sword=1,at=(1,2),front=[(70,66,96,92)],cut=[(88,50,101,66),(80,50,90,60)],**F)),('a2/1',dict(head='dead',sword=1,at=(3,8),front=[(70,62,90,77),(90,66,98,77)],cut=[(98,40,125,118),(84,40,112,62),(91,77,125,118)],**F)),('a2/2',dict(head='dead',sword=1,at=(9,28),front=[(70,62,92,78),(92,66,99,78)],cut=[(100,40,125,118),(90,40,112,63),(92,78,125,118)],**F)),
 ('a1/7',dict(head='dead',sword=1,at=(10,27),front=[(70,62,98,92)],cut=[(80,48,92,60),(101,60,112,95),(91,48,101,63)],**F)),('a1/8',dict(head='dead',sword=1,at=(10,30),front=[(70,62,98,92)],cut=[(80,48,92,60),(101,60,112,95),(91,48,101,63)],**F)),
 ('a1/9',dict(head='dead',sword=1,at=(8,29),front=[(70,62,98,92)],cut=[(80,48,92,60),(101,60,112,95),(91,48,101,63)],**F)),('a1/10',dict(head='dead',sword=1,at=(8,29),front=[(70,62,98,92)],cut=[(80,48,92,60),(101,60,112,95),(91,48,101,63)],**F)),'k1',
 ('b1/2',dict(head='dead',sword=1,at=(8,29),front=[(70,52,92,92)],**F)),('b1/3',dict(head='dead',sword=1,at=(8,29),front=[(70,56,96,100)],**F)),
 ('b1/4',dict(head='dead',sword=1,at=(8,30),front=[(70,64,97,104)],**F)),('b1/5',dict(head='dead',sword=1,at=(8,31),front=[(70,76,102,112)],**F)),
 ('b1/6',dict(sword=1,crownat=(71,62),front=[(70,84,106,128)],**F)),('b1/7',dict(sword=1,crownat=(73,55),front=[(70,84,106,128)],**F)),'k2',
 ('c1/1',dict(sword=1,crownat=(72,55),front=[(60,62,88,128),(70,86,122,128)],**F)),('c1/2',dict(sword=1,crownat=(70,63),front=[(60,78,92,128),(70,95,122,128)],**F)),
 ('c1/3',dict(sword=1,crownat=(68,77),front=[(60,86,98,128),(70,95,122,128)],**F)),('c1/4',dict(sword=1,crownat=(67,81),front=[(60,86,98,128),(70,95,122,128)],**F)),
 ('c1/5',dict(sword=1,crownat=(67,79),front=[(60,86,98,128),(70,95,122,128)],**F)),('c1/7',dict(sword=1,crownat=(67,84),front=[(60,86,98,128),(70,95,122,128)],**F))]
HP_=[(60,86,98,128),(70,95,122,128)]
REFORM=['heap',('d1/2',dict(sword=1,crownat=(68,84),front=HP_)),('d1/3',dict(sword=1,crownat=(68,84),front=HP_)),('d1/4',dict(sword=1,crownat=(68,84),front=HP_)),
 ('d1/5',dict(sword=1,crownat=(68,78),front=HP_)),('d1/6',dict(sword=1,crownat=(68,60),front=[(60,70,92,128),(80,84,104,128)])),
 ('d2/1',dict(skullat=(79,69),sword=1,crownat=(72,54),front=[(60,55,86,128),(70,78,94,128)])),('d2/2',dict(skullat=(78,51),sword=1,crownat=(74,42),front=[(60,45,84,128),(70,60,92,96)])),
 ('d2/3',dict(skullat=(69,43),sword=1,crownat=(68,32),front=[(60,40,84,128),(70,60,92,96)])),'half',
 ('e1/1',dict(cape=1,skullat=(63,39),crownat=(62,23),sword=1,front=[(40,30,82,128),(70,60,86,96)])),('e1/2',dict(cape=1,skullat=(63,41),crownat=(62,25),sword=1,front=[(40,30,82,128),(70,60,86,96)])),
 ('e1/3',dict(cape=1,head='lit',sword=1,belt=(48,60,66,76),front=[(40,30,82,128),(70,60,86,96)])),('e1/4',dict(cape=1,head='lit',sword=1,belt=(48,60,66,76),front=[(40,30,82,128),(70,60,88,90)])),
 ('e1/5',dict(cape=1,head='lit',at=(2,2),sword=1,front=[(70,50,108,92)])),('e1/6',dict(cape=1,head='lit',at=(6,4),sword=1,belt=(60,64,72,80),front=[(70,50,108,92)])),
 ('e1/8',dict(cape=1,head='lit',at=(8,4),belt=(56,64,72,80))),('e1/9',dict(cape=1,head='lit',at=(6,3))),('e1/10',dict(cape=1,head='lit',at=(1,1))),('e1/11',dict(cape=1,head='lit',at=(0,0))),'king']
def rolls():
    base=E.bare_heap();out=[]
    for n in range(1,8):
        i=load(K/f'death-pl/src/raw/r1/{n}.png',fire=False);ref=load(H/'raw/heap-nocrown.png',fire=False);gold=np.isin(i,[KEY.index(c) for c in 'abcdgh'])&(i!=ref)
        c=max(comps(grow(gold,1)),key=len);m=np.zeros((128,160),bool)
        for q in c:m[q]=1
        m=grow(m,1)&(i!=ref)&(i>=0);g=base.copy();g[m]=i[m];ys,xs=np.nonzero(m&gold);print('roll',n,xs.mean().round(1),ys.mean().round(1));out.append(g)
    return out
def canvas(i):
    o=Image.new('RGBA',(232,172),(0,0,0,0));o.paste(img(i),(CX,CY));return o
def make(seq):return [canvas(KEYS[s] if isinstance(s,str) else frame(s[0],**s[1])) for s in seq]
def sheet(im,f,z=3,n=6):
    b=(56,24,216,152);a=Image.new('RGBA',(160*n,128*-(-len(im)//n)),(120,120,110,255))
    for k,q in enumerate(im):a.alpha_composite(q.crop(b),(k%n*160,k//n*128))
    a.resize((a.width*z,a.height*z),0).save(f)
def flat(q,z=3):
    b=Image.new('RGBA',q.size,(138,118,84,255));b.alpha_composite(q);return b.crop((50,20,226,156)).convert('RGB').resize((176*z,136*z),0)
def gif(im,f,ms):
    p=[flat(q).quantize(64,dither=0) for q in im];p[0].save(f,save_all=True,append_images=p[1:],duration=ms,loop=0)
def deliver(name,im,ms,hit,guide,note):
    d=K/name;(d/'south-east').mkdir(parents=True,exist_ok=True)
    for f in (d/'south-east').glob('*.png'):f.unlink()
    for k,q in enumerate(im):q.save(d/f'south-east/frame_{k:03}.png')
    sheet(im,d/'strip-3x.png');step=round(ms/len(im)/10)*10;gif(im+[im[-1]]*6,d/'loop.gif',step)
    G=[Image.open(K/guide/f'keys/key_{k}.png') for k in range(8)];pr=[]
    for k,q in enumerate(im):
        g=flat(G[min(7,k*8//len(im))],2);w=Image.new('RGB',(g.width*2,g.height));w.paste(g,(0,0));w.paste(flat(q,2),(g.width,0));pr.append(w.quantize(96,dither=0))
    pr[0].save(d/'compare.gif',save_all=True,append_images=pr[1:]+[pr[-1]]*6,duration=step,loop=0)
    json.dump(dict(frames=len(im),ms=ms,hit=hit,ox=118,oy=144,canvas=[232,172],note=note),open(d/'anchor.json','w'),indent=1)
if __name__=='__main__':
    a=make(FALL);hp=canvas(KEYS['heap'])
    deliver('fall-pl',a+[hp]*3,2600,21,'fall','hit = the trunk lands; the last 4 frames are the still beat')
    deliver('reform-pl',make(REFORM),1800,9,'reform','hit = half built, his fire at its brightest')
    r=[canvas(q) for q in rolls()];dh=canvas(KEYS['dheap'])
    deliver('death-pl',a+[hp]+r+[dh]*3,3330,21,'death','the fall, then the crown rolls; the last frame is the resting heap')
