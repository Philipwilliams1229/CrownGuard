"""raw/burst-peak.png (PixelLab's flames) set back on the thin forked cracks of spell.py that it was drawn over -> burst-key.png, burst-cracks.png"""
from clean import *
from spell import Cracks,ground_fire
F='otuv';FL=lab([C[k] for k in F])
CR=Cracks(at=(14,48),reach=108,seed=7,main=((3,1.0),(38,.62),(-34,.5),(14,.3)))
crk=ground_fire(CR,2,1,0,1,split=48)[0]
if __name__=='__main__':
    a=np.array(Image.open(H/'raw/burst-peak.png').convert('RGBA'));g=dict(crk)
    for x0,x1,y1 in((23,37,47),(38,49,49),(50,63,51),(72,83,51),(85,93,51),(97,104,50),(105,110,50)):
        for x in range(x0,x1+1):
            for y in range(12,y1+1):
                r=a[y,x]
                if r[3]>127 and int(r[1])>70:g[x,y]=F[int(((FL-lab(r[:3]))**2).sum(-1).argmin())]
    img(g,128,68).save(H/'burst-key.png');img(crk,128,68).save(H/'burst-cracks.png')
