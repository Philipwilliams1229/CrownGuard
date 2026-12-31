"""page2.py <rig folder with loop*.webp, game*.webp> <out.html>: the picked ballista moving (then scripts/page-comments.py sel=".opt")."""
import sys,base64
D,out=sys.argv[1:3]; import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
SRC=open(R+'../../castle-people/round1/tools/page.py').read(); CSS=SRC[SRC.index('*{{box-sizing'):SRC.index('</style></head>')].replace('{{','{').replace('}}','}')
u=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f'{D}/{f}.webp','rb').read()).decode()
L=[('Levels 1 and 2','A slim steel bolt. One machine at level 1, two at level 2.',0,1,(300,432),'On the Forest Town gate at level 2, one bolt every 9 seconds; it was every 4.5. Level 1 has one machine, one bolt every 19.2 seconds; it was every 9.6.'),
   ('Shield-breaker','A heavy blunt ram on the bolt.',1,3,(250,432),'On the stone castle. The two machines take turns, one bolt every 8.7 seconds; it was every 4.4.'),
   ('Chain harpoon','A barbed harpoon, and a reel of chain on the stand.',2,4,(250,432),'On the stone castle, one bolt every 8.4 seconds; it was every 4.2.')]
B=''.join(f'''<section class="opt who"><h2>{n}</h2><p>{d}</p><figure class="lp"><img src="{u(f'loop{k}')}" width="1296" height="352" alt="{n}: the crew man winding, loading and waiting, aimed level, up and down"><figcaption>Level, aimed up, aimed down. Sped up here so you can see the whole cycle.</figcaption></figure>
<figure class="gm"><img src="{u(f'game{g}')}" width="{w*2}" height="{h*2}" alt="{n}: the ballista on the wall in the real game"><figcaption>{c}</figcaption></figure></section>''' for n,d,k,g,(w,h),c in L)
P=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownguard Gate Ballista (PixelLab)</title>
<meta name="claude:search" content="The picked royal blue Gate Ballista for the tower defense game Crownguard, moving: firing, winding and loading in three aims and three upgrade looks, and playing on the castle walls in the real game, with a comment box under each.">
<link href="https://fonts.googleapis.com/css2?family=Jersey+15&display=swap" rel="stylesheet"><style>
:root{{color-scheme:light dark;--bg:light-dark(#e9e2cf,#1c2438);--card:light-dark(#fbf7ea,#28324b);--ink:light-dark(#1d2438,#f1ead6);--blue:#24468f;--gold:#e8b53c;--weak:light-dark(#83400c,#f2bd84)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
{CSS}
figure{{margin:16px 0 0}}figure img{{display:block;max-width:100%;height:auto;border-radius:6px;image-rendering:pixelated}}figcaption{{margin-top:8px;max-width:60ch}}
.who{{padding:20px;margin:0 0 28px}}.who h2{{font-size:40px}}.who>p{{max-width:66ch;margin:6px 0 0}}main{{padding-top:28px}}@media(max-width:600px){{.who{{padding:14px}}figcaption{{font-size:15px;line-height:1.3}}}}
</style></head><body><div class="top"><div class="in"><h1>The royal blue ballista and its crew man</h1>
<p>Your pick, working in the real game. A man winds the crank, takes a new bolt, lays it in and waits. It turns to its target, and it fires half as often as before, at every level. It is not in the live game yet.</p></div></div>
<main>{B}</main></body></html>'''
open(out,'w').write(P); print(len(P)//1024,'KB')
