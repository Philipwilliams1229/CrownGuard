import sys
from PIL import Image,ImageDraw
# grid.py out zoom x0 y0 x1 y1 files : crops with rulers
z=int(sys.argv[2]);b=tuple(map(int,sys.argv[3:7]));fs=sys.argv[7:];w,h=(b[2]-b[0])*z,(b[3]-b[1])*z
S=Image.new('RGB',(w*len(fs),h),(120,140,90));d=ImageDraw.Draw(S)
for k,f in enumerate(fs):
    i=Image.open(f).convert('RGBA').crop(b).resize((w,h),0);S.paste(i,(k*w,0),i)
    for v in range((b[0]+9)//10*10,b[2],10):d.line([(k*w+(v-b[0])*z,0),(k*w+(v-b[0])*z,h)],fill=(150,170,120));d.text((k*w+(v-b[0])*z+1,0),str(v),fill='yellow')
    for v in range((b[1]+9)//10*10,b[3],10):d.line([(k*w,(v-b[1])*z),(k*w+w,(v-b[1])*z)],fill=(150,170,120));d.text((k*w,(v-b[1])*z),str(v),fill='yellow')
S.save(sys.argv[1]);print(S.size)
