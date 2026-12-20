# necro attack: remove the painted green slash arc (frames 3-5) and stray lime specks (5-8): green pixels > 8 px from the staff skull's box. Reads frames/necro/orig/.
import glob,os
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=H+'/frames/necro/orig/attack/south-east/'; dst=H+'/frames/necro/attack/south-east/'
SKULL={3:(73,27,78,35),4:(70,76,77,81),5:(70,76,77,81),6:(72,72,79,77),7:(77,57,84,62),8:(69,23,73,31)}
R=8
RR={3:5}
import sys;sys.path.insert(0,H+'/scripts')
from cc import label
for i,(x0,y0,x1,y1) in SKULL.items():
    a=np.array(Image.open(src+f'frame_{i:03d}.png').convert('RGBA')).astype(int)
    g=(a[:,:,3]>0)&(a[:,:,1]>a[:,:,0]+25)&(a[:,:,1]>a[:,:,2]+35)&(a[:,:,1]>=90)
    g|=(a[:,:,3]>0)&(a[:,:,1]>=a[:,:,0]-8)&(a[:,:,1]>a[:,:,2]+70)&(a[:,:,1]>180)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    dx=np.maximum(np.maximum(x0-xx,xx-x1),0); dy=np.maximum(np.maximum(y0-yy,yy-y1),0)
    far=g&(np.hypot(dx,dy)>RR.get(i,R))
    a[far]=0
    lab,n=label(a[:,:,3]>0)
    for k in range(1,n+1):
        if (lab==k).sum()<12: a[lab==k]=0
    print(i,'removed',int(far.sum()))
    Image.fromarray(a.astype(np.uint8),'RGBA').save(dst+f'frame_{i:03d}.png')
