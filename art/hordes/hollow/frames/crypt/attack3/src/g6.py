from g5 import *
def haulguide():
    a=A()[0];q=a.load()
    up=region(a,lambda x,y:y<128);lo=region(a,lambda x,y:y>=128)
    bb=(72,0,130,128);w=up.crop(bb).resize((70,128),0);z=new();z.alpha_composite(w,(68,0))
    o=new()
    for y in range(128):
        k=int(round((128-y)*.2));o.alpha_composite(z.crop((k,y,208,y+1)),(0,y))
    r=new();r.alpha_composite(lo);r.alpha_composite(o);return r
b=haulguide();b.save(P+'hg.png');put('f3',b,(107,120),165)
