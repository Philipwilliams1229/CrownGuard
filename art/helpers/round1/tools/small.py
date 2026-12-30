"""small.py: PixelLab's own resize (1 generation each): a follower must stand shorter than his hero. run in work/: out/<name>/<i>.png -> rs/<name>_<i>.png"""
import json,base64,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
D={'squire':"young blond squire in a royal blue surcoat over mail, brown gloves and boots, straight sword held low, pixel art, dark outline",'mason':"stout grey-bearded mason in a cream cloth coif, royal blue tunic, brown leather apron, wooden mallet, pixel art, dark outline"}
J=[('R1_squire/10',48,56,'squire'),('R1_squire/15',48,56,'squire'),('S1_mason/9',48,56,'mason'),('S1_mason/13',48,56,'mason')]
os.makedirs('rs',exist_ok=True)
def go(j):
    s,w,h,k=j; f=f'out/{s}.png'; W,H=Image.open(f).size
    b=dict(description=D[k],reference_image=dict(type='base64',base64=base64.b64encode(open(f,'rb').read()).decode(),format='png'),reference_image_size=dict(width=W,height=H),target_size=dict(width=w,height=h),no_background=True,direction='south-east',seed=1)
    r=subprocess.run(['curl','-sS','-m','170','-X','POST','https://api.pixellab.ai/v2/resize','-H','Content-Type: application/json','-H','Authorization: Bearer filled-in-by-the-network','--data-binary','@-'],input=json.dumps(b),capture_output=True,text=True)
    o='rs/'+s.replace('/','_')+'.png'
    try: open(o,'wb').write(base64.b64decode(json.loads(r.stdout)['image']['base64'])); i=Image.open(o).convert('RGBA').getbbox(); return s,i[2]-i[0],i[3]-i[1]
    except Exception: return s,'FAIL',r.stdout[:200]
with ThreadPoolExecutor(4) as p:
    for r in p.map(go,J): print(r)
