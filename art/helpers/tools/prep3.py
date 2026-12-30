"""prep3.py: second tries: the ranger's shot, the mason's taps on the wall, the climb."""
import json
from prep import an,END
G=[]
for s in (2,3,4):
    an(G,'ranger','src/ranger.png','He turns the longbow toward the right and sets one arrow on the string, then draws the string and the arrow back to his cheek: the bow bends, the arrow lies level across it. He holds the full draw, then lets go: the string snaps straight and the arrow is gone. He lowers the bow back to rest. Only one arrow, never seen in the air.'+END,16,f'ranger_attack_{s}',seed=s)
for s in (2,3):
    an(G,'mason','src/mason.png','He works with the mallet: lifts it up beside his head, then knocks it down on something at belly height in front of him to the right, lifts it and knocks it down once more, a clear full movement of the arm each time, then lifts it back to where it was. No sparks, no dust.'+END,16,f'mason_work_{s}',seed=s)
an(G,'mason','out/mason_ladder/0.png','Seen from behind, he climbs in place, hand over hand: one hand reaches up while the opposite knee lifts, then the other hand and the other knee, evenly. The mallet hangs still from his belt. The body stays in the middle of the picture. We only ever see his back. No ladder drawn.',8,'mason_climb','north')
json.dump(G,open('g.json','w'),indent=1)
