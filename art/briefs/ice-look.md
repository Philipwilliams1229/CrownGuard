# The frozen-solid look, a concept round (2026-12-30)

The owner: "Let's rework the frozen solid look. 3 options pls", and "No Pixellab": every pixel here is drawn by our own code.
CONCEPTS ONLY: nothing in `src/` changes until the owner picks.

A foe is FROZEN SOLID for 1 to 2.6 s by the Warden Mage's ring of ice (her main power now, every 6 s, a crowd at a time) or Ysolde's
Freeze Blast. He is a statue meanwhile (his picture holds still), and soldiers hit him half again as hard.

**Today** (`src/render/fx.js` `iceShell`, `crustSprite`; look at `.shots/ice_today_look.png`): a see-through block over the body on a snowy crust. Weak:
- the see-through part is a checkerboard of dots: a grey veil that hides the foe and does not read as ice;
- every foe wears the SAME picket-fence block, whatever his shape: not HIS ice; an orc's raised axe and a troll's club poke out of it unfrozen;
- pale and flat: no thickness, no real light and dark, so it does not say "solid";
- the snow crust under him is heavier and brighter than the ice, and it hangs in the air under a frozen bat;
- it appears as a flat-topped slab rising, and it thaws by going faint with two cracks: no snap to either.

## The three options (one file and one artist each)
- **A, "Ice statue"** (`concept/ice-look-a.js`, Opus): the foe himself HAS TURNED TO ICE. His own drawing recast in a blue ice ramp that keeps his
  shading and features (you still know at once it is the orc: a hint of his own colour deep inside is welcome), glassy highlights on the
  sunward edges, a bright rim, short icicles hanging off what overhangs (chin, elbows, axe, belly, wings), frost on the shoulders. No block at all.
  The weapon is frozen too. Set `export const ownsBody = true` if you repaint him whole.
