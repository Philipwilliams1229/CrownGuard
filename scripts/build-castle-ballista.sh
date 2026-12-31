#!/bin/sh
# The Gate Ballista as PixelLab drew it (art/castle-ballista/README.md): its three looks, from art/castle-ballista/game/<1|2|3>.json,
# into src/render/pix/newunits/cp_ballista<1|2|3>.js (GENERATED; read by castleballista.js there).
cd "$(dirname "$0")/.." || exit 1
for f in 1 2 3; do
  node scripts/build-pixellab-hero.mjs "cp_ballista$f" --manifest "art/castle-ballista/game/$f.json" --out "src/render/pix/newunits/cp_ballista$f.js" || exit 1
done
