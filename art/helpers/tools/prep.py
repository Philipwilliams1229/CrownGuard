"""prep.py [scratch]: every prompt of the helpers' moves. Run in a scratch folder with px.py and run.py (first_frame_url / image_url may be local files)."""
import json,os
from PIL import Image
P='/home/user/CrownGuard/art/helpers/picks/'
FEET=dict(squire=25,ranger=26,templar=26,apprentice=24,mason=24,hod=25,setter=24)
os.makedirs('src',exist_ok=True)
def pad(n,W,H,ax,ay,out):
    im=Image.open(P+n+'.png').convert('RGBA'); b=im.getbbox(); c=Image.new('RGBA',(W,H)); c.paste(im,(ax-FEET[n],ay-b[3])); q=c.getbbox(); assert (q[2]-q[0],q[3]-q[1])==(b[2]-b[0],b[3]-b[1]),n; c.save(out)
for n in FEET: pad(n,64,64,30,60,f'src/{n}.png'); pad(n,96,96,42,80,f'src/{n}_w.png')
D=dict(squire='a brown-bearded squire in a steel helmet with a blue feather, a steel shoulder plate and a royal blue tabard, with a sword',
 ranger='a red-haired ranger in a green feathered cap and brown leather with a longbow and a quiver',
 templar='a templar in a plain closed steel helmet, white shoulders and a tan coat, with a gold mace and a round white shield with a gold sun',
 apprentice='a dark-haired young wizard apprentice in a purple robe with a teal sash, a small pale blue orb of light floating over his open palm',
 mason='a grey-bearded stonemason in a cream cap and brown leather apron with a big wooden mallet',
 hod='a burly labourer with a moustache, a brown flat cap and a blue waistcoat',
 setter='a red-bearded stone setter in a red knitted cap and a cream apron')
def an(L,n,src,desc,fr,name,dirn='south-east',seed=1,last=True):
    a=dict(first_frame_url=src,description=desc,frame_count=fr,direction=dirn,view='low top-down',subject_description=D[n],seed=seed)
    if last: a['last_frame_url']=src
    L.append(dict(name=name,tool='animate_image_pixminimax',args=a))
END=' Feet stay planted, body stays in place.'
A=[]
SW='with a step of the front leg, holds an instant, follows through and brings it back down to rest. His size never changes, no motion trail.'
an(A,'squire','src/squire_w.png','He raises the sword up over his shoulder, then slashes it down hard to the right in front of him '+SW,16,'squire_attack')
an(A,'templar','src/templar_w.png','He raises the gold mace up over his shoulder, then swings it down hard to the right in front of him, the round shield held close with its gold sun unchanged, '+SW,16,'templar_attack')
an(A,'ranger','src/ranger.png','He raises the longbow in front of him toward the right, takes one arrow from the quiver and nocks it, draws the bowstring back to his cheek so the bow bends, holds the aim, lets go so the string snaps straight, then lowers the bow back to rest. The arrow does not appear in the air.'+END,16,'ranger_attack')
an(A,'apprentice','src/apprentice.png','He draws the orb back beside his shoulder as it grows brighter, then thrusts his open palm forward to the right, and the orb is gone from his hand; he lowers the arm, opens his palm again and a new small orb lights up over it. No beam, no flash, nothing flying in the air.'+END,16,'apprentice_attack')
I=dict(squire='the sword stays still, the blue feather stirs',ranger='the bow stays still',templar='the mace and shield stay still',apprentice='the small orb bobs gently over his palm, the robe stirs')
for n in I: an(A,n,f'src/{n}.png',f'He stands on guard and breathes calmly: chest and shoulders rise and fall slightly, {I[n]}.'+END,8,n+'_idle')
C=dict(squire='The sword stays low in the same hand, the other arm swings',ranger='The bow stays in the same hand, the other arm swings',templar='The mace stays low in the same hand and the round shield on the other arm, its gold sun unchanged',apprentice='The orb floats over his open palm all the while, the other arm swings a little and the robe sways')
WALK='He walks to the right in place at a steady march: legs swing evenly past each other, knee lifting, heel landing first, left, right. {}. The body stays in the middle and at the same height.'
for n in C: an(A,n,f'src/{n}.png',WALK.format(C[n]),8,n+'_walk')
RUN='He runs to the right in place, fast: long strides, knees lifting high, both feet leaving the ground between steps, body leaning a little forward. {}. The body stays in the middle of the picture.'
an(A,'mason','src/mason.png',RUN.format('He carries the mallet in front of his chest in the same hands'),8,'mason_run')
an(A,'hod','src/hod.png',RUN.format('His arms pump, empty-handed'),8,'hod_run')
an(A,'setter','src/setter.png',RUN.format('His arms pump, empty-handed'),8,'setter_run')
an(A,'mason','src/mason_w.png','He raises the big wooden mallet high up over his head with both hands, then strikes it down hard in front of him to the right at waist height, lets it rest there an instant, then lifts it back to where it was. Feet stay planted. His size never changes, no motion trail.',16,'mason_hammer')
an(A,'mason','src/mason_w.png','He crouches, then jumps straight up with the mallet lifted high in one hand and his other fist in the air, cheering, both feet off the ground, then lands in a deep crouch and stands up again. His size never changes.',16,'mason_jump')
an(A,'mason','src/mason.png','He taps gently with the mallet on something in front of him to the right at chest height, two light taps, then looks at his work and holds the mallet as before.'+END,16,'mason_work')
an(A,'hod','src/hod_w.png','He bends his knees and lifts one square grey stone block from the ground in front of him with both hands, brings it up to his chest, heaves it up over his head with straight arms and lets it go upward out of the picture, then lowers his empty arms. Feet stay planted. His size never changes.',16,'hod_hand')
an(A,'setter','src/setter_w.png','He crouches low and picks up one square grey stone block from the ground in front of him with both hands, stands up with it at his belly, tosses it up and away to the right with both arms out of the picture, then lowers his empty arms. Feet stay planted. His size never changes.',16,'setter_pick')
if __name__=="__main__": json.dump(A,open('a.json','w'),indent=1)
R=[dict(name=n+'_rot',tool='rotate_image',args=dict(image_url=f'src/{n}.png',direction='south-east',description=D[n],seed=1)) for n in ('squire','ranger','templar','apprentice','mason')]
R+=[dict(name='hod_plank',tool='edit_image_pro_flash',args=dict(image_url='src/hod_w.png',description='The same man, now carrying one long brown wooden plank on his right shoulder, level, sticking out in front of and behind him, one hand raised to steady it on the shoulder. Everything else unchanged: same face, cap, waistcoat, size and place.',seed=1)),
 dict(name='setter_stone',tool='edit_image_pro_flash',args=dict(image_url='src/setter.png',description='The same man, now carrying one square grey dressed stone block in both arms against his belly. Everything else unchanged: same face, red cap, apron, size and place.',seed=1))]
if __name__=="__main__": json.dump(R,open("r.json","w"),indent=1); print(len(A),len(R))
