"""page.py <out.html>: the helpers' animation page (every move playing). It borrows the castle people's page (art/castle-people/tools/page.py); then scripts/page-comments.py."""
import os
SRC=open(os.path.dirname(os.path.abspath(__file__))+'/../../castle-people/tools/page.py').read(); CP=os.path.dirname(os.path.abspath(__file__))+'/../../castle-people'
exec(SRC[SRC.index('import sys'):SRC.index("R=H+'/../heroes/'")])
R=H+'/../heroes/'
for h in ('aldric','wren','osric','ysolde','hale'):
    d=R+f'{h}-pixellab/frames/idle/'; im=Image.open(d+sorted(os.listdir(d))[0]).convert('RGBA'); b=im.getbbox(); im=im.crop(b); S[h+'/idle']=dict(src=uri(im,lossless=True),n=1,w=im.width,h=im.height,ms=1800,ox=im.width//2,oy=im.height)
g=[Image.open(f'{CP}/frames/guard/idle/frame_{i:02d}.png').convert('RGBA') for i in range(8)]; s=Image.new('RGBA',(512,64)); [s.paste(x,(i*64,0)) for i,x in enumerate(g)]; S['guard/idle']=dict(src=uri(s,lossless=True),n=8,w=64,h=64,ms=1800,ox=30,oy=60)
Image.open(f'{CP}/round1/castle/empty0.png'); BG=Image.open(f'{CP}/round1/castle/empty0.png').convert('RGB').crop((0,50,600,1060))
SP=[]
for i,(f,h) in enumerate((('squire','aldric'),('ranger','wren'),('templar','osric'),('guard','hale'),('apprentice','ysolde'))):
    x,y=(70,150+i*165) if i<4 else (110,900); SP+=[[f'{h}/idle',x+100,y],[f,x,y+4],[f,x+200,y+4]]
SP+=[['mason/hammer',440,700],['hod/hand',480,590],['setter/pick',440,840]]; SP.sort(key=lambda s:s[2])
W5=[('idle','Standing'),('walk','Walking'),('front','Coming down'),('back','Going up'),('attack','Fighting')]
G=[('The heroes\' followers',[('squire','Squire',W5,"Squire 1's armour with squire 2's helmet, feather and beard, as you asked."),('ranger','Ranger',[*W5[:4],('attack','Shooting')],'He sets an arrow, draws the string to his cheek and lets go.'),('templar','Templar',W5,"Templar 2 with templar 1's round sun shield, as you asked."),('apprentice','Apprentice',[*W5[:4],('attack','Casting')],'His orb is pale blue. In the game his magic bolt is purple today, so I would turn the bolt pale blue to match.')]),
('The builders',[('mason','Master mason',[('run','Running'),('climb','Climbing'),('hammer','Hammering'),('jump','Jumping down, cheering'),('work','On the castle wall')],''),('hod','Labourer',[('runload','Running with timber'),('hand','Handing a stone up'),('run','Running home')],''),('setter','Stone setter',[('runload','Running with a stone'),('pick','Lifting and tossing'),('run','Running home')],'')])]
exec(SRC[SRC.index('def person('):SRC.index("P=f")])
t=SRC[SRC.index("P=f"):SRC.index("open(sys.argv[1]")]
def rep(a,b):
    global t
    assert a in t,a; t=t.replace(a,b)
rep('Crownguard Castle People (PixelLab)','Crownguard Helpers (PixelLab)')
rep('Animation review page for the pixel-art tower defense game Crownguard: the picked gate guards, militia, wall archers and court wizards, each with every move playing, a comment box under each, and all of them on the castle.',"Animation review page for the pixel-art tower defense game Crownguard: the heroes' followers (squire, ranger, templar, apprentice) and the three builders, every move playing, with a comment box under each.")
rep("The castle's people, moving","The little helpers, moving")
rep('These are your ten picks with your notes done and every move drawn. Leave a note under anyone who looks wrong. Nothing here is in the game yet.','These are your picks with your notes done and every move drawn. Leave a note under anyone who looks wrong. These seven are not in the game yet.')
rep('<canvas id="cas" width="920" height="1270" role="img" aria-label="The castle with all the new people standing, shooting, casting and fighting on it, beside Hale and Aldric">','<canvas id="cas" width="600" height="1010" role="img" aria-label="Each hero between his two followers, with the three builders at work beside them">')
rep('#cas{{border:4px solid var(--gold);width:100%','#cas{{border:4px solid var(--gold);width:100%;max-width:600px')
rep('const a=S[k+"/attack"],d=S[k+"/idle"]','const a=k.includes("/")?0:S[k+"/attack"],d=S[k]||S[k+"/idle"]')
rep('ms)put(cas,a,fr(a,t),x,y,2,1);else put(cas,d,fr(d,T+i*310),x,y,2,1)','ms)put(cas,a,fr(a,t),x,y,2);else put(cas,d,fr(d,T+i*310),x,y,2)')
rep('const a=o.e.dataset.c.endsWith("attack")','const a=/attack|hand|pick|jump/.test(o.e.dataset.c)')
rep('.m5{{flex-wrap:nowrap}}','.m5{{flex-wrap:nowrap}}.g3 .ps{{display:grid;gap:20px}}')
exec(t); open(sys.argv[1],'w').write(P); print(len(P)//1024,'KB')
