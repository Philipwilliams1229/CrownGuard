from snap import lab
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np;from PIL import Image;from pal import *
ks=[k for k in C if k not in 'e'];tl=lab([C[k] for k in ks]);teal=np.array([k in 'otuv' for k in ks])
def snap2(f):
    a=np.array(Image.open(f).convert('RGBA'));g={}
    for y,x in zip(*np.where(a[...,3]>127)):
        c=a[y,x,:3];r,gg,b=map(int,c);d=(((tl-lab(c))*[1,1.35,1.35])**2).sum(-1)
        if min(gg,b)-r<=45:d=np.where(teal,1e9,d)
        else:d=np.where(teal,d,d+300)
        g[int(x),int(y)]=ks[int(d.argmin())]
    return despeck(g),(a.shape[1],a.shape[0])
def sword():
    g,_=load('in3.png');s={}
    for y in range(4,68):
        if y<62:
            x=77
            while (x,y) in g:x+=1
            st=x
        else:st=78 if y==62 else 77 if y==63 else 75
        for X in range(st,118):
            c=g.get((X,y))
            if c and (y<65 or X>=82) and (y<66 or X>=88):s[X,y]=c
    return s
if __name__=='__main__':
    for f in('f1','b1'):
        g,s=snap2(f+'.png');save(g,s,f+'s.png')
    save(sword(),(128,120),'sw.png')
