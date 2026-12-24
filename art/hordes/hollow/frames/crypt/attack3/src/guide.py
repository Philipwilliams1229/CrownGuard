import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from ham import *
P=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/'
DX,DY=16,32
def col(p,d,k=LEN): r=math.radians(d); return (p[0]+k*math.cos(r)+DX,p[1]+k*math.sin(r)+DY)
def body(f,cut,shift=(0,0)):
    i=Image.open(R+f).convert('RGBA'); q=i.load()
    for y in range(176):
        for x in range(176):
            if cut(x,y): q[x,y]=(0,0,0,0)
    o=Image.new('RGBA',(208,208)); o.alpha_composite(i,(DX+shift[0],DY+shift[1])); return o
KEY={'A':((97,88),163),'B':((76,42),245),'C':((87,98),25),'D':((82,88),20)}
if __name__=='__main__':
    b0=body('attack/south-east/frame_000.png',lambda x,y:x>=103)
    b7=body('attack/south-east/frame_007.png',lambda x,y:(y>=103 and x>=101) or x>=112,(-12,0)) if 0 else body('attack/south-east/frame_007.png',lambda x,y:False)
    for k in 'AB':
        h,s=hammer(col(*KEY[k]),KEY[k][1]); o=Image.new('RGBA',(208,208))
        o.alpha_composite(s);o.alpha_composite(h);o.alpha_composite(b0);
        o.save(P+f'guide-{k}.png')
    b7.save(P+'guide-C0.png')
