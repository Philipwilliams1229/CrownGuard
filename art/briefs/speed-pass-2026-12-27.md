# The speed pass (2026-12-26/27, owner: "swarm the codebase ... speed and efficiency. World map rn is actually really laggy")

How it is built and the rules it left: `CODE-RULES.md`. This page is for the owner: what plays or looks different, and what is theirs to decide.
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

## For the owner to decide (nothing here is done)
**Rules**
1. A leaked Grave Amalgam, Gryphon Marshal or Shield-maiden: hearts once, or again for what falls out of it?
2. Should a retried wave pay hall experience again? It does.
3. Blowing the horn early pays +25; it once promised +45. The button now says 25. Which?
4. A foe climbing out of the ground can shoot and claw while nothing can touch it. Wait until it is up?
5. Halls lose about 1% at each reload to rounding (Steel Tempest up to 10% at 2x / 4x). Mend it? Slightly stronger halls.
6. Gravity Well says "Yes, even him", but the Troll Warlord and the Rime Jarl walk through it. Change the words or the rule?
7. A weaker fire sometimes replaces a stronger one. Should the stronger always win? The same for a falcon's mark against Wren's.
8. Sea monsters burn without being hurt. Should it hurt?
9. Osric alone against the Head Necromancer under a full moon can last for ever. Let one of them slip away? Magisters held by Hale also take very long.
10. Musket balls said "punches through armor" and never did; the words are gone. Should they?
11. Skill ranks that do nothing: Skyknight's, Log Roller's, Wren's Hobbling Shot. New effects, or take them out?
12. A Trapsmith's old strips count toward his new form's limit. Keep?
13. The Kraken stays about 95 s when summoned in Free Play. Keep?

**Looks and comfort**
14. Behind the victory card, slow the battle to a few pictures a second, as behind the pause menu? Cooler phone, but flags and torches move in steps.
15. Shorter echo in the music for a cooler phone? Needs the owner's ears.
16. The Rimewater gates show their rope and beam of shields and skull again. Keep?
17. The Iron trees' falling leaves always show now. Too much? Should Iron's gatehouse cast a real shadow?
18. Hall pictures in menus keep the last level's sun on them. Fix them to noon?
19. While placing a hall on a phone, the ribbon covers grass where a hall can stand, and its X cancels. Move it?
20. When a phone is turned back, the battle goes on by itself. Wait for a tap?
21. Wave card: show shields and ranged damage? Storm brief: mention the puddle strike, and the halls lightning never hits?
22. Which music for Free Play's "Every Army"? Its tiles for campaign-only foes are gone: fine?
23. The words of the waiting cover, and of "This device wouldn't store that save. Yours is untouched."

**Housekeeping**
24. Delete the old fallback figures and dead files?
25. CLAUDE.md is about 447 KB and every session reads all of it. Split it? Sessions would start faster and cost less.

## Not checked
A real iPhone or iPad, Safari, the iOS app, sound, heat. After the first push: does GitHub Pages compress `figures-*.json`, and does an unchanged file keep its cached copy?
Going back to the version before keeps every save; only a battle kept in mid-level loses its weather clock.
