from picks import *
from PIL import ImageDraw, ImageFont
F=ImageFont.truetype('/home/user/CrownGuard/public/fonts/Jersey15.woff2',34)
N=dict(archer='Archer hall',knight='Knight Garrison A',wizard='Wizard Spire A',spiker='Bladewheel A',catapult='Catapult B',support='Warden Mage B',trapsmith='Trapsmith B',goldworks='Gold Works A',riverwatch='River Watch B',falconry='Falconry B',assassin="Assassin's Covert A",gunpowder='Powder Works A',sunforge='Sunforge A',band="King's Band B",x='Skiff A, Alchemist B')
Z=2; W,H=164,196
S=Image.new('RGBA',(W*Z*5,H*Z*3)); d=ImageDraw.Draw(S)
for i,h in enumerate(ORDER+['x']):
    if h=='archer': im=scene(ARCH,[],M)
    elif h=='x': im=turf(W,H); stand(im,g(M['skiff']),58,H-20); stand(im,g(M['alchemist']),128,H-20)
    else: im=scene(g(T[h]),C[h],M)
    x,y=(i%5)*W*Z,(i//5)*H*Z; S.alpha_composite(im.resize((W*Z,H*Z),0),(x,y)); t=N[h]; w=d.textlength(t,font=F)
    d.rectangle((x+W-w/2-8,y+6,x+W+w/2+8,y+42),fill=(43,33,24,255)); d.text((x+W,y+24),t,font=F,fill=(255,244,214,255),anchor='mm')
S.convert('RGB').save('picks_sheet.png')
