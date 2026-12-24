import sys
from rig2 import *
C1,C2=(29,69),(28,70)
F=[None,
 dict(ch=(-1,0),hip=(0,0),hem=(0,0),hilt=(59,57),lean=17,uF=11,fF=13,tab=(0,0)),
 dict(ch=(-2,0),hip=(-1,1),sh=-1,hem=(1,0),hemR=(0,0),hilt=(29,37),lean=20,eN=-1,pN=(-2,-2),raised=1,cross=1,uF=14,fF=18,tab=(1,0),sN=(-2,-2)),
 dict(ch=(-3,1),hip=(-2,2),sh=-2,hem=(2,0),hilt=(25,41),lean=-30,eN=-1,pN=(-2,-2),raised=1,cross=1,uF=14,fF=18,tab=(2,0),sN=(-2,-2)),
 dict(ch=(-4,2),hip=(-3,3),hF=(0,-2),sh=-2,hem=(4,0),hilt=(27,65),lean=-66,uN=11,fN=16,cross=1,tab=(3,0)),
 dict(ch=(-5,3),hip=(-3,4),hF=(0,-3),sh=-3,hem=(6,0),hilt=C1,az=2,cross=1,tab=(4,0),trail=dict(h0=(28,63),a0=-16,h1=C1,a1=2,seed=22,rmin=20)),
 dict(ch=(-6,4),hip=(-4,5),hF=(0,-4),sh=-3,hem=(6,0),wave=1,hilt=C2,az=11,cross=1,tab=(3,0),trail=dict(h0=C2,a0=-2,h1=C2,a1=11,seed=23,rmin=20)),
 dict(ch=(3,4),hip=(1,4),sh=3,hem=(3,0),ff=(6,-3),heel=8,hilt=(41,71),az=42,cross=1,tab=(-3,0),trail=dict(h0=C2,a0=8,h1=(41,71),a1=42,seed=11,rmin=24)),
 dict(ch=(6,6),hip=(5,6),sh=5,hem=(-5,0),lift=3,wave=2,ff=(12,0),heel=16,hilt=(57,69),az=92,tab=(-6,0),hidFL=1,trail=dict(h0=(38,71),a0=26,h1=(57,70),a1=92,seed=31,rmin=28)),
 dict(ch=(8,6),hip=(6,6),sh=5,hem=(-10,0),lift=8,wave=2,ph=1,ff=(12,0),heel=24,hilt=(69,70),az=142,tab=(-5,0),hidFL=1,trail=dict(h0=(50,71),a0=62,h1=(69,70),a1=142,seed=2)),
 dict(ch=(9,6),hip=(7,6),sh=6,hem=(-9,0),lift=9,wave=2,ph=2,ff=(12,0),heel=28,hilt=(74,66),az=186,tab=(1,0),hidFL=1,uF=11,fF=12,trail=dict(h0=(69,70),a0=128,h1=(74,66),a1=186,seed=5)),
 dict(ch=(9,7),hip=(7,7),sh=6,hem=(-6,0),lift=5,wave=2,ph=3,ff=(12,0),heel=28,hilt=(74,67),az=189,tab=(4,0),hidFL=1,uF=11,fF=12,trail=dict(h0=(73,68),a0=158,h1=(74,67),a1=189,seed=8,span=.9)),
 dict(ch=(8,7),hip=(6,7),sh=5,hem=(-2,0),lift=2,wave=1,ph=4,ff=(12,0),heel=20,hilt=(72,70),az=181,tab=(3,0),hidFL=1,uF=11,fF=12,trail=dict(h0=(72,70),a0=164,h1=(72,70),a1=181,seed=9,span=.8,rmin=34)),
 dict(ch=(5,4),hip=(3,4),sh=3,hem=(3,0),lift=0,wave=1,ph=5,ff=(6,-2),heel=0,hilt=(67,68),lean=-297,tab=(0,0)),
 dict(ch=(1,2),hip=(0,2),sh=1,hem=(3,0),hilt=(60,66),lean=-324,tab=(-2,0)),
 None]
MS=1440;HIT=9
def frames(**k):return [dict(still) if p is None else pose2(p,**k) for p in F]
def toimg(g):
    i=Image.new('RGBA',(W2,H2),(0,0,0,0))
    for (x,y),c in g.items():
        X,Y=x+OX,y+OY2
        if 0<=X<W2 and 0<=Y<H2:i.putpixel((X,Y),C[c]+(255,))
        else:print('OFF CANVAS',X,Y,c)
    return i
def sheet(im,f,z,n,box=None):
    b=box or(0,0,W2,H2);w,h=b[2]-b[0],b[3]-b[1];a=Image.new('RGBA',(w*n,h*-(-len(im)//n)),(120,120,110,255))
    for i,q in enumerate(im):a.alpha_composite(q.crop(b),(i%n*w,i//n*h))
    a.resize((a.width*z,a.height*z),0).save(f)
if __name__=='__main__':
    out=Path(sys.argv[1]) if len(sys.argv)>1 else H.parent
    g=frames();im=[toimg(q) for q in g]
    for i,p in enumerate(F):
        if p:print(i,p['_'],'lowest',max(y for x,y in g[i])-113)
    (out/'south-east').mkdir(parents=True,exist_ok=True)
    for i,q in enumerate(im):q.save(out/f'south-east/frame_{i:03}.png')
    sheet(im,out/'strip-3x.png',3,8)
    fr=[]
    for q in im:
        b=Image.new('RGBA',q.size,(110,125,80,255));b.alpha_composite(q);fr.append(b.convert('RGB').resize((W2*3,H2*3),0))
    fr[0].save(out/'attack.gif',save_all=True,append_images=fr[1:],duration=90,loop=0)
    bd=[toimg(dict(still) if p is None else pose2(p,blade=False)) for p in F];sheet(bd,out/'body-only-3x.png',3,8,(66,46,166,150))
    import itertools
    on=Image.new('RGBA',(100*3,104),(120,120,110,255))
    for j,fs in enumerate(((0,3,6),(6,7,8,10),(10,13,15))):
        for m,i in enumerate(fs):
            q=bd[i].crop((66,46,166,150)).copy();al=q.getchannel('A').point(lambda v:v and (255 if m==len(fs)-1 else 110));q.putalpha(al);on.alpha_composite(q,(j*100,0))
    on.resize((1500,520),0).save(out/'onion-body.png')
    json.dump(dict(frames=len(F),ms=MS,hit=HIT,ox=OX+46,oy=OY2+114,canvas=[W2,H2],note='ox = midway between his feet at rest, oy = the row under his soles'),open(out/'anchor.json','w'),indent=1)
