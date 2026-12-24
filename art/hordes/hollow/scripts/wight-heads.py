"""wight-heads.py [front.png back.png]: the Barrow Wight's head from the front and back, redrawn to match his side view: the
low, flat-topped dark crown, grey hair at the sides, gaunt pale face over the white beard; from behind the same crown with
the grey hair falling from under it. One hand-pixelled drawing a view in the side view's own colours, set on every frame of
frames/wight/walk/{south,north} at his hover. Always reads the round-domed frames kept in frames/wight/old-dome/, so it can
be run again. Then rewrites the front view's eye pixels in frames/wight/eyes.json."""
import json, os
from PIL import Image
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../frames/wight/")
h = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
L = {  # every colour is in walk/south-east
 'k': h('0a0d28'), 'j': h('1b2330'), 'd': h('28323e'), 'c': h('334347'), 'b': h('485a54'), 'o': h('596570'),
 'g': h('697d7f'), 'e': h('7c8691'), 'p': h('919aa9'), 'i': h('a5afb2'), 'q': h('c3c8d0'), 't': h('dcdedb'),
 'm': h('f0f3f8'), 'l': h('03e5c1'), '_': (0, 0, 0, 0)}
# '.' keeps the pixel as it was, '_' clears it
FRONT = (25, 16, [
 "__________",
 "__________",
 "__________",
 "__kkkkkk__",
 "kkbbcccdkk",
 "kbebcccddk",
 "kegcccccek",
 "keilqmliek",
 "kioqqpoqek",
 "kgiqddpigk",
 "kekiqqikgk",
 ".g......o."])
BACK = (26, 13, [  # two rows higher than the front's crown: seen from above and behind, or he reads as a headless collar
 "____________",
 "____________",
 "____________",
 "___kkkkkk___",
 "_kkbbcccdkk_",
 "_kbebcccddk_",
 "_kbbccccddk_",
 "_kebccccdgk_",
 ".kiecgdcgek.",
 ".kiqeigcgik.",
 "keiqepigeiok",
 "eiqeepiepieg",
 "eiqepiepieg.",
 "eiqgeiepieg.",
 ".iqgeiepig..",
 ".eigdiepeg..",
 "..g..eig...."])
HOVER = [0, 0, -1, -3, -3, -3, -2, 0]  # how far the head has risen in each frame (measured, both views)

def stamp(view, art):
    x0, y0, rows = art
    for k, dy in enumerate(HOVER):
        n = f"/frame_{k:03d}.png"
        im = Image.open(F + "old-dome/walk/" + view + n).convert("RGBA")
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c != '.':
                    im.putpixel((x0 + i, y0 + j + dy), L[c])
        im.save(F + "walk/" + view + n)

stamp("south", FRONT)
stamp("north", BACK)
x0, y0, rows = FRONT
eyes = [(x0 + i, y0 + j) for j, r in enumerate(rows) for i, c in enumerate(r) if c == 'l']
E = json.load(open(F + "eyes.json"))
E["walk/south"] = [[[x, y + dy] for x, y in eyes] for dy in HOVER]
json.dump(E, open(F + "eyes.json", "w"), separators=(",", ":"))
