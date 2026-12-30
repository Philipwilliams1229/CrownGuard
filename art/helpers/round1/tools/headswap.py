"""headswap.py: squire 2's head (as PixelLab drew it) on squire 1's armour (owner, 2026-12-30: "This armor with squire 2s head."). Run in round1/."""
from PIL import Image
import sys,os
a=Image.open('tries/small/R1_squire_10.png').convert('RGBA'); b=Image.open('tries/R2_squire/12.png').convert('RGBA')
def make(dx,dy):
    o=a.copy(); p=o.load(); q=b.load()
    for y in range(16):                      # his own head goes, the mail collar stays
        for x in range(o.width):
            if y<15 or not (18<=x<=33): p[x,y]=(0,0,0,0)
    for y in range(4,19):                    # rows 4-16: feather, helm, face; 17-18: the beard's end
        for x in range(b.width):
            if q[x,y][3]<128: continue
            if y>=15 and q[x,y][0]>200 and q[x,y][1]>185 or y>=17 and not (25<=x<=32): continue   # not his cream shirt
            X,Y=x+dx,y+dy
            if 0<=X<o.width and 0<=Y<o.height: p[X,Y]=q[x,y]
    return o
if __name__=='__main__':
    os.makedirs('tries/joined',exist_ok=True); make(-3,-2).save('tries/joined/squire_3.png')
