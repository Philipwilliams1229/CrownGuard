#!/bin/sh
# The towers' people on the road, as PixelLab drew them (art/briefs/newhalls-build.md): every man's game clips, from
# art/halls/game/units/<name>.json, into src/render/pix/newunits/<name>.js (GENERATED; the sets garrison.js, covert.js and
# water.js there read them). One line a set; run with names to build only those: sh scripts/build-hall-units.sh knight paladin
cd "$(dirname "$0")/.." || exit 1
GARRISON="knight paladin champion errant errantBow errantRider"
COVERT="blade_base blade_a blade_aa blade_ab blade_b blade_ba blade_bb"   # frames: art/halls/game/units/tools/blades.py
for f in ${*:-$GARRISON $COVERT $WATER}; do
  node scripts/build-pixellab-hero.mjs "un_$f" --manifest "art/halls/game/units/$f.json" --out "src/render/pix/newunits/$f.js" || exit 1
done
