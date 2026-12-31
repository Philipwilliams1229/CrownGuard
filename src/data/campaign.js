// ============ THE CAMPAIGN ============
// One continuous war, told as a chain of levels across a continent. A CHAPTER
// is a country: one faction, one biome, and the handful of maps you fight
// through before the border moves. A LEVEL is one map plus a slice of that
// faction's eighteen scripted waves — so the difficulty of level 4 is the
// difficulty of wave 10 onwards, not a fresh start every time.
//
// `window: { from, to, count }` reads as "count waves, climbing from war-wave
// `from` to war-wave `to`" — the war being the faction's eighteen scripted
// waves and then generated ones. `boss: true` puts the faction's champion on
// the last wave. Every chapter has fifteen levels on the same shape: seven
// twenty-wave levels, seven of twenty-five, and a thirty-wave boss, each one
// starting a little deeper into the war than the last (the Greenwood runs
// six and eight). Levels added to a chapter later take windows between their
// neighbours', so the levels already played keep theirs.
// The Greenwood's waves are written by hand, wave by wave (`waves` in the window,
// waves-greenwood.js; owner, 2026-12-22): there `from` / `to` only say how tough
// the bodies are and what a held wave pays.
// The last level of a chapter always ends on the faction's boss wave.
//
// THE ORDER (owner, 2026-12-21, with the new continent; art/STORY.md): Greenwood, Rimewater,
// Hollowfen, Iron Marches (it was Greenwood, Iron, Hollow, Rime), and the Iron and Rime levels
// march in a new order inside their chapters. A level's place decides its window, its weather
// and its sun; its board and its id never change, so what a save has won stays won
// (`upgradeOrder` below carries an old save over).
//
// Each level's waypoint on the continent map (`pos`) comes from mapLayout.js; the Iron and Hollow chapters'
// level lists live in levels-iron.js / levels-hollow.js, the four maps added
// to the vale in 2026-10 have their realms in realms-greenwood.js.

import { LEVEL_POS } from "./mapLayout.js";
import { GREENWOOD_WAVES as GW } from "./waves-greenwood.js";
import { IRON_LEVELS } from "./levels-iron.js";
import { HOLLOW_LEVELS } from "./levels-hollow.js";
import { RIME_LEVELS } from "./levels-rime.js";
import { clearCheckpoint } from "./checkpoint.js";
const NO_PLATE = { armored: "orc" };   // no Ironclad before Wolfrun Ford (Greenwood 9): waves.js `swap` (owner, 2026-12-30)

