from PIL import Image; import json
SRC=dict(deer='out/an_deer/0',stag='out/an_stag/11',hen='an/hen',henb='an/henb',rooster='an/rooster',chick='an/chick',cat='an/cat',rabbit='an/rabbit',duck='an/duck',sheep='out/an_cat/16',goat='out/an_cat/20',pig='out/an_cat/22',fox='out/an_cat/40')
for n,s in SRC.items():
    i=Image.open(s+'.png').convert('RGBA'); i=i.crop(i.getbbox()); c=Image.new('RGBA',(64,64)); c.alpha_composite(i,((64-i.width)//2,56-i.height)); c.putalpha(c.getchannel('A').point(lambda a:255 if a>100 else 0)); c.save(f'an_{n}_in.png')
C=[('deer','graze',"a doe","The doe lowers her long neck until her nose is in the grass, nibbles there twice, then lifts her head again and flicks an ear. Her four feet stay where they are."),
('deer','walk',"a doe","The doe walks on the spot, an easy unhurried walk, each slim leg stepping in turn, head nodding a little. She stays in the middle of the picture."),
('deer','run',"a doe","The doe bounds on the spot in a fast gallop, legs gathering under her and stretching out, neck forward. She stays in the middle of the picture."),
('stag','graze',"a stag","The stag lowers his head and antlers to the grass, nibbles, then lifts his head and looks ahead again. His feet stay where they are."),
('stag','walk',"a stag","The stag walks on the spot, a calm proud walk, each leg stepping in turn. He stays in the middle of the picture."),
('hen','peck',"a small white hen","The hen dips her head to the ground and pecks twice, quick little jabs, then stands up again and tilts her head. Her feet stay where they are."),
('hen','walk',"a small white hen","The hen struts on the spot, legs stepping in turn, head bobbing forward and back. She stays in the middle of the picture."),
('henb','peck',"a small brown hen","The hen dips her head to the ground and pecks twice, scratches once with a foot, then stands up again."),
('rooster','crow',"a rooster","The rooster stretches up tall, throws his head back with his beak wide open and crows, ruffles his feathers and settles again. His feet stay where they are."),
('chick','peck',"a tiny yellow chick","The chick bobs down to peck at the ground, hops up, and shakes its fluff."),
('cat','tail',"a sitting cat","The sitting cat flicks the tip of its tail, blinks slowly, licks a paw once and sits still again."),
('rabbit','nibble',"a sitting rabbit","The rabbit twitches its nose, nibbles, and turns one ear, then sits still again."),
('rabbit','hop',"a rabbit","The rabbit hops on the spot, stretching out long in the air with its ears back, then landing and gathering its legs. It stays in the middle of the picture."),
('duck','paddle',"a floating mallard duck","The duck bobs gently on the water, dips its bill in, shakes its tail and floats still again. Small ripples along its waterline."),
('sheep','graze',"a sheep","The sheep lowers its head to the grass, chews twice, then lifts its head again. Its feet stay where they are."),
('goat','graze',"a goat","The goat lowers its head and tugs at the grass, chews, then lifts its head and wags its short tail."),
('pig','root',"a spotted pig","The pig roots along the ground with its snout, tail wiggling, ears flopping, then stands still again."),
('fox','sniff',"a red fox","The fox lowers its nose and sniffs along the ground, lifts its head, pricks its ears and swishes its tail.")]
J=[dict(name=f'av_{n}_{a}',tool='animate_image_pixminimax',args=dict(frame_count=16,no_background=True,view='low top-down',direction='east',subject_description=s,initial_pose='standing still' if a!='tail' else 'sitting still',first_frame_url=f'an_{n}_in.png',last_frame_url=f'an_{n}_in.png',description=d+' The camera does not move.')) for n,a,s,d in C]
json.dump(J,open('av.json','w'),indent=1)
