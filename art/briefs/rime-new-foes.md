# Two new Rimewater foes: the Harpooner and the Tusker (2026-12-22)

From the Rimewater's balance pass (`art/briefs/balance-rime.md`). **Designs and first pictures only: nothing is in the game, nothing is
animated.** The owner decides whether and how they come in. Numbers are starting points: size them by playing (`scripts/player/`).

## The gaps
| Gap in the army | What fills it |
|---|---|
| Nobody hurts a soldier from a distance: a hero and a knot of knights stand for free behind the first man | **the Harpooner** (full design) |
| Nobody minds a blast: the simulated players' catapults and bombs do about half of all their damage, and no foe on foot in the game takes less of it | **the Tusker** (full design) |
| Nobody mends: only the goblins and the Iron Kingdom have a healer | *the Bone-Singer*: an old woman in the giants' company who knits hoarfrost over the wounded. Offered, not designed: the seer and the skald already sing, a third singer would blur them |
| The sky is only small drakes: nothing flying is ever a problem for one good Archer hall | *the Elder Drake*: a slow, big drake whose breath leaves one soldier frozen stiff. Offered, not designed: the ice drake's own redraw is still parked with the owner |

## The Harpooner: the clans' only shooter, and he takes your man with him
- **How he fights:** he halts within reach of a soldier, as the crossbowman does (`rangedAtk`, `ARCHER_STAND_MS`, walks on when no comrade is ahead), but his weapon is
  a harpoon on a rope. It hits lightly and then he HAULS: the soldier is dragged up to 60 px along the road toward him, and lands
  among the raiders, where he must fight his way out. The line has a hole where he stood, and whoever that man was holding walks on.
- **Numbers:** hp 110, speed 62, armour 0.1, bounty 14, 1 life. Throw 14 every 4.2 s at range 105; haul 60 px over 0.5 s. One rope a soldier. He never hauls a
  hero, a champion, a mounted man or a skiff (they take the throw and keep their feet), and a man behind a barricade only comes up against it.