export const CHAPTERS = [
  {
    id: "greenwood",
    numeral: "I",
    name: "Greenwood Vale",
    faction: "greenwood",
    color: "#7ba85e",
    colorDk: "#4e6b3c",
    blurb: "Goblins out of the deep wood have come down into the farms.",
    // the vale runs north now too: the ridge, the deep wood and the burned
    // holt stand on the high ground above the Barrowfields
    levels: [
      // six twenty-wave levels to learn the vale...
      {
        id: "gw1", name: "The Vale Road", realm: "greenwood", short: "Vale Road",
        // THE INTRO LEVEL (owner, 2026-12-31): ten gentle waves that teach the game (data/lessons.js), Wren alone on the
        // road (`heroes` by name, and she can't be changed: `fixedHero`), no big hordes
        window: { from: 1, to: 6, count: 10, waves: GW.gw1, swap: NO_PLATE, tough: 1, heroes: ["wren"], fixedHero: true }, gold: 250,
        blurb: "Goblin raiding parties on the country road — a flood of small blades, badly led. Hold the lane and learn the ground.",
      },
      {
        id: "gw2", name: "Thornbrook Ford", realm: "thornbrook", short: "Thornbrook",
        window: { from: 2, to: 14, count: 20, waves: GW.gw2, swap: NO_PLATE, tough: 1.35 }, gold: 350,
        blurb: "Wolves run ahead of the horde now, and fell bats ride over your knights' heads. The brook is the only thing here that stops for anyone.",
      },
      {
        id: "gullwick", name: "Gullwick Sands", realm: "gullwick", short: "Gullwick",
        window: { from: 2, to: 14, count: 20, waves: GW.gullwick, swap: NO_PLATE, tough: 1.15 }, gold: 380,
        blurb: "The vale's south shore. The road walks the strand with the sea at its back — every tower faces it from the dunes, and wolves come down the sand at a run.",
      },
      {
        id: "millrace", name: "Millrace", realm: "millrace",
        window: { from: 3, to: 15, count: 20, waves: GW.millrace, swap: NO_PLATE, tough: 1.25 }, gold: 400,
        blurb: "The Foxwater turns a mill below the mere. The road walks the mill island with water on both hands — every footing is a riverbank, and the bridges are the only way on.",
      },
      {
        id: "foxmere", name: "Foxmere", realm: "foxmere", labelAbove: true,
        window: { from: 3, to: 16, count: 20, waves: GW.foxmere, swap: NO_PLATE, tough: 1.15 }, gold: 400,
        blurb: "The road owes the mere a full circle, and the horde walks every step of it. Orcs by the company now — and the first shamans, chanting the warband whole.",
      },
      {
        id: "gw3", name: "Oakmere Hollow", realm: "oakmere", short: "Oakmere",
        window: { from: 4, to: 17, count: 20, waves: GW.gw3, swap: NO_PLATE, tough: 1.6 }, gold: 540,
        blurb: "Orcs come on in companies and boar riders flatten your line — then one night the wood empties all at once.",
      },
      {
        id: "bramblewick", name: "Bramblewick", realm: "bramblewick",
        window: { from: 5, to: 20, count: 20, waves: GW.bramblewick, swap: NO_PLATE, tough: 1.3 }, gold: 560,
        blurb: "Hedged fields around the old millpond. The road wanders every lane of the farm, and the horde has learned to come down all of it at once.",
      },
      // ...eight twenty-five-wave levels to hold it...
      {
        id: "gw4", name: "The Barrowfields", realm: "barrowfields", short: "Barrowfields",
        // the Troll Warlord's level (art/briefs/mini-bosses.md): he leads the last wave, Wren rides along
        window: { from: 6, to: 23, count: 25, waves: GW.gw4, swap: NO_PLATE, tough: 1.55, push: 1.2, heroes: { n: 2, with: "wren" },
          lieut: { type: "trollwarlord", guard: [["troll", 4, 1400]] } }, gold: 750,
        weather: { kind: "fog", strength: 0.9, back: true },
        blurb: "Trolls out of the mounds, shamans chanting the wounded whole. Kill the healers first, and save something heavy for the trolls.",
      },
      {
        id: "wolfrun", name: "Wolfrun Ford", realm: "wolfrun", short: "Wolfrun",
        window: { from: 7, to: 25, count: 25, waves: GW.wolfrun, tough: 1.5 }, gold: 800,
        blurb: "Four bridges over one cold river, and a warchief's totem driving the party across all of them. The first Ironclads march with him: bring magic.",
      },
      {
        id: "thistlecrag", name: "Thistlecrag", realm: "thistlecrag", labelAbove: true,
        window: { from: 7, to: 26, count: 25, waves: GW.thistlecrag, tough: 1.45 }, gold: 850,
        blurb: "Grey crags above the old wood. The road climbs in long switchbacks with a ridge of rock between every lane — only its gaps watch two. The trolls don't mind the rocks.",
      },
      {
        id: "kingstones", name: "The Kingstones", realm: "kingstones", short: "Kingstones",
        window: { from: 8, to: 26, count: 25, waves: GW.kingstones, tough: 1.45 }, gold: 900,
        blurb: "A ring of standing stones on the high down, older than the crown. The road loops round it and crosses its own track — whoever holds the ring's heart sees the whole loop.",
      },
      {
        id: "ravenscar", name: "Ravenscar", realm: "ravenscar", labelAbove: true,
        window: { from: 8, to: 27, count: 25, waves: GW.ravenscar, tough: 1.35 }, gold: 1000,
        blurb: "The high ridge over the vale, boulders and ravens. The road climbs in long switchbacks — and every one of them is in bowshot of the next.",
      },
      {
        id: "blackbriar", name: "Blackbriar", realm: "blackbriar",
        window: { from: 9, to: 29, count: 25, waves: GW.blackbriar, tough: 1.4 }, gold: 850,
        blurb: "The deep wood the goblins came out of. The road coils blind between the trunks; you will hear the trolls before you see them.",
      },
      {
        id: "cinderholt", name: "Cinderholt", realm: "cinderholt",
        window: { from: 9, to: 31, count: 25, waves: GW.cinderholt, tough: 1.35 },
        gold: 900,
        blurb: "The horde fired this wood to smoke the vale out. Nothing stands but black trunks — nothing hides the road, and nothing hides the horde on it.",
      },
      // ...and the boss, thirty waves deep
      {
        id: "gw5", name: "The Goblin Warrens", realm: "warrens", short: "The Warrens",
        window: { from: 11, to: 34, count: 30, waves: GW.gw5, tough: 1.55, boss: "goblinking", heroes: 3 }, gold: 1350,   // 1000 -> 1500 (owner, 2026-11-07), 1350 with three heroes (2026-12-11)
        blurb: "The mouth of the burrow, and every goblin, orc and troll that is left pouring out of it — and behind them, crowned in iron, the goblin who made them one army.",
      },
    ],
  },
  {
    id: "rime",
    numeral: "II",
    name: "The Rimewater",
    faction: "rime",
    color: "#8fc4dc",
    colorDk: "#4a7488",
    blurb: "North of the vale lies a frozen sea, and the clans that sail it have heard the crown is weak. Their longships are already on the water.",
    // the high snow country north and east of the vale, reached over the Ravenbeak
    levels: RIME_LEVELS,
  },
  {
    id: "hollow",
    numeral: "III",
    name: "The Hollowfen",
    faction: "hollow",
    color: "#6a5a8c",
    colorDk: "#453a5e",
    blurb: "The war woke something under the fen. The drowned kingdom across the Hoarfirth remembers it was a kingdom — and its dead want the crown back.",
    // the great fen in the south-east, a boat's crossing from the Jarl's Ness
    levels: HOLLOW_LEVELS,
  },
  {
    id: "iron",
    numeral: "IV",
    name: "The Iron Marches",
    faction: "iron",
    color: "#8496ac",
    colorDk: "#56647a",
    blurb: "The road turns inland at last, to the heart of the continent — and the Iron Kingdom holds every mile of it. This time it is an army.",
    levels: IRON_LEVELS,
  },
];

