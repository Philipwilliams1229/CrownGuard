# the seven boards in the picked take: python3 art/briefs/town-declutter/page4.py <out.html> <old index.html>; needs town-shot.mjs tag=v4 view=874x402, tag=v4i view=1180x820 crew=1 and the live strips tag=live7 view=874x402
import base64, io, json, sys
from PIL import Image
R='.shots/town/'; P={}
def put(k,f,box):
    im=Image.open(R+f+'.png').convert('RGB').crop(box); im=im.resize((im.width*2,im.height*2),0) if im.height<1300 else im
    b=io.BytesIO(); im.save(b,'WEBP',quality=86,method=6); P[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); return k
fig=lambda k,cap,alt:f'<figure><img data-k="{k}" alt="{alt}"><figcaption>{cap}</figcaption></figure>'
L=[('gw1','The Vale Road (Greenwood 1)'),('gw2','Thornbrook Ford (Greenwood 2)'),('gullwick','Gullwick Sands (Greenwood 3)'),('millrace','Millrace (Greenwood 4)'),('foxmere','Foxmere (Greenwood 5)'),('gw3','Oakmere Hollow (Greenwood 6)'),('bramblewick','Bramblewick (Greenwood 7)')]
S=''.join(f'<section class="lv"><h2>{n}</h2><div class="three">'+fig(put('l'+k,'live7_'+k,(150,0,480,1206)),'Live now, on a phone',n+', live now')+fig(put('n'+k,'v4_'+k,(150,0,480,1206)),'New, on a phone',n+', the new town')+fig(put('i'+k,'v4i_'+k,(90,0,480,2460)),'New, on an iPad, wall manned',n+', the new town with its crew')+'</div></section>' for k,n in L)
old=open(sys.argv[2]).read(); head=old[:old.index('<main>')+6].replace('.four{','.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:start}.four{').replace('the live version, a tidier one, and two new takes with an uneven log fence and a wider plank walk. The viewer compares them and leaves a note under each.','the live version beside the new one on all seven of its levels, with an uneven log fence and a wide plank walk. The viewer compares them and leaves a note under each.').replace('on the level The Vale Road: ','')
html=head+f'''<h1>The Forest Town, all seven levels</h1><p>Your pick, Take 2, painted on every Forest Town level. Every picture is from the real game. The live game has not changed yet.</p>{S}
<section><h2>Good to know</h2><ul><li>Levels whose road ends in the same place share a town layout. The second one of each pair has different houses.</li><li>The wall’s crews stand in new spots, so battles shift a little: over the seven levels a test army took about 4% more castle damage than on the live game, more on some and less on others.</li><li>Weak: the blue hall’s corner leans over the lane.</li><li>Weak: on Gullwick Sands a tower stands in the sea with no foam around it.</li><li>Not checked: a real phone or iPad.</li></ul></section>
</main><script>const PICS={json.dumps(P)};document.querySelectorAll("img[data-k]").forEach(i=>i.src=PICS[i.dataset.k])</script></body></html>'''
open(sys.argv[1],'w').write(html); print(len(html)//1024,'KB')
