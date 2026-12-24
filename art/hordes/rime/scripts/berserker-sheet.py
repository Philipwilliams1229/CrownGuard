# berserker-sheet.py <out.png> <zoom> <per row> <dir>: one clip wrapped over rows, cropped to what is drawn, frame numbers in order.
import sys, glob
from PIL import Image
out,z,n,d=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
F=[Image.open(f).convert('RGBA') for f in sorted(glob.glob(d+'/frame_*.png'))]
B=[f.getbbox() for f in F]; b=(min(x[0] for x in B)-2,min(x[1] for x in B)-2,max(x[2] for x in B)+2,max(x[3] for x in B)+2)
w,h=b[2]-b[0],b[3]-b[1]; o=Image.new('RGBA',(w*n,h*-(-len(F)//n)),(130,178,86,255))
for i,f in enumerate(F): o.alpha_composite(f.crop(b),(i%n*w,i//n*h))
o.resize((o.width*z,o.height*z),0).save(out); print(o.size,b)
