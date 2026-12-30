# The castle's own people, PixelLab (concepts, 2026-12-29)

Owner: "Pixel lab generations for the minor characters. Gate guards, militia, archers and mages on the castle." While the first pictures were
being laid out: **"Gate guards should follow cpt hales design or inspired by. Not exactly the same. He is their captain after all"** and
**"Militia soldiers following more aldrics style"**. Private Artifact "Crownguard Castle People (PixelLab)"
(slug b70ed825-ad20-4a06-80ca-5edee2769aba, a comment box and a pick button under every option). PICKED and ANIMATED the same day (below); awaiting the owner's look at the moves. Nothing in `src/`.

| Who | Drawn in the game for | 1 | 2 | 3 |
|---|---|---|---|---|
| guard | Gate Guard tiers 1-2, the wall sentry | K1_guard/8 | H2_guard/0 | |
| plateguard | Gate Guard tiers 3-4 (today the same figure) | K1_plateguard/13 | K2_plateguard/2 | |
| farmer | the horn, Levy tiers 1-2 | H1_farmer/6 | H2_farmer/1 | |
| yeoman | Levy tier 3 | H1_yeoman/6 | H2_yeoman/1 | |
| levybow | Levy tiers 3-4 | H1_levybow/6 | H2_levybow/0 | |
| levyknight | Levy tier 4 | H1_levyknight/6 | H2_levyknight/12 | |
| wallbow | Wall Archers tiers 1-3 | H1_wallbow/0 (after Wren) | A_wallbow/1 | B_wallbow/0 |
| wallcross | Wall Archers tier 4 | K1_wallcross/1 (after Wren) | A_wallcross/1 | B_wallcross/14 |
| court | Court Wizards tiers 1-2 | H1_court/2 (after Ysolde) | A_court/0 | B_court/8 |
| archmage | Court Wizards tiers 3-4 | H1_archmage/0 (after Ysolde) | A_archmage/1 | B_archmage/15 |

- `round1/tries/<batch>/<0-15>.png`: every candidate. A_ today's look redrawn, B_ royal blue, r_ a redo, H1_ / H2_ after the heroes, K_ a redo of those.
  The A_ / B_ guards and militia were drawn before the owner's steer (kept under "More tries" on the page).
- `round1/tools/`: `jobs.py`, `redo.py`, `heroes.py`, `heroes2.py` (every prompt), `run.py` (submits, waits, downloads into `out/`), `sheet.py`, `page.py` (the page,
  the castle pictures, `lineup.png`). `castle/empty*.png` is the real game's castle with nobody on it (`works-lab.html?works=masons:0`).
- **Recipe:** `create_image_pro`, 10 generations for 16 tries, the small green archers as style, the HERO's idle frame as a labelled reference with "take the family look
  from him ... do NOT copy him: a plainer, lower-ranking man". The canvas sets the size: 44-52 x 56-60 gives a man 46-52 px; a hero is 57-58 and must stay the tallest.
  Today's small figures as a reference made childlike, big-headed men: leave them out. A canvas far wider than the man can bring a second man ("ONE single man").
- **Weak spots told to the owner:** plate guard 2 is close to Hale himself; levy knight 1 is close to the Garrison knight; wall archer 1 to the Archer Tower's men; court
  wizard 2 to the Wizard Spire's mage; the wall's orb is purple and mage 1's crystal blue.
- **After the picks:** walk (side / front / back) and attack for the guards and militia, aim / shoot for the wall archers, cast for the mages; the castle's people face LEFT.
  The masons on the wall are still the old figure (not asked for).
- Spent: 430 generations.

## The picks and their moves (2026-12-29)
Owner's picks, finished stills in `picks/`: guard 1, plate guard 1, farmer 1 ("Actually no women": no farm wife), swordsman 1, militia archer 1 ("Add bowstring"), levy knight 1,
wall archer 3, wall crossbowman 1 "in the royal blue", court wizard 1 "with purple in the staff. Remove his hat", archmage 1 with a purple staff too. The court wizard's head: A,
white hair swept back (`court`; owner, 2026-12-30); the bald one (`court_bald`) is set aside. Moves approved so far (same day): wall archer, wall crossbowman.
- Stills: `round1/tools/picks1.py` (PixelLab: the bare heads; it would not draw a bowstring), `picks2.py` (colours), `picks3.py` (the string by hand, clean-up).
- **Moves:** `frames/<who>/<clip>/` + `frames/clips.json` (frames, ms, feet at ox / oy): guards and militia idle, walk, front, back, attack; wall men idle, attack.
  All face RIGHT (the wall's people are mirrored in the game). `tools/prep.py` (every prompt; its paths are a scratch folder's), `tools/frames.py` (which take, which frames are left out),
  `tools/shield.py`, `tools/page.py` + `scripts/page-comments.py` (the page, same link).
- **What went wrong and the cure:** `rotate_image` (1 generation, all eight views) loses small faces: the guard came round young and clean-shaven, so his front face was inpainted with
  his moustache (owner: "the gate guard who's face changes completely"); compare every turned view's FACE with the side's before animating. Turned swordsmen got a second blade
  (owner saw it too): check each view for two swords. A shield turns its painted face in a walk from behind (his own brown shield was put back on every frame), and a crown
  drifts into a cross-like star in a swing: say "its small gold crown unchanged". Swings draw a white smear whatever the prompt says: leave that frame out. Casters: say "no flash, no glow, no magic".
- Spent on this step: 180 generations (1,167 left, reset 2027-01-23).
- **Next:** wire in behind a switch (castle.js crews, pixrigs.js halberdier / farmer / yeoman / squire / bowman for the militia only: the Garrison, followers and Hale's levy share those keys),
  the shot points (muzzles.js), a plate guard's sweep. The wall's archers aim up and down by angle today; these draw level only.
