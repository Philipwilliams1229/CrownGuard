# pair.py out=<prefix> z=4 slow=2 A=<tag>:<clip> B=<tag>:<clip> [C=...]  -> <prefix>_loop.webp (side by side, synced by time, labels none)
import sys, json, math
from PIL import Image
R="/home/user/CrownGuard/.shots/"
kw=dict(a.split("=",1) for a in sys.argv[1:])
Z=int(kw.get("z",4)); slow=float(kw.get("slow",2))
cols=[]
for k in ["A","B","C","D"]:
  if k not in kw: continue
  tag,clip=kw[k].split(":",1)
  m=json.load(open(f"{R}hs_{tag}_meta.json"))["clips"][clip]
  s=Image.open(f"{R}hs_{tag}_{clip}.png").convert("RGBA")
  fr=[s.crop((i*m["w"],0,(i+1)*m["w"],m["h"])) for i in range(m["n"])]
  # trim each column to the union bbox of its frames
  bb=None
  for f in fr:
    b=f.getbbox()
    if b: bb=b if bb is None else (min(bb[0],b[0]),min(bb[1],b[1]),max(bb[2],b[2]),max(bb[3],b[3]))
  fr=[f.crop((bb[0],bb[1],bb[2],m["h"])) for f in fr]   # keep the bottom (ground) row
  cols.append(dict(fr=fr,ms=m["ms"],n=m["n"]))
H=max(c["fr"][0].height for c in cols); pad=6
W=sum(c["fr"][0].width for c in cols)+pad*(len(cols)+1)
G=(0x82,0xb2,0x56,255)
dur=max(c["ms"] for c in cols)
if any(dur % c["ms"] for c in cols):
  l=1
  for c in cols: l=l*c["ms"]//math.gcd(l,c["ms"])
  dur=min(l, 4*dur)
step=40
frames=[]
for t in range(0,dur,step):
  big=Image.new("RGBA",(W*Z, (H+2)*Z + H+6),G)
  small=Image.new("RGBA",(W,H+2),G)
  x=pad
  for c in cols:
    f=c["fr"][int((t % c["ms"])/c["ms"]*c["n"]) % c["n"]]
    y=H+1-f.height
    small.alpha_composite(f,(x,y))
    x+=f.width+pad
  big.paste(small.resize((W*Z,(H+2)*Z),Image.NEAREST),(0,0))
  big.alpha_composite(small,(0,(H+2)*Z+2))
  frames.append(big)
d=round(step*slow)
frames[0].save(kw["out"]+"_loop.webp",save_all=True,append_images=frames[1:],duration=d,loop=0,lossless=True)
print(kw["out"], len(frames), frames[0].size)
