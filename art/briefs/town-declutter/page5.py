# all 15 levels, live: python3 art/briefs/town-declutter/page5.py <out.html> <old page.html>; needs town-shot.mjs tag=v4 (levels 1-7) / v5 (8-15) view=874x402, and tag=v4i / v5i view=1180x820 crew=1
import base64, io, json, sys
from PIL import Image
R='.shots/town/'; P={}
def put(k,f,box):
    im=Image.open(R+f+'.png').convert('RGB').crop(box); im=im.resize((im.width*2,im.height*2),0) if im.height<1300 else im
    b=io.BytesIO(); im.save(b,'WEBP',quality=86,method=6); P[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); return k
fig=lambda k,cap,alt:f'<figure><img data-k="{k}" alt="{alt}"><figcaption>{cap}</figcaption></figure>'
N='gw1 The Vale Road,gw2 Thornbrook Ford,gullwick Gullwick Sands,millrace Millrace,foxmere Foxmere,gw3 Oakmere Hollow,bramblewick Bramblewick,gw4 The Barrowfields,wolfrun Wolfrun Ford,thistlecrag Thistlecrag,kingstones The Kingstones,ravenscar Ravenscar,blackbriar Blackbriar,cinderholt Cinderholt,gw5 The Goblin Warrens'.split(',')
L=[(*n.split(' ',1),k+1) for k,n in enumerate(N)]
sec=lambda k,n,i:f'<section class="lv"><h2>{n} (Greenwood {i})</h2><div class="two">'+fig(put('n'+k,('v4_' if i<8 else 'v5_')+k,(150,0,480,1206)),'On a phone',n+', the town')+fig(put('i'+k,('v4i_' if i<8 else 'v5i_')+k,(90,0,480,2460)),'On an iPad, wall manned',n+', the town with its crew')+'</div></section>'
S=''.join(sec(*l) for l in L[7:])+''.join(sec(*l) for l in L[:7])
old=open(sys.argv[2]).read(); head=old[:old.index('<main>')+6].replace('.four{','.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}.four{',1)
html=head+f'''<h1>The Forest Town, all 15 Greenwood levels</h1><p>Your pick, Take 2, now in the live game on all of Greenwood Vale. The eight new levels come first, then the seven you have seen. Every picture is from the real game; many of the later levels open in fog.</p>{S}
<section><h2>Good to know</h2><ul><li>Levels whose road ends in the same place share a town layout, with different houses.</li><li>On Wolfrun Ford (Greenwood 9) the river runs in under a low stone water gate.</li><li>Halls can stand right against the gate’s tower. A test army took about 2% more castle damage over the 15 levels, which is within the dice.</li><li>Weak: the blue hall’s corner leans over the lane.</li><li>Weak: on Gullwick Sands (Greenwood 3) and Ravenscar (Greenwood 12) the towers stand in the sea with no foam around them.</li><li>Not checked: a real phone or iPad.</li></ul></section>
</main><script>const PICS={json.dumps(P)};document.querySelectorAll("img[data-k]").forEach(i=>i.src=PICS[i.dataset.k])</script></body></html>'''
open(sys.argv[1],'w').write(html); print(len(html)//1024,'KB')