// Every level in marching order, each carrying its chapter and its number.
// the map layout joins the levels here, on the chapter's own level objects
// too, since the map reads waypoints both through LEVELS and chapter.levels
for (const ch of CHAPTERS) {
  for (const lv of ch.levels) lv.pos = LEVEL_POS[lv.id] || null;
}
export const LEVELS = CHAPTERS.flatMap((ch, ci) =>
  ch.levels.map((lv, li) => ({ ...lv, pos: LEVEL_POS[lv.id] || null, chapter: ch, chapterIndex: ci, index: li })),
);

export const levelById = (id) => LEVELS.find((l) => l.id === id) || null;
// The crown's gift (owner, 2026-11-25): the FIRST time a campaign's first level is won, the
// treasury gets this much on top of what the battle carried home, enough for a first castle work
// (every work's first tier costs 5000). Paid once a save file: a replay pays nothing, and a save
// that had already won the first level before this gift existed never gets it.
// The king's gift (owner, 2026-11-27): the first win of the Goblin Warrens (gw5, the Greenwood's
// boss) brings 10000 more, on the same once-a-save-file terms. Each gift's words for the victory card.
export const FIRST_WIN_GIFT = 5000;
export const CROWN_GIFTS = {
  [LEVELS[0]?.id]: { gold: FIRST_WIN_GIFT, from: "a gift from the crown", note: "for your first victory: raise your first Castle Work in the War Room below, or from the campaign map" },
};
// ...and the king's gift for the first win of EVERY chapter's boss level (owner, 2026-11-27: the
// Goblin Warrens first, then "for each boss level"), named for the chapter it clears
export const KING_GIFT = 10000;
for (const lv of LEVELS) if (lv.window?.boss) CROWN_GIFTS[lv.id] = {
  gold: KING_GIFT, from: "a gift from the king",
  note: `for clearing ${/^the /i.test(lv.chapter.name) ? lv.chapter.name.replace(/^T/, "t") : `the ${lv.chapter.name}`}: spend it in the War Room below, or from the campaign map`,
};
// ...and the crown's purse for felling each chief's second in command (art/briefs/mini-bosses.md):
// the first win of a level whose last wave a lieutenant leads (`window.lieut`)
export const LIEUT_GIFT = 7500;
const LIEUT_NAMES = { trollwarlord: "the Troll Warlord", gryphonmarshal: "the Gryphon Marshal", headnecro: "the Head Necromancer", shieldmaiden: "the Shield-maiden" };
for (const lv of LEVELS) if (lv.window?.lieut) CROWN_GIFTS[lv.id] = {
  gold: LIEUT_GIFT, from: "a purse from the crown",
  note: `for felling ${LIEUT_NAMES[lv.window.lieut.type] || "the enemy's second in command"}: spend it in the War Room below, or from the campaign map`,
};
export const firstWinGift = (levelId, firstClear) => (firstClear ? CROWN_GIFTS[levelId]?.gold || 0 : 0);
export const giftWords = (levelId) => CROWN_GIFTS[levelId] || CROWN_GIFTS[LEVELS[0]?.id];

