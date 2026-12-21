import base64, io
from PIL import Image
S='/tmp/claude-0/s/219001787376/scratchpad/pxa/'
GR=(130,178,86,255)
def uri(im,z=1,bg=GR):
    im=im.convert('RGBA')
    if bg:
        c=Image.new('RGBA',im.size,bg); c.alpha_composite(im); im=c
    if z!=1: im=im.resize((im.width*z,im.height*z),0)
    b=io.BytesIO(); im.save(b,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(), im.width, im.height
def img(im,z,cls='',title=''):
    u,w,h=uri(im,z); return f'<img src="{u}" width="{w}" height="{h}" class="{cls}" title="{title}">'
def trim(p):
    im=Image.open(p).convert('RGBA'); b=im.getbbox(); return im.crop((max(0,b[0]-4),max(0,b[1]-4),min(im.width,b[2]+4),min(im.height,b[3]+2)))
T={'today':('Today','The hall as it is in the game now (level 3), for comparison.',[]),
 'A':('A: ours, restyled','Today\'s tower given back to PixelLab and redrawn in the new heroes\' style: same shape, same deck, same door and banner, so it would drop in with no engine change.',['The change is small: mostly a darker outline and deeper stone. It may not read as new enough beside the heroes.']),
 'B':('B: a fresh round tower','A new drawing of the same idea: a round fieldstone tower with a timber gallery, a big oak door, the banner and a wall torch, in the heroes\' style.',['About a third bigger than today\'s hall (look at the door). To go in it would be redrawn at today\'s size, or the hall\'s footing and the arrows\' starting height moved.','The deck is small for three men.']),
 'C':('C: a bolder square keep','A tall square stone tower with corner stones, arrow slits, a long red banner with a gold lion and a timber hoarding on brackets under a crenellated deck.',['Also about a third bigger than today, and taller.','Square, where every hall today is round: it changes the hall\'s silhouette from far off, and its base would need a new footing.'])}
order=['today','A','B','C']
def card(t,s,z):
    im=trim(S+f'combo_{t}_{s}.png'); return im
H=[]
H.append('''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Archer Hall Concepts (PixelLab)</title><style>
body{background:#1d2129;color:#e6e1d6;font:16px/1.5 system-ui,sans-serif;margin:0;padding:20px}main{max-width:1180px;margin:auto}
h1{font-size:26px;margin:.2em 0}h2{margin-top:2em;border-bottom:1px solid #3a4050;padding-bottom:4px}
img{image-rendering:pixelated;display:block}.row{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-end}
.cell{background:#2a2f3a;border-radius:8px;padding:10px}.cell b{display:block;margin-top:6px}.small{color:#aab;font-size:14px}
.weak{color:#f0b070}.opt{display:flex;flex-wrap:wrap;gap:20px;background:#2a2f3a;border-radius:10px;padding:14px;margin:14px 0}.opt .txt{flex:1;min-width:260px}
.num{display:inline-block}.ask{background:#3a3220;border:1px solid #806a30;border-radius:8px;padding:12px 16px}
</style></head><body><main>''')
H.append('<h1>Archer hall: PixelLab concepts, round 1</h1><p>A first look at redrawing the Archer hall with PixelLab, in the style of the new heroes and hordes. Only <b>level 3</b> is drawn (the stone tower); once you pick a direction, the other eight forms get grown from it. Every tower is shown with two new archer crews: <b>red garrison bowmen</b> and <b>green woodland bowmen</b> (inspired by Wren\'s followers but their own men). The archers are drawn at today\'s crew size. Nothing here is in the game.</p>')
H.append('<h2>All four side by side, as big as on the board (1x) and at 2x</h2>')
for s,label in [('red','Red garrison bowmen'),('green','Green woodland bowmen')]:
    H.append(f'<p><b>{label}</b></p><div class="row">'+''.join(f'<div class="cell">{img(card(t,s,1),1)}</div>' for t in order)+'</div>')
    H.append('<div class="row" style="margin-top:10px">'+''.join(f'<div class="cell">{img(card(t,s,2),2)}<b>{T[t][0]}</b></div>' for t in order)+'</div>')
H.append('<h2>Each tower up close (4x)</h2>')
for t in order:
    name,desc,weak=T[t]
    H.append(f'<div class="opt">{img(card(t,"red",1),4)}{img(card(t,"green",1),4)}<div class="txt"><h3>{name}</h3><p>{desc}</p>'+''.join(f'<p class="weak">Weak: {w}</p>' for w in weak)+'</div></div>')
H.append('<h2>The archers</h2><p>Each batch is one PixelLab call: 16 takes of one description. The three used on the towers are marked; any can be swapped in. They are shown here at hero size (3x); on the towers they were redrawn about a fifth smaller to match today\'s crew.</p>')
for s,label,used,desc in [('red','Red garrison bowmen',[1,4,9],'Steel kettle hats, quartered red and cream padded coats, longbows, quivers at the hip. Soldiers of the hall.'),('green','Green woodland bowmen',[0,3,12],'Broad-brimmed leather hats with a feather, green tunics, short leather shoulder capes, longbows, back quivers. Cousins of Wren\'s rangers, but no hood.')]:
    cells=''
    for i in range(16):
        im=Image.open(S+f'{s}/{i}.png'); mark=' style="outline:2px solid #e0b040"' if i in used else ''
        cells+=f'<div class="cell num"{mark}>{img(im,3)}<b>{i+1}</b></div>'
    weak={'red':'','green':'<p class="weak">Weak: the brown hat and cape run together at board size, so the green figures read darker and busier than the red.</p>'}[s]
    H.append(f'<h3>{label}</h3><p>{desc}</p>{weak}<div class="row">{cells}</div>')
H.append('<h2>What I need from you</h2><div class="ask"><p>Which tower (Today, A, B or C), and which archers (red or green, and any numbers you like best)? And anything to change, such as B or C at today\'s size, or A pushed further from today.</p></div>')
H.append('<p class="small">Made with PixelLab (style taken from the new heroes and the Iron Marches\' siege ram), about 50 generations. Next, after your pick: the other eight forms, the archers\' shooting animation, and the tower drawn in again at the size the game needs.</p></main></body></html>')
open(S+'page/index.html','w').write(''.join(H))
import os; print(os.path.getsize(S+'page/index.html')//1024,'KB')
