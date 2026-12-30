"""Hand clean-up of the picks: a one-pixel bowstring tip to tip (PixelLab would not draw one: picks1.py), the hatless heads' top line, a loose pixel.
Writes ../picks/<name>.png, the ten finished stills."""
from PIL import Image
import shutil
S='../picks/src/'; O='../picks/'
STR=(224,219,200,255); INK=(6,5,5,255)
im=Image.open('tries/H1_levybow/6.png').convert('RGBA'); q=im.load()
for y in range(11,47): q[33 if y<29 else 32,y]=STR
im.save(O+'levybow.png')
im=Image.open('tries/B_wallbow/0.png').convert('RGBA'); q=im.load()
for y in (28,29,30): q[31,y]=(62,52,47,255)
for y in (27,31): q[31,y]=(6,6,6,255)
for y in range(32,36): q[31,y]=(0,0,0,0)
for y in range(11,47): q[32,y]=STR
im.save(O+'wallbow.png')
for k,o in (('hair_2','court'),('bald_1','court_bald')):
    im=Image.open(S+f'courtP_{k}.png').convert('RGBA'); q=im.load(); q[31,13]=(0,0,0,0)
    a=im.getchannel('A').load()
    for x in range(12,30):
        for y in range(8,20):
            if a[x,y] and (a[x,y-1]==0 or (y<17 and (a[x-1,y]==0 or a[x+1,y]==0))): q[x,y]=INK
    im.save(O+o+'.png')
shutil.copy(S+'wallcross.png',O); shutil.copy(S+'archmage.png',O)
for n,p in dict(guard='K1_guard/8',plateguard='K1_plateguard/13',farmer='H1_farmer/6',yeoman='H1_yeoman/6',levyknight='H1_levyknight/6').items(): shutil.copy(f'tries/{p}.png',O+n+'.png')
