# The castle, top-down, drawn by us: three variations (2026-12-27)

A new session leads this. Branch `claude/castle-topdown`, cut from `claude/eager-johnson-b6qmkh` (the maps session: `art/maps/README.md`).
Concepts only: nothing in `src/`, no pull request, never main.

## The owner's words
- "Not good. I didn't want you to use PL generations. I wanted you to draw the castle that we have now, from the more top down look but drawn by you. In the style of PL
  that we've developed. Start a new session and have it draw me 3 different variations." Then, to the plan below: "Yeah start the new session with those three".
- Earlier: "I honestly was happy with the older layout we had. Maybe you could try redrawing it in the new style." On that redraw: "Instead of tracing exactly take some more
  liberties but keep the general layout. Pay special attention to things like the roofs, which right now just look like flat triangles."
- The maps' look: "dark fantasy designs with lighter and more vibrant colors"; "too busy ... I liked it on its simpler side"; black only in the very darkest parts of shadows.

## ZERO PixelLab generations
No PixelLab call of any kind, not edits, resizes or light maps either. Every pixel is drawn by our code. Don't use PixelLab's castle pieces (`art/maps/greenwood/round2/castle/`):
they may only be LOOKED at. The other PixelLab art (towers, ruins, trees) is the style to match, to sample colours from and to stand the castle beside.

## What went wrong (agreed with the owner)
Everything else on the map stands up and shows its front; the castle is seen from above. Its gate faces left, so it is only ever seen edge-on. The roofs mixed the two views:
front-view triangles standing on a floor plan. More shading never fixes that. The last try stood everything up and lost the top-down look.

## The camera for all three: from above, held to everywhere
- Mostly tops: walks, tower decks, merlon tops. A SHORT south face under each thing, so it has height; how tall is one number, the same for equal heights. The west wall face is a thin band.
- Roofs FROM ABOVE: a cone is a round (slightly squashed) disc with its point near the middle, pushed a little up the screen, slates in rings that close towards the point, one side lit and
  one in shade, a short shadow on the floor. A pitched roof shows its ridge and both slopes. Never a triangle.
- The gate must read as the way in although it is seen edge-on: propose how (a deep dark opening with the road running into it, big posts, a hood, lit torches, banners).
- PixelLab's finish: crisp 1-px dark line, 3-4 hard tones a surface, stones picked out here and there and not everywhere, warm sandy stone and royal blue with gold, light from the upper left,
  shadows a darker shade of the same colour.

