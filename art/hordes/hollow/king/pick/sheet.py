import sys;from PIL import Image
out,*fs=sys.argv[1:];I=[]
for f in fs:
    i=Image.open(f).convert('RGBA');I.append(i.crop(i.getbbox()))
W=sum(i.width+8 for i in I)+8;H=max(i.height for i in I)+8
g=Image.new('RGBA',(W,H),(127,174,85,255));x=8
for i in I:g.alpha_composite(i,(x,H-4-i.height));x+=i.width+8
s=Image.new('RGBA',(W*4,H*6+16),(40,44,56,255));s.paste(g.resize((W*4,H*4),0),(0,0));s.paste(g.resize((W*2,H*2),0),(0,H*4+8));s.paste(g,(W*2+8,H*5+8));s.save(out);print(s.size)
