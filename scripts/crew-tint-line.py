# tint.py <srctag> <dsttag> [line=#050824]: redraw the new style's navy line as the old style's tinted line
# (pix.js rule: the line pixel takes the dark of the part it borders, mixed 45% with the ink #241a26;
#  on the sunward edge, upper left, a lighter "lit" line), frame by frame, every clip.
import sys, json, colorsys
from PIL import Image
R="/home/user/CrownGuard/.shots/"
src,dst=sys.argv[1:3]; kw=dict(a.split("=") for a in sys.argv[3:])
LINE=tuple(int(kw.get("line","#050824")[i:i+2],16) for i in (1,3,5))
INK=(0x24,0x1a,0x26)
def srgb2lin(c):
  c=c/255; return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def lin2srgb(c):
  c=max(0,min(1,c)); return round(255*(12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055))
def rgb2lab(p):
  r,g,b=[srgb2lin(x) for x in p]
  X=(0.4124*r+0.3576*g+0.1805*b)/0.95047; Y=0.2126*r+0.7152*g+0.0722*b; Z=(0.0193*r+0.1192*g+0.9505*b)/1.08883
  f=lambda t: t**(1/3) if t>0.008856 else 7.787*t+16/116
  fx,fy,fz=f(X),f(Y),f(Z); return ((116*fy-16)/100, 500*(fx-fy)/100, 200*(fy-fz)/100)
def lab2rgb(L,a,b):
  L*=100;a*=100;b*=100; fy=(L+16)/116; fx=fy+a/500; fz=fy-b/200
  g=lambda t: t**3 if t**3>0.008856 else (t-16/116)/7.787
  X,Y,Z=g(fx)*0.95047,g(fy),g(fz)*1.08883
  r=3.2406*X-1.5372*Y-0.4986*Z; gg=-0.9689*X+1.8758*Y+0.0415*Z; bb=0.0557*X-0.2040*Y+1.0570*Z
  return (lin2srgb(r),lin2srgb(gg),lin2srgb(bb))
cl=lambda v,a,b: max(a,min(b,v))
mix=lambda a,b,t: tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))
cache={}
def lines(p):
  if p in cache: return cache[p]
  L,a,b=rgb2lab(p)
  mode=kw.get("mode","plum")
  if mode=="plum":
    dark=lab2rgb(cl(L*0.5-0.02,0.17,0.4),a*0.75,b*0.75); lit=lab2rgb(cl(L*0.62,0.22,0.5),a*0.85,b*0.85)
    cache[p]=(mix(dark,INK,0.45),mix(lit,INK,0.25)); return cache[p]
  dk=float(kw.get("dk",0.42)); ck=float(kw.get("ck",0.6)); rk=float(kw.get("rk",ck))
  if mode=="cool":   # no red cast: the red-green axis cut hard where it leans red
    ar=a*(rk if a>0 else ck); cache[p]=(lab2rgb(cl(L*dk,0.08,0.28),ar,b*ck), lab2rgb(cl(L*(dk+0.14),0.14,0.4),ar*1.15,b*(ck+0.1))); return cache[p]
  # hue-true: the part's own hue, darker, less colourful; no plum ink
  cache[p]=(lab2rgb(cl(L*dk,0.08,0.3),a*ck,b*ck), lab2rgb(cl(L*(dk+0.14),0.14,0.42),a*(ck+0.1),b*(ck+0.1))); return cache[p]
meta=json.load(open(f"{R}hs_{src}_meta.json"))
for clip,m in meta["clips"].items():
  s=Image.open(f"{R}hs_{src}_{clip}.png").convert("RGBA"); W,H=s.size; px=s.load()
  isline=lambda x,y: 0<=x<W and 0<=y<H and px[x,y][3]>0 and px[x,y][:3]==LINE
  isfill=lambda x,y: 0<=x<W and 0<=y<H and px[x,y][3]>0 and px[x,y][:3]!=LINE
  out=s.copy(); po=out.load()
  for y in range(H):
    for x in range(W):
      if not isline(x,y): continue
      fw=m["w"]; fx0=(x//fw)*fw; inside=lambda xx: fx0<=xx<fx0+fw
      Rn=(x+1,y) if inside(x+1) and isfill(x+1,y) else None; Bn=(x,y+1) if isfill(x,y+1) else None
      Ln=(x-1,y) if inside(x-1) and isfill(x-1,y) else None; Tn=(x,y-1) if isfill(x,y-1) else None
      sun=Rn or Bn; own=sun or Ln or Tn
      if own is None:   # a line two pixels thick: the nearest fill within 2
        best=None
        for dy in range(-2,3):
          for dx in range(-2,3):
            if inside(x+dx) and isfill(x+dx,y+dy) and (best is None or abs(dx)+abs(dy)<best[0]): best=(abs(dx)+abs(dy),(x+dx,y+dy))
        if best is None: po[x,y]=INK+(255,); continue
        own=best[1]; litside=False
      else:
        # lit: the line is on the sunward (upper-left) outer edge: its owner is right/below, and nothing above or to the left
        litside = sun is not None and not isfill(x,y-1) and not isline(x,y-1) and not (inside(x-1) and (isfill(x-1,y) or isline(x-1,y)))
      d,l=lines(px[own][:3]); po[x,y]=(l if litside else d)+(255,)
  out.save(f"{R}hs_{dst}_{clip}.png")
json.dump({**meta,"tag":dst},open(f"{R}hs_{dst}_meta.json","w"))
print("ok",dst,len(meta["clips"]))
