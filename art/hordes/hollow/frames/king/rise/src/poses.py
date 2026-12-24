from court import *
from spell import *
S=dict(hilt=(80,68),lean=162,cut=GY)               # the sword standing in the road
K=dict(ff=(12,0),hem=(8,0),hF=(-8,0),pool=1)
F=[None,
 dict(ch=(-2,2),hip=(-1,2),hem=(0,0),hilt=(60,63),lean=46,power=1.5,tab=(0,0)),
 dict(ch=(0,0),hip=(1,1),hem=(-1,0),ff=(6,-4),hilt=(66,54),lean=108,power=1.4,tab=(0,0)),
 dict(ch=(4,-1),hip=(4,1),hem=(-2,0),ff=(12,0),heel=10,hilt=(70,37),lean=162,tab=(-1,0),pN=(2,0),sN=(1,-2),pF=(1,-2),eN=1),
 dict(ch=(10,9),hip=(7,9),hem=(-2,0),pool=.4,ff=(12,0),heel=28,hF=(-3,0),tab=(2,0),sh=3,eF=1,**S),
 dict(ch=(11,18),hip=(8,18),heel=50,tab=(4,0),sh=3,head=(0,1),**S,**K),
 dict(ch=(11,20),hip=(8,20),heel=55,tab=(6,0),sh=3,**S,**K),
 dict(ch=(11,21),hip=(8,20),heel=55,tab=(6,0),sh=3,head=(0,2),nod=2,flare=-1,**S,**K),
 dict(ch=(11,21),hip=(8,20),heel=55,tab=(6,0),sh=3,head=(0,3),nod=3,dim=1,flare=-1,**S,**K),
 dict(ch=(9,17),hip=(8,18),heel=50,tab=(5,0),eF=1,hand=(30,90),eN=1,**S,**K),
 dict(ch=(6,9),hip=(6,10),hem=(-1,0),pool=.5,ff=(12,0),heel=30,hF=(-3,0),tab=(3,0),eF=1,hand=(15,74),eN=1,**S),
 dict(ch=(2,3),hip=(4,4),hem=(-2,0),ff=(12,0),heel=12,hF=(-1,0),tab=(1,0),eF=1,hand=(8,54),eN=1,**S),
 dict(ch=(-2,0),hip=(3,2),hem=(-2,0),ff=(12,0),heel=8,tab=(0,0),eF=1,hand=(8,37),eN=-1,flare=1,power=1.4,head=(0,0),nod=-2,**S),
 dict(ch=(-2,1),hip=(3,3),hem=(-3,0),ff=(12,0),heel=8,tab=(0,0),eF=1,hand=(7,39),eN=-1,flare=1,power=1.3,head=(0,0),nod=-2,**S),
 dict(ch=(9,7),hip=(6,7),hem=(-2,0),ff=(12,0),heel=20,tab=(1,0),sh=3,eF=1,**S),
 dict(ch=(4,1),hip=(4,2),hem=(0,0),ff=(6,-3),hilt=(69,56),lean=122,power=1.4,tab=(1,0)),
 dict(ch=(0,1),hip=(0,1),hem=(1,0),hilt=(61,62),lean=54,power=1.5,tab=(0,0)),
 None]
MS=2400;HIT=12
CRK=dict(at=(93,112),reach=84,n=8,seed=89)
#      front fire heat power   (ground_fire's and edge_light's dials, frame by frame)
FX={4:(.18,.35,1,.3),5:(.36,.5,1,.45),6:(.55,.6,1,.6),7:(.75,.65,1,.7),8:(.9,.7,1,.7),9:(1,.75,1,.75),10:(1,.9,1,.9),11:(1,1.05,1,1.05),12:(1,1.3,1,1.45),13:(1,1.15,1,1.3),
    14:(1,.6,.9,.8),15:(1,.3,.62,.4),16:(1,0,.3,0)}
def build():
    CR=Cracks(**CRK);fig=[];un=[];ov=[]
    for i,p in enumerate(F):
        if p is None:g=dict(still)
        else:p['k']=i;g=king(p)
        u,o={},{}
        if i in FX:
            fr,fi,he,pw=FX[i];u,o=ground_fire(CR,i,fr,fi,he,clear=(24,78));g=edge_light(g,CR,pw,fr,p['HD'])
        fig.append(toimg(g));un.append(toimg(u));ov.append(toimg(o))
    return fig,un,ov
def road(q):                                       # a stand-in road to look at it on
    b=Image.new('RGBA',q.size,(104,122,72,255))
    for y in range(OY2+88,OY2+137):
        for x in range(W2):b.putpixel((x,y),(150,128,94,255) if (x*13+y*29)%37 else (134,112,82,255))
    return b
if __name__=='__main__':
    T=Path('/tmp/claude-0/s/094133301992/scratchpad/kingA');out=H.parent
    fig,un,ov=build();al=[]
    for i,p in enumerate(F):
        if p:print(i,{q:p['_'][q] for q in('oN','face','low')})
    for d in('south-east','fx'):(out/d).mkdir(exist_ok=True)
    for i,(a,u,o) in enumerate(zip(fig,un,ov)):
        a.save(out/f'south-east/frame_{i:03}.png');u.save(out/f'fx/under_{i:03}.png');o.save(out/f'fx/over_{i:03}.png')
        q=Image.new('RGBA',(W2,H2),(0,0,0,0))
        for l in(u,a,o):q.alpha_composite(l)
        al.append(q)
    sheet(al,out/'strip.png',3,6)
    fr=[]
    for q in al:b=road(q);b.alpha_composite(q);fr.append(b.convert('RGB').resize((W2*3,H2*3),0))
    du=[130]*6+[130,140,140]+[130]*(len(F)-9)
    fr[0].save(out/'loop.gif',save_all=True,append_images=fr[1:],duration=[130,130,140]*6,loop=0)
    json.dump(dict(frames=len(F),ms=MS,hit=HIT,ox=OX+46,oy=OY2+114,canvas=[W2,H2],fx='fx/under_NNN.png under the crowd (cracks, fire behind his feet), fx/over_NNN.png over him; same canvas, same anchor',note='ox = midway between his feet at rest, oy = the row under his soles'),open(out/'anchor.json','w'),indent=1)
    b=[Image.alpha_composite(road(q),q) for q in al]
    sheet(b[:9],T/'a.png',3,3,(30,20,232,176));sheet(b[9:],T/'b.png',3,3,(30,20,232,176));sheet(b,T/'one.png',1,6)
    sheet([al[i] for i in(5,8,9,12,14,15)],T/'z.png',4,3,(66,30,232,176))
    A=Image.open(R.parents[1]/'heroes/aldric-pixellab/frames/idle/frame_000.png').convert('RGBA');bx=A.getbbox();A=A.crop(bx)
    c=Image.new('RGBA',(W2*3+60,H2),(104,122,72,255))
    for j,i in enumerate((0,7,12)):c.alpha_composite(b[i],(60+j*W2,0))
    c.alpha_composite(A,(10,OY2+114-A.height));w=c.resize((c.width*2,c.height*2),0);t=Image.new('RGBA',(w.width,w.height+H2),(104,122,72,255));t.alpha_composite(c,(0,0));t.alpha_composite(w,(0,H2));t.save(T/'ald.png')
