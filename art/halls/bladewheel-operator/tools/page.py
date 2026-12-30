"""Adds the real-board still and the search words to the concept page. argv: in still out"""
import sys,base64
h=open(sys.argv[1]).read(); b=base64.b64encode(open(sys.argv[2],'rb').read()).decode()
h=h.replace('</title>','</title>\n<meta name="claude:search" content="A concept page for Crownguard, a pixel-art tower defense game: five medieval operators for the Bladewheel tower shown as playing loops beside today\'s, with a comment box under each to pick one.">',1)
fig='<div class="band" style="padding-top:0"><figure><img alt="Six Bladewheels side by side by the road" style="display:block;width:100%;border-radius:12px" src="data:image/webp;base64,'+b+'"><figcaption>On The Vale Road (Greenwood 1). Left to right: today, A, B, C, D, E.</figcaption></figure></div>\n'
h=h.replace('<div id="groups"></div>',fig+'<div id="groups"></div>',1); open(sys.argv[3],'w').write(h)
