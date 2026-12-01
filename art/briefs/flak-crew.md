# The Flak Crew: its look (concept round, 2026-11-30)

## The ask
The owner replaced the Powder Works final "Dragon's Breath" with **the Flak Crew** (their pick from five ideas)
and asked for its look: "Design the look". Two independent pieces, each drawn as A / B / C:
1. **The air burst**: what the game shows when the bombardier's charge bursts IN THE AIR among fliers.
2. **The hall**: the Flak Crew form (rank4 `ab`) of the Powder Works building.

## What the Flak Crew does (the rules are built; only the look is missing)
- The bombardier throws at a FLIER in reach first. His charge flies up to it and bursts **in the air** at the
  flier's body; 14 shards fly out up to 60 world (120 art px) and strike only fliers. Each air burst hits 4x
  harder than a ground one. With nothing flying he throws on the ground like the Bombard Yard (that look stays).
- The musketeer shoots fliers first. No fire anywhere (that was Dragon's Breath).
- The path it sits on, the Bombard Yard, cracks armour; its sister final, the Grand Battery, is "a storm of
  iron on crowds" with two gilt mortars. The Flak Crew must look like ANTI-AIR, not like either of those.

## What is weak today
- **Burst** (strip `TODAY` in the round's lab row): it is the GROUND charge's blast drawn up in the air: a
  yellow glow disc lying flat as if on the ground but floating among the bats, a grey smoke puff that is the
  ground bomb's, and the shards fly out on the ground's squashed ring. Nothing says "high up".
- **Hall**: the Flak Crew wears the Bombard Yard's store exactly (the Dragon's Breath brazier and charred
  stone were switched off). It looks identical to its own path. Nothing points at the sky.

## The air burst: options (one artist each, one file each)
- **A (Opus): the black flak puff.** A hard white-gold flash at the heart for a frame or two, then a DARK,
  sooty, lumpy smoke ball with an orange core glowing through it that grows, hangs in the air and thins.
  The shards streak out as short bright lines in every direction (the full circle, not only sideways), a few
  hot fragments drop toward the ground. The bats it catches flash pale.
- **B (Opus): the star shell.** A powder "star shell" (a firework of war): a crisp starburst of sparks flying
  out in a sphere, each spark leaving a short trail that droops with gravity, a crackle of small secondary
  pops at the ends, little smoke. Gold and white, not the fire mage's orange, not the wizard's purple.
- **C (Fable): your own design.** Read the rules, today's weak strip and the two above, and design the
  burst that best says "high in the air" at game size. One idea to start from or ignore: a light flash cast
  on the ground directly beneath the burst (a quick ring of light or a shadow-burst), so the eye reads the
  height between them.

Every burst option keeps:
- The game's clock: the blast's main picture is over by ~320 ms (`BURST_MS`), the shards' flight ~230 ms
  (`SHARD_MS`); smoke may linger and thin until the loop ends (640 ms), gone by then.
- Drawn in the AIR: nothing lies on the ground except, at most, a faint light or shadow under the burst.
- The shards: 14 of them, flying to the shard reach (`REACH` 120 art px RADIUS, so they leave the cell as TODAY's do; the squash `0.8`
  north-south is fine), visibly iron (they are what does the harm).
- Art rules (`art/STYLE-GUIDE.md`): one sun, upper left; stepped / dithered alpha (`fifth`, `bay`), no
  smooth gradients over large areas; the tinted one-pixel line where a shape has an edge (smoke ball, sparks
  need none). Must read at GAME SIZE (1 art px = ~1 screen px on a phone): judge the 1x strip first.

**Files** (own ONLY yours): `concept/fx-r22-a.js` (A), `-b.js` (B), `-c.js` (C). Export `note` (one plain
sentence: what you drew) and `paint(c, e)`: `c` is a canvas 2D context in ART PIXELS with (0, 0) at the burst's
heart (the mark's body), `e.i` the frame (0-15, `FRAME_MS` 40 each), `e.p` 0..1 over the loop. The bats are
already drawn when your paint runs (`BATS` in the kit gives each bat's body; bat 0 is the mark). Helpers in
`concept/fx-r22-kit.js` (read it; do not edit it). Use only literal imports from the kit.
**Look:** the lab page `http://localhost:5173/fx-concepts.html?only=flak22` (open your OWN tab in the
built-in browser) saves every strip as `.shots/fxc_flak22_<today|A|B|C>.png` (1 art px a pixel, 16 frames of
132 x 108). To see it enlarged run the lead's viewer:
`python3 <the lead's scratchpad>/flak/sheet.py .shots/fxc_flak22_A.png 132 <your out.png> 3 4` (the lead gives
the path in your prompt). Look at the 1x strip too.

## The hall: options (one artist each, one file each)
Read `art/STYLE-GUIDE.md` "The new halls" and `art/briefs/hall-artist.md` first. Each option is a whole copy of
`src/render/pix/hall-gunpowder.js` (`concept/flak-hall-a.js`, `-b.js`, `-c.js`) where ONLY the Flak Crew form
(`r4 === "ab"`) changes. `dragon` is forced false in the copy; add your own `flak = r4 === "ab"` branch.
- **A (Opus): the sky mortars.** The Bombard Yard's store, with its mortar(s) cocked steeply UP on a timber
  swivel bed, racks of fused shells (short fuses, painted bands), a wind-vane or streamer on a pole for
  judging the wind aloft.
- **B (Opus): the swivel gun tower.** A raised gun platform or pivot post on the store with a long bronze
  swivel gun (a falconet) pointing skyward, a crow's-nest lookout, a spyglass on the rail.
- **C (Fable): your own design.** Whatever best says "they shoot the sky" next to its siblings at game size.

Every hall option keeps:
- **THE CREW DECIDES THE BUILDING**: the bombardier and the musketeer stand exactly where they stand now
  (the deck, its height and its rail). Never move a crew spot (the engine starts shots from them).
- The same footprint: nothing on the ground beyond what the Grand Battery (`aa`) already covers (the halls'
  spacing is measured from the art). Stay inside `BOX`.
- The Powder Works' style: the store's stone and door, the Bombard Yard's red path colour on the pennant,
  outline C, one sun (`sun` as the file already uses it), lit / shaded faces as the rest of the file does.
- Distinct from `a` (Bombard Yard) and `aa` (Grand Battery) at game size: render all three side by side.

**Files** (own ONLY yours): `concept/flak-hall-<a|b|c>.js`. Never edit `src/`.
**Look:** `node scripts/hall-render.mjs hall=gunpowder mod=concept/flak-hall-a.js styles=B forms=a,aa,ab zoom=4 tag=flakhall_a`
-> `.shots/flakhall_a.png` (and `zoom=1` for game size). `crew=0` hides the figures.

## Budget and report
About 50 tool calls each. Two or three look-fix passes. Never run git that changes anything, never edit
outside your files, never search outside the repo, never stop the dev server.
**Before you report:** look at every frame (burst) or every form (hall) at zoom AND at game size; name each
WEAK spot plainly ("WEAK: ..."), never shrugged; say "NOT CHECKED" for anything you could not look at.
Report: what you drew (two or three sentences), the files, the shot paths, the weak spots.

## Fixes (2026-11-30, Fable's recipes for the named weak spots)
Applied by each option's own artist in a `-fix` copy (`concept/fx-r22-<x>-fix.js`, `concept/flak-hall-<x>-fix.js`);
the originals stay, and the page shows both. The fixed bursts render in the lab row `flak22fix`
(`fx-concepts.html?only=flak22fix` -> `.shots/fxc_flak22fix_<A|B|C>.png`).
- Burst A: bats flash at 0.4 for one frame plus a small white hit spark (bat 0 none); the puff climbs ~14 px
  (`cy = -7 - t * 0.022`) and peaks at R 11; 5 unequal lumps, three soot values, the core hard-edged to 240 ms.
- Burst B: 18 sparks to 46, 2x2 white heads to 160 ms, the 3 px of trail at the head 2 px wide gold, alpha >= 0.6
  before 240 ms; 3x3 white pops with a 5-px cross; C's dark iron shards. If still thin: the quiet option.
- Burst C: the air ring's far half skips the bats above the heart and draws at 0.6; smoke tones `#a8a49a` /
  `#807c74`, solid before 320 ms, `LIFT` 20 and starting 5 px higher.
- Hall A: barrel ~40% longer at ~70 degrees, a brass muzzle band, a pale steel highlight, shifted 4-6 px left so
  the muzzle stands clear of the dark courses; two timber cheeks with a brass trunnion on a short iron arc track
  and a handspike in place of the disc.
- Hall B: the gun on the head of the left deck post, dark iron ~18 px at 60 degrees up-left, flared muzzle, two
  brass bands, cascabel knob, a Y-fork yoke and a tiller; an open two-rail platform with braces in place of the
  bucket; no spyglass; BOX may grow to oy 124, h 160 if anything still tops the hats.
- Hall C: three cream-paper rockets (`#e8dcc0`, one red band, iron heads, long sticks) in one timber trough left
  of the door, leaning ~20 degrees; a plain crate of spare sticks right of the door; the kite kept but quieter
  (canvas body, red cross, plain streamer tail), and put to the owner as an open question.
