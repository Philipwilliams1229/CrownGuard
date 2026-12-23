"""r2-eyes.py <sheet dir>: frames/{wraith,wight}/eyes.json from the teal eye pixels, plus 8x check sheets."""
import sys
import json,glob,shutil,os
from PIL import Image,ImageDraw
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../frames/")
teal=lambda p:p[3] and p[1]-p[0]>90 and p[2]-p[0]>50
for foe in("wraith","wight"):
    E={};tiles=[]
    for c in("walk/south-east","walk/south","attack/south-east"):
        E[c]=[]
        for f in sorted(glob.glob(F+foe+"/"+c+"/*.png")):
            im=Image.open(f).convert("RGBA");P=im.load();b=im.getbbox()
            top=b[1]
            if foe=="wight" and c[0]=="a":top=16
            pts=[[x,y] for y in range(top,top+(16 if foe=="wraith" else 18)) for x in range(im.width) if teal(P[x,y]) and P[x,y][1]>(120 if foe=="wraith" else 170)]
            E[c].append(pts);print(foe,c,f[-7:-4],pts)
            cx,cy=pts[0] if pts else (24,20)
            cr=im.crop((cx-10,cy-8,cx+10,cy+10)).resize((160,144),0);bg=Image.new("RGBA",cr.size,(130,178,86,255));bg.alpha_composite(cr);d=ImageDraw.Draw(bg)
            for x,y in pts:d.rectangle([(x-cx+10)*8,(y-cy+8)*8,(x-cx+10)*8+7,(y-cy+8)*8+7],outline=(255,0,0))
            tiles.append((c,bg))
    json.dump(E,open(F+foe+"/eyes.json","w"),separators=(",",":"))
    o=Image.new("RGB",(164*12,148*3))
    for r,c in enumerate(E):
        for i,t in enumerate([t for k,t in tiles if k==c]):o.paste(t,(i*164,r*148))
    o.save(sys.argv[1]+f"/eyes-{foe}.png")
