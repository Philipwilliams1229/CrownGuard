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

- **Why does the Marshal need the heroes at all?** If he is the king's brother and next in
  line, he could simply take the crown. Something must stand between him and the throne:
  a young heir, the people's love for the king's guard, a law, or a kingdom too broken to be
  worth ruling yet.
- **Who is blamed for the murder?** Suggested: the Marshal blames the banished necromancers,
  which sends the heroes into the Hollowfen to avenge the king.
- **Why do the necromancers raise the king?** Their revenge on the crown that banished
  them, or something the Marshal arranged.
- **Is there an heir?** If so, the ending can crown them.
- **The Rime's motive.** "Cannibals" was floated; the lead suggested the raiders' treaty
  with the old king died with him, or a long winter drives them south, and that cannibals
  could be a rumour rather than the truth. Undecided.
- **The Greenwood goblins' motive.** Suggested: the king's rangers who kept the deep wood
  were called away.
- **Chapter order between the Greenwood and the Iron Marches**: Hollow and Rime in which
  order?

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
