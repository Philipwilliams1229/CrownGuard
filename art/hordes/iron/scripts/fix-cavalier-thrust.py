# fix-cavalier-thrust.py <rawdir> <fixdir>: copy the attack frames; frame 5's lance end (smeared pennon, tip cut at the canvas edge)
# is replaced by frame 6's (same lance row) in the box x 104-144, y 18-42.
import sys, os, glob, shutil
from PIL import Image
a,b=sys.argv[1],sys.argv[2]; os.makedirs(b,exist_ok=True)
for f in glob.glob(a+'/frame_*.png'): shutil.copy(f,b)
f5=Image.open(b+'/frame_005.png').convert('RGBA'); f6=Image.open(b+'/frame_006.png').convert('RGBA')
box=(104,18,144,42); f5.paste(Image.new('RGBA',(40,24)),box[:2]); f5.paste(f6.crop(box),box[:2]); f5.save(b+'/frame_005.png')
