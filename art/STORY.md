# Crownguard: the story (draft, WIP)

The owner's story layer, still being worked out (started 2026-11-29). Nothing here is in
the game yet; it is a record of what has been decided and what is open. Ask the owner
before writing any of it into the game.

## Decided

- **A kingdom in decline, not a fallen one.** The crown still stands, but its strength is
  spent and its border forts are half-ruined.
- **The campaign is a comeback.** Each level is a defense, but the campaign as a whole
  rebuilds the kingdom against enemies who see its weakness as their chance.
- **The game already tells this story** (the owner liked this reading):
  - You build from nothing on every board because the old defenses have crumbled; the
    ruined towers in the scenery (the Gullwick ruin, the King's tower, the Iron ruins) are
    the old kingdom's outworks.
  - The castle works carry over because they are the crown's own people (masons, court
    wizards, the gate guard) marching with you.
  - Halls unlock and gain experience because the realm is relearning crafts it forgot.
  - So many different enemies come because a weak kingdom draws everyone who was waiting.
- **The king is dead, murdered.**
- **The heroes are the main characters** (owner: "like the knights of the round table"):
  the king's sworn guard, who failed to save him. A redemption story.
- **The Hollow King is the murdered king**, raised by the necromancers. The heroes have to
  lay their own king to rest.
- **The Lord Marshal is the traitor, and it is a twist.** He is the king's brother and killed
  him in secret. All campaign he stands beside the heroes as their adviser, urging them to
  rebuild the kingdom, because his plan is to take the restored kingdom for himself.
- **The Iron Marches become the LAST chapter.** The Marshal shows his treason at its start,
  the chapter is fought against his forces, and its climax is killing him. He dies.
- **The rebuilding has two purposes:** restore the kingdom in the fallen king's name, and find
  out who killed him. The Marshal says "it could have been any of them", and each chapter
  mostly CLEARS a suspect (how the clues work is still to be seen: the owner wants to see
  options).
- **The goblins' final boss is a goblin king riding the dragon** (today's Greenwood boss is
  the Dragon alone).
- **The Rime's motive:** both. The treaty with the old king died with him, AND the Marshal
  secretly sent for them.
- **No single hero stands out:** each of the five stands for a different part of the king's
  forces. So the heir is NOT one of the heroes.

## Consequences of the twist (lead's notes, 2026-11-29)

- **The Iron army can't appear before the betrayal**, so the chapter order changes: today
  the Iron Marches is chapter 2 (Greenwood, Iron, Hollow, Rime). Moving it to the end is a
  real build job, not just story: the campaign map's geography, the hall unlocks tied to
  Iron levels (Falconry at Brinewick, the Covert at Kestrel, the Powder Works at Wardenmoor),
  start gold, difficulty curves, music order. The Iron chapter is already the hardest in the
  sims (~14,000 castle damage a chapter, against Hollow ~9,000), which suits a finale.
- **The Iron army becomes the Marshal's own host** (the realm's border lords and soldiers
  who follow him), not a foreign kingdom. The code calls it the "Iron Kingdom".
- **The Ashen Reach** (zone V) has no story place yet; the owner will come back to it.

## Open questions

- **Heir or no heir** (the owner is weighing two):
  - *A young heir*: the Marshal rules as regent for the child and plans to be rid of them once
    the kingdom is rebuilt; the ending crowns the heir.
  - *The Marshal is already king* (the owner's idea): crowned as the dead king's brother, he
    plays the grieving brother and orders the heroes about. They find out he killed the king,
    he tries to kill them, and by then the heroes are folk heroes whose armies follow them,
    not the crown. Some battles could put several heroes on the field at once.
  - Lead's note on the second: it answers "why does he need the heroes" (he doesn't need them
    to take the throne, he uses them to win the provinces back, and their fame becomes the
    threat); the investigation he ordered as cover works too well. It makes the Iron army the
    ROYAL army and the heroes the rebels in the finale. Its ending needs an answer to "who
    rules after": the sworn guard together, like a round table, fits "no hero stands out".
- **Why do the necromancers raise the king?** Their revenge on the crown that banished
  them, or something the Marshal arranged.
- **Is there an heir?** If so, the ending can crown them.
- **The Rime's motive.** "Cannibals" was floated; the lead suggested the raiders' treaty
  with the old king died with him, or a long winter drives them south, and that cannibals
  could be a rumour rather than the truth. Undecided.
- **The Greenwood goblins' motive.** Suggested: the king's rangers who kept the deep wood
  were called away.
- **Chapter order between the Greenwood and the Iron Marches**: Hollow and Rime in which
  order? (The clue sketches below suggest Greenwood, Hollow, Rime, Iron: the clues get
  stronger as the chapters go.)
- **Several heroes on the field at once** would be an engine change (today one hero a
  battle). Worth it only for chosen battles (e.g. the finale).

## Clue sketches (lead's suggestions, for the owner to judge)

- **Greenwood (the goblin king):** cleared: the goblins only came because the king's rangers
  were pulled out of the deep wood. The order that pulled them bears the Marshal's seal, which
  means nothing yet (he commanded the army).
- **Hollowfen (the dead king raised):** cleared: the necromancers raised him, but did not kill
  him. Laid to rest, the king manages one word: "Brother..." The heroes call each other
  brothers, and one of them is BROTHER Osric: suspicion turns inward, on the guard itself.
  (The real meaning, his own brother, lands at the reveal.)
- **Rimewater (the Jarl):** cleared: the Jarl came because the treaty died, and because a
  letter under the crown's seal told him the coast was open. The letter is dated after the
  king's death, so whoever holds the seal now sent it.
- **Iron Marches:** the clues meet, the Marshal drops the mask.

## Ideas to foreshadow the twist (suggestions, not decided)

- The Marshal is the voice of the briefings between levels and on the map.
- The castle works' gold and the "king's gift" after each chapter's boss come from him.
- When the dead king is laid to rest in the Hollowfen, he tries to name his killer and the
  heroes don't understand (or the Marshal explains it away).
- Small things a careful player notices: his soldiers never fight beside you, his gold
  always comes just after the hardest battles.

## Clashes with the game as it is

- The Assassin's Covert has a final called **Kingslayer** (`src/data/towers.js`). With a
  king-murder story, the player's own hall carrying that name is awkward; a rename may
  be needed.
- The Iron army's colours (oxblood) and the crown's would need to read as two halves of one
  realm.
- `art/ZONES-4-5.md` has the Marshal surviving the Citadel and returning in zone V; the new
  plan ends him in the Iron chapter.
