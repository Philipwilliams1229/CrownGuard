"""Copies the shown candidates and frames out of the scratch folder (argv 1) into the repo."""
import shutil,os,sys
S=sys.argv[1]+'/out/';W=os.path.abspath(os.path.dirname(__file__)+'/..')+'/'
P=dict(crank='r3_crank_1/0',pedal='r3_pedal_1/0',lever='r3_lever_2/0',rope='r3_rope_1/0',warden='r1_warden/10')
os.makedirs(W+'options',exist_ok=True)
for k,p in P.items():
    shutil.copy(S+p+'.png',W+f'options/{k}.png')
    for c in('work','rest'):
        d=W+f'frames/{k}/{c}'; shutil.rmtree(d,ignore_errors=True); os.makedirs(d); s=f'{c}_{k}3' if (k,c)!=('warden','rest') else 'rest_warden'
        for i in range(16): shutil.copy(S+f'{s}/{i}.png',d+f'/{i:02d}.png')
for d in os.listdir(S):
    if d[:2] in('r1','r2','r3'): shutil.copytree(S+d,W+'tries/'+d,dirs_exist_ok=True)
