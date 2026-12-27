// ============ WHICH TRACK, WHEN ============
// The one place that decides what the game plays. Pure: give it the state,
// get a track id (see tracks/index.js). CrownguardGame calls it every frame
// in battle and music.play() ignores a repeat.

import { CHAPTERS } from "../data/campaign.js";

const AREAS = ["greenwood", "iron", "hollow", "rime"];   // rime: zone IV, the Rime Clans

// The area a faction's music belongs to (anything unknown plays Greenwood's).
export const areaOf = (factionId) => (AREAS.includes(factionId) ? factionId : "greenwood");

// The area a board lies in: its chapter's, or for the free realms and the test boards the one they are most like.
const LIKE = { frostfang: "rime", mistmoor: "hollow", ember: "iron", rimewatch: "rime", rimefjord: "rime", rimeriver: "rime", rimedry: "rime" };
export const boardArea = (realmId) => areaOf(LIKE[realmId] || CHAPTERS.find((c) => c.levels.some((l) => l.realm === realmId))?.faction);

// A Free Play run's music is the player's choice (`music`, data/sandbox.js; owner, 2026-12-27): the army's, the board's or one
// area's whatever marches. Every Army has no music of its own, so there "army" is the board's. (`musicOf`: the choice as it
// stands, for the setup screen's chips; `runArea`: the area it comes to)
export const musicOf = (s) => (s.music === "army" && !AREAS.includes(s.army) ? "board" : s.music);
let run = null, area = "";   // (asked every frame; the settings are a new object at every change of them)
export const runArea = (s) => {
  if (s !== run) { const m = musicOf(s); run = s; area = areaOf(m === "army" ? s.army : m === "board" ? boardArea(s.realm) : m); }
  return area;
};

// g: the live game state; factionId: the faction in the field, or the area a Free Play run chose (runArea).
// One continuous piece per battle (owner, 2026-10-02): the area's calm
// `-build` theme until the first horn (the same one its realm plays on the
// campaign map, so it runs on unbroken into the level), then its `-fight`
// theme for every wave AND the build phases between them. A boss on the field
// takes over with `-boss`; when he falls the fight theme picks up where it
// left off (music.js remembers its place) instead of starting over.
export function battleScore(g, factionId) {
  const area = areaOf(factionId);
  if (g.phase === "won") return "victory";
  if (g.phase === "lost") return "defeat";
  if (g.wave < 1) return `${area}-build`;
  const boss = g.phase === "combat" && g.enemies.some((e) => e.boss && !e.dead);
  return `${area}-${boss ? "boss" : "fight"}`;
}

// The campaign map plays the build theme of the realm whose level card is open.
export const mapScore = (factionId) => `${areaOf(factionId)}-build`;

// Everything else that is not the battlefield (the campaign map has mapScore).
export const menuScore = () => "title";