- **Fair warning:** the rope is drawn taut for the half second of the haul, and he leans back into it before anything moves.
- **How he marches:** inside mail (`40 huscarl + 6 harpooner`): the house-warriors stop at your line and he picks men out of it from behind them. Never alone after his first wave.
- **The answer:** kill him over the front (Archers on Last or Strong, Wren, Powder Works' musket, the Covert's Ranged order), post knights deeper so the hauled man lands among friends, or lean on halls and not on men.
- **Where:** first on Bergwater (12), the shield-wall's level, two alone in wave 5 behind thralls. Then Kraken Firth, Skaldhold, the Jarl's Fjord.
- **What he makes worse:** seers (a frozen garrison can't hold the gap), wolf-riders sent through the hole a moment later.
- **Look:** at a thrall's height (~58 art px), oiled brown sealskin, white fur, a flash of the army's teal; a long barbed steel harpoon higher than his head, rope looped over his chest. The barb is his outline.
- **Clips he would need:** walk in three views, throw, haul (leaning back). The rope is the game's own effect.

## The Tusker: a war-walrus blasts do not bother
- **How he fights:** a slow wall of fat. **Blubber:** every splash and shard does 40% of its harm to him (a direct hit on him does all of it), and he
  can't be knocked, rolled over or slowed: a log that meets him stops, as it does on a siege ram. He shoulders the first two soldiers aside and then fights like any heavy, and barricades take double from his tusks.
- **Numbers:** hp 640, speed 42, armour 0.1, magic 0, bounty 30, 3 lives, 40 a blow every 1.4 s, `trample: 2`, `blubber: 0.4`.
- **How he marches:** in FRONT of a flood (`4 tusker > 80 thrall`): the towers waste their stones on him while the thralls run past. On a board with water and no beach he may also come out of
  the water himself, one at a time, near the river or shore: worth trying once he has been played on the road.
- **The answer:** steel aimed at one body (Longbows and Ballista on Strong, knights, the Gate Ballista, a Covert), single bolts of lightning, traps' jaws. Any player with one good Archer hall in the
  kill zone has it already; only an army of nothing but catapults meets a wall.
- **Where:** first on Frostmere (11), one alone in wave 4. Two or three a wave after that, never more than six.
- **What he makes worse:** thralls and berserkers in his lee; giants (two kinds of heavy that want different halls).
- **Look:** ~62 art px tall, wider than tall (about 80), slate hide, two long ivory tusks capped with steel, a teal saddle cloth with a narrow gold edge. No rider.
- **Clips he would need:** a heaving crawl in three views, one tusk blow. He was made with no skeleton (no template fits him), so his clips come from pixminimax or v3, not from a library walk.

## The engine work, if they are wanted
- Harpooner: data plus one new thing in the ranged-foe code of `update.js` (the haul: move the unit along the road over 500 ms, release whom he held, daze him 400 ms), his shot in `muzzles.js`, the rope effect.
- Tusker: one read of `blubber` where splash and shards deal their damage (`dealDamage` callers), the ram's log stop widened to him, `trample` as it is.
- Free Play and the Endless March: not in the Rime roster until the owner says so.

## The pictures
`art/hordes/rime/pass1/{harpooner,tusker}-{1,2}.png` (+ `-front`, `-back`), ids in `art/hordes/rime/ids-new-foes.json`; 24 generations (201 -> about 177 by our own count; other sessions share the account). Style pictures:
the owner's own Rime picks (`thrall-A`, `rimerider-r4`, branch `claude/hordes-rime`).
**Our picks: Harpooner 2, Tusker 1.** Weak: Harpooner 1's rope coil reads as a shield and his face as a boy's; Harpooner 2's rope loops are fussy at board size; Tusker 2's hoarfrost came out as
a white cloak; both Tuskers have finger-like flippers.

# IN THE GAME (2026-12-23), with a third: the Frost Owl
The owner: "the harpooner and the tusker are both sick ... go ahead and animate and include", and on the drakes' replacement: "The owls
sound cool ... make them weaker than the drakes were. Easy to take down. hard to see ... fly straight from their entrance to the gates of
the castle, instead of following the path"; then "side view will be the most important for the owl since it goes straight across".
- **Harpooner** (take 2) and **Tusker** (take 1) follow the rules above. As built: the harpooner stands only for his throw and pull
  (`HAUL_WIND` 700 ms, `HAUL_HOLD` 1050) and walks with his company between throws; he looks first for a man who is holding someone; he
  has an ordinary jab when a man is on him. `throwRope` / `runHauls` in update.js, the line in render/chains.js `drawRope`.
  `blubber` 0.4 is `soak()` at every place a blast's spread lands; `heavy` = no knock-back, logs stop on him, barricades x2.
- **Frost Owl** (`frostowl`): hp 40, speed 58, no armor, 1 life, bounty 6. `airline: true`: path.js `airPos` is the straight line from
  the road's first point to its last; the owl's `dist` is TOTAL_LEN less what it has left to fly, so "first" orders, the wall's
  steps and the leak need no change. `faint: 0.66`: weather.js `canSee(h, e, range)` (and the wall's `steps`) make it out at
  two thirds of a reach. It has the drake's place in the campaign's waves, the Free Play roster and script (the drake is still defined, unused).
- **Drawing:** PixelLab, 45 generations in all. The owl's own east rotation stood upright, so the side was made by editing (level
  flight first, which read as a dove; then "a head twice as big, no neck, the flat face disc turned toward the viewer") and one
  pixminimax wingbeat. The walrus's walk away turned its head until the prompt said "seen from directly behind, no face and no tusks
  visible". Dirt and swooshes were erased by script and two spoiled frames skipped by the play `order`.
  Frames `art/hordes/rime/frames/{harpooner,tusker,frostowl}/`, game clips `art/hordes/rime/game/`, `scripts/build-rime-horde.sh`.
- **The headless player** knows the owls' line (`watchedAir`, board.mjs; `look`, play.mjs): it weighs a spot by the road AND the line it watches.
- **Measured** (8 ordinary players, up to 4 tries, whole chapter): first tries won 101 of 120, as before the three foes; every level beaten by
  everyone; nobody stuck. The Jarl's Fjord's wave 30 (7 of its 8 losses) and Kraken Firth's wave 25 were then trimmed: 16 first tries each, 11 and 14
  won. Hardest: Drakesfell, 4 of 8. Weak: owls take a few hearts on Drakesfell, Bergwater 17 / 22 and the Jarl's 23 / 29. Not seen on a phone.

**The Tusker crisper, the Frost Owl looking away** (owner, 2026-12-24: "Animations are great just make him crispier"; "Can you make it look less
directly at the player? Lol"). `python3 scripts/crisp-foe.py tusker` re-shades the approved frames (kept in `frames/tusker/orig-soft/`): four hide tones
spread wide apart, folds and finger lines kept, every silhouette identical. `art/hordes/rime/scripts/owl-head.py` sets one new head a view on every
frame (`frames/frostowl/orig-head/` are the old ones): a true profile side-on, tipped down with lowered lids toward us. The body is untouched.
