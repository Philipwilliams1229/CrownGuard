# The campaign map's undiscovered land: a concept round (2026-12-21)

**The owner's words:** "lets try a look without clouds. Hmmmmmmm. some other way to show that the area is undiscovered? and id
like it to work within an area as well, so for example the first mission would clear that area, and then as the player
advances to the next level, the clouds ( or whatever) clear from the map. be creative." Before that, of a grey mist: it should
"hide more of the maps underneath". The King's city (the Citadel) always stays in view: the story starts there.

**Work in** `/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/new-world-map` ONLY (a worktree on branch
`new-world-map`; `cd` there in every command). You own exactly ONE file, `concept/veil-<x>.js` (plus art files of your own
in `concept/veil-<x>/` if you need them). Edit nothing else, run no git command that changes anything, start or stop no server.

**What already works** (`src/ui/mapVeil.js`: read it first, whole; it is short): each level owns a patch; winning opens it; the
next stop has a small clearing with its road. You only draw what the HIDDEN part looks like and its EDGE. Your file's default
export is `{ reach, paint(ctx, env) }`; `env` is documented above `drawVeil`. `cloudCover` in `src/ui/worldMap.js` is a worked
example (today's look, `.shots/veil_today.png`: far view with 0, 6 and 22 levels won; close view, opening).

**The story** (art/STORY.md): a kingdom in decline; the campaign is a comeback, holding one place after another.

## Every option
- Hides the land properly: nobody should be able to read the towns, roads or rivers under it. A hint of what kind of country
  waits (one per chapter: green vale, frozen north, haunted fen, the crownlands) is welcome, never the real map dimmed.
- Covers the sea of hidden stretches too, in whatever way suits the idea, or leaves the open sea alone: your call, but the
  coast must not give an ugly cut, and the whole-continent view with 0 won must look like a picture you'd want to frame.
- The EDGE is the star: it is what the player looks at for sixty levels and what moves when a level is won. Work on it most.
- Pixel art in the map's own manner (hard pixels, stepped tones, clusters; sun from the upper left; no blur, no smooth
  gradients, no soft alpha ramps: dither or step). At px 1 / 2 / 4 the same design at that sharpness: place features in map
  units from hashed world positions so neighbouring tiles agree exactly (NO SEAMS: a feature crossing a tile's edge is drawn by both).
- The markers, gold road, blue ribbons and chapter ribbons lie over it: they must read on it. No red (that is the enemy's), no
  real-world religious signs, no lettering.
- Fast: `paint` under about 25 ms for a 512 tile on this Mac (it is run ~20 times while a patch opens; sprites baked once in
  module scope are free). Write per-pixel loops over one ImageData, no per-pixel canvas calls.
- F is a distance, so the look must hold while the edge moves (texture anchored to the land, not to F).

## The options
- **A. The mapmaker's chart.** Undiscovered country is the bare old chart: warm parchment with only what a mapmaker guessed,
  in faded brown ink: little pen-drawn hills, tufts, dunes, waves and a sea beast or two, a dotted guessed coastline that does
  not match the real one, a compass rose. Discovered country is painted in, in full colour. The edge: wet watercolour soaking
  into the paper (a dark pigment rim, a few blots ahead of it, ink lines half painted over). The world gets painted as it is won.
- **B. The long night.** The kingdom's lights have gone out: undiscovered country is deep night, near-black blues with only a
  moonlit suggestion of ridges and treetops (invented, stepped, not the real map). Every place held lights its own country again:
  the edge is lamplight giving out, warm dithered bands into dusk violet into night. Out in the dark a few small far lights
  tell who waits: goblin campfires (orange), ice-blue in the north, witch-green in the fen, cold steel-white in the crownlands,
  each thin and few, more by a boss's lair. The Citadel is the one great light in the dark.
- **C. The torn map.** The kingdom's map was torn to pieces: undiscovered country is MISSING, and the King's dark oak war table
  shows through the hole (planks, grain, knots, dents, a candle's wax drips, a dagger scratch, a brass tack or two, maybe a few
  loose blank scraps). The edge: torn paper with thickness: a ragged pale fibrous rim, curled lips here and there, its shadow
  falling on the wood to the lower right. Winning a level lays its piece back in, its torn seams mended.

## Look at your work
`sh .shots/veil.sh <job> ...` (several jobs at once; ~6 s) -> `.shots/veil_<name>.png`. Name yours `<x>_...`.
job = `won,w,h,dpr,name,view[,t0:t1:n]`, view = `far` | `near` | `x:y:zoom`; `t0:t1:n` = frames of the last won level's patch opening (prints ms a step).
The set to judge by: `<x>,0,900,700,1,<x>_f0,far` `<x>,6,900,700,1,<x>_f6,far` `<x>,22,900,700,1,<x>_f22,far` `<x>,48,900,700,1,<x>_f48,far`
`<x>,6,1180,820,2,<x>_n6,near` `<x>,18,1180,820,2,<x>_n18,near` `<x>,6,844,390,3,<x>_open,near,0:1:6`. Wins 0-14 are the Greenwood (lower and left),
15-29 the frozen north, 30-44 the fen (south), 45-59 the crownlands (middle). LOOK at every picture (Read it, crop with `magick`).

## Before you report
Every shot of the set looked at, far AND near; seams checked (a near shot with a flat stretch over a tile edge: tiles are 512/px
units); a patch opening looked at frame by frame; ms a step. Report in under 150 words: what you drew, ms, and every WEAK spot
named plainly ("NOT CHECKED" / "BLOCKED" where true). Budget: about 50 tool calls.

## Log
- 2026-12-21: round 1, three artists (A Opus, B Opus, C Fable).
- 2026-12-21: the owner picked A, the mapmaker's chart ("mapmaker is sick"), the compass rose to stay after discovery. In the game as
  `src/ui/mapChart.js`; B, C and the clouds were removed (they are in git history at d9c8409e). `?veil=` is gone with them.
- 2026-12-22: a won patch is painted in with watercolour strokes; the volcano isle stays undiscovered.
- 2026-12-22, later: brush strokes turned down; the patch soaks outward like colour on wet paper, no visible droplets.
