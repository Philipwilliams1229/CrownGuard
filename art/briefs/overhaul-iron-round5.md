# The overhaul in the Iron Marches: concept ROUND 5 (2026-11-29)

The owner's notes on round 4 (page note boxes, their words in quotes). Anything not commented on comes back on
round 5's page as it is. Rules of rounds 1-4 still hold. Weak spots go to Fable before the page, and the page shows
WEAK beside FIX (keep `_weak` copies).

Files: copy your round-4 painter and lab to `concept/ovi5-<panel>.js` / `ovi5-<panel>.html`, shots `.shots/ovi5_*`.
Look at every still at 840 wide and 4 frames a loop; NOT CHECKED otherwise. Watchdog on the dev server: on a failed
load wait 30 s and retry 3 times.

## Trees: settled
- "glad we included the weak because I actually much prefer them": the round-4 WEAK (brighter deep wood) is the
  pick. No work this round; the page shows it as chosen.

## Water
- Middle bridge: "let's just remove the side pieces, I think it's fine without it." (the flank pieces along the
  up-screen span's sides)
- "Same for the grey pieces on the corners of the plank bridge."
- "Soldiers kind of float over the middle bridge, watch that." (walkers' lift on the deck must follow the hump)

## Places
- Camp: "Fixed camp looks good." Beacon: "Fix beacon smoke is good, but the whole structure is in the path. Move
  it off." (clear of the road and its verge)
- Grindstone: "the grinder wheel guy's forearm stretching like rubber." (fixed bone lengths every frame)
- "Wagons need a new design as well. The wheels look confusing, on the left behind the wagon, on the right in
  front. Weird. And the cover on the covered wagon looks too small at the opening." (wheels on both sides at the
  same depth logic, near wheels in front of the bed, far wheels behind; the hood's hoops as wide as the bed at the
  opening)
- "There are also floating rocks on quarry B." (every stone sits on the ground with a contact shadow)
- Quarry B's inn: "Wtf is that house ... needs a full fix, maybe have an Opus artist take it." (an Opus artist draws
  it in its own file `concept/ovi5-inn.js`; the places artist imports it)
- NEW: "throw in some damaged castle pieces into our ambiance in this chapter. Like what we had from greenwood. We
  can have some whole too." (ruined and whole watchtowers / wall stubs as scenery on a few boards; the owner's
  future plan, NOT for now: some get resident soldiers or archers who help, not upgradeable, not controllable)

## Crags
- "Blackcliff fixes look great." "Fixes for grey helm look great, let's add a bit more detail into those rock
  faces, they look pretty flat." (keep them solid: subtle facets, a little texture and value variation, not lines)

## Storm
- "Puddle strike fix looks good."
- "Struck hall fix is good, but let's make sure the arcs are coming from and going back to the tower. Connecting
  with the tower, not floating. Same goes for soldiers." (each arc starts and ends on the silhouette)
- "You can take the circle off the towers too." (no ground glow ring under a struck hall)
- "On the road, don't put the big circle on the ground. Keep that aoe invisible to the player, but still shock the
  dudes within it." (the bolt lands ON the ground; no ring; the stunned show their arcs)
- On the feet: "I just meant that the lightning should hit the ground, not above the soldiers." (the alignment
  done in round 4 is harmless; the point is the bolt's end on the ground)

## Published (2026-11-29)

Private Artifact "Crownguard Iron Overhaul, Round 5" (slug 197cf7e3-f2d5-4977-bbde-7433fc3e9069), note boxes on (db
collection `notes`). Page source in the session scratchpad `iron-page5/`. Weak / fix pairs: crags (Fable's planes,
`overhaul-iron-round5-crags-fable.md`), ruins (Fable's masonry, `overhaul-iron-round5-ruins-fable.md`), the middle
bridge's walkers (lifted vs lift 0), the storm arcs (white vs yellow). Trees shown as chosen (round 4's weak).
The middle bridge at lift 0 needs a per-bridge lift factor in the game (`concept/ovi5-water.md`).
