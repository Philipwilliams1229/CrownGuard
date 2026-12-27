"""nrm.py <jobs.json> <outdir>: PixelLab normal maps; jobs = [[name, png, mode, {extra}]]"""
import json,sys,os,re,time,subprocess,px
from PIL import Image
J=json.load(open(sys.argv[1]));O=sys.argv[2];os.makedirs(O,exist_ok=True);run={}
def fin(n,j):
    f=f'{O}/{n}.png'
    r=subprocess.run(['curl','-sS','-m','60','-w','%{http_code}','-o',f,f'https://api.pixellab.ai/mcp/images/{j}/download?index=0'],capture_output=True,text=True).stdout
    try: Image.open(f).verify(); return r.endswith('200')
    except Exception:
        if os.path.exists(f): os.remove(f)
        return False
for n,p,m,x in J:
    if os.path.exists(f'{O}/{n}.png'): continue
    for t in range(4):
        r=px.call('create_normal_map',image=px.upload(p),mode=m,**x); g=re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',r)
        if g: run[n]=g.group(1); break
        print('REFUSED',n,r[:300]); time.sleep(8)
    if len(run)==1: print(r[:500])
    for k in list(run):
        if fin(k,run[k]): run.pop(k)
t=time.time(); N={n:(p,m,x) for n,p,m,x in J}
while run and time.time()-t<200:
    for k in list(run):
        if fin(k,run[k]): run.pop(k)
        elif 'failed' in px.call('get_image',job_id=run[k])[:40]: time.sleep(6); p,m,x=N[k]; run[k]=re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',px.call('create_normal_map',image=px.upload(p),mode=m,**x)).group(1)   # "wait longer between generations"
    time.sleep(3)
print('left',{k:px.call('get_image',job_id=v)[:300] for k,v in run.items()})
