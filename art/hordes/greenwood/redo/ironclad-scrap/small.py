"""PixelLab's own resize (1 generation each): the picks redrawn at the Ironclad's game height (~72 art px). r1-<x>.png -> small-<x>.png"""
import json,base64,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D="hulking green orc brute in crude rusty riveted iron armour, brown leather and fur, red cloth, falchion, wooden shield, crisp 16-bit pixel art, flat hard-edged tones, one-pixel dark outline"
if sys.argv[1].startswith('r2'): D='hulking green orc brute in crude scrap iron armour, cold blue-grey iron pot helmet, iron breastplate roped on, iron shield, falchion, torn red cloth, brown boots, amber eyes, crisp 16-bit pixel art, flat hard-edged tones, one-pixel dark outline'
def go(k):
    f=f'{k}.png' if k[:2]=='r2' else f'r1-{k}.png'; im=Image.open(f).convert('RGBA'); b=im.getbbox(); n=round(96*72/(b[3]-b[1])/2)*2
    q=dict(description=D,reference_image=dict(type='base64',base64=base64.b64encode(open(f,'rb').read()).decode(),format='png'),reference_image_size=dict(width=96,height=96),target_size=dict(width=n,height=n),no_background=True,direction='south-east',seed=1)
    r=subprocess.run(['curl','-sS','-m','170','-X','POST','https://api.pixellab.ai/v2/resize','-H','Content-Type: application/json','-H','Authorization: Bearer filled-in-by-the-network','--data-binary','@-'],input=json.dumps(q),capture_output=True,text=True)
    try: open(f'small-{k}.png','wb').write(base64.b64decode(json.loads(r.stdout)['image']['base64'])); i=Image.open(f'small-{k}.png').convert('RGBA').getbbox(); return k,n,i[2]-i[0],i[3]-i[1]
    except Exception: return k,'FAIL',r.stdout[:300]
with ThreadPoolExecutor(3) as p:
    for r in p.map(go,sys.argv[1:]): print(r)
