# horse-army.py <rawdir> <outdir>: army.py on every frame of the riderless horse, then the brown leather saddle (raw hue 0.02-0.12,
# value < 0.62) put back, so only the caparison and the brass take the army's red and gold.
import sys, os, glob, subprocess, colorsys
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__)); a,b=sys.argv[1],sys.argv[2]; os.makedirs(b,exist_ok=True)
for f in sorted(glob.glob(a+'/frame_*.png')):
    o=os.path.join(b,os.path.basename(f)); subprocess.run(['python3',H+'/army.py',f,o],check=True,capture_output=True)
    r=Image.open(f).convert('RGBA'); im=Image.open(o).convert('RGBA'); pr=r.load(); po=im.load(); n=0
    for y in range(im.height):
        for x in range(im.width):
            c=pr[x,y]
            if c[3] and c!=po[x,y]:
                h,s,v=colorsys.rgb_to_hsv(*[t/255 for t in c[:3]])
                if 0.02<h<0.12 and v<0.62: po[x,y]=c; n+=1
    im.save(o); print(os.path.basename(o),'saddle px kept',n)
