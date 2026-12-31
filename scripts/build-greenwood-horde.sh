#!/bin/sh
# The Greenwood horde redone with PixelLab (art/briefs/pixellab-hordes.md): every foe's game clips, from
# art/hordes/greenwood/game/<foe>.json, into src/render/pix/newfoes/<foe>.js (GENERATED; pixrigs.js NEW_FOES reads them).
cd "$(dirname "$0")/.." || exit 1
for f in slinger goblin goblin-bare orc armored troll shaman hobgoblin necro wolf boarrider boarMount bat trollwarlord goblinking goblinking-left; do
  n=$(echo "$f" | sed 's/-bare/Bare/; s/-left/Left/')
  node scripts/build-pixellab-hero.mjs "gw_$n" --manifest "art/hordes/greenwood/game/$f.json" --out "src/render/pix/newfoes/$n.js" || exit 1
done
python3 art/hordes/greenwood/warlord/rock.py   # the boulder he throws, in the air (render/bombs.js)
python3 art/hordes/greenwood/ironhob/axe-game.py   # the axe the Goblin King throws, turning in the air (render/bombs.js)
