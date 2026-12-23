from PIL import Image,ImageDraw
import sys
P0='/home/user/CrownGuard/art/halls/pixellab-forms/'
import os
class _P(str):
    # what round 1 showed, before the owner's changes
    def __add__(s,n): q=P0+'round1/'+n; return q if os.path.exists(q) else P0+'picked/'+n
P=_P('')
def grid(files,box,z,out,cols):
    x0,y0,x1,y1=box; w,h=(x1-x0)*z+26,(y1-y0)*z+16; S=Image.new('RGB',(w*cols,h*-(-len(files)//cols)),(130,178,86)); d=ImageDraw.Draw(S)
    for i,f in enumerate(files):
        im=(Image.open(f if '/' in f else P+(f+'.png'))).convert('RGBA').crop(box).resize(((x1-x0)*z,(y1-y0)*z),0); ox,oy=(i%cols)*w+24,(i//cols)*h+14; S.paste(im,(ox,oy),im)
        for y in range(y0 - y0%5 +5,y1,5): d.line((ox-6,oy+(y-y0)*z,ox,oy+(y-y0)*z),(0,0,0)); (y%10==0) and d.text((ox-24,oy+(y-y0)*z-5),str(y),(0,0,0))
        for x in range(x0-x0%10+10,x1,10): d.line((ox+(x-x0)*z,oy-5,ox+(x-x0)*z,oy),(0,0,0)); d.text((ox+(x-x0)*z-6,oy-15),str(x),(0,0,0))
    S.save(out)
if __name__=='__main__':
    grid(['knight_1','knight_2','knight_3','knight_a','knight_aa','knight_ab','knight_b','knight_ba','knight_bb'],(16,95,100,146),7,'r2/walls.png',3)
    grid(['wizard_aa','wizard_b','wizard_bb'],(20,14,94,92),8,'r2/crowns.png',3)
