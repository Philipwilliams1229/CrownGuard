import json,subprocess,base64,sys,io
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
def one(a):
    n,src,t,d=a; im=Image.open(src).convert('RGBA'); w,h=im.size
    body={'description':d+', pixel art','reference_image':{'type':'base64','base64':b(src)},'reference_image_size':{'width':w,'height':h},'target_size':{'width':t,'height':t},'no_background':True}
    r=subprocess.run(['curl','-sS','-m','170','-X','POST','https://api.pixellab.ai/v2/resize','-H','Content-Type: application/json','-H','Authorization: Bearer filled-in-by-the-network','--data-binary','@-'],input=json.dumps(body),capture_output=True,text=True)
    try: j=json.loads(r.stdout); i=j.get('image') or j['data']['image']; open(f'an/{n}.png','wb').write(base64.b64decode(i['base64'].split(',')[-1])); return n,'ok',Image.open(f'an/{n}.png').size
    except Exception as e: return n,r.stdout[:300],r.stderr[:100]
J=[('hen','out/an_hen/0.png',22,'a small white farmyard hen, red comb'),('henb','out/an_cat/33.png',22,'a small brown farmyard hen, red comb'),('rooster','out/an_cat/32.png',24,'a farmyard rooster, dark green tail, red comb'),('cat','out/an_cat/4.png',22,'a ginger tabby cat sitting'),('rabbit','out/an_rabbit/0.png',20,'a small brown wild rabbit sitting'),('duck','out/an_duck/9.png',20,'a mallard duck floating'),('chick','out/an_cat/34.png',20,'a tiny yellow chick')]
J[5]=('duck','out/an_duck/0.png',20,'a mallard duck floating')
if __name__=='__main__':
    with ThreadPoolExecutor(4) as ex: [print(x) for x in ex.map(one,J)]
