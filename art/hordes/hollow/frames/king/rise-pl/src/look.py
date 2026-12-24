"""look.py out z file...   pictures side by side on grey"""
import sys;from PIL import Image
im=[Image.open(f).convert('RGBA') for f in sys.argv[3:]];z=int(sys.argv[2])
a=Image.new('RGBA',(sum(i.width for i in im),max(i.height for i in im)),(120,120,110,255));x=0
for i in im:a.alpha_composite(i,(x,0));x+=i.width
b=a.resize((a.width*z,a.height*z),0);b.save(sys.argv[1])
