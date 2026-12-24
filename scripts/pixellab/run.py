"""Runs a list of PixelLab jobs and fetches every picture:   ST=<state.json> LIM=3 python3 scripts/pixellab/run.py <jobs.json> <seconds>
Run it from your own scratch folder: pictures land in ./out/<name>/<i>.png, the state (job ids) in ./<ST>.json, so a second run
carries on where the first stopped. jobs.json: [{ "name", "tool", "args" }]; a path given as image_url, first_frame_url,
last_frame_url, style_image_url or reference_images[].url is uploaded first. LIM: jobs at once (the account's limit is 20 for
everybody). The key is filled in by the network: never write one here."""
import json,sys,os,re,time,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import px
from PIL import Image
jobs=json.load(open(sys.argv[1])); SF=''+os.environ.get("ST","state")+'.json'; st=json.load(open(SF)) if os.path.exists(SF) else {}
ups={}
def up(p):
    if p not in ups: ups[p]=px.upload(p)
    return ups[p]
def save(): json.dump(st,open(SF,'w'),indent=1)
def dl(n):
    os.makedirs('out/'+n,exist_ok=True); j=st[n]['job']; k=0
    while k<64:
        f=f'out/{n}/{k}.png'
        r=subprocess.run(['curl','-sS','-m','60','-w','%{http_code}','-o',f,f'https://api.pixellab.ai/mcp/images/{j}/download?index={k}'],capture_output=True,text=True).stdout
        try: Image.open(f).verify(); assert r.endswith('200')
        except Exception:
            if os.path.exists(f): os.remove(f)
            break
        k+=1
    st[n]['n']=k; return k
todo=[j for j in jobs if j['name'] not in st or st[j['name']].get('fail')]; run={j['name'] for j in jobs if j['name'] in st and not st[j['name']].get('n') and not st[j['name']].get('fail')}
t0=time.time(); LIM=int(os.environ.get("LIM","18"))
while (todo or run) and time.time()-t0<float(sys.argv[2] if len(sys.argv)>2 else 560):
    if todo and len(run)<LIM:
        j=todo.pop(0); a=dict(j['args'])
        if a.get('style_image_url'): a['style_image_url']=up(a['style_image_url'])
        for K in ('first_frame_url','last_frame_url'):
            if a.get(K): a[K]=up(a[K])
        if a.get('image_url'): a['image_url']=up(a['image_url'])
        if a.get('reference_images'): a['reference_images']=[{'url':up(r['url']),'usage':r['usage']} for r in a['reference_images']]
        r=px.call(j.get('tool','create_image_pro'),**a); m=re.search(r'job[_ ]?id\W+([0-9a-f-]{36})',r,re.I) or re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',r)
        c=re.search(r'cost:?\s*(\d+)',r); 
        if m: st[j['name']]={'job':m.group(1),'cost':int(c.group(1)) if c else None}; run.add(j['name']); print('sub',j['name'],st[j['name']]['cost'],flush=True)
        else: print('REFUSED',j['name'],r[:300],flush=True); j['t']=j.get('t',0)+1; time.sleep(12); (todo.append(j) if j['t']<4 else None)
        save(); time.sleep(4); 
        if todo and len(run)<LIM: continue
    r=px.call('list_jobs',include_recent=True,limit=100)
    for n in list(run):
        i=r.find(st[n]['job']); seg=r[max(0,i-160):i+260] if i>=0 else ''
        g=px.call('get_image',job_id=st[n]['job'])[:1500].lower() if i<0 or 'complet' in seg.lower() or 'fail' in seg.lower() else ''
        if not g: continue
        if 'complet' in g:
            k=dl(n)
            if k: run.discard(n); print('done',n,k,flush=True)
        elif 'fail' in g or 'error' in g: st[n]['fail']=g[:300]; run.discard(n); print('FAIL',n,g[:200],flush=True)
    save(); time.sleep(6)
print('left',len(todo),sorted(run))