- **B, "Clear crystal"** (`concept/ice-look-b.js`, Opus): he is caught INSIDE a chunk of clear, cut ice that follows his own shape (built from
  his silhouette's outline pushed outward and cut to a few big straight facets, weapon included; a wolf's is long and low, a troll's huge). The middle is
  CLEAR (his colours and face read, only cooled a little: solid low alpha, never a dot screen); the ice is told by hard
  facet edges, one big lit face, one deep blue shaded side with real thickness, a few hard glints.
- **C, "Seized by ice"** (`concept/ice-look-c.js`, Fable): jagged ice crystals burst up out of the ground and close round him: big spikes, lit left / shaded
  right, some behind him and some in front, gripping legs and body to about the chest and up a raised weapon arm, while his head and shoulders stay
  free of crystals but rimed white-blue. Bold and spiky at a glance. (Your own take on it is welcome if it is stronger.) A flier has no ground:
  his crystals burst out from his own body.

## Every option must
- **Say "frozen solid" at game size in half a second**, in a crowd: the bottom strip of the look sheet (zoom 1) is the test. Not to be mistaken for the
  cold mist (the slow: thin blue haze at the outline), for the pale white flash of a hit, nor for a bone-pale risen foe.
- **Let the player tell WHO is frozen** (goblin, orc, wolf, troll, bat).
- **Fit any foe from his own silhouette** (`f.sil`), nothing hand-placed for one figure: ~70 foes wear it, in side, front and back views, weapons out at any angle.
- Pixel art: 1 art px is the unit, whole pixels, hard stepped tones (4-6 of them, a cool ramp from near-white to deep blue `#2c5580`-ish; darkest never black),
  a one-pixel tinted outline, ONE sun from the UPPER LEFT. No blur, no gradients, no dot-screen / checkerboard see-through, no thin noise.
- Stay light on the ground: at most a small frost patch about as wide as his stance, dimmer than the ice; none in the air under a flier.
- **Three beats:** it SNAPS on (`f.grow` 0..1 in ~270 ms: frames 6, 7, 8), HOLDS nearly still (1.9 s; one glint travelling now and then, nothing that
  flickers), and BREAKS (`f.thaw` 0..1 over the last two frames, 29 and 30: cracks, then chunks parting; frame 31 he is free and walking.
  You may draw falling shards in `export const after = (c, f) => {}`, called for frames 31-35 with `f.after` 0..1).
- Be cheap to build later: everything a function of (figure frame, one of ~4 grow steps, ~6 hold steps, ~2 thaw steps), so each bakes once to a
  small canvas and is stamped. No per-frame randomness: use a hash of positions.

## The contract
`ice-look-lab.html` (the lead's: read it, don't edit it) imports `/concept/ice-look-<x>.js`, which exports:
`note` (one plain sentence for the owner), `over(c, f)` (after the body), optional `under(c, f)` (before it), optional `ownsBody` (true: the lab does not
draw the body in the ice, you do), optional `after(c, f)`. `c` is translated to his feet, 1 unit = 1 art px, y up is negative. `f`: `sil` (`cv` his frame, already
facing his way, draw it at `-ax, -ay`; `has(x, y)` and `rgb(x, y)` in px from the feet; `xl, xr, top, bot`), `type`, `face`, `fly`, `seed`,
`T` (height), `i`, `t` (s since caught), `grow`, `thaw`. Cache your own work per `f.sil` (a WeakMap on `f.sil.cv`).
You may import nothing from the game but may read anything; never edit `src/`, the lab, or another option's file.

## Look, budget, report
- Dev server on http://localhost:5173 (running: never stop it). `node scripts/shoot.mjs "/ice-look-lab.html?opt=<x>&clips=axe,wolf" "" 6000` writes
  `.shots/ice_<x>_look.png` (each clip at 8 moments, zoom 3, then a zoom-1 row) and the strips. Clips: crowd, goblin, orc, axe (orc, axe raised), wolf, troll, bat.
  Work on one or two clips; crop with PIL (images over ~1500 px are shrunk when you read them); finish with all seven. `node --check` after every edit.
- Scratch only in `/tmp/claude-0/s/906829226933/scratchpad/ice-<x>/`. No git, nothing outside the repo, no PixelLab, no agents of your own.
- About 40 tool calls; two or three look-fix passes. Judge at zoom 1 FIRST, then zoom 3, every clip.
- Report in a few lines: what you drew, what you looked at, what is WEAK or NOT CHECKED, plainly.

## Fix pass (same day; each in `concept/ice-look-<x>-fix.js`, the originals untouched; lab `opt=<x>-fix`)
The advisor's recipes, after the lead saw every look on a packed column (new clip `column`; `.shots/ice_cols.png`).

**A, the face** (all in `carve`): (a) flood-fill pale near-grey pixels (`lum > 185`, max - min channel < 45): pieces up to `max(6, T*0.12)` px (tusks, teeth) tone 5 whole,
no lone-pixel smoothing; bigger ones (fur collar, belly) tone 4 flat, 3 where the plane's sun < -0.3, never 5, no `loc` darkening. (b) in `near()` cap lum at 165 for
the pixel and its neighbourhood, so skin beside white fur is not hatched navy. (c) a quiet face: find the eyes BEFORE the tone loop; an ellipse at their middle, rx
`max(4, T*0.13)`, ry 1.2 rx, centred 0.3 ry below them, gets ONE sun value, `v = 0.6*r + 0.26*(0.5 + sun*0.5) + 0.14*loc`, fills held to tones 2-4, tone 1 only where
`loc < -0.6`, no thickness step, glass streaks or lip icicles there. (d) bigger planes: `cell = max(5, round(T/9))`. No eyes found = no face zone (never guess a head).

**B, the snap**: frame 7 fills opaque white, which at game size is a paper cut-out or a hit flash. Make it a white rim and white facet edges with him still seen inside.
Also: on frames 31-32 no falling slab may cross his face.

**C, the thicket** (`layoutOf`; a little of `rime` and `bake`): 5 crystals a foe (6 if wide), fatter, leaning IN: drop the outer back one, the two `small` front ones, one wide
extra. Back tall `+face*5` at `cx - face*hw*0.9`; back second `-face*7` at `cx + face*hw*0.9`; front big `face*10`; front second `-face*14`; one front stub dead centre (oy 3, 0 deg,
`H1*0.2` long, `H1*0.07` wide). `H1 = min(0.72*T, 1.1*U)` (wide 1.0*T), front big 0.5 of H1; mains 0.14 of H1 wide, the rest x1.3. THE FENCE RULE: no tip or base leaves his own
silhouette's width (`xl - 2 .. xr + 2`): pull the angle toward upright in 4-degree steps, then clamp. Weapon: one crystal at the tip, not two. `rime` below the frost line
0.78 -> 0.92, so legs and crystals are one block. Snap chips at most 4 px sideways. FLIERS: a hanging clump, never across the body or face: four crystals pointing down from
the lowest pixels of four columns under the body (`180 + {-28, -8, 10, 30}`, lengths `R * {0.45, 0.85, 0.65, 0.35}`, width 0.16 of length, the second one behind), one short one
per wing (`180 -+ 40`, `R*0.3`); the body sheathed (0.8), the wings 0.5.

These are recipes, not orders: if a number looks wrong on the sheet, change it and say so. About 15 tool calls. Report in five lines.

## Picked and built (2026-12-30)
The owner: "A is great. This is the one. But let's not have ice affect flying foes. The slow aura would. But frozen flyers makes no sense." A fixed is in the game: `src/render/icestatue.js`.
