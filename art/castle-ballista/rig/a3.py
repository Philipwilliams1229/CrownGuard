import json,os
H=os.getcwd(); B=['wooden bolt with a steel point','bolt with a big blunt steel ram head','steel harpoon with two barbs']
A={'level':'pointing left','up':'pointing up to the left','down':'pointing down to the left'}
json.dump([dict(name=f'x_{a}_{k}_{s}',tool='animate_image_pixminimax',args=dict(first_frame_url=f'{H}/cells/F_{a}_{k}.png',last_frame_url=f'{H}/cells/L_{a}_{k}.png',
 description=f"The two iron crank handles of the gold winch at the back turn round and round the whole time while the two curved steel bow arms bend slowly back. In the second half a {B[k]} slides forward along the top of the blue stock, starting at the winch and moving towards the bow, until its head comes out past the gold nose. Nothing comes from the front or from outside. The aim does not change. The stand, post"+(", iron reel of chain" if k==2 else " and banner")+" stay perfectly still.",
 frame_count=8,seed=s,direction='west',view='side',subject_description=f'a royal blue and gold castle ballista on a round stand, {A[a]}')) for a,k in (('level',0),('up',2),('down',0),('down',2)) for s in (5,9)],open('a3.json','w'))
