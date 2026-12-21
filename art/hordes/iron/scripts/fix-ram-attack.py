# ramatk.py rolldir outdir : the battering stroke built from the roll frames (wheel turn + crystal pulse) shifted rigidly
import sys, os
from PIL import Image
rd,od=sys.argv[1],sys.argv[2]; os.makedirs(od,exist_ok=True)
DX=[0,-3,-7,-10,-12,-12,-5,4,10,8,5,2]
DY=[0,0,0,0,0,0,0,0,-1,0,0,0]
w=0; prev=0; seq=[]
for i,dx in enumerate(DX):
    step=dx-prev; prev=dx
    w=(w+(0 if step==0 else (1 if step>0 else -1)*(2 if abs(step)>6 else 1)))%8; seq.append(w)
for i,(dx,dy,k) in enumerate(zip(DX,DY,seq)):
    src=Image.open(f"{rd}/frame_{k:03d}.png").convert('RGBA'); o=Image.new('RGBA',src.size); o.paste(src,(dx,dy))
    o.save(f"{od}/frame_{i:03d}.png")
print(seq)
