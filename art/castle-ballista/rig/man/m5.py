from PIL import Image
import json,os
H=os.getcwd(); ST='/home/user/CrownGuard/art/castle-ballista/rig/stills/'
S={'level':'out/hod_3/0.png','up':'out/up_8/0.png','down':'out/dn3_3/0.png'}; Z={'level':55,'up':55,'down':50}
def hard(im): a=im.split()[3].point(lambda v:255 if v>127 else 0); b=Image.new('RGBA',im.size); im=im.copy(); im.putalpha(a); b.paste(im,(0,0),a); return b
for a in S:
    s=hard(Image.open(S[a]).convert('RGBA')); s.save(f'st/S_{a}.png')
    for k in range(3):
        for t in 'FL':
            src=1 if t=='F' and (a,k)==('down',0) else k
            c=Image.new('RGBA',(96,72)); c.paste(Image.open(ST+f'{t}_{a}_{src}.png').convert('RGBA').crop((0,0,Z[a],72)),(0,0)); c.paste(s.crop((Z[a],0,96,72)),(Z[a],0)); c.save(f'st/{t}_{a}_{k}.png')
W=Image.new('RGBA',(96*3*6,72*3*3),(178,167,146,255))
for i,a in enumerate(S):
    for k in range(3):
        for j,t in enumerate('FL'): W.alpha_composite(Image.open(f'st/{t}_{a}_{k}.png').resize((288,216),0),((k*2+j)*288,i*216))
W.save('st.png')
B=['wooden bolt with a steel point','bolt with a big blunt steel ram head','steel harpoon with two barbs']
P={'level':'','up':'The ballista stays tilted up. ','down':'The ballista stays tilted down. '}
SUB='a stout medieval crew man in a steel kettle hat and royal blue tunic winding the crank of a blue and gold castle ballista that points left'
J=[]
def job(n,f,l,d,c=8,s=3): J.append(dict(name=n,tool='animate_image_pixminimax',args=dict(first_frame_url=f'{H}/st/{f}.png',last_frame_url=f'{H}/st/{l}.png',description=d,frame_count=c,seed=s,direction='west',view='side',subject_description=SUB)))
for a in S:
    k=0 if a=='level' else 1
    job(f'wind_{a}',f'F_{a}_{k}',f'F_{a}_{k}',P[a]+"The man winds the winch hard: both his hands hold the two crank handles and turn them round and round in circles, his arms and shoulders working, his body rocking a little with the effort. His feet stay planted. The ballista itself, the bow, the stock and the stand stay perfectly still; only the crank turns.")
    job(f'idle_{a}',f'L_{a}_{k}',f'L_{a}_{k}',P[a]+"The man stands at the winch holding the crank still, breathing calmly, his shoulders rising and falling a little; he turns his head to look out to the left over the bow, then back down. His feet stay planted. The ballista, bolt and crank stay perfectly still.")
    for k in range(3): job(f'load_{a}_{k}',f'F_{a}_{k}',f'L_{a}_{k}',P[a]+f"The man lets go of the crank, lifts a {B[k]} with both hands and lays it on top of the blue stock, sliding it forward along the groove towards the bow until its head comes out past the gold nose; then he takes hold of the two crank handles again. His feet stay planted. The aim does not change and the stand stays perfectly still.",12)
json.dump(J,open('m5.json','w')); print(len(J))
