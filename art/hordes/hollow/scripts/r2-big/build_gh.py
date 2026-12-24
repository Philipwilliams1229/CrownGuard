import sys,os,shutil
sys.path.insert(0,'/tmp/claude-0/s/094133301992/scratchpad/r2-big')
from keep1 import clean
from PIL import Image
W='/tmp/claude-0/s/094133301992/scratchpad/r2-big'; F='frames/ghast'
if not os.path.isdir(F+'/old-r1'):
    os.makedirs(F+'/old-r1')
    for n in ['walk','attack','attack-alt','orig','manifest.json']:
        if os.path.exists(f'{F}/{n}'): shutil.move(f'{F}/{n}',f'{F}/old-r1/{n}')
def cut(im,y):
    c=Image.new('RGBA',im.size); c.paste(im.crop((0,y+1,im.width,im.height)),(0,y+1)); c.paste(im.crop((0,0,im.width,y)),(0,1)); return c
def out(dst,srcs,sink=(),y=90):
    shutil.rmtree(dst,ignore_errors=True); os.makedirs(dst); print(dst)
    for i,s in enumerate(srcs):
        o=f'{dst}/frame_{i:03d}.png'; shutil.copy(s,o); r=clean(o); im=Image.open(o)
        if i in sink: im=cut(im,y)
        im.save(o); print('  ',i,im.getbbox(),sum(a for a,_ in r))
T=lambda n,k:[f'{W}/t/{n}/frame_{i:03d}.png' for i in k]
b=Image.open(W+'/t/ga1c/frame_009.png'); p=b.load()
for x in range(77,82):
    for y in range(97,102): p[x,y]=(0,0,0,0)
for q in [(97,100),(79,96)]: p[q]=(0,0,0,0)
b.save(W+'/gblow.png'); B=W+'/gblow.png'
out(F+'/walk/south-east',T('gse1',range(12)),sink=(0,6,7,11))
out(F+'/walk/south',T('gs1',range(12)))
if os.path.isdir(W+'/t/gn2'): out(F+'/walk/north',T('gn2',range(12)))
out(F+'/attack/south-east',T('ga1c',[0])+T('gmid',[7,1])+T('ga1c',[1,3,4])+T('gmid',[7])+[B,B]+T('ga1c',[10,11]))
# walk SE frame 2: the crown of the head lost its line; the crown of frame 3, 1 px right
o=F+'/walk/south-east/frame_002.png'; im=Image.open(o); c=Image.open(F+'/walk/south-east/frame_003.png').crop((50,36,64,46)); im.paste(c,(51,36)); im.save(o)
# the bright green rag -> the army's deep green (as in the back view)
import glob,colorsys
DG=[(0x2c,0x37,0x31),(0x3a,0x46,0x40),(0x4a,0x5a,0x50),(0x5d,0x6b,0x55)]
def mute(f):
    im=Image.open(f).convert('RGBA'); p=im.load(); n=0
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=p[x,y]
            if a and g>r+22 and g>b+22 and g<150:
                p[x,y]=DG[min(3,max(0,(g-40)//28))]+(255,); n+=1
    im.save(f); return n
print('green',[mute(f) for f in sorted(glob.glob(F+'/walk/s*/*.png')+glob.glob(F+'/attack/*/*.png'))+['pass2/ghast-big.png','pass2/ghast-big-south.png']])
