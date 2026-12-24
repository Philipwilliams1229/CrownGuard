"""The two PixelLab key poses, cleaned: our colours, on rest.png's ground and rear boot, his own helmet + skull, butt end at its rest length with its gold cap, cape green."""
from stamp import *
R=os.path.join(H,'raw/')
b=edge(snap(Image.open(R+'back-1.png'),4,0)); b=put(b,HEAD,-4,0)
b[82:90,40:55]=0; b[83:88,55]=INK
for x,c in((56,G[0]),(57,G[1])): b[84:87,x]=c
b[86,57]=G[0]
g=rest[...,1].astype(int)-rest[...,0]; ys,xs=np.nonzero((rest[...,3]>0)&(g>8)&(rest[...,2]<150)); GR=np.unique(rest[ys,xs],axis=0); GR=GR[np.argsort(lab(GR[:,:3])[:,0])]
for y in range(92,118):
    for x in range(56,71):
        p=b[y,x].astype(int)
        if p[3] and abs(p[0]-p[2])<14 and 30<p[0]<90: b[y,x]=GR[1] if p[0]<66 else GR[2]
Image.fromarray(b).save(H+'/key-back.png')
h=edge(snap(Image.open(R+'hit-2.png'),34,1)); h=put(h,HEAD,27,4)
for y in range(81,85):
    for x in range(86,97):
        if lab(h[y,x,:3])[0]>58 or (x<93 and y<84): h[y,x]=(0x1d,0x1e,0x24,255)
for x,c in((87,G[0]),(88,G[1])): h[84:87,x]=c
h[84:87,86]=INK
Image.fromarray(h).save(H+'/key-hit.png')
