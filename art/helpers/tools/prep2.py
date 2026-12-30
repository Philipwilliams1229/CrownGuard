"""prep2.py: the turned views cleaned (a stray white blade on the templar, a second feather on the ranger), then the front / back walks, the loaded runs, the climb."""
import json
from PIL import Image
from prep import an,D,C,RUN,END
def view(n,i,out,f=lambda p:None):
    a=Image.open(f'out/{n}_rot/{i}.png').convert('RGBA'); f(a.load()); a.save(f'src/{out}.png')
def box(p,x0,y0,x1,y1,c=(0,0,0,0)):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1): p[x,y]=c
K=(0,0,0,255)
def tb(p): box(p,42,43,46,53); box(p,41,44,41,53,K)
def tf(p): box(p,17,43,20,51)
def rf(p): box(p,32,13,33,16); box(p,31,14,31,15); box(p,31,16,31,16,K)
view('squire',7,'squire_f'); view('squire',3,'squire_b'); view('templar',7,'templar_f',tf); view('templar',3,'templar_b',tb)
view('ranger',7,'ranger_f',rf); view('ranger',4,'ranger_b'); view('apprentice',7,'apprentice_f'); view('apprentice',4,'apprentice_b')
B=[]
for n in C:
    an(B,n,f'src/{n}_f.png',f'He walks straight toward the viewer in place: lifts one knee and sets the foot down in front, then the other, left, right, evenly; one foot is always on the ground, he never jumps. Feet stay under the hips, toes toward us. {C[n]}. The body stays in the middle and at the same height.',8,n+'_front','south')
    an(B,n,f'src/{n}_b.png',f'He walks straight away from the viewer in place, seen from behind: lifts one heel behind and sets the foot down, then the other, left, right, evenly; one foot is always on the ground, he never jumps. Feet stay under the hips. {C[n]}. The body stays in the middle and at the same height. We only ever see his back.',8,n+'_back','north')
an(B,'hod','out/hod_plank/0.png',RUN.format('The long plank stays level on his shoulder, steadied by the same hand'),8,'hod_runload')
an(B,'setter','out/setter_stone/0.png',RUN.format('He hugs the square grey stone block tight against his belly with both arms the whole time'),8,'setter_runload')
B.append(dict(name='mason_ladder',tool='edit_image_pro_flash',args=dict(image_url='out/mason_rot/4.png',description='The same stonemason seen from behind, climbing: both arms reach straight up with the hands gripping, one hand higher than the other, one knee bent and that foot raised. The mallet hangs from the back of his belt. No ladder drawn, transparent background. Same cream cap, blue sleeves, leather apron straps and size.',seed=1)))
json.dump(B,open('b.json','w'),indent=1); print(len(B))
