# hobgoblin attack: remove the painted dirt clump at the pole foot. 6-8 keep the largest piece; 3-5 clear rows >=100 and the mound beside/under the pole. Reads frames/hobgoblin/orig/.
import os,sys
import numpy as np
from PIL import Image
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0,H+'/scripts')
from cc import label
src=H+'/frames/hobgoblin/orig/attack/south-east/'; dst=H+'/frames/hobgoblin/attack/south-east/'
FOOT=100
# (x from which dirt beside the pole is cleared at y>=84, x from which rows >=95 are cleared)
CUT={3:(83,77),4:(85,77),5:(83,77)}
for i in (3,4,5,6,7,8):
    a=np.array(Image.open(src+f'frame_{i:03d}.png').convert('RGBA'))
    if i>=6:
        lab,n=label(a[:,:,3]>0); sizes=[(lab==k).sum() for k in range(1,n+1)]
        a[lab!=1+int(np.argmax(sizes))]=0
    else:
        cx,cy=CUT[i]
        a[FOOT:,:]=0; a[84:,cx:]=0; a[93 if i>3 else 95:,cy:]=0
    Image.fromarray(a,'RGBA').save(dst+f'frame_{i:03d}.png')
