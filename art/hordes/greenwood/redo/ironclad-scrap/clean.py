"""The picked still (r2-2 redrawn at 74 px by PixelLab's resize, `still-raw.png`) cleaned: amber eyes, stray red dots on the shield's edge. -> frames/armored-scrap/still/south-east.png"""
from pathlib import Path; from PIL import Image
D=Path(__file__).resolve().parent; im=Image.open(D/'still-raw.png').convert('RGBA')
for p in ((58,23),(59,23),(63,23)): im.putpixel(p,(240,180,40,255))
for y in range(50,64):
    for x in range(76,90):
        r,g,b,a=im.getpixel((x,y))
        if a and r>40 and r>1.8*g: im.putpixel((x,y),(15,16,30,255)); print('red dot',x,y)
im.save(D.parents[1]/'frames/armored-scrap/still/south-east.png')