// ---- saved progress ----
// One small record in localStorage: which levels have been cleared. Kept
// forgiving — a corrupt or missing save just reads as "nothing cleared yet".

const KEY = "crownguard.campaign.v1";

// ---- a save from before the chapters changed places (2026-12-21) ----
// Wins are kept by level id, so nothing won is lost. What the old ORDER had given is worked out
// once, from the old order, and kept in the save beside the wins (`order` 2 or more says it is done):
//   early   the levels already won then (they no longer teach the halls "before" them)
//   halls   every hall already learned
//   opened  the next level of any chapter already begun, and the level of a battle left unfinished,
//           so nothing a player was in the middle of locks
// A chapter not yet begun waits its new turn, and Continue goes to the first level not yet won.
const ORDER_V = 3;
const OLD_ORDER = ("gw1 gw2 gullwick millrace foxmere gw3 bramblewick gw4 wolfrun thistlecrag kingstones ravenscar blackbriar cinderholt gw5 " +
  "ir1 muster ir2 brinewick ironmouth gallowscross ir3 kestrel ir4 coldwater crowstair wardenmoor blackcliff undercliff ir5 " +
  "hl1 saltgrave hl2 bellmarsh stillmere lanternfen abbeymere hl3 drownholm barrowdowns hl4 reedmaze lichgate deadweir hl5 " +
  "frostwake skerryway icefjord whalebone frostmere runestead wolfsound glacierfoot sealrocks saltreach bergwater drakesfell krakenfirth skaldhold jarlsfjord").split(" ");
const OLD_UNLOCKS = { spiker: "gw1", catapult: "gullwick", support: "gw3", riverwatch: "gw4", trapsmith: "ravenscar", goldworks: "gw5",
  falconry: "brinewick", assassin: "kestrel", gunpowder: "wardenmoor", sunforge: "hl1", band: "stillmere" };
const list = (a) => (Array.isArray(a) ? a : []);
// ORDER 3 (owner, 2026-12-31): the wizard, the Warden Mage and the River Watch are learned later than they were, so a
// save that already had one keeps it: the wizard in any campaign already begun, the others from the level that taught them.
const LATER = { support: "gw3", riverwatch: "gw4" };
const keepHalls = (o, won) => {
  const ids = LEVELS.map((l) => l.id), last = ids.findLastIndex((id) => won[id] && !o.early.includes(id)), had = new Set(o.halls);
  if (Object.keys(won).length) had.add("wizard");
  for (const [k, id] of Object.entries(LATER)) if (last >= ids.indexOf(id) || won[id]) had.add(k);
  return { ...o, order: ORDER_V, halls: [...had] };
};
export function upgradeOrder(raw, keptLevel = null) {
  const o = orderTwo(raw, keptLevel);
  return raw.order >= ORDER_V ? { ...o, order: raw.order } : keepHalls(o, raw.cleared && typeof raw.cleared === "object" ? raw.cleared : {});
}
function orderTwo(raw, keptLevel) {
  if (raw.order >= 2) return { order: raw.order, early: list(raw.early), halls: list(raw.halls), opened: list(raw.opened) };
  const won = raw.cleared && typeof raw.cleared === "object" ? raw.cleared : {};
  const early = OLD_ORDER.filter((id) => won[id]), last = OLD_ORDER.findLastIndex((id) => won[id]);
  const halls = Object.keys(OLD_UNLOCKS).filter((k) => OLD_ORDER.indexOf(OLD_UNLOCKS[k]) <= last);
  const opened = OLD_ORDER.filter((id, i) => !won[id] && ((i % 15 && won[OLD_ORDER[i - 1]]) || id === keptLevel));
  return { order: 2, early, halls, opened };
}
const keptBattle = () => { try { return JSON.parse(localStorage.getItem("crownguard.checkpoint.v1") || "null")?.levelId || null; } catch { return null; } };