## The three
1. **Today's castle, fixed** (`concept/castle-td-1.js`): today's layout, with proper from-above roofs and the new stone and colours. Redrawn, not traced.
2. **Today's castle, looser** (`concept/castle-td-2.js`): the same idea, fewer and bigger towers, a stronger gate, a keep that stands out. (The maps session's favourite.)
3. **A small gate fort** (`concept/castle-td-3.js`): the gate, two towers and a short wall where the road ends; forest or meadow along the rest of the right edge. It must still hold every
   crew at the top tiers (4 bowmen, 2 ballistas, 2 wizards; masons and the gate's halberdiers), on every Greenwood board.

## Turned down: don't offer these again
`art/briefs/ref/castle-turned-down-new.png` (`concept/castle-new.js`: traced, triangle roofs), `castle-turned-down-r3.png` (`concept/castle-r3.js`: PixelLab pieces standing up), and
PixelLab's castles A-H (`art/maps/README.md`). `castle-today.png` is what the game has.

## How to work
1. FIRST a tile test, by the lead: one round tower top, one cone roof, one piece of walk with merlons and the gate, drawn from above, shown at 1x and 4x beside the game's new halls
   (`art/halls/pixellab-round1/picks.png`) and the ruins on the new ground. Don't go on until they look like one game. This becomes the shared kit (`concept/castle-td-kit.js`).
2. Then one Opus artist a variation, in parallel (the owner's standing rule), each owning its one file, all on the kit.
3. Review at board size first. Known weak spots go to a Fable advisor for a fix before the owner sees them (CLAUDE.md); what is still weak is labelled.
4. One new private Artifact page: the three beside today's, on the whole map, with crews and moving flags, close-ups of roofs and gate, at least two boards with the gate at different heights,
   sunset and sunrise, damage. Pictures inlined, `scripts/page-comments.py` for comment boxes. Copy the before / after slider's CSS and script from `art/maps/tools/page_castle_r3.py`
   (it drags by touch; that file's build itself needs lost scratch files). Say plainly on it: 0 generations.
5. Plain words to the owner, levels with their number, and ask for one pick.

## Handy
- **Run once first: `python3 art/maps/tools/tone.py 7`** (23 s, 0 generations). The new ground, trees and ruins (`art/maps/greenwood/round1/tone7/`) are git-ignored, and every lab page needs them.
  The moving water frames are not rebuilt by it and not needed: leave `water=` out and rivers and sea stand still.
- `src/render/castle.js` is today's painter (exports to keep: `drawCastleGround`, `drawCastle`, `drawCastleWorks`, `bakeCastleRun`, `resetWorksBakes`, `resetCastleBakes`, `piece`, `blockEdges`,
  `finishStone`); a concept file is a module with the same exports and absolute `/src/...` imports: see the top of `concept/castle-new.js`. Crew spots: `src/data/castle.js`.
- The castle band is x 738-840, 2 art px a unit; the gate stands at the road's end, (756, gy), and gy differs by board (The Vale Road, Greenwood 1: 256; Gullwick Sands, Greenwood 3: 122). Foes vanish at x ~736.
- Dev server: `bash scripts/dev-server.sh up`. Castle alone: `node art/maps/tools/castle-lab.cjs "realm=greenwood&mod=castle-td-1&works=1&z=2&x=660&tag=x"`.
- In the real game on the new ground: `node art/maps/tools/shot.mjs "realm=greenwood&tone=7&wood=1&works=1&calm=1&newcastle=td-1&frames=1&sun=noon&tag=x"` (`newcastle=<n>` serves `concept/castle-<n>.js`; ALWAYS
  give `frames`). Suns: `sun=golden|sunrise&light=1`.

# For the three artists (2026-12-27, the lead): the kit, the rules, the checklist

The tile test passed: `concept/castle-td-kit.js` (the camera, the surfaces, roofs, battlements, the gate; read its header first) and `concept/castle-td-live.js` (`makeCastle`: crews, flags, torches, smoke, sun, the
game's exports; read its header). `concept/castle-td-sample.js` is a rough 20-line example: copy its shape, not its design. Each of you owns ONE file: `concept/castle-td-1.js`, `-2.js` or `-3.js`. Read the
whole brief above, and look at `art/briefs/ref/castle-today.png` (what the game has) and the two turned-down pictures. Look at `.shots/pxmap_today_0.png` (today's castle on the whole map).

**The camera is the kit's, so it cannot go wrong if you build with HEIGHTS:** never paint a front view, a triangle, a door or window that faces the viewer taller than its short south face. Standard heights (board units),
the same for the same kind of thing: outer walk 9, inner walk or upper court 16, gate block 15, wall towers 16, gate towers 19-20, keep 26-30, a turret's drum up to 34; cone rise 0.4-0.5 of the radius; battlements the kit's.
**The kit is shared: don't edit it.** Missing something? Draw it in your file (`S.poly`, `S.box` with any `top` / `face`, a `stamps` grid) or add your own surface at the top of your file: `TOPS.mything = (o, x, y) => [P.wood, 4]`
(import `TOPS`, `P`; the name must start with `td1` / `td2` / `td3`). A real kit bug: report it.

**What each needs**
- Layout by code from `gy` and `ya..yb`, never fixed numbers: gy is 121.6 (Gullwick Sands, Greenwood 3) to 496 (The Barrowfields, Greenwood 8) across the Greenwood, and the wall must run on past the board (`ya` can be -170, `yb` 730),
  meeting it with no seam: place repeated things from `gy` outward, and only skip what is outside.
- The band is x 738-840; the gate mouth is centred on the road's end `gy`, 54 wide, its nose no further west than about 735 (foes vanish at x 736; halberdiers stand at x 722, gy -19 / 0 / +19). Nothing else west of about 733.
- Crews, all of them, feet on open floor with a clear foot of floor round them and no merlon, roof or wall drawn across their legs: 4 bowmen (near the west battlement, two of them close to the gate), 2 ballistae (about 22 wide,
  one each side of the gate, on a tower top or bastion), 2 wizards (tower tops), 2 masons with their block (about 24 wide), the sentry's beat (30+ long). A figure is about 14 wide and 24 tall and is drawn UP from its feet.
  They are all drawn OVER the castle, so nothing tall may stand in front (south) of them within ~2 units of their feet that should hide them.
- Things to break the bigness up, few and readable from above: a stair, a well, crates and barrels (discs with an iron hoop), a brazier, a cart, a small courtyard garden or tree, a banner cloth over a parapet, ivy (`S.ivy`), moss (`S.moss`).
  The owner wants the maps SIMPLE so the towers stand out: leave calm floor. Black only in the very darkest places.
- Damage by `tier` (1, 2, 3): merlons gone (`miss`), craters (`S.crater`), a roof broken open with dark inside and broken beams, rubble, scorch, burnt banners, `burn` spots at 2 and 3, flags fewer. The castle is still standing at 3.
- Torches lit at the gate (give them a small iron bracket), windows' glow, a royal standard (`"standard"`) on the highest point, pennants elsewhere (3-5 in sight, not one on everything).

**Look** (the dev server runs; never stop it): `node art/maps/tools/shot.mjs "realm=greenwood&tone=7&wood=1&works=1&calm=1&newcastle=td-1&frames=1&sun=noon&x=640&w=200&zoom=1&tag=<yours>"` -> `.shots/pxmap_<yours>_0.png` in ~6 s (several
queries in one call run at once). `zoom=3&y=170&h=170` for close-ups; leave `x`/`w` out for the whole map. Boards with the new ground: greenwood (gy 256), gullwick (122), millrace (160, rivers), wolfrun (208, a river). For other gate heights use
`castle-lab` on any realm id with `only=1` (its ground is missing there: that is fine). Suns: `sun=golden&light=1`, `sun=sunrise&light=1`. Damage: `castle-lab` with `hp=0.6`, `0.4`, `0.1`:
`node art/maps/tools/castle-lab.cjs "realm=greenwood&mod=castle-td-1&works=1&only=1&z=2&x=660&hp=0.1&tag=<yours>"`. No PixelLab call of any kind. No git.

**Before you report** (about 50 tool calls): the whole map at 1x FIRST (does the gate read as the way in at a glance? does it look seen from above everywhere? is it calm?), then close-ups at 3x of gate, a roof, each crew; four boards;
golden and sunrise; three damage tiers; gy 122 and 448 / 496 (barrowfields, foxmere); a run past the board (`(await import(...)).bakeCastleRun(-160, 0)` renders and meets the board). List WEAK spots plainly and anything NOT CHECKED.
