# Cut the mace out of the still and spin it in 8 steps (rotsprite-ish: 8x nearest, rotate, mode-downsample)
from PIL import Image
from collections import Counter
import sys
im=Image.open('still192.png').convert('RGBA'); px=im.load()
m=Image.new('RGBA',(32,40),(0,0,0,0)); mp=m.load()
for y in range(136,175):
  for x in range(73,94):
    if px[x,y][3]<128: continue
    if y<151 and not (81<=x<=86): continue
    p=px[x,y]
    if max(p[:3])-min(p[:3])>=16 and not p[2]>p[0]+12: continue
    if p[0]>100 and p[1]<60: continue
    if y>=151 and (x-82.5)**2+(y-158.5)**2>10.5**2: continue
    if y>=151 and p[2]<=p[0]+12 and p[0]<72: continue
    mp[x-62,y-136]=px[x,y]
# drop the gauntlet's dark block at the top of the haft, specks, then a navy outline round it all
for y in range(0,5):
  for x in range(32):
    p=mp[x,y]
    if p[3] and p[0]<72: mp[x,y]=(0,0,0,0)
N=(16,23,53,255)
def nb(x,y): return [(x+a,y+b) for a,b in ((1,0),(-1,0),(0,1),(0,-1)) if 0<=x+a<32 and 0<=y+b<40]
for y in range(40):
  for x in range(32):
    if mp[x,y][3] and not any(mp[q][3] for q in nb(x,y)): mp[x,y]=(0,0,0,0)
add=[(x,y) for y in range(40) for x in range(32) if not mp[x,y][3] and any(mp[q][3] and mp[q][:3]!=N[:3] for q in nb(x,y))]
for q in add: mp[q]=N
m.save('mace_raw.png'); print(m.getbbox())
b=m.getbbox(); hc=(82.5-62-b[0], 158.5-136-b[1]); m=m.crop(b)
# centre of spin = middle of the mace
S=48; out=[]
Z=8
big=m.resize((m.width*Z,m.height*Z),Image.NEAREST)
cv=Image.new('RGBA',(S*Z,S*Z),(0,0,0,0)); cv.alpha_composite(big,(int(S*Z/2-hc[0]*Z),int(S*Z/2-hc[1]*Z)))
for i in range(8):
  r=cv.rotate(-45*i,resample=Image.NEAREST)  # clockwise spin (thrown to the right, head over)
  rp=r.load(); o=Image.new('RGBA',(S,S),(0,0,0,0)); op=o.load()
  for y in range(S):
    for x in range(S):
      c=Counter(rp[x*Z+dx,y*Z+dy] for dx in range(1,Z,2) for dy in range(1,Z,2))
      col,n=c.most_common(1)[0]
      if col[3]<128:
        # keep a pixel if at least 7 of 16 samples are opaque
        op_=[k for k in c.elements() if k[3]>=128]
        if len(op_)>=7: col=Counter(op_).most_common(1)[0][0]
        else: continue
      op[x,y]=col
  o.save(f'/home/user/CrownGuard/art/hordes/iron/frames/marshal/mace-spin/frame_{i:03d}.png')
print(m.size)
