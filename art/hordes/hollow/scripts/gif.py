#!/usr/bin/env python3
"""gif.py <out.gif> <ms per frame> <dir> [zoom]: a looping GIF of a clip's frames on grass, nearest-neighbour zoom (default 4)."""
import sys,glob
from PIL import Image
out,ms,d=sys.argv[1],int(sys.argv[2]),sys.argv[3]; z=int(sys.argv[4]) if len(sys.argv)>4 else 4
fr=[Image.open(f).convert('RGBA') for f in sorted(glob.glob(d+'/frame_*.png'))]
o=[]
for f in fr:
    bg=Image.new('RGBA',f.size,(130,178,86,255)); bg.alpha_composite(f); o.append(bg.resize((f.width*z,f.height*z),Image.NEAREST).convert('P',palette=Image.ADAPTIVE))
o[0].save(out,save_all=True,append_images=o[1:],duration=ms,loop=0,disposal=1); print(out,len(o))
