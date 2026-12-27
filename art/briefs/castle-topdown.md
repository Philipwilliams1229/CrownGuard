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
