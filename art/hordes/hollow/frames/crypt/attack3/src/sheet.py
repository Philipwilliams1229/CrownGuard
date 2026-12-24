import sys
from PIL import Image,ImageDraw
# sheet.py out zoom cols files...
out,z,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[Image.open(f).convert('RGBA') for f in fs]
bb=None
for i in ims:
    b=i.getbbox(); bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
w,h=bb[2]-bb[0]+4,bb[3]-bb[1]+4;r=-(-len(ims)//c)
S=Image.new('RGBA',(w*z*c,h*z*r),(120,140,90,255))
for k,i in enumerate(ims):
    q=i.crop((bb[0]-2,bb[1]-2,bb[2]+2,bb[3]+2)).resize((w*z,h*z),0)
    S.alpha_composite(q,((k%c)*w*z,(k//c)*h*z)); ImageDraw.Draw(S).text(((k%c)*w*z+3,(k//c)*h*z+3),str(k),fill='white')
S.convert('RGB').save(out);print(ims[0].size,bb,S.size)
