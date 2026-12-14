# python3 mkpics.py <tag> <clip> <outprefix> [frames=a-b] [z=6]  -> <out>_strip.png (frames side by side, grass) and <out>_loop.gif
import sys, json
from PIL import Image
R="/home/user/CrownGuard/.shots/"
tag, clip, out = sys.argv[1:4]; kw=dict(a.split("=") for a in sys.argv[4:])
Z=int(kw.get("z",6)); meta=json.load(open(f"{R}hs_{tag}_meta.json"))["clips"][clip]
w,h,n,ms=meta["w"],meta["h"],meta["n"],meta["ms"]
s=Image.open(f"{R}hs_{tag}_{clip}.png").convert("RGBA")
fr=[s.crop((i*w,0,(i+1)*w,h)) for i in range(n)]
a,b=(map(int,kw["frames"].split("-")) if "frames" in kw else (0,n-1))
G=(0x82,0xb2,0x56,255)
def cell(f,z):
  bg=Image.new("RGBA",(w,h),G); bg.alpha_composite(f); return bg.resize((w*z,h*z),Image.NEAREST)
sel=fr[a:b+1]; gap=2*Z
st=Image.new("RGBA",(len(sel)*(w*Z+gap)-gap,h*Z),(0x2e,0x2e,0x30,255))
for i,f in enumerate(sel): st.paste(cell(f,Z),(i*(w*Z+gap),0))
st.save(out+"_strip.png")
L=[cell(f,Z) for f in fr]
L[0].save(out+"_loop.webp",save_all=True,append_images=L[1:],duration=max(20,round(ms/n*float(kw.get("slow",2)))),loop=0,lossless=True)
print(out, n, "frames", st.size)
