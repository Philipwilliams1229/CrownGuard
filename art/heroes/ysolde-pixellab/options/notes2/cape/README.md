# Ysolde's walks: today's legs, a cape that flows more (2026-12-16)

Owner: "Don't change her walking animation as far as legs go, just make the cape flow a bit more." Each walk is
today's frames with the emblems off (../clean/frames/<clip>) and only the cape reworked from her own pixels, by an
Opus artist; 0 PixelLab generations. Legs, feet, body, hair, robe: today's, pixel for pixel. No new colours.
- walk/: the side cape sheared back, a trail of 1-4 px per frame (scripts/walk-cape.mjs, reads walk-lib.mjs as lib.mjs).
- front/: the left flap's free edge swings out up to 3 px more in one smooth cycle, the right strip opposite; the
  staff's top lifted 1 px on frames 2,3,6,7 (scripts/front-make.mjs; front-lib.mjs = its lib.mjs).
- back/: the hem sways -2..+2 px side to side, pinned on the staff side (scripts/cape_back.py + pimg.py, classes.py);
  frame 4 got one outline pixel by hand at (41,64).
The scripts were written in the scratch folder and expect their inputs there; they are kept here as the record.
Page: private Artifact "Crownguard: Ysolde, same walk, cape flowing".

## Round 2 (same day): side and back redone
Owner: walking away "very lackluster compared to aldric and hale"; sideways "They look exactly the same" (the first pass
moved 25-35 px a frame). Both redrawn per frame by the same Opus artists against Aldric's and Hale's capes:
- walk/: the outer flap swings back from the shoulder and widens down the cape, opening on push-off (frames 2, 6) and
  closing on landing (0, 4); the hem tip sweeps x 23-29 and lifts ~5 px; 36-115 px a frame (scripts/walk-cape2.mjs).
- back/: a new cape shape every frame: sway ~3.4 px at the hem, the hem tilting left and right in turn, folds
  rippling, the free corner flaring; 104-295 px a frame (scripts/cape_back2.py; settings S_HEM DIP RIP FLARE FLY LAG).
Weak: the side flap at full open goes nearly flat; from behind her hair hides most of the cape.
front/ is unchanged (approved).
