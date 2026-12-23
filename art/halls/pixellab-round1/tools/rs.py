import base64,json,subprocess,sys,io,os
from PIL import Image
# rs.py src targetWidth desc -> rs/<name>.png : PixelLab redraws the sprite smaller
src,tw,desc=sys.argv[1],int(sys.argv[2]),sys.argv[3]
im=Image.open(src).convert('RGBA'); w=im.getbbox(); k=tw/(w[2]-w[0]); W,H=im.size
T=(round(W*k/4)*4,round(H*k/4)*4); n=src.replace('out/','').replace('/','_')[:-4]
b=base64.b64encode(open(src,'rb').read()).decode()
body={"description":desc,"reference_image":{"type":"base64","base64":b,"format":"png"},"reference_image_size":{"width":W,"height":H},"target_size":{"width":T[0],"height":T[1]},"no_background":True,"direction":"south-east","seed":1}
r=subprocess.run(['curl','-sS','-m','170','-X','POST','https://api.pixellab.ai/v2/resize','-H','Content-Type: application/json','-H','Authorization: Bearer filled-in-by-the-network','--data-binary','@-'],input=json.dumps(body),capture_output=True,text=True)
try: open(f'rs/{n}.png','wb').write(base64.b64decode(json.loads(r.stdout)['image']['base64'])); print(n,T,Image.open(f'rs/{n}.png').getbbox())
except Exception: print(n,'FAIL',r.stdout[:200])