export function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    return {
      ...upgradeOrder(raw, keptBattle()),
      cleared: raw.cleared && typeof raw.cleared === "object" ? raw.cleared : {},
      // castle works: { crown: { archers: 2, ... }, free: { ... } } (older
      // saves kept one per chapter / free realm: loadCastle folds them in)
      castle: raw.castle && typeof raw.castle === "object" ? raw.castle : {},
      // legacy: heroes used to carry their level between maps; unused now
      heroes: raw.heroes && typeof raw.heroes === "object" ? raw.heroes : {},
      // the crown's treasury: gold carried home from won levels, spent only
      // on the castle's works
      treasury: Number.isFinite(raw.treasury) ? raw.treasury : 0,
    };
  } catch {
    return { order: ORDER_V, cleared: {}, castle: {}, heroes: {}, treasury: 0 };
  }
}
export function bankTreasury(amount) {
  const p = loadProgress();
  p.treasury = Math.max(0, Math.floor(p.treasury + amount));
  save(p);
  return p;
}
export function spendTreasury(amount) {
  const p = loadProgress();
  if (p.treasury < amount) return null;
  p.treasury -= amount;
  save(p);
  return p;
}
// The works built on the crown's castle so far. There is ONE castle: what
// the treasury raises stands at every level of every realm, from the Vale
// Road to the Throne of Dust (2026-09-27 — they used to belong to a single
// chapter, and the owner found them gone at the Iron Marches). Free Play
// keeps one castle of its own, paid from its runs' purses, shared by every
// realm. Callers still name their scope (a chapter id, or `free:<realm>`);
// it only picks which of the two castles.
const castleKey = (scope) => (String(scope).startsWith("free:") ? "free" : "crown");
const NO_WORKS = { archers: 0, ballista: 0, guards: 0, masons: 0, wizards: 0, militia: 0 };
export function loadCastle(scope) {
  const p = loadProgress();
  const key = castleKey(scope);
  let works = p.castle[key];
  // a save from before the castle was one: the new castle stands with the
  // best of each work any chapter (or free realm) had raised
  if (!works) {
    works = { ...NO_WORKS };
    for (const [k, w] of Object.entries(p.castle)) {
      if (k === "crown" || k === "free" || castleKey(k) !== key || !w || typeof w !== "object") continue;
      for (const n of Object.keys(NO_WORKS)) works[n] = Math.max(works[n], Number(w[n]) || 0);
    }
  }
  return upgradeWorks({ ...NO_WORKS, ...works });
}
// A saved castle from before a work's tiers were re-cut keeps what it bought: WORKS_V 2
// (2026-11-18) gave the Wall Archers a new tier 2 (three bowmen), so an old tier 2 or 3 moves up one;
// WORKS_V 3 (same day) gave the Ballista and the Gate Guard four tiers, so their old top tier (fire
// bolts, halberd sweeps) becomes the new tier 4.
const WORKS_V = 3;
const upgradeWorks = (w) => {
  const v = w._v || 1;
  if (v < 2 && w.archers >= 2) w.archers += 1;
  if (v < 3 && w.ballista >= 3) w.ballista += 1;
  if (v < 3 && w.guards >= 3) w.guards += 1;
  w._v = WORKS_V;
  return w;
};
export function saveCastle(scope, works) {
  const p = loadProgress();
  p.castle[castleKey(scope)] = { ...works, _v: WORKS_V };
  save(p);
  return p;
}

function save(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode — play on */ }
}

export function markCleared(levelId) {
  const p = loadProgress();
  p.cleared[levelId] = true;
  save(p);
  return p;
}

export function resetProgress() {
  const p = { order: ORDER_V, cleared: {}, castle: {}, heroes: {}, treasury: 0 };
  save(p);
  clearCheckpoint();   // a battle left unfinished goes with the campaign
  return p;
}

