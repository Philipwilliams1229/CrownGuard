import json,os
H=os.getcwd(); B=['wooden bolt with a steel point','bolt with a big blunt steel ram head','steel harpoon with two barbs']
A={'level':'pointing left','up':'pointing up to the left','down':'pointing down to the left'}
json.dump([dict(name=f'w_{a}_{k}',tool='animate_image_pixminimax',args=dict(first_frame_url=f'{H}/cells/F_{a}_{k}.png',last_frame_url=f'{H}/cells/L_{a}_{k}.png',
 description=f"The bow is being wound: the two iron crank handles of the gold winch at the back turn round and round, the two curved steel bow arms bend slowly back, and at the very end a {B[k]} slides back into the groove and lies ready. The aim does not change. The stand, post"+(", iron reel of chain" if k==2 else " and banner")+" stay perfectly still.",
 frame_count=8,seed=3,direction='west',view='side',subject_description=f'a royal blue and gold castle ballista on a round stand, {A[a]}')) for a in A for k in range(3) if (a,k)!=('level',0)],open('a2.json','w'))
