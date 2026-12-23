#!/usr/bin/env python3
"""walkcast-gravecaller.py [out dir]: the Gravecaller's bell toll in every view, standing and walking (walk-cast-brief.md).
Built from his approved pixels only: the walk of each view keeps its body, hem, feet, lantern and bob; his staff, hand and
sleeve are lifted off it and drawn again raised, the lift read from the approved side toll (LIFT, frame by frame).
Side: the toll's own upper body on the walk's legs. Front: the walk's own crooks (four bell swings) with the side toll's raised
sleeve. Back: the walk's crook with its bell turned, a sleeve and fist in his own colours.
Writes tollWalk/{south-east,south,north} (16) and toll/{south,north} (10) and their eyes in eyes.json. Safe to rerun."""
import os,sys,json,math
from PIL import Image
import numpy as np
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../frames/gravecaller')
OUT=sys.argv[1] if len(sys.argv)>1 else R
def load(c,i):return np.array(Image.open(f'{R}/{c}/frame_{i:03d}.png').convert('RGBA')).astype(int)
def save(c,i,a):
  os.makedirs(f'{OUT}/{c}',exist_ok=True);Image.fromarray(a.astype('uint8'),'RGBA').save(f'{OUT}/{c}/frame_{i:03d}.png')
LIFT=[0,1,2,4,8,9,9,9,9,8]
KEY=[int(i*9/15+.5) for i in range(16)]; STEP=[i//2 for i in range(16)]
INK=(6,9,26,255)
on=lambda p:p[3]>40
dark=lambda p:max(p[:3])<48
brown=lambda p:on(p) and p[0]>p[2]*1.35 and p[0]>=p[1] and p[0]>=48
teal=lambda p:on(p) and p[1]>95 and p[2]>90 and p[0]<p[1]*.85
purple=lambda p:on(p) and p[0]>p[1]*1.15 and p[2]>p[1]*1.15
def shift(a,dx,dy):
  o=np.zeros_like(a);H,W=a.shape[:2]
  o[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=a[max(0,-dy):H+min(0,-dy),max(0,-dx):W+min(0,-dx)];return o
def over(a,b):
  m=b[...,3]>40;a[m]=b[m];return a
def seal(a,erased,ink):
  """Where lifting something off left bare cloth facing the ground, close it with the one-pixel line."""
  add=[(x,y) for x,y in erased if not on(a[y,x]) and any(on(a[y+j,x+i]) and not dark(a[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1)))]
  for x,y in add:a[y,x]=ink
  return a

# ---------------------------------------------------------------- side
SKEY=[0,0,2]+[2]+KEY[4:]   # the toll's frame 1 has a doubled staff: passed over
SO=[(-1,2),(-2,2),(-2,1),(-1,0),(1,2),(2,0),(2,0),(0,0)]   # the walk's body against the toll's, exact to the pixel
def side(w,k):
  dx,dy=SO[w];a=load('walk/south-east',w);t=load('toll/south-east',k)
  cut=42+dy
  # the walk above the belt goes, all but the lantern arm
  for y in range(cut):
    for x in range(80):
      if not (x>=47+dx and y>=37+dy):a[y,x]=0
  # his staff off the skirt: cape to its left stays, the robe closes from the right
  sx=37+dx
  for y in range(cut,80):
    c=[x for x in range(sx-3,sx+3) if brown(a[y,x])]
    if y<=45+dy:c=[x for x in c if x<=sx+1]
    if not c:continue
    l,r=min(c),max(c);r2=r+1 if dark(a[y,r+1]) else r
    cloth=[a[y,x].copy() for x in range(r+1,r+7) if on(a[y,x]) and not dark(a[y,x]) and a[y,x][2]>a[y,x][0]*1.15 or on(a[y,x]) and a[y,x][1]>a[y,x][0]*1.1 and not dark(a[y,x])]
    hem=not cloth or not any(on(a[y+j,x]) and not brown(a[y+j,x]) for j in (1,2) for x in (l-2,r2+1))
    for x in range(l,r2+1):
      a[y,x]=cloth[0] if not hem else INK if on(a[y,l-1]) and on(a[y,r2+1]) else 0
    if not hem:
      f=cloth[0].copy();f[:3]=(f[:3]*.86);a[y,l]=f
      if dark(a[y,l-1]) and on(a[y,l-2]) and not dark(a[y,l-2]) and not purple(a[y,l-2]):a[y,l-1]=a[y,l-2]
  for y in range(75,57+dy,-1):
    for x in range(sx-5,sx+6):
      if on(a[y,x]) and dark(a[y,x]) and not any(on(a[y+j,x+i]) and not dark(a[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1))):a[y,x]=0
  if w in (3,4):a[64:,24:44]=0                # the staff's own foot, under the hem
  # the toll: everything above the belt, and the staff below it
  for y in range(0,42):
    for x in range(80):
      if on(t[y,x]) and (x<=46 or y<=36):
        if 0<=y+dy<80:a[y+dy,x+dx]=t[y,x]
  for y in range(42,66):
    if k>=4 and y<=47:
      for x in range(31,40):
        if on(t[y,x]):a[y+dy,x+dx]=t[y,x]
    c=[x for x in range(30,40) if brown(t[y,x])]
    if y<=45:c=[x for x in c if x<=(39 if k==2 else 38 if k<4 else 35)]
    if not c:continue
    for x in range(min(c)-1,max(c)+2):
      if on(t[y,x]):a[y+dy,x+dx]=t[y,x]
  return a

def crumbs(a,n=5):
  """Drop loose specks (never the wisp's or the hood's: only ink and cloth)."""
  H,W=a.shape[:2];seen=set()
  for y in range(H):
    for x in range(W):
      if (x,y) in seen or not on(a[y,x]):continue
      q=[(x,y)];seen.add((x,y))
      for cx,cy in q:
        for i in(-1,0,1):
          for j in(-1,0,1):
            t=(cx+i,cy+j)
            if t not in seen and 0<=t[0]<W and 0<=t[1]<H and on(a[t[1],t[0]]):seen.add(t);q.append(t)
      if len(q)<n and not any(teal(a[j,i]) or brown(a[j,i]) for i,j in q) and y>30:
        for i,j in q:a[j,i]=0
  return a
hexc=lambda h:(int(h[:2],16),int(h[2:4],16),int(h[4:],16),255)
CLOTH={'#':hexc('06091a'),'b':hexc('3b525c'),'c':hexc('314651'),'d':hexc('293c48'),'e':hexc('23323f'),'f':hexc('1c2836'),
 'W':hexc('bfb4a0'),'w':hexc('aba290'),'v':hexc('948e87'),'g':hexc('535355'),'p':hexc('3c244b'),'q':hexc('2d1c3d'),'o':hexc('714a27'),'O':hexc('48301f')}

# ---------------------------------------------------------------- front
FHAND=[(0,0),(-1,-1),(-1,-2),(0,-2),(3,-1),(3,-1),(3,-2),(1,-2)] # hand and staff, against frame 0
FHEAD=[(0,0),(-2,-1),(-2,-2),(0,-2),(4,0),(5,-1),(5,-2),(2,-2)]
FBELL=[0,0,1,1,0,4,4,3,0,1]                                      # whose crook and bell hangs on the staff
def crook(f):
  a=shift(load('walk/south',f),-FHAND[f][0],-FHAND[f][1]);o=np.zeros_like(a)
  for y in range(0,37):
    for x in range(8,31 if y<=30 else 30):
      if on(a[y,x]) and not purple(a[y,x]):o[y,x]=a[y,x]
  return o
def front(w,k,a=None):
  """Everything in frame 0's coordinates, by the hand; shifted back at the end."""
  if not k and not w and a is None:return load('walk/south',0)
  hx,hy=FHAND[w];a=shift(load('walk/south',w) if a is None else a,-hx,-hy);L=LIFT[k];z=load('walk/south',0);er=[]
  def gone(x,y):
    if on(a[y,x]):er.append((x,y))
    a[y,x]=0
  for y in range(0,37):
    for x in range(0,31):
      if x<=29 or y<=32:gone(x,y)
    if y<=29:gone(31,y)
  for y in range(37,42):
    for x in range(25,30):gone(x,y)
    a[y,29]=INK
  if k>=4:
    for y in range(40,49):
      for x in range(20,27):gone(x,y)
  for y in range(27,45):
    for x in (29,30,31):
      p=a[y,x]
      if on(p) and (brown(p) or (max(p[:3])-min(p[:3])<26 and not dark(p))):
        if y<33:gone(x,y)
        else:a[y,x]=INK
  for y in range(42,72):
    b=[x for x in range(26,32) if brown(a[y,x])] or [28]
    for x in range(min(b),max(b)+1):
      if y<60:a[y,x]=INK if y>=58 else CLOTH['q'] if y>=46 else CLOTH['f']
      else:gone(x,y)
    if y<58:a[y,min(b)-1]=INK
    elif y>=60:gone(min(b)-1,y)
  for y in range(63,72):gone(29,y)
  if w in (5,6):
    for y in range(59,72):
      for x in range(20,30 if y<61 else 31):gone(x,y)
  for x in (27,28,29,30):gone(x,64)
  seal(a,[e for e in er if e[0]>=28 or 45<e[1]<60],INK);crumbs(a)
  # the staff, whole: crook and bell, then the shaft
  arm=np.zeros_like(a)
  for y in range(37,65):
    for x in (27,28,29):
      s=z[max(y,42),x]
      if on(s):arm[y,x]=s
  over(arm,crook(FBELL[k]))
  for y in range(37,42):
    for x in range(25,30):
      if on(z[y,x]):arm[y,x]=z[y,x]
  over(a,shift(arm,0,-L))
  # the sleeve
  if k>=4:
    t=load('toll/south-east',k);top=31 if L==9 else 32
    for y in range(top,41):
      for x in range(26,31):
        if on(t[y,x]) and not purple(t[y,x]) and not brown(t[y,x]):a[y+1,x-4]=t[y,x]
  elif L:
    for y in range(42-L,42):
      for x in (24,25,26):
        if on(z[42,x]):a[y,x]=z[42,x]
  return shift(a,hx,hy)
def front_still(j):
  """Frame 0 standing, wearing walk frame j's head (its wisp moves)."""
  a=load('walk/south',0);h=shift(load('walk/south',j),-FHEAD[j][0],-FHEAD[j][1])
  for y in range(0,33):
    for x in range(32,56):a[y,x]=h[y,x]
  return a

# ---------------------------------------------------------------- back
BO=[(0,0),(1,0),(1,-1),(-1,-1),(-3,0),(-5,-1),(-4,-1),(-3,-1)]
BHEAD=[(0,0),(1,0),(0,0),(-2,0),(-5,0),(-7,0),(-6,0),(-4,0)]
SWING=[0,0,-9,-9,0,42,38,22,0,-9]
def bell(deg):
  """Frame 0's crook with its bell swung on its hook (+ = outward, far and near)."""
  z=load('walk/north',0);o=np.zeros_like(z);b=np.zeros_like(z)
  for y in range(17,36):
    for x in range(49 if y<33 else 50,66):
      if on(z[y,x]):
        if x>=55 and y>=25:b[y,x]=z[y,x]
        elif x>=50 and y<=34:o[y,x]=z[y,x]
  if not deg:return over(o,b)
  if deg<0:                                  # swung in a little: the bell's body a pixel over, under its own hook
    r=b.copy();r[28:36,49:65]=b[28:36,50:66];return over(o,r)
  # out: the front walk's own swung bells (frames 4 and 3), turned round
  f,x0,x1,y0,y1,X,Y=(4,19,27,26,35,58,24) if deg>30 else (3,17,24,25,33,57,24)
  q=load('walk/south',f);r=np.zeros_like(z)
  for y in range(y0,y1):
    for x in range(x0,x1):
      if on(q[y,x]):r[Y+y-y0,X+x1-1-x]=q[y,x]
  e=[(x,y) for y in range(20,40) for x in range(54,70) if on(r[y,x]) and not all(on(r[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1)))]
  for x,y in e:
    if max(r[y,x][:3])<150:r[y,x]=INK          # the back view's bell wears a full dark line
  return over(o,r)
SLEEVE=[ # fist and forearm raised, from behind: rows from the fist's top, x from 49
 ' ####  ',
 '#vWw#  ',
 '#wWWg# ',
 '#gwvg# ',
 ' #gg## ',
 ' #dcd# ',
 ' #dbce#',
 ' #ebce#',
 '  #bcf#',
 '  #bcf#',
 '  #cce#',
 '  #cde#',
 '  #cdf#',
 '  #def#',
 '  #ef# ',
 '  ###  ']
def back(w,k,a=None):
  if not k and not w and a is None:return load('walk/north',0)
  dx,dy=BO[w];a=shift(load('walk/north',w) if a is None else a,-dx,-dy);L=LIFT[k];z=load('walk/north',0);er=[]
  def gone(x,y):
    if on(a[y,x]):er.append((x,y))
    a[y,x]=0
  for y in range(0,39):
    for x in range(48 if w==4 and y<=30 else 49,80):
      if y<=32 or x>=(50 if y<=34 else 53):gone(x,y)
      elif brown(a[y,x]):a[y,x]=CLOTH['p']
  for y in range(39,72):
    b=[x for x in range(50,62) if brown(a[y,x])]
    if b:
      l,r=min(b),max(b)
      for x in range(l,r+2):gone(x,y)
      if not on(a[y,l-2]) or dark(a[y,l-2]):gone(l-1,y)
      elif not dark(a[y,l-1]):er.append((l,y))
    elif y>=60:
      for x in range(52,62):
        if on(a[y,x]) and dark(a[y,x]) and not on(a[y,x-3]):gone(x,y)
  if k>=4:
    for y in range(38,49):
      for x in range(51,62):
        if not purple(a[y,x]):gone(x,y)
    for y in range(33,39):
      for x in range(50,62):
        if on(a[y,x]) and not purple(a[y,x]) and not dark(a[y,x]):a[y,x]=CLOTH['p'] if x<52 else INK
  for y in (31,32,33):
    for x in (48,49):
      if on(a[y,x]) and not purple(a[y,x]):a[y,x]=INK
  if w in (0,4):
    for y in range(58 if w==0 else 61,72):
      for x in range(52 if w==0 else 53,64):gone(x,y)
  for y in range(57,72):
    for x in range(51,64):
      if on(a[y,x]) and dark(a[y,x]) and not any(on(a[y+j,x+i]) and not dark(a[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1))):gone(x,y)
  was=a[...,3]>40
  seal(a,er,INK);crumbs(a)
  if w==0:a[58:,52:60]=0
  arm=np.zeros_like(a)
  for y in range(35,48):
    X=50+int(round((y-34)*3/14));q=z[34] if y<41 else z[50]
    for i,s in enumerate((INK,z[34,50] if y<41 else z[50,53],z[34,51] if y<41 else z[50,54],INK)):arm[y,X-1+i]=s
  for y in range(48,66):
    for x in range(52,56):
      if on(z[y,x]) and not purple(z[y,x]):arm[y,x]=z[y,x]
  over(arm,bell(SWING[k]));arm=shift(arm,0,-L)
  if k>=4:
    top=37-L
    for j,row in enumerate(SLEEVE):
      for i,c in enumerate(row):
        if c!=' ':arm[top+j,49+i]=CLOTH[c]
  elif L:
    for y in range(38-L,40-L):
      for x in range(52,55):
        if on(z[y+L,x]):arm[y,x]=z[y+L,x]
    for y in range(40-L,41):
      for x in range(51,55):
        if on(z[40,x]):arm[y,x]=z[40,x]
  st=arm[...,0]>arm[...,2]*1.35
  m=~(a[...,3]>40)|(~was&st&(arm[...,3]>40))
  for y in range(44 if k>=4 else 48,66):     # the staff stands outside his robe, inside the cape
    for x in range(52,62):
      if on(arm[y,x]) and on(a[y,x]) and not purple(a[y,x]):m[y,x]=True
  a[m]=arm[m]
  for y in range(34,62):
    for x in range(50,58):
      if not on(a[y,x]) and all(on(a[y+j,x+i]) for i,j in((1,0),(-1,0),(0,1),(0,-1))):a[y,x]=INK
  if k>=4:
    for y in range(26,36):
      for x in (48,49,50):
        if not on(a[y,x]) and on(a[y,x-1]) and on(a[y,x+1]):a[y,x]=INK
  return shift(a,dx,dy)
def back_still(j):
  a=load('walk/north',0);h=shift(load('walk/north',j),-BHEAD[j][0],-BHEAD[j][1])
  for y in range(0,31):
    for x in range(28,46):
      if teal(a[y,x]):a[y,x]=h[y,x] if on(h[y,x]) else 0
      elif teal(h[y,x]) and not on(a[y,x]):a[y,x]=h[y,x]
  return a

STILL=[0,1,2,3,7,0,1,2,3,7]
if __name__=='__main__':
  for i in range(16):
    save('tollWalk/south-east',i,side(STEP[i],SKEY[i]));save('tollWalk/south',i,front(STEP[i],KEY[i]));save('tollWalk/north',i,back(STEP[i],KEY[i]))
  for k in range(10):
    save('toll/south',k,front(0,k,front_still(STILL[k])));save('toll/north',k,back(0,k,back_still(STILL[k])))
  e=json.load(open(f'{R}/eyes.json'));mv=lambda p,d:[[x+d[0],y+d[1]] for x,y in p]
  e['toll/south']=[mv(e['walk/south'][j],(-FHEAD[j][0],-FHEAD[j][1])) for j in STILL]
  e['tollWalk/south-east']=[mv(e['toll/south-east'][SKEY[i]],SO[STEP[i]]) for i in range(16)]
  e['tollWalk/south']=[e['walk/south'][STEP[i]] for i in range(16)]
  open(f'{OUT}/eyes.json','w').write(json.dumps(e)+('\n' if open(f'{R}/eyes.json').read().endswith('\n') else ''))
