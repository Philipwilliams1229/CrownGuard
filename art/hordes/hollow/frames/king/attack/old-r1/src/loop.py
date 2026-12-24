from rig import *
F=[None,
 dict(up=(-1,1),hem=(1,0),hilt=(55,64),lean=25),
 dict(up=(-3,1),hip=(-1,1),hem=(2,0),tab=(1,0),hilt=(38,63),lean=-32,sF=(-3,0),cross=1),
 dict(up=(-4,2),hip=(-2,2),hem=(4,0),tab=(2,0),hilt=(33,69),lean=-78,trail=(((36,65),-55),((33,69),-78)),tk=dict(seed=21,rmin=20),sN=(-1,0),sF=(-3,0),cross=1,head=(1,0)),
 dict(up=(-4,3),hip=(-2,3),hem=(2,0),tab=(1,0),hilt=(32,71),lean=-96,trail=(((32,71),-86),((32,71),-96)),tk=dict(seed=22,rmin=18),sN=(-1,0),sF=(-3,0),cross=1,head=(1,0)),
 dict(up=(-5,4),hip=(-2,4),hem=(0,0),tab=(-1,0),hilt=(31,72),lean=-101,trail=(((31,72),-90),((31,72),-101)),tk=dict(seed=23,rmin=18),sN=(-1,0),sF=(-3,0),cross=1,head=(1,0)),
 dict(up=(2,4),hip=(1,4),ff=(6,0),hem=(-3,0),tab=(-3,0),hilt=(47,77),lean=-152,sF=(-1,0),cross=1,head=(1,0),trail=(((31,72),-101),((47,77),-152)),tk=dict(seed=11,rmin=22)),
 dict(up=(7,5),hip=(4,5),ff=(12,0),hem=(-5,0),tab=(-3,0),hilt=(64,77),lean=-238,hidFL=1,sN=(3,0),head=(1,0),trail=(((47,77),-140),((64,77),-238)),tk=dict(seed=2)),
 dict(up=(8,5),hip=(5,5),ff=(12,0),hem=(-3,0),tab=(1,0),hilt=(71,69),lean=-279,hidFL=1,uF=11,fF=12,sN=(3,0),head=(1,0),trail=(((64,77),-215),((71,69),-279)),tk=dict(seed=5)),
 dict(up=(8,6),hip=(5,6),ff=(12,0),hem=(2,0),tab=(3,0),hilt=(71,70),lean=-281,hidFL=1,uF=11,fF=12,sN=(3,0),head=(1,0),trail=(((69,71),-245),((71,70),-281)),tk=dict(seed=8,span=.9)),
 dict(up=(7,6),hip=(5,6),ff=(12,0),hem=(4,0),tab=(2,0),hilt=(69,73),lean=-272,hidFL=1,uF=11,fF=12,sN=(2,0),head=(1,0),trail=(((69,73),-255),((69,73),-272)),tk=dict(seed=9,span=.8,rmin=34)),
 dict(up=(5,4),hip=(3,4),ff=(8,0),hem=(3,0),tab=(1,0),hilt=(66,70),lean=-297,trail=(((66,70),-284),((66,70),-297)),tk=dict(seed=24,rmin=20),sN=(1,0),),
 dict(up=(2,2),hip=(1,2),ff=(3,0),hem=(1,0),hilt=(61,67),lean=-324,trail=(((61,67),-314),((61,67),-324)),tk=dict(seed=25,rmin=20),),
 None]
def frames():return [dict(still) if p is None else pose(p) for p in F]
def toimg(g):
    i=Image.new('RGBA',(W0,H0),(0,0,0,0))
    for (x,y),c in g.items():
        X,Y=x+OX,y+OY
        assert 0<=X<W0 and 0<=Y<H0,(X,Y)
        i.putpixel((X,Y),C[c]+(255,))
    return i
if __name__=='__main__':
    g=frames()
    for i,p in enumerate(F):
        if p:print(i,p['_'],'low',max(y for x,y in g[i])+OY)
    im=[toimg(q) for q in g]
    bb=[q.getbbox() for q in im];print(min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb))
    out=H.parent/'south-east'
    for i,q in enumerate(im):q.save(out/f'frame_{i:03}.png')
    a=Image.new('RGBA',(W0*7,H0*2),(120,120,110,255));fr=[]
    for i,q in enumerate(im):
        a.alpha_composite(q,(i%7*W0,i//7*H0));b=Image.new('RGBA',q.size,(110,125,80,255));b.alpha_composite(q);fr.append(b.convert('RGB').resize((W0*3,H0*3),0))
    a.resize((a.width*3,a.height*3),0).save(H.parent/'strip-3x.png')
    fr[0].save(H.parent/'attack.gif',save_all=True,append_images=fr[1:],duration=[90,90,90,90,110,110,60,60,90,120,110,100,90,90],loop=0)
    json.dump(dict(frames=14,ms=1300,hit=7,ox=OX+46,oy=OY+114,canvas=[W0,H0],note='ox = midway between his feet at rest, oy = the row under his soles; the blade and flame dip below it on frames 6-7'),open(H.parent/'anchor.json','w'),indent=1)
