"""The owner's notes on the picks (2026-12-29): PixelLab redraws the string and the hatless head, 5 generations each.
python3 tools/picks1.py  (from round1/): writes ../picks/src/<name>.png"""
import sys,re,time,subprocess,os,json
sys.path.insert(0,'tools'); import px
from PIL import Image
O='../picks/src/'
KEEP=" Keep everything else exactly as it is: same man, same pose, same size, same outline, same colours, same bow, same clothes."
STR="Add the missing bowstring to his longbow: one thin straight taut pale string, one pixel wide, running vertically from the top tip of the bow to the bottom tip, on the side of the bow nearest his body, passing just in front of his hand and sleeve."
J=[]
for s in (1,2): J.append((f'levybow_{s}','edit_image_pro_flash','tries/H1_levybow/6.png',dict(description=STR+KEEP,seed=s,use_color_palette_correction=False)))
for s in (1,2): J.append((f'wallbow_{s}','edit_image_pro_flash','tries/B_wallbow/0.png',dict(description=STR+KEEP,seed=s)))
H1="An old court wizard's bare head with no hat: long white hair swept back from a high forehead over his ears, white eyebrows, same face and beard. No hat, no crown, no headband."
H2="An old court wizard's bare head with no hat: bald on top with bare skin, short white hair only at the sides and back, white eyebrows, same face and beard. No hat, no crown, no headband."
for k,d in (('hair',H1),('bald',H2)):
  for s in (1,2): J.append((f'court_{k}_{s}','inpaint_image_pro_flash','tries/H1_court/2.png',dict(description=d,seed=s,mask_x=11,mask_y=6,mask_width=20,mask_height=14)))
ids={}
for n,t,p,a in J:
    if os.path.exists(O+n+'.png'): continue
    r=px.call(t,image_url=px.upload(p),**a); m=re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',r)
    print(n,m and m.group(1),'' if m else r[:300],flush=True)
    if m: ids[n]=m.group(1)
    time.sleep(3)
t0=time.time()
while ids and time.time()-t0<400:
    time.sleep(8)
    for n in list(ids):
        f=O+n+'.png'; c=subprocess.run(['curl','-sS','-m','60','-w','%{http_code}','-o',f,f'https://api.pixellab.ai/mcp/images/{ids[n]}/download?index=0'],capture_output=True,text=True).stdout
        try: Image.open(f).verify(); assert c.endswith('200'); print('done',n,flush=True); ids.pop(n)
        except Exception:
            if os.path.exists(f): os.remove(f)
print('left',ids)
