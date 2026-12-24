import sys
from PIL import Image
r3=Image.open(sys.argv[1]).convert('RGBA'); t2=Image.open(sys.argv[2]).convert('RGBA')
dx,dy=int(sys.argv[3]),int(sys.argv[4]); out=sys.argv[5]
im=r3.copy(); T=(0,0,0,0)
for y in range(26,56):
  for x in range(55,80):
    if (x>=61) or (y<=37): im.putpixel((x,y),T)
for y in range(30,58):
  for x in range(54,80):
    p=t2.getpixel((x,y))
    if p[3]>0:
      X,Y=x+dx,y+dy
      if 0<=X<80 and 0<=Y<80: im.putpixel((X,Y),p)
im.save(out)
