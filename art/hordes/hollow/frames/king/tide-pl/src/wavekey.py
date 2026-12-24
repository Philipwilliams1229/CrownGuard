"""raw/wave-try1.png (PixelLab) -> wave-key.png: snapped to his four teals, bone and ink. The skulls came back minty: inside them the pale pixels take his bone."""
from clean import *
from PIL import ImageDraw
SK=[[(9,24),(14,22),(19,25),(19,31),(17,36),(11,36),(8,29)],[(27,23),(32,19),(38,22),(39,29),(38,35),(32,36),(29,30)],[(46,19),(50,14),(58,14),(62,20),(62,31),(58,35),(52,34),(51,27),(47,25)]]
F='Kotuv';FL=lab([C[k] for k in F]);B='KABCD';BL=lab([C[k] for k in B])
def key(im):
    a=np.array(im.convert('RGBA'));m=Image.new('L',im.size);d=ImageDraw.Draw(m)
    for p in SK:d.polygon(p,fill=1,outline=1)
    m=np.array(m);g={}
    for y,x in zip(*np.nonzero(a[...,3]>127)):
        r,gg,b=map(int,a[y,x,:3]);q=lab([r,gg,b]);sat=(max(r,gg,b)-min(r,gg,b))/max(r,gg,b,1)
        if m[y,x] and sat<.64 and q[0]>40:c='A' if q[0]>90 else 'B' if q[0]>78 else 'C' if q[0]>60 else 'D'
        elif m[y,x] and q[0]<34:c='K'
        else:c=F[int(((FL-q)**2).sum(-1).argmin())]
        g[int(x),int(y)]=c
    return loose(g,4)
if __name__=='__main__':
    g=key(Image.open(H/'raw/wave-try1.png'));g={(x+3,y+4):c for (x,y),c in g.items()};img(g,72,44).save(H/'wave-key.png')
