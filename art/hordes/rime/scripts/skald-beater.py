"""Skald attack: stamp a 3x3 cream knob with a dark rim (5x5 without corners) on the beater tip so the club reads. Tips by hand per frame."""
import sys
from PIL import Image
TIPS={1:(19,21),2:(14,23),3:(25,19),5:(61,51),6:(58,52),7:(19,47)}
CREAM=(226,208,168,255); RIM=(22,16,30,255)
d=sys.argv[1]
for k,(tx,ty) in TIPS.items():
    f=f'{d}/frame_{k:03d}.png'; im=Image.open(f).convert('RGBA'); p=im.load()
    for j in range(-2,3):
        for i in range(-2,3):
            if abs(i)==2 and abs(j)==2: continue
            p[tx+i,ty+j]=CREAM if abs(i)<=1 and abs(j)<=1 else RIM
    im.save(f)
