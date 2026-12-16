# Cape options (2026-12-16, owner: "we cooked too hard with hales cape so now aldric and ysolde need theirs upgraded. Movement wise.")

Not used by the game until the owner picks. Each folder holds walk (side), front (toward us), back (away) and idle, 8 frames at 88x88, as PixelLab drew them.

- capeA: PixelLab character 9e53545a, pixminimax template "walking" (group 521a0827, as Hale's walk) + idle pixminimax "cape stirring in a light breeze" (b97851b0).
  Weak: in the side walk he turns toward us mid-loop; front frame 7's blade is wavy.
- capeB: side walk v3 (group 0571160e), front / back pixminimax written walk (a97336fa), idle pixminimax "cape billowing in a steady wind" (8bc7c344).
  Weak: side and away walks jump a little at the loop's restart.

To use one view: copy its frames over ../frames/<clip>/, redo that clip's normal map
(node scripts/hero-normals.mjs export aldric <dir> -> create_normal_map lite -> art/heroes/normals/aldric/<clip>.png -> check),
then node scripts/build-pixellab-hero.mjs aldric. The sword bob (scripts/) belongs to today's walk and is not on these.
Tried and dropped: skeleton walk with hips +-13 / chest -+9 (e92a56fd, cape stiff), a shuffle (pixminimax custom side, a97336fa SE), a spinning stride (4a2d0e67).

## Picked: A (owner, 2026-12-16: "For aldric A, but his shield is a star not a crown")
A is now in ../frames (walk, front, back, idle), with the gold crown put back on the shield from his own pixels
(walk frames 2-6: a squeezed copy of today's front crown; scripts/crownfix/fix.py) and front frame 6's wavy blade
mended from frame 7's (scripts/crownfix/blade.py). alt/capeA keeps A as PixelLab drew it. The side walk's half-turn
was kept (the owner saw it). scripts/*.mjs (the 1-px sword bob) belonged to the old walk and are obsolete.
