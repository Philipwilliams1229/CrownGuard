# Mid-chapter mini-bosses (design, 2026-12-11/12)

The owner's ask: "a mid chapter mini boss. Like a second in command type battle that happens on level 8 of
each place. Two guys there too." Each lieutenant should be "similar but different to the main boss of each
chapter". This page is the DESIGN only, from six rounds of the owner's answers. Nothing is built or drawn yet.

## Shared rules (all four level 8s)

- **When:** he leads the LAST wave, like a chapter boss; the level ends when he falls.
- **Toughness:** about TWO THIRDS of his chapter's main boss's health (the dragon 3800, the Marshal 5000,
  the Hollow King 4400, the Rime Jarl 6200, so roughly 2500 / 3300 / 2900 / 4100 before wave scaling).
  Where he has a second life (on foot), the two together come to about two thirds.
- **Escort:** his own picked guard around him (listed per chapter below).
- **Difficulty:** a CLEAR SPIKE: noticeably harder than levels 7 and 9 even with the second hero, so level 9
  feels like a breather. Re-sim against the neighbours before showing the owner.
- **Weather:** turned up to STRONG and timed to be at its worst when he comes out on the last wave.
- **Crowd:** a little more than the neighbours: about a fifth more foes a wave.
- **Last wave:** the muster (`finale: "muster"`: the last three war-waves' foes merged into one wave), with
  him and his guard at its heart.
- **Board:** unchanged. The campaign map gives level 8 its own MARKER (like the boss shield), nothing else.
- **Reward:** a one-time treasury gift on the first win, like the king's gift (proposed 7,500 gold), with its
  own line on the victory card (one entry each in `CROWN_GIFTS`, campaign.js).
- **Music:** the chapter's boss theme while he is on the field (score.js already does this for any `boss`
  foe; he needs to count as one, or a `lieutenant` flag read there).
- **Two heroes** (`window.heroes: 2`): the lead hero plus a SECOND THAT SUITS THE CHAPTER (fixed per level,
  below), changeable before the first horn like any hero.

## Greenwood: the Troll Warlord (the Barrowfields, gw4)

The dragon flies; his second is the opposite: a huge armoured troll chief on foot whom knights can hold.
- **Ground slam:** every few seconds he smashes the road; every soldier around him is knocked down and dazed.
  The owner: "make the ground slam make it so he can move past soldiers while they are stunned" (a slammed
  holder lets him go, and he walks on through the dazed line).
- **Boulder throw:** hurls a boulder at a hall ahead of him and stuns it a few seconds (like lightning striking
  a hall, `shockLeft`).
- **Calls trolls:** his war-cry brings a couple of trolls out of the barrows every so often.
- Not chosen: mending unless burning (plain trolls keep their own regen).
- **Guard:** trolls.
- **Weather:** the fog lifts as usual, then ROLLS BACK IN thick for the last wave when he comes out of the
  mounds (a new fog rule: today a fog only thins).
- **Second hero:** Wren.

## Iron Marches: the Gryphon Marshal (Kestrel Head, kestrel)

The Marshal drives his column on the road; his second leads the gryphon flights in off the sea.
- **Falls and fights on foot:** bring the gryphon down and he ALWAYS rolls clear as a tough knight-commander
  on foot, a second health bar knights can finally hold (the gryphon rider's `splitInto`, chance 1).
- **Dive on a hall:** every so often he stoops on a hall and stuns it a few seconds, then climbs back.
- **Calls gryphon riders:** the owner: "Calls new gryphon riders every once in a while" (a summon, like the
  Warchief's horn).
- Not chosen: a sky banner, shield pips (the Iron army already carries pips; decide in tuning).
- **Guard:** gryphon riders.
- **Weather:** a strong storm peaking on the last wave.
- **Second hero:** Captain Hale.

## Hollowfen: the Head Necromancer (Wightwood, hl3)

The leader of the banished necromancers, the ones the Marshal paid to raise the king (art/STORY.md): a clue
could hang on him (open, below).
- **Mass raising:** every so often he raises a big batch of the fallen at once (the plain necromancer raises
  a few). The blood moon's rules for the Risen still apply.
- **Drains the living:** a beam that saps a soldier's health and heals him with it (the Barrow Wight's `drain`
  idea, at range).
- Not chosen: a bone ward, slipping away when hurt.
- **Guard:** wraiths and Risen (to confirm, below).
- **Weather:** the blood moon, strong, full when he comes out (today Wightwood's moon covers its last 12 waves).
- **Second hero:** Ysolde (she uncovered the necromancers and had them banished: her quarrel).

## Rimewater: the Shield-maiden (Glacier Foot, glacierfoot)

The Jarl rides a war-mammoth; his shield-maiden rides a great white bear.
- **The bear tramples:** rides down the first knight that holds her; nothing slows or stuns the bear.
- **Frost song:** freezes one hall she passes for a few seconds (the Jarl's, narrower).
- **Fights on foot:** when the bear falls she leaps clear and fights on with sword and shield (a second
  health bar).
- Not chosen: the shield-wall cry.
- **Guard:** berserkers (to confirm).
- **Weather:** a strong blizzard peaking on the last wave.
- **Second hero:** Sir Aldric.

## Open questions (for the next round with the owner)

- **Names** for the four (Old English for the Iron and Hollow ones, Norse for the maiden, a goblin name for
  the troll chief's master?).
- **If the lead hero IS the chapter's second** (e.g. Wren as lead on the Barrowfields): who stands in?
- **Start gold** on each level 8: kept, or raised for the spike? Decide from the sims.
- **The guards' exact make-up** (the Hollow and Rime guesses above), and how many.
- **Story:** does the Head Necromancer carry a clue (a purse, a letter with the crown's seal) and does any
  lieutenant appear in a map scene? (art/STORY.md). In the story's order the Iron Marches come LAST, so the
  Gryphon Marshal serves the Marshal after the betrayal.
- **The fog rolling back in** is new engine work (`fogTick`); does it come back thick, or to the Strong peak?
- **Figures:** each needs a pix figure with walk / attack / special clips and FRONT / BACK views; the bear and
  the troll warlord are new bodies, the gryphon marshal can start from the redrawn gryphon (`fig-gryphon.js`),
  the necromancer from `fig-necromancer`. A concept round comes first (next step).
- Field Guide rows, the map marker's look, and the victory card's gift words.


## Status (2026-12-12): paused, wired in as placeholders

The owner paused the concept rounds (characters are being redesigned in another session) and asked for the current drawings
to go in as placeholders. Everything above is built except: a marker of its own (the boss skull for now), the story clue,
real special clips (slam, dive, mass raising use the attack clip), front / back views. Details and numbers: `notes/foes.md`,
"The four lieutenants", the wishlist's old "Mid-chapter mini-bosses". When the redesigned characters land, replace the four fig files and the afoot
forms (`marshalknight`, `maidenfoot` in pixrigs.js) and keep the type names.
