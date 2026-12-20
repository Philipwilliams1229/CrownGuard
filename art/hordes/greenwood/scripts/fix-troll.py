# troll attack: pad 16 px on the right; frames 5,6 get frame 7's club head stamped on the shaft. Reads frames/troll/orig/.
import sys,glob,os
from PIL import Image
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=H+'/frames/troll/orig/attack/south-east/'; dst=H+'/frames/troll/attack/south-east/'
PAD=16; C0=74; JOIN=91; DY=int(sys.argv[1]) if len(sys.argv)>1 else 3
f7=Image.open(src+'frame_007.png').convert('RGBA')
for p in sorted(glob.glob(src+'*.png')):
    im=Image.open(p).convert('RGBA'); out=Image.new('RGBA',(im.width+PAD,im.height),(0,0,0,0)); out.paste(im,(0,0))
    n=int(p[-7:-4])
    if n in (5,6):
        for x in range(JOIN,out.width):
            for y in range(45,80): out.putpixel((x,y),(0,0,0,0))
        for k in range(C0,86):
            for y in range(40,80):
                px=f7.getpixel((k,y))
                if px[3] and 45<=y<=70 and y-DY>=0:
                    out.putpixel((JOIN+k-C0,y+DY),px)
    out.save(dst+os.path.basename(p))
