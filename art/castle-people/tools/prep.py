import json
from PIL import Image
P='/home/user/CrownGuard/art/castle-people/picks/'
feet={}
def pad(n,W,H,ax,ay,out):
    im=Image.open(P+n+'.png').convert('RGBA'); b=im.getbbox()
    a=im.load(); xs=[x for x in range(im.width) for y in range(b[3]-4,b[3]) if a[x,y][3]]
    # body's middle: the belt rows
    r=[x for x in range(im.width) if a[x,b[3]-22][3]]
    cx=feet[n]
    c=Image.new('RGBA',(W,H)); c.paste(im,(ax-cx,ay-b[3])); assert c.getbbox()[2]-c.getbbox()[0]==b[2]-b[0],(n,'cut'); assert c.getbbox()[3]-c.getbbox()[1]==b[3]-b[1],(n,'cut'); c.save(out)
feet.update(guard=22,plateguard=22,farmer=26,yeoman=27,levybow=26,levyknight=26,wallbow=25,wallcross=28,court=24,court_bald=24,archmage=25)
for n in feet: pad(n,64,64,30 if n not in('wallcross',) else 27,60,f'src/{n}.png'); pad(n,96,96,42,80,f'src/{n}_w.png')
D=dict(
 guard=('a castle gate guard in a steel morion helmet, red sleeves and a steel breastplate with a halberd','halberd'),
 plateguard=('a gate guard in full steel plate with a red crest and red sash holding a halberd','halberd'),
 farmer=('a bearded farmer in a straw hat and blue apron with a pitchfork','pitchfork'),
 yeoman=('a blond militia swordsman in a blue tunic with a sword and a round blue shield','sword'),
 levybow=('a brown-haired militia archer in blue with a leather vest and a longbow','longbow'),
 levyknight=('a knight in steel and a blue tabard with a blue plume, a sword and a blue shield','sword'),
 wallbow=('a castle archer in a steel cap and royal blue tunic with a longbow','longbow'),
 wallcross=('a crossbowman in a steel kettle hat and royal blue coat holding a heavy crossbow','crossbow'),
 court=('an old white-bearded court wizard in purple robes with a wooden staff topped by a purple crystal','staff'),
 court_bald=('an old bald white-bearded court wizard in purple robes with a wooden staff topped by a purple crystal','staff'),
 archmage=('an old white-bearded archmage in purple robes with a staff topped by a purple flame','staff'))
J=[]
def an(n,src,desc,fr,name,dirn='south-east',seed=1): J.append(dict(name=name,tool='animate_image_pixminimax',args=dict(first_frame_url=src,last_frame_url=src,description=desc,frame_count=fr,direction=dirn,view='low top-down',subject_description=D[n][0],seed=seed)))
END=' Feet stay planted, body stays in place.'
AT=dict(
 guard='He grips the halberd in both hands, lowers its blade level toward the right and draws it back beside his hip, then thrusts it hard straight out to the right with a step of the front leg, holds an instant, pulls it back and stands the halberd upright again. His size never changes, no motion trail.',
 plateguard='He grips the halberd in both hands, raises it high over his shoulder, then chops the axe blade down hard to the right in front of him with a step of the front leg, holds an instant, lifts it back and stands the halberd upright again. His size never changes, no motion trail.',
 farmer='He grips the pitchfork in both hands, lowers its prongs level toward the right and draws it back beside his hip, then jabs it hard straight out to the right with a step of the front leg, pulls it back and stands the pitchfork upright again. His size never changes, no motion trail.',
 yeoman='He raises the sword up over his shoulder, then slashes it down hard to the right in front of him with a step of the front leg, the shield held close at his side, follows through and brings the sword back down to rest. His size never changes, no motion trail.',
 levyknight='He raises the sword up over his shoulder, then slashes it down hard to the right in front of him with a step of the front leg, the shield held close at his side, follows through and brings the sword back down to rest. His size never changes, no motion trail.')
SH='He raises the longbow in front of him toward the right, takes one arrow from the quiver and nocks it, draws the bowstring back to his cheek so the bow bends, holds the aim, lets go so the string snaps straight, then lowers the bow back to rest. The arrow does not appear in the air.'+END
for n in ('levybow','wallbow'): an(n,f'src/{n}.png',SH,16,n+'_attack')
for n in AT: an(n,f'src/{n}_w.png',AT[n],16,n+'_attack')
an('wallcross','src/wallcross.png','He lifts the crossbow stock to his shoulder and aims level to the right, squeezes the trigger so the crossbow kicks back a little and its string snaps forward, then lowers it, pulls the string back with his hand, sets a new bolt and holds it as before. The bolt does not appear in the air.'+END,16,'wallcross_attack')
for n in ('court','court_bald','archmage'): an(n,f'src/{n}.png',f'He draws the staff back and lifts it, the purple {"flame" if n=="archmage" else "crystal"} glowing brighter, then thrusts the staff head forward to the right with his free hand spread, casting a spell, and brings the staff back upright to rest. No beam and no projectile in the air.'+END,16,n+'_attack')
IDLE={'halberd':'the halberd stays upright and still','pitchfork':'the pitchfork stays upright and still','sword':'the sword and shield stay still','longbow':'the bow stays still','crossbow':'the crossbow stays still','staff':'the staff stays upright, its purple light flickers gently, the beard and robe stir'}
for n in D: an(n,f'src/{n}.png',f'He stands on guard and breathes calmly: chest and shoulders rise and fall slightly, {IDLE[D[n][1]]}.'+END,8,n+'_idle')
CAR={'halberd':'He carries the halberd upright in the same hand, it moves with him and stays straight','pitchfork':'He carries the pitchfork upright in the same hand, it moves with him and stays straight','sword':'The sword stays low in the same hand and the shield on the other arm','longbow':'The bow stays in the same hand, the other arm swings'}
W6=('guard','plateguard','farmer','yeoman','levybow','levyknight')
for n in W6: an(n,f'src/{n}.png',f'He walks to the right in place at a steady march: legs swing evenly past each other, knee lifting, heel landing first, left, right. {CAR[D[n][1]]}. The body stays in the middle and at the same height.',8,n+'_walk')
json.dump(J,open('a.json','w'),indent=1)
R=[dict(name=n+'_rot',tool='rotate_image',args=dict(image_url=f'src/{n}.png',direction='south-east',description=D[n][0],seed=1)) for n in W6]
json.dump(R,open('r.json','w'),indent=1); print(len(J),len(R))
import shutil
V=[]
for n in W6:
    f,b=(f'out/levybow_rot3/7.png','out/levybow_rot5/4.png') if n=='levybow' else (f'out/{n}_rot/7.png',f'out/{n}_rot/4.png')
    shutil.copy(f,f'src/{n}_f.png'); shutil.copy(b,f'src/{n}_b.png')
    c=CAR[D[n][1]]
    an(n,f'src/{n}_f.png',f'He walks straight toward the viewer in place: lifts one knee and sets the foot down in front, then the other, left, right, evenly; one foot is always on the ground, he never jumps. Feet stay under the hips, toes toward us. {c}. The body stays in the middle and at the same height.',8,n+'_front','south'); V.append(J[-1])
    an(n,f'src/{n}_b.png',f'He walks straight away from the viewer in place, seen from behind: lifts one heel behind and sets the foot down, then the other, left, right, evenly; one foot is always on the ground, he never jumps. Feet stay under the hips. {c}. The body stays in the middle and at the same height. We only ever see his back.',8,n+'_back','north'); V.append(J[-1])
json.dump(V,open('v.json','w'),indent=1)
