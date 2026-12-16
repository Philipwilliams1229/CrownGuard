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
