# The Troll Warlord redone with PixelLab, round 1 (2026-12-30)

The owner: "Ok some boss work. I'd like to get some options for the troll boss at lvl 8 in the greenwood" (The Barrowfields, Greenwood 8).
Concepts only, one still each (south-east, the game's side view); nothing in `src/`. Files `art/hordes/greenwood/warlord/`.

**In play** (`trollwarlord`, src/data/enemies.js): leads the last wave with trolls; on foot, so knights can hold him; ground slam (soldiers near
him down 2.2 s, he walks on past), hurls a boulder at a hall (stunned 3.5 s), war-cry calls two trolls every 22 s, mends as he walks, nothing slows him.
The figure in the game is a stand-in from 2026-12-12 (`fig-trollwarlord.js`): the owner's pick then was "b", goblin-forged plate, with
"attention to detail on the horns on his helmet" and "his legs were coming out of his skirt".

**Every option keeps:** plainly the approved big troll's kin (small head sunk between huge shoulders, long arms, pot belly, short legs) but
bigger (body ~110-118 art px; troll 92, Aldric 60) and an individual; legs come out UNDER the kilt; crisp, 3-4 hard tones a surface; bright
dark-fantasy colours; no royal blue and gold, no crosses; the weapon clear of the body; a boulder or slam weapon that explains his moves.

- **A, goblin-forged** (the owner's 2026-12-12 pick, restyled): riveted iron the goblins beat out for him, great horned helm, chained spiked boulder.
- **B, the barrow king:** he broke open the barrows of this very field: a crown of barrow-gold, torc, green bronze, a standing stone lashed to a haft.
- **C, the dragon's champion:** the dragon's war-leader: a dragon-skull helm, a mantle of shed crimson scales, a maul that still glows.
- **D, the boulder-bearer:** an old mossy hill troll with a basket of boulders on his back and a goblin horn-blower riding his shoulder.

Tool: `create_image_pro` 160 x 144 (4 candidates for 15 generations), style = the approved troll and Warchief, outline + detail + shading only.

## What came out (2026-12-30)
Private Artifact "Crownguard: the Troll Warlord, options" (slug c15f6fd7-0461-40ea-a185-868b5640b13b; https://claude.ai/artifact/QsxGTXfADNrTK4wsA4Z5ZU).
Shown: A `A.png` (tries/A1), B `B.png` (B1), C `C.png` (Cr2), D `D.png` (D0, the lead's recommendation); every candidate in `tries/`. 75 generations.
**Awaiting the owner's pick.** Page: `page.py` (header), then `scripts/page-comments.py`, republish with the slug.
- The page's numbers: A2 = A2, A3 = A3, A4 = A0; B2 = B2, B3 = B3, B4 = B0; C2 = Cr3, C3 = Cr0; D2 = D1, D3 = D2, D4 = D3.
- They fill 128-141 px with horns and basket (planned 110-118): asked on the page. A2, A3's ball and some tries' feet touch the canvas edge.
- Soft colour steps (scripts/crisp-measure.py's rule; approved big foes 13-17%): A 28, B 24, C 39, D 23. Sharpen the pick with the crisp recipe before animating.
- `create_image_pro` at 160 x 144 crops a wide figure: use 168 x 168 or more and say "clear empty margin on all four sides". No facing control:
  the front and back views come from the pick later.

# Round 2: goblin-forged, with the trolls' hair (2026-12-30)
The owner: "Goblin forged is probably closest to what I want. But I like the nasty black hair the trolls have so I'd want to see that. Let me get 3
more generations in a similar style, but make sure to have the crispy pixel feel I like."
Three versions, one dial (how helm, plate and hair share the head): **1** the horned helm, hair pouring out under it; **2** no helm: a full head of the
trolls' hair, iron jaw guard and horned shoulder plate; **3** most plate, a broken helm with the hair bursting through. All keep the chained
iron-bound boulder and the red kilt. Crisp from the start: style image = the approved crisp troll alone, and a LOCKED palette of hard ramps (the troll's
own skin, hair, brown, bone and eye tones + 6 steels + 4 crimsons). Canvas 168 x 168, 4 candidates each. Target soft share 12-20.
Then (owner, mid-round): "And some variation in the armor and stuff!!" So: **1** round plates as before; **2** scrap and trophies (a shoulder plate of stolen
shields, chains, jaw guard, no helm); **3** rusted banded plate, one-horned mask, an anvil on a chain.

**What came out:** private Artifact "Crownguard: the Troll Warlord, round 2" (slug 0138f129-9282-48ca-91e0-660a81878be3; https://claude.ai/artifact/19koKgJfdT5ehsMhzGSbf8).
Shown `r2/1.png` (tries/a1), `r2/2.png` (b1, the lead's recommendation), `r2/3.png` (c2). On the page 1B-D = a3 a2 a0, 2B-D = b3 b0 b2, 3B-D = c3 c1 c0. 45 generations.
**The crisp recipe worked first time, all 12 pictures:** soft share 7-13 (round 1: 23-39; the approved troll 13). `create_image_pro` with `palette` = the
approved foe's own hard ramps plus one ramp a new material (r2/ids.json), the approved crisp still ALONE as the style, the crisp wording FIRST in the
prompt. Nothing needs re-cutting by script afterwards. Weak: about one try in three drops or doubles the weapon.
**Awaiting the pick.**

## The pick and his moves (2026-12-30)

The owner picked round 2's **number 2, "Chains and trophies"** ("Yeah 2 is dope"), then asked for "some of the helmets [on] the back part of the belt": a dented bucket helm and a snout helm with
a torn red plume hang there in the back view only. Stills: `pick/{side,front,back}.png`. Moves: `frames/` (walk in three views; attack, slam, throw, war-cry from the side), timings and the
frame each blow lands on in `clips.json`. `clips.py` lists the rolls (`raw/`), the frames kept and what is wiped; `python3 build.py` rebuilds; `anim-page.py` makes the owner's page (private
Artifact "Crownguard: the Troll Warlord, moving", slug 54411a3a-3e80-4a09-93c6-4727fd22bad0). Crispness 7-15 on every clip (`scripts/crisp-measure.py`; the approved troll is 13).

- Front and back views: `rotate_image` from the side still, then `inpaint_image_pro_flash` for lost eyes and for the helmets. Two round helmets side by side read as a steel backside and one had a
  cross-like seam: ask for two DIFFERENT helms and look for crosses.
- PixelLab paints dust, streaks, ground cracks and a dug hole into a big blow whatever the prompt says. Wipe them with parts of a clean frame of the SAME roll (`patch`, `put`), never by painting.
- **The rock** (the owner on the throw: "Animation is great just make it look more rocky"): PixelLab drew 25 craggy boulders (`rock/candidates.png`, job 94b2af8d, 10 generations, `create_image_pro` 48 x 48 with
  its own stone palette), number 22 is `rock/rock.png`, and `clips.py` `rock()` sets it behind his fingers in place of the smooth ball in all seven frames. The game's boulder in flight should be this same drawing.
- **Approved on the page** (2026-12-30): the rock throw with the new boulder ("Looks good") and the war-cry's animation ("this animation is great"). The walks, attack and slam have no note yet.

## In the game (2026-12-30, owner: "That's awesome yeah put him in")

- **The road:** `art/hordes/greenwood/game/trollwarlord.json` -> `scripts/build-greenwood-horde.sh` -> `src/render/pix/newfoes/trollwarlord.js`, and `rock.py` -> `newfoes/gw_rock.js` (both GENERATED). `sheetFoe` entry in
  pixrigs.js on the "New heroes" switch, the old placeholder the fallback. Stride `per` 3, measured off his planted foot, so he does not slide. Feet line set by hand: the iron ball hangs lower.
- **He winds up now** (`engine/lieutenants.js`, `wind` / `hold` / `fly` on his `slam` and `hurl`, `summonHalt` for the cry): he stands for each move and makes one at a time, his ordinary blows wait, a stun breaks a
  move off. The blows still fall as often. The boulder leaves his hand and flies 0.65 s to the hall (`g.bombs` with `rock`, `render/bombs.js`). The Gryphon Marshal has no `wind`, so nothing changed for him.
- **Drawing:** `ROOM` 24 (his ball lands ~48 ahead); the health bar lifts clear of his face for the roar. For EVERY boss: the white hit flash shows at most once in `FLASH_REST` 420 ms (render/enemies.js), or a boss
  under a dozen halls was white all the time. The horn / war-cry ring has no bell over it (`horn: true`; the Hobgoblin Warchief and the Gryphon Marshal had one too).
- **Measured** (`sim.mjs --level gw4 --endure`, seeds 1 / 2, castle damage swarm, burst): 1776, 950 -> 1773, 944; 2106, 1307 -> 2109, 1302. 16 ordinary players: all win, same hearts. `rules-test.mjs` has three checks of him.
- `warlord-lab.html`, `scripts/warlord-shot.mjs` (sheets), `scripts/warlord-film.mjs` (a film). Weak: every special is side-on whatever the road; soldiers he slams stand dazed (the game has no lying-down figure).
  Not seen on a phone.
- **The slam's stun** (owner, 2026-12-30: "Make the stun last longer and put the little skinny stars on the soldiers it hits ... long enough he gets out of their range so they don't reengage"): whoever he hits stays stunned
  until he is out of that man's reach (`keepDown` / `inReach`, engine/lieutenants.js), at least 3 s, at most `downMax` 7 s (was a flat 2.2 s; about 4 s against a garrison). The slam used to go off at the FIRST man
  within 56 and miss his comrades, who took hold of him at once: he now lets them close (`near` 26, or he is held) and hits all within 72. Their stars are the stunned foe's own (statusfx.js `statusStun`); the frost
  giant's stomp wears them too. `gw4 --endure` seeds 1 / 2 flat; 16 ordinary players still all win, one battle 12 hearts -> 7. `rules-test.mjs` checks a level-1 and a level-3 garrison.
- **Tougher** (owner, 2026-12-30, after beating him: "1.5 on the health and 1.25 on the damage. For the rock throw, give it splash effect so it can hit more than one tower. Make the pause last a bit longer. I beat him really
  fast"): `hp` 2500 -> 3750, `atk` 100 -> 125 (one blow fells a level-1 knight, two a level-2 or -3 man, three a Paladin), the boulder `shock` 3.5 -> 5 s on every hall within `splash` 55 of where it lands, and he throws where the
  most halls stand together (the nearest of those), not at the nearest hall. His slam is unchanged. 16 ordinary players on the Barrowfields (Greenwood 8), before -> after: he lives ~44 -> ~59 s, reaches the gate in 0 -> 4 of about
  15, a throw quiets ~3.6 halls; all 16 still win, hearts lost in his wave 0.5 -> 2.0. He now has nearly the dragon's health (3800). Levers: `splash`, `shock`, `every`.