// A campaign in progress is one with at least one level cleared.
export const hasProgress = (p) => Object.keys(p.cleared).length > 0;

// ---- TESTING: every level open ----
// Flip to true while play-testing to open every level. Off, the chain holds:
// level 1 open, everything else behind the level before it.
export const UNLOCK_ALL = false;

// ---- the towers, earned ----
// The crown marches out with two halls: archers and soldiers. The rest are
// learned on the road: clear the named level and the hall is yours from the
// next one on. Free Play opens them all. The Greenwood's order is the owner's
// (2026-12-31): Bladewheel, Catapult, Trapsmith, Wizard, Warden, River Watch,
// Gold Works. The wizard waits for the first foe in plate (the Ironclad, on
// Wolfrun Ford, 9): before it nothing on the road needs magic.
export const TOWER_UNLOCKS = {
  spiker: "gw1",          //  1  Bladewheel
  catapult: "gullwick",   //  3  Catapult
  trapsmith: "foxmere",   //  5  Trapsmith
  wizard: "gw4",          //  8  Wizard Spire (Wolfrun's Ironclads are next)
  support: "thistlecrag", // 10  Warden Mage
  riverwatch: "kingstones", // 11  River Watch (Ravenscar's shore is next)
  goldworks: "gw5",       // 15  Gold Works (owner, 2026-11-07: not before the
                          //     Greenwood is won)
  falconry: "whalebone",  // 19  Falconry            (these three stood on Iron levels until the
  assassin: "glacierfoot",// 23  Assassin's Covert    chapters changed places, 2026-12-21: the same
  gunpowder: "bergwater", // 27  Powder Works         numbers on the road, now in the Rimewater)
  sunforge: "hl1",        // 31  Sunforge
  band: "stillmere",      // 35  King's Band (owner, 2026-11-18; it pays off beside dear halls)
};
// A hall is learned by clearing its level OR any level marching after it,
// so a save that was already past the place keeps what it had.
export const towerUnlocked = (kind, p) => {
  const need = TOWER_UNLOCKS[kind];
  if (!need) return true;
  if (p?.cleared?.[need] || p?.halls?.includes(kind)) return true;
  const at = LEVELS.findIndex((l) => l.id === need);
  // (a level won before the chapters changed places says nothing about the road now)
  return at >= 0 && LEVELS.some((l, i) => i > at && p?.cleared?.[l.id] && !p.early?.includes(l.id));
};
// The tray's order: the starting halls first, then each in the order the
// campaign teaches it (owner, 2026-11-25: the grid never reshuffles as halls
// are learned). Sorting by this rank, a hall's place never changes.
export const hallRank = (kind) => {
  const need = TOWER_UNLOCKS[kind];
  if (!need) return -1;
  const at = LEVELS.findIndex((l) => l.id === need);
  return at < 0 ? LEVELS.length : at;
};
// What a level's clearing opens, for the victory card.
export const unlocksFor = (levelId) => Object.keys(TOWER_UNLOCKS).filter((k) => TOWER_UNLOCKS[k] === levelId);
// The level a locked hall is waiting on.
export const unlockLevel = (kind) => levelById(TOWER_UNLOCKS[kind]) || null;

// Levels open in order: the first is always open, the rest need the one
// before them cleared. A level already cleared stays open even when a new
// map has since been added before it (the chapters grew from eleven levels
// to fifteen on 2026-10-03): an old save keeps everything it won, and the
// new maps open behind the levels they follow.
export function isUnlocked(levelId, p) {
  if (UNLOCK_ALL) return true;
  const i = LEVELS.findIndex((l) => l.id === levelId);
  if (i <= 0) return i === 0;
  return !!p.cleared[levelId] || !!p.cleared[LEVELS[i - 1].id] || !!p.opened?.includes(levelId);
}

// Where "Continue" drops you: the first level not yet cleared, or the last
// one if the whole war is won.
export function currentLevel(p) {
  return LEVELS.find((l) => !p.cleared[l.id]) || LEVELS[LEVELS.length - 1];
}

export const nextLevel = (levelId) => LEVELS[LEVELS.findIndex((l) => l.id === levelId) + 1] || null;
