import sys,os,shutil,glob
sys.path.insert(0,'/tmp/claude-0/s/094133301992/scratchpad/r2-big')
from keep1 import clean
from PIL import Image
W='/tmp/claude-0/s/094133301992/scratchpad/r2-big'; F='frames/amalgam'
if not os.path.isdir(F+'/old-r1'):
    os.makedirs(F+'/old-r1')
    for n in ['walk','attack','orig','manifest.json']:
        if os.path.exists(f'{F}/{n}'): shutil.move(f'{F}/{n}',f'{F}/old-r1/{n}')
def out(dst,srcs,damp):
    shutil.rmtree(dst,ignore_errors=True); os.makedirs(dst); t0=None; log=[]
    for i,s in enumerate(srcs):
        o=f'{dst}/frame_{i:03d}.png'; shutil.copy(s,o); r=clean(o); im=Image.open(o)
        # top of body measured on the hood column band, not the arm
        dy=damp[i] if damp else 0
        c=Image.new('RGBA',(192,156)); c.paste(im,(0,dy)); im=c; im.save(o)
        log.append((im.getbbox(),sum(a for a,_ in r)))
    print(dst); [print('  ',i,*l) for i,l in enumerate(log)]
T=lambda n,k:[f'{W}/t/{n}/frame_{i:03d}.png' for i in k]
def top(n,x0,x1):
    r=[]
    for i in range(12):
        im=Image.open(f'{W}/t/{n}/frame_{i:03d}.png').convert('RGBA'); b=im.crop((x0,0,x1,144)).getbbox(); r.append(b[1])
    return r
# hood top column band (body only) for the damping: keep 45% of the rise
for n,d,x in [('wse3','south-east',(70,110)),('ws1','south',(75,115)),('wn2','north',(75,105))]:
    t=top(n,*x); k=.45 if n!='wn2' else .6
    if n=='wn2': t[4]=37; t[10]=37
    dm=[round((t[0]-v)*(1-k)) for v in t]; print(n,t,dm)
    out(f'{F}/walk/{d}',T(n,range(12)),dm)
out(f'{F}/attack/south-east',T('at1c',range(6))+T('mid',[2])+[W+'/blow.png']*2+T('at1c',[10,11]),None)
