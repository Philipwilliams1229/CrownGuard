# Rime horde: the owner's picks (2026-12-21, on the first-look page)

**The army's look:** "I like the teal and gold from the thrall, but lets use steel for the weapons armor and shield
trims." Teal and gold cloth; weapons, armour and shield rims in steel (not gold).

- **Thrall: A** (`pass1/thrall-A.png`, the first, 60 canvas: "looked great before the shortening"). Axe held down.
  The shield's STEEL edges, not the gold the 52 version took on. (Stands 58: taller than the heroes' 55; noted.)
- **Huscarl: B fixed**, without the steel wedge by his far foot (that was the script's drawn axe head):
  `pass1/huscarl-B-fix2.png` (`scripts/fix-huscarl2.py noaxe`).
- **Rime Seer: A fixed** (`rimeseer-A-fix.png`): "the white robe with teal accents is nice".
- **Berserker: A** ("fuckin sick").
- **Skald: A** ("fantastic").
- **Wolf-Rider:** A fixed's RIDER, but the wolf must face more to the right (south-east, side-on, not toward us).
- **Frost wolf (riderless):** must be the SAME wolf as the rider's.
- **Frost Giant: A**, the wrist cuffs made more obviously steel.
- **Ice Drake:** full revamp, 3 tries, PixelLab given free rein, but icy coloured like today's (pale ice blue, white belly).

## Round 2 answers (2026-12-21)
- **Approved as they stand:** thrall A, berserker A, skald A, frost giant A with steel cuffs (`frostgiant-A-fix.png`),
  rime seer A fixed.
- **Huscarl approved** (`huscarl-B-fix2.png`), "just make the colors in his helm the teal with steel" -> `huscarl-B-fix3.png`.
- **Wolf-Rider:** "The wolf still is not facing right. Look at the boar rider from greenwood for an idea": the mount long
  and low, seen side-on, head in profile at the right (`greenwood/pass1/boarrider-A-fix.png`) -> `rimerider-r3.png`, and
  the loose wolf the same wolf (`rimewolf-r3.png`).
- **Ice Drake:** take 1 (the wyvern of living ice, flying level) is good, "but the eyes and face read anime. Lets retry
  those" -> `icedrake-r3-1.png`.

## Round 3 answers (2026-12-21)
- **Huscarl: perfect** -> `huscarl-B-fix3.png` (teal and steel helm). Approved.
- **Wolf-Rider:** "The 'another try axe upright' wolf face looks good. Just put that face on the same before the
  shortening" -> `rimerider-r4.png` = `rimerider-r3.png` (uncut, axe on the shoulder) with `rimerider-r3-try2.png`'s
  wolf head. No leg cut.
- **Frost wolf:** "use the same one that you create from previous" -> `rimewolf-r4.png`, that same wolf, rider off.
- **Ice Drake:** "needs full retry. Cant read the face at all on the new tries" -> `icedrake-r4-<1|2|3>.png`, three new
  designs built for a face that reads at true size (big profile head, one clear eye, dark head on pale wings).

## Round 4 answer (2026-12-21)
- **Ice drake: PARKED** (owner: "yaknow lets just leave it alone for now. We can try later"). The round-4 heads were
  enlarged 1.5x by script on the lead's brief (owner: "why are the heads so big?"); the pre-enlargement versions are
  `pass1/icedrake-r4-*-try.png` if it is picked up again.
- Then: "Go ahead with the animations for the rest of the roster." Brief: `anim-brief.md`.

## 2026-12-23 (through the manager session)
- **Ice drake: stays parked** (owner: "no ice drake"): not animated, not put in the game; it keeps its old figure.
- **Big foes are big** (owner: "I like that some enemies are big ... Its actually cool that they are bigger than the
  heroes"): the frost giant is redrawn to ~104-110 px, the huscarl and berserker to 66-72 px and wider than a hero, from
  their approved designs (`big/`). The thrall, seer, skald, wolf-rider and frost wolf keep their size.

## The big foes (owner, 2026-12-23, on the big-foes page)
- **Huscarl:** "Looks good." `big/huscarl-pick.png` (11d258ad, 69 px).
- **Berserker:** option 3, the deep stoop. `big/berserker-7.png` (09e424c5, 56 px).
- **Frost giant:** the 113 px one turned down: "he kinda lost his pixellated look. Looks to smooth, doesnt fit in the game
  anymore." Cause: enlarged forms filled with soft fades, no small detail. Two crisp redraws on the page, same size and pose
  (`edit_image_pro_flash` asking for 3-4 hard tones a surface and named small detail): `big/frostgiant-7.png` (1, detail) and
  `-8.png` (2, chunky). Awaiting the pick. Rule for every big foe: more DETAIL, never smoother shading.
- **Rime Jarl on his war-mammoth, first look** (`jarl/`, `jarl-page.py`): A ours restyled (177 x 196), B fresh take (231 x 236, a
  blue-black mammoth in a steel mask, the Jarl in a longship's bow). Awaiting the pick. PixelLab turned both 45 degrees off
  (each character took our south-east picture as its south): see `jarl/ids-*.json` before animating.
- **Frost giant: option 1** (owner: "yes thats the way!!! looks great. his left foot is kinda effed up"): `big/frostgiant-pick-crisp.png`,
  the far leg rebuilt from the near one (`scripts/giant-far-leg.py`).
- **Ice drake: OUT of the game for good** (owner, 2026-12-23, through the main session): no drawing, animation or page. The Frost
  Owl takes its place (the balance branch does the engine side). Every "parked" above about the drake means this now.
- **Animations (owner, 2026-12-23, on the combined sheet):** thrall and berserker APPROVED. Huscarl good but "the lights turned down a
  bit" walking away: his cream went back to the side view's ramp, with folds on the cloak (`scripts/huscarl-back-light.py`). Every
  other back view measured against its side: none had dropped.
- **Raging berserker** (owner, on the combined sheet: "so cool dude but can you add some red eyes once he starts berserkin ... a
  little light trail almost like smoke so you could see it even from behind"): red eyes and two red smoke ribbons on the rage run
  (three views) and a raging attack, by script (`scripts/berserker-rage-eyes.py`). The calm man is unchanged.
- **Rime Jarl: A picked** (owner, 2026-12-24, through the main session: "Jarl A but make him a bit smaller, like max 1.5 the size of aldric.
  Let's see how that looks. The mammoth can stay big. And then just make it crispy."): `jarl/A-small.png` (side still; helm to belt 40 px to
  Aldric's 27, 1.45x; mammoth unchanged in size; `scripts/jarl-small.py`). Awaiting the owner's look BEFORE anything is animated. There is no
  Jarl on foot in the game. The front and back (`A-s`, `A-n`) still have the big man.
- **Berserkers and huscarl crisper, moves kept** (owner, 2026-12-24): `scripts/crisp-foe.py`; berserkers and huscarl done, awaiting the owner's look.
- **Thrall's attack slower** (owner, 2026-12-24, through the main session: "Can you slow down his attack animation a bit"): the raise, the axe
  overhead and the hit are held (`order` in `game/thrall.json`, 1300 ms), one unused raw wind-up frame added; `atkRate` 850 -> 1100 with `atk`
  12 -> 15.5 (the same harm a second).
- **Rime Jarl A small: PICKED** (owner, 2026-12-24, through the main session: "Yep that's good animate him. Give him some special attacks too. Be
  creative!"). Step 1, front and back stills: `jarl/A-small-s.png`, `-n.png` (together: `A-small-views.png`), awaiting a look. Then: walk, idle,
  attack in three views; then four specials, side first: ICEQUAKE (rears and slams, ice cracks forward), WHITEOUT (snow roared from the trunk: his
  frost song), THE HORN OF THE CLANS (his landing call), RIMECLEAVER (hurls the axe, it whirls back). Pictures first, no rules yet.
- **Rime Jarl, the basics are drawn** (2026-12-24): walk in three views, idle, side attack (`frames/rimejarl/`, all playing together in
  `jarl/basics-playing.gif`). The side walk is kept by the main session; the attack goes to it before the four specials are started.
- **Rime Jarl's four specials** (2026-12-24): the main session approved the walks, idle and attack. ICEQUAKE is finished as the pilot, ice and cold light
  included (`jarl/icequake-playing.gif`); WHITEOUT, THE HORN and RIMECLEAVER stop at their key poses (`jarl/keyposes.png`) until it has seen them. No rules yet.
- **PixelLab draws and animates everything** (owner, 2026-12-24, through the main session: "Yeah let's use pixel lab always lol"): our hands only clean
  (loose pixels, colours, anchors, joins). A clip that fails after ~40 generations: stop and show its best two. The Icequake's body and ice are PixelLab's;
  its two light layers (`icequake-glow`, `icequake-rim`) are made by script, as the game's own light would be.
- **All four specials are drawn** (2026-12-24; side view): `jarl/icequake-|whiteout-|horn-|rimecleaver-playing.gif`, layers in `frames/rimejarl/`, steps in
  `jarl/*-timing.json`. The main session approved Icequake; the other three wait for its look. Front / back views and rules wait for the owner.
- **Made ready for main** (2026-12-24, asked by the main session; owner: "Yes put what's ready in the game and have pixel lab do the drawing always"):
  origin/main merged in, all the clans' figures, the Thrall's slower swing, the Jarl as main has him. `--endure`, seeds 1-4, mean castle damage swarm / burst,
  main -> this branch with the drake still in -> with wolf-riders in the drake's three waves: Frostwake 138/86 -> 134/90 -> 127/58, Skaldhold 1873/862 ->
  1947/775 -> 1408/425, the Jarl's Fjord 3495/2034 -> 3381/2241 -> 2558/1180. So the slower swing is flat within noise (the earlier +16-17% on the Fjord was
  two seeds); the ice drakes, the clans' only fliers, are what the late levels bleed on. The Frost Owl (balance branch) takes those three slots.
- **The Rimewater is on main** (0d622e49, 2026-12-24; the ice drake stays until the Frost Owl takes his slots). **The Jarl is SAVED as he is** (owner: "He's great but
  I think I'm gonna do a bosses pass next, so save this stuff for now and I'll pick from it later"): no more drawing, no wiring; his back still stays.
- **The Frost Giant's far lower leg by PixelLab** (`leg/`, NOT wired and not needed: the owner kept the leg in the game, 2026-12-24, "Yeah your frost giant is good"): still, side walk and stomp, today beside new in
  `leg/compare.gif` / `.png` (`scripts/giant-leg.py`). The front and back views never had the hand-built leg.
