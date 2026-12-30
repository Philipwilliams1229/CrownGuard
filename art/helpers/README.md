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
