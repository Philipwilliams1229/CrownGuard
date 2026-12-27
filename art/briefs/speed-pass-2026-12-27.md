# The speed pass (2026-12-26/27, owner: "swarm the codebase ... speed and efficiency. World map rn is actually really laggy")

How it is built and the rules it left: `CODE-RULES.md`. This page is for the owner: what plays or looks different, and what they decided.
Measured in headless Chromium, live (bcb3f2dd) against new: never seen on a phone.

| | live | new |
|---|---|---|
| Campaign map, frames a second (resting, dragging, zooming) | 8-10 | 54-60 |
| Longest freeze opening the map | 1.2 s | 0.05 s |
| Longest freeze on the title (processor slowed 4x) | 18-20 s | 0.3 s |
| Longest freeze starting a level after 10 s on its card (4x) | 8.4 s | 0.6 s |
| The same, March On tapped at once (4x) | 7.6 s | 6.8 s |
| Our code a frame, last wave of the four boss levels, 1x | 6.9-14.0 ms | 4.7-9.1 ms |
| The same at 4x speed | 9.7-13.5 ms | 8.5-11.8 ms |
| Pictures held as a level opens, ten battles in a row | 71 to 313 MB, climbing | 26-62 MB, level |
| Download before the title | 3.9 MB | 1.75 MB |
| Practice players' first tries won (8 players), Greenwood / Iron Marches | 116 / 109 of 120 | 116 / 110 of 120 |

## What plays differently (each was a fault against the game's own words)
- Towers no longer freeze with shots in the air when a wave ends; they start the next wave loaded.
- 4x speed and Power saver hit as hard as 1x and 2x (Bladewheel spikes and musket balls about 5% more than before there).
- A kill by fire counts for the hall that lit it, so its finals open sooner (+14% to +117% hall experience for fire halls).
- Slows and marks that ran out no longer come back; a short stun never cuts a long one.
- Foes held at a barricade strike once, not several times; a ram frees every foe Hale holds; nobody shoots at a body still climbing out.
- Longships burn. Sea monsters no longer set off traps. The Gryphon Marshal can't be stunned behind his shields.
- Lieutenants throw at halls a throw can stop. A foe behind shields walks on from Ysolde or her apprentices after 22 s; so does a wraith or wight from the Skyknight.
- Retry Wave and Continue put back the weather, targeting orders, barricades and the hero. The Masons' hearts are right on Continue.
- King's Band reaches the Inferno's fire pools; Deep Frost and Longer Ledgers work; a Gold Works can't grow a shielded foe's bounty; laid traps stay as laid.
- Storm mud stops the share of cavalry it says. Arrow damage is exact (-4% to +2% with ranks). Free Play armies keep their landings and column rules.
- The Guillotine loses one catch on a shielded foe, not the whole jaw. Eclipse's second beam prefers raiders.

## What looks different
- A cover ("MUSTERING THE ARMIES...") if a battle's pictures are not in yet; Back after 8 s.
- River Watch's river no longer black, Ironford's (Iron 13) middle bridge no longer missing, on a later visit; see-through trees back after a restart.
- Start Over on the map card takes two taps. The page no longer zooms with two fingers. Free Play's tray words show only when all three buttons do.
- Weather and Lighting switches come in over a few seconds. Damage cards for Powder Works, River Watch and Crossbow Company read lower (they counted wrong).
- The gift line says War Room. Build stamp lower right on phones.

## The owner's answers (2026-12-27, by popup), and what was done
On main since 13:01 UTC the same day ("Map works great btw"); the changes below followed.

**Rules**
1. A foe that gets through costs what its card says: nothing falls out of it at the gate (Grave Amalgam 6 -> 3, Gryphon Marshal and Shield-maiden 10 -> 5).
2. A retried wave keeps paying hall experience.
3. The early horn: "Make it 50". Two gold for each second left, 50 at most (`earlyPay`, engine/actions.js; the button reads it).
4. A foe climbing out of the ground neither shoots, stands off nor claws until it is up.
5. The halls' reload rounding stays as it is.
6. Gravity Well's words: "Only foes immune to slowing walk on."
7. Fires stack ("Can we make them stack? Maybe at .5 strength for new instances"): hottest whole, a second hall's at half, a third's at a quarter, three at most, a hall never with itself (`engine/fire.js`). Marks do not: the strongest counts, for its own time (`engine/mark.js`).
8. Sea monsters can't catch fire.
9. The Head Necromancer, held 22 s without losing a twenty-fifth of his health, breaks away and can't be held for 6 s (`outlasts`).
10. Armor goes on stopping musket balls.
11. "Only fix the towers": the Falconry's and Catapult's skill ranks reach the Skyknight's eagle and the Log Roller's logs (`FORM_PERK`, engine/towers.js; a log's "range" is momentum, its "blast radius" its width). Hobbling Shot still does nothing: Hunter's Mark, Skyhunter or Woodcraft were offered in its place, the owner has not picked.
12. A Trapsmith's new traps take the place of those he laid before his path or final, the oldest first.
13. A Kraken called up in Free Play with no wave on stays until it is killed or the field is swept.

**Looks and comfort**
14. Behind the victory card the battle is drawn about four times a second.
15. The echo is the shorter one (0.8 s, was 1.7): the owner heard both and could not tell them apart, "whichever is better for performance". Measured, it saves about half a percent of one core.
16. The Rimewater gates' rope and beam stay. 17. So do all the Iron leaves; the Iron gatehouse gets a long shadow of its own.
18. Hall pictures in menus are always in midday light.
19. The placing ribbon slides to the bottom of the board when it would be in the way.
20. A phone turned back waits for a tap; the card's words say so.
21. The wave preview's foe card shows shields and shooting. The storm's puddle strike and the halls lightning spares are KEPT SECRET: never explain them in the game.
22. Free Play has a choice of music; the campaign-only foes and the lieutenants can be picked for an army of one's own, and never come by themselves.
23. The waiting cover's words stay.

**Housekeeping**
24. The old fallback figures stay for now. 25. CLAUDE.md is split: a short main file and `notes/`.

**Did the answers move the difficulty?** Practice players (8 of them, first tries won of 120), before the answers -> after: Greenwood 116 -> 118, Hollowfen 109 -> 112 (gave up on a level 1 -> 0),
Iron Marches 110 -> 105 (gave up 2 -> 2). All within the dice. The Rimewater was not replayed. A robot played the built game at 874x402 and 1180x820: no faults.

## Not checked
A real iPhone or iPad, Safari, the iOS app, sound, heat. After the first push: does GitHub Pages compress `figures-*.json`, and does an unchanged file keep its cached copy?
Going back to the version before keeps every save; only a battle kept in mid-level loses its weather clock.
