from props import *
GND=113
STUCK=dict(hilt=(76,63),lean=152,cut=112)           # where the sword stays in the road
def stuck():
    o={k:c for k,c in bare(STUCK['hilt'],STUCK['lean']).items() if k[1]<=STUCK['cut']}
    tip=[x for x,y in o if y==STUCK['cut']];x=sum(tip)/len(tip)
    X=round(x)
    for dx,dy,c in((-7,0,'k'),(-6,0,'h'),(-5,0,'e'),(-5,-1,'k'),(-4,1,'h'),(-4,0,'h'),(-3,1,'k'),(-2,1,'h'),(-1,1,'e'),(0,1,'k'),(1,1,'h'),(2,1,'h'),(3,1,'e'),(4,0,'h'),(5,0,'h'),(5,-1,'k'),(6,0,'e'),(7,0,'k')):o[X+dx,GND+dy-1]=c
    return o,x
CLB=(-2,51,33,111);CRB=(60,51,75,104)
def heap(crown=True):
    g={}
    lay=lambda L:g.update(L)
    lay(cloth([(50,90),(58,91),(66,94)],[(66,111),(82,112),(92,106)],.9,seed=4,folds=1))
    lay(cloth([(26,90),(31,85),(38,82),(44,82),(50,85)],[(-8,106),(-3,111),(12,113),(28,112),(44,110)],.8,seed=2,folds=1))
    lay(at(FEM,(11,98),30))
    lay(at(FEM,(66,93),-40))
    lay(at(PF_,(72,101),50))
    lay(skew(CUIRD,-.18,(42,100)))
    lay(at(PN_,(20,103),-20))
    lay(at(NT,(76,106),-78))
    lay(cloth([(28,86),(32,83),(37,82),(39,83)],[(19,106),(25,111),(31,109),(33,103)],.7,seed=7,folds=.8,rag=2))
    lay(skew(SKULLD,.1,(62,102)))
    lay(at(NF,(84,109),0))
    lay(at(RIB,(10,110),0))
    lay(at(FORE,(40,110),-6))
    lay(at(FU,(27,111),-10))
    lay(quad(TAB,(43,69,53,107),(47,104),(56,103),(58,114),(49,114)));lay(at(ARMB,(66,113),4))
    if crown:lay(skew(CROWN,.17,(50,83)))
    return g
def side(f):                                        # beside king-3 at 1x, 2x, 4x on the road's colour
    a=Image.new('RGBA',(250,122),(138,118,84,255))
    s,_=stuck()
    for L,dx in((still,4),(s,96),(heap(),96)):
        for (x,y),c in L.items():
            if 0<=x+dx<250:a.putpixel((x+dx,y+2),C[c]+(255,))
    o=Image.new('RGBA',(1000,122*7+8),(60,60,60,255));o.paste(a,(0,0));o.paste(a.resize((500,244),0),(260,0));o.paste(a.resize((1000,488),0),(0,250));o.crop((0,0,1000,740)).save(f)
if __name__=='__main__':
    g=heap();s,x=stuck();a={**s,**g}
    print('tip x',x,'heap box',min(x for x,y in g),max(x for x,y in g),min(y for x,y in g),max(y for x,y in g))
    side(sys.argv[1])
    show([a],sys.argv[1][:-4]+'z.png',9,box=(OX-10,OY+68,OX+95,OY+120),bg=(138,118,84,255))
