"""strings.py: the rangers' bowstrings by hand (PixelLab never draws one), tip to tip, the wrist left in front. Run in round1/. -> tries/strung/"""
from PIL import Image
import os
os.makedirs('tries/strung',exist_ok=True)
for n,f,a,b,arm in (('archer_1','R1_archer/7',11,46,(27,32)),('archer_2','S2_archer/0',14,46,(29,34))):
    im=Image.open(f'tries/{f}.png').convert('RGBA'); q=im.load()
    for y in range(a,b):
        if not arm[0]<=y<arm[1]: q[32,y]=(224,219,200,255)
    im.save(f'tries/strung/{n}.png')
