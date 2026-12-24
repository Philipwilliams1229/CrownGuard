from keys2 import *
def fin(k,i):
    a=L(k+".png");c=L(i+".bin");c[c[...,3]<128]=0;a[62:158,92:188]=c
    a=snap(a);f=nb(teal(a))>=1
    p=(a[...,:3].min(2)>205)&(a[...,3]>0)
    yy,xx=np.mgrid[0:176,0:256]
    p1=p&f&(xx>140);a[p1,:3]=(44,240,230)
    p2=p&(yy>125);a[p2,:3]=(34,73,63)
    if k=="k3":
        # heart -> flame: fill the notch, off-centre lick
        for x,y in((36,40),(35,40),(34,40),(35,39)):a[62+y,92+x]=(0,198,179,255)
        a[62+39,92+33]=(44,240,230,255) if 0 else a[62+39,92+33]
        a[62+40,92+38]=(39,43,48,255);a[62+41,92+39]=(39,43,48,255)
    specks(a);Image.fromarray(a.astype("uint8")).save(k+"f.png");return a
fin("k2","i2");fin("k3","i3")
for k in("k0","k1"):Image.open(k+".png").save(k+"f.png")
