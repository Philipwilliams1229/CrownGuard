# The little helpers on the new standard (2026-12-30)

Owner: "Can you make the guy that joins hale at lvl 10 in the style of the gate guards (base level)", then "Let's look at all the lil helpers next to make
sure they're on the new standard". `helpers-lab.html?tag=` -> `.shots/helpers_<tag>.png` shows every helper beside his hero and the nearest new-style figure.

- **Done:** Hale's followers (`retWatchman`) ARE the gate guard (pixrigs.js; his own rig figure's data is deleted, `concept/hero-rig-watchman.js` stays).
- **Were still old:** Aldric's squire, Wren's archer, Osric's templar, Ysolde's apprentice (hand-pixelled rigs, 2026-12-14); the castle mason (`fig-mason.js`)
  and the building crew's three men (`fig-builder.js`: mason, hod, setter).
- **Round 1** (concepts): two designs a follower, one a builder. Private Artifact "Crownguard Helpers (PixelLab)" (slug e4945707-73cf-4d3f-87e9-ba96fe7c1df0).
  AWAITING THE PICKS. `round1/tools/jobs.py`, `redo*.py` (prompts), `run.py` (from the castle people), `small.py` (PixelLab's resize, 1 generation), `strings.py` (bowstrings by hand),
  `page.py` (what is shown: `P`), every try in `round1/tries/`.
- **Picked** (owner, 2026-12-30), stills in `picks/`: squire = 1 with 2's head (`tools/headswap.py`, tries/joined/squire_3), ranger 2, templar = 2 with 1's round sun shield (`tools/shieldswap.py`, the gap filled by PixelLab, tries/joined/templar_3), apprentice 1, and all three builders as drawn.
- **Went wrong and cured:** a great helm with a gold band came out with a gold CROSS on it (ask for "nothing else on it, no vertical bar"); bare-headed men come out as tall as the hero
  (resize to 49-52 px); stout men get cut off at the feet (a taller canvas and "seen whole, small in the picture").
- **After the picks:** followers idle, walk (side / front / back), attack; the builders' clips are `fig-builder.js` CLIPS (stand, run bare and loaded, climb, hammer, hand, pick...).
- Spent: 144 generations (~866 left, reset 2027-01-23).

## The moves (2026-12-30)
Every pick animated, `frames/<who>/<clip>/` + `frames/clips.json` (feet at ox / oy): followers idle / walk / front / back / attack; mason run, climb, hammer, jump (crouch, leap, land), work (on the
castle wall); labourer runload (timber), run, hand; stone setter runload (stone), run, pick. On the same review page.
- `tools/`: `prep.py`, `prep2.py`, `prep3.py` (every prompt; run in a scratch folder with `round1/tools/{px,run}.py`, where run.py must also upload `first_frame_url` / `last_frame_url` / `image_url`),
  `templarback.py`, `frames.py` (which take, which frames, cleaning), `sheet.py`, `page.py` + `scripts/page-comments.py sel=".who"`.
- **What went wrong and the cure:** the templar's shield turned its painted face from behind in all four tries (his arm and shield from the still are kept in every frame); `rotate_image` gave him a stray white
  blade and the ranger a second feather (wiped before animating); the ranger's first shot lost its arrow at full draw (seed 4 keeps it); the mason's first wall loop barely moved.
- **Into the game:** the apprentice's orb is pale blue, today's follower bolt purple (told to the owner: turn the bolt blue); builders.js wants single frames per pose (hammer 3, hand 4, pick 4, jump 3, land 2,
  cheer 2, climb 4, run 6): pick them out of these clips; the wall mason strikes the block on his trestle (its top is 24 art px up).

## In the game (2026-12-30, owner: "Yeah purple bolts but everything else looks good")

- `python3 art/helpers/tools/game.py` writes `game/<who>.json` and cuts the two thrown stones out of the drawings (`frames/hod|setter/stone/`); `sh scripts/build-helpers.sh` makes `src/render/pix/newunits/hp_<who>.js`.
- Followers: pixrigs.js, blows on frame 6 (squire), 9 (ranger's arrow away), 5 (templar), 8 (apprentice's orb gone from his palm). Shots start at the bow fist (`SHEET_BOW.ret`) and the thrown orb (`bandOrbFrom`), engine/muzzles.js. The bolts are the game's purple ones; the orb in his hand is pale blue.
- Builders and wall mason: `src/render/pix/newunits/buildcrew.js`. Nothing in builders.js's timing moved, only which frame shows; the run has its own 7 or 8 frames, the climb 8. The leap's frames are set down on the ground line there (`FEET`), since the game moves him through the jump.
- Weak: the setter's carried stone is greyer than the ones he picks up; when two followers cast or shoot together they do it in step (as before).
