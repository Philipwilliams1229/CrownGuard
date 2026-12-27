// ============ TOWER LOGIC ============
// Resolving a tower's active stats (by level or branch), positioning its
// knight units, keeping the unit roster in sync, and creating new towers.

import { TOWERS } from "../data/towers.js";
import { PERK_MODS } from "../data/profile.js";
import { nextId } from "./ids.js";
import { nearestOnPath, lanePos, TOTAL_LEN } from "./path.js";
import { inFoot } from "./footing.js";
import { RALLY_RANGE, LANE_OFF, PATH_HALF } from "../data/constants.js";
import { WX, canSee } from "./weather.js";
import { tuned } from "./band.js";
import { within } from "./near.js";

// Which stats the permanent skill trees are allowed to touch, and which way
// is "better". `rate` is a reload time, so its multiplier goes DOWN to make a
// tower faster; everything else goes up. A stat the tower doesn't have is
// skipped, so a shared node like "+8% range" is safe on any tower.
const PERK_STATS = ["dmg", "range", "hp", "splash", "slow", "heal", "rate", "income", "trapDmg", "dps", "fragReach", "tempo", "reach", "might"];   // (the last three: the King's Band's gifts)

// Fold the player's permanent upgrades for this tower kind into its stats.
const BOW_PERK = [["bowDmg", "dmg"], ["bowHp", "hp"], ["bowRange", "range"], ["bowRate", "rate"]];
const FORM_PERK = [["eagleDmg", "dmg"], ["groundDmg", "dmg"], ["eagleRate", "rate"], ["groundRate", "rate"],
  ["logDmg", "dmg"], ["logBlastDmg", "dmg"], ["logDrag", "range"], ["logWidth", "splash"], ["logBlast", "splash"]];
const withPerks = (kind, st) => {
  const mods = PERK_MODS[kind];
  if (!mods) return st;
  // Kept exact on purpose: rounding here would swallow a +5% rank on a small
  // stat (14 dmg +5% and +10% would both show as 15 and hit the same). The
  // panels round for display instead.
  for (const k of PERK_STATS) {
    if (mods[k] == null || st[k] == null) continue;
    st[k] = st[k] * mods[k];
  }
  // the Powder Works' shrapnel is most of its damage: "more powder in the
  // charge" drives the shards as hard as the charge
  if (mods.dmg && st.fragDmg != null) st.fragDmg *= mods.dmg;
  // a node's words are kept under the names these two halls use: "+5% damage where it deals any" (Deep Frost) is the
  // Warden's nova and Absolute Zero's cold, "+5% aura reach" (Longer Ledgers) the Transmuter's aura
  if (kind === "support" && mods.dmg) { if (st.nova) st.nova *= mods.dmg; if (st.colddps) st.colddps *= mods.dmg; }
  if (kind === "goldworks" && mods.range && st.auraRange) st.auraRange *= mods.range;
  // two finals fight with numbers of their own: a Falconry's perks reach the Skyknight's eagle, a Catapult's the Log
  // Roller's logs (owner, 2026-12-27; those ranks did nothing). A log has no reach or blast to lengthen, so "+5% range"
  // is momentum (it loses that much less to each body, and rolls further through a crowd) and "+5% blast radius" its width.
  for (const [ok, k] of FORM_PERK) if (mods[k] != null && st[ok] != null) st[ok] = ok === "logDrag" ? st[ok] / mods[k] : st[ok] * mods[k];
  // the Crossbow Company's bowmen are soldiers of the hall: the same perks
  // (damage, health, reach, pace) reach their numbers too
  for (const [bk, k] of BOW_PERK) if (mods[k] != null && st[bk] != null) st[bk] = st[bk] * mods[k];
  return st;
};

// The active stats for a tower: its rank-4 form if ascended, else its branch
// stats if evolved, else its level stats — with permanent upgrades applied,
// and the weather's cut to its reach while it bites.
// Kept on the hall between calls (the engine and the painters ask several times a frame each, and each answer was a
// fresh 30-key copy): good for as long as everything it is made of stands. Read it, never write to it.
export const getStats = (t) => {
  const m = t._st, u = t.tune;
  if (m && m.kind === t.kind && m.level === t.level && m.branch === t.branch && m.rank4 === t.rank4 && m.perks === PERK_MODS && m.tune === u
    && m.charged === WX.charged && m.river === WX.riverReach && m.reach === WX.reach) return m.st;
  const st = inWeather(getStatsClear(t), t);
  t._st = { kind: t.kind, level: t.level, branch: t.branch, rank4: t.rank4, perks: PERK_MODS, tune: u, charged: WX.charged, river: WX.riverReach, reach: WX.reach, st };
  return st;
};
// (the King's Band's tune, engine/band.js, goes on after the skill trees and before the weather)
// The same in clear weather: the reach a hall has once the fog (or a squall)
// is gone. draw.js rings it beside the shortened reach while weather bites.
export const getStatsClear = (t) => {
  const def = TOWERS[t.kind];
  if (t.branch) {
    const b = def.branches[t.branch];
    const src = t.rank4 && b.rank4 ? b.rank4[t.rank4].stats : b.stats;
    return tuned(withPerks(t.kind, { ...src, dtype: src.magic ? "magic" : def.dtype, groundOnly: !!def.groundOnly && !src.hitsAir }), t);
  }
  return tuned(withPerks(t.kind, { ...def.levels[t.level - 1], dtype: def.dtype, groundOnly: !!def.groundOnly }), t);
};
// A squall (engine/weather.js WX.reach) shortens every kind of reach a hall has
// while it bites: its shots, its musket, its aura. (minRange, hall spacing and
// lightning's jumps are not reach; the whole-map halls keep a whole map.)
// The storm gives as well as takes (weather.js, owner 2026-11-08): a
// Stormcaller's lightning leaps one foe further in the charged air (from
// WX.charged 0.5) and up to 25% further each leap, and the River Watch rows
// further on the swollen rivers (WX.riverReach).
const REACH_KEYS = ["range", "mRange", "auraRange"];
const inWeather = (st, t) => {
  if (WX.charged > 0 && st.arc) {
    if (WX.charged >= 0.5) st.arc += 1;
    st.arcRange = (st.arcRange || 90) * (1 + 0.25 * WX.charged);
  }
  if (WX.riverReach !== 1 && t && t.kind === "riverwatch" && st.range > 0) st.range *= WX.riverReach;
  // the King's Band's ring is earshot, not sight: weather never shrinks it, so the
  // halls it plays for don't flicker in and out as a storm rises
  if (WX.reach === 1 || (t && t.kind === "band")) return st;
  for (const k of REACH_KEYS) if (st[k] > 0 && st[k] < 900) st[k] *= WX.reach;
  return st;
};

// ---- targeting ----
// Every shooting tower carries an aim mode the player can flip at any time.
// "first" is the classic default: whoever is furthest along the road, i.e.
// closest to the castle.
export const AIM_MODES = [
  { id: "first", label: "First", hint: "the foe closest to your castle" },
  { id: "last", label: "Last", hint: "the foe furthest back down the road" },
  { id: "strong", label: "Strong", hint: "the most health left" },
  { id: "weak", label: "Weak", hint: "the least health left — finish them off" },
  { id: "most", label: "Most", hint: "wherever the blast catches the biggest crowd" },
];

// Which modes a given tower may use: "Most" only means something for a tower
// whose shots splash, and towers that hit everything at once (spike rings,
// flame novas) never pick a foe at all.
export const aimModes = (t, st) => {
  // no aim orders for towers that don't pick a foe: knights hold ground,
  // auras and traps don't aim, the sunforge beam swears itself to the
  // mightiest, and the gold works only aims at your purse
  // the Covert takes standing orders no other tower understands
  // an Open Contract guild takes ordinary orders; every other covert takes a class
  if (t.kind === "assassin") return st.openContract ? ASSASSIN_OPEN_AIM : ASSASSIN_AIM;
  // a Log Roller rolls along its aimed bearing, never at a chosen foe: its
  // tray shows only "Aim the Roll" (owner, 2026-11-26)
  if (st.roller) return [];
  if (t.kind === "knight" || t.kind === "support" || t.kind === "spiker" || t.kind === "trapsmith" || t.kind === "goldworks" || t.kind === "sunforge" || t.kind === "band") return [];
  // the Powder Works' shards make "Most" mean something for both its men
  return AIM_MODES.filter((m) => m.id !== "most" || st.splash > 0 || t.kind === "gunpowder");
};

// A blade keeps after its mark until the mark is this many times the hall's
// range from the tent (owner, 2026-11-09: "keep hunting ... double their
// range"); a NEW mark is only ever taken within the range itself.
export const COVER_CHASE = 2;

// The Powder Works' two men each take their own order (owner, 2026-11-09):
// `t.crew` [bombardier, musketeer], each `{ aim }` (null = the hall's
// `t.aim`). The bombardier starts on "Most" (where the shards catch the
// biggest crowd, as he always threw), the musketeer on the hall's order.
export const powderCrew = (t) => {
  if (!t.crew || t.crew.length !== 2) t.crew = [{ aim: "most" }, { aim: null }];
  return t.crew;
};

// The Covert has no rally flag (owner, 2026-11-09): its reach is a ring round
// the tent, and its idle blades wait beside the tent OFF the road (same day:
// "stay off the road in their idle state"): spots round the tent, the front
// first, then its sides, then behind it, each clear of the road by a margin
// and of each other. Worked out once per tent (it never moves).
const COVER_ANGLES = [90, 45, 135, 0, 180, -45, 225, -90].map((a) => (a * Math.PI) / 180);
const COVER_CLEAR = PATH_HALF + 4;
const coverCache = new WeakMap();
// The halls on the board, for the blades to keep out of their neighbours' footings
// (update.js hands it the live list each tick)
let HALLS = [];
export const knowHalls = (list) => { HALLS = list || []; };
export const coverSlots = (t) => {
  const near = HALLS.filter((o) => o !== t && Math.abs(o.x - t.x) < 90 && Math.abs(o.y - t.y) < 90);
  const key = `${Math.round(t.x)},${Math.round(t.y)}|${near.map((o) => o.id).join(",")}`;
  const hit = coverCache.get(t);
  if (hit && hit.key === key) return hit.slots;
  const slots = [];
  for (const r of [22, 30, 38]) for (const a of COVER_ANGLES) {
    if (slots.length >= 4) break;
    const x = t.x + Math.cos(a) * r, y = t.y + Math.sin(a) * r * 0.8;
    if (nearestOnPath(x, y).d <= COVER_CLEAR) continue;
    if (near.some((o) => inFoot(o.kind, o.x, o.y, x, y, 4))) continue;
    if (slots.some(([ox, oy]) => Math.hypot(ox - x, oy - y) < 13)) continue;
    slots.push([x, y]);
  }
  while (slots.length < 4) slots.push([t.x, t.y + 22]);   // (no clear ground at all: by the door)
  coverCache.set(t, { key, slots });
  return slots;
};
export const coverMuster = (t) => { const [x, y] = coverSlots(t)[0]; return { x, y }; };

// The Assassin's law: the foes that keep the rest alive — healers, raisers,
// bell-ringers, banner-lords, ward-chanters — die first, no matter the crowd.
export const isPrey = (e) => !!(e.healAmt || e.healPct || e.raiseEvery || e.summonEvery || e.bannerRange || e.wardEvery || e.freezeEvery || e.setRange || e.wailEvery);

// Each foe the Covert hunts belongs to ONE of its classes (owner, 2026-11-09:
// "enemies should only get one category"), checked in this order: one who
// heals is a Healer, one who raises the dead or calls more foes a Raiser (the
// Warchief's horn makes him one), one with wards, frost, a banner or a
// war-chant Support (the Banners order was folded into it the same day), and
// one who shoots from afar (`rangedAtk`: crossbowmen, barrow archers) Ranged.
export const coverClass = (e) =>
  e.healAmt || e.healPct || e.setRange ? "healer"
  : e.raiseEvery || e.summonEvery ? "raiser"
  : e.wardEvery || e.freezeEvery || e.bannerRange || e.wailEvery ? "prey"
  : e.rangedAtk || e.lob ? "ranged"
  : null;

// Standing orders the Covert can be given: each names ONE class of foe.
// (The Armor and Banners orders are gone, owner 2026-11-09; a saved "brute" or
// "banner" falls back to Support through `PREY_FILTERS[aim] || PREY_FILTERS.prey`.)
export const PREY_FILTERS = {
  prey: (e) => coverClass(e) === "prey",
  healer: (e) => coverClass(e) === "healer",
  raiser: (e) => coverClass(e) === "raiser",
  ranged: (e) => coverClass(e) === "ranged",
};

// A covert's order is a CONTRACT, not a preference: the guild takes the
// named class and NOTHING else, and stands idle when none is on the board.
// Only the Open Contract ascension will touch a common soldier.
export const ASSASSIN_AIM = [
  { id: "prey", label: "Support", hint: "ward-casters, frost-seers, banner-lords, war-chanters and widows ONLY" },
  { id: "healer", label: "Healers", hint: "foes who heal their column ONLY" },
  { id: "raiser", label: "Raisers", hint: "raisers of the dead and callers of more foes ONLY" },
  { id: "ranged", label: "Ranged", hint: "foes who strike from afar ONLY" },
];

// what an Open Contract may be told instead: the ordinary orders any tower takes
export const ASSASSIN_OPEN_AIM = [
  { id: "first", label: "First", hint: "the foe closest to your castle" },
  { id: "last", label: "Last", hint: "the foe furthest back down the road" },
  { id: "strong", label: "Strong", hint: "the most health left" },
  { id: "weak", label: "Weak", hint: "the least health left — finish them off" },
];

// The class a tower's standing order names, or null when it hunts by position.
// (`aim`: a blade's own order, owner 2026-11-09; the hall's when it has none)
export const orderFilter = (t, st, aim = t && t.aim) => (st && st.openContract ? null : PREY_FILTERS[aim] || PREY_FILTERS.prey);

// Which foe a blade goes for, by its tower's standing order. Priority-class
// foes outrank everything; a Kingslayer's order reaches the whole field.
export const pickPrey = (g, t, st, aim = t.aim) => {
  // An Open Contract hunts like any other tower: everything is fair, and the
  // player's standing order decides which of them dies first.
  if (st.openContract) {
    const mode = aim || "first";
    const cx0 = t.x, cy0 = t.y;   // (the Covert's reach is round its tent)
    let open = null, openScore = -Infinity;
    for (const e of g.enemies) {
      if (e.dead || e.flying || e.swimming || isRising(e, g.time * 1000)) continue;
      if (Math.hypot(e.x - cx0, e.y - cy0) > st.range) continue;
      const score = mode === "last" ? -e.dist : mode === "strong" ? e.hp : mode === "weak" ? -e.hp : e.dist;
      if (score > openScore) { openScore = score; open = e; }
    }
    return open;
  }
  // Everyone else is under contract: the named class or nobody. A guild with
  // no valid mark on the board simply waits — that is what you paid for.
  const filter = PREY_FILTERS[aim] || PREY_FILTERS.prey;
  const cx = t.x, cy = t.y;
  let best = null, bestScore = -Infinity;
  for (const e of g.enemies) {
    if (e.dead || e.flying || e.swimming || isRising(e, g.time * 1000)) continue;   // no blade reaches sky or water, or a body still rising
    if (!filter(e)) continue;                          // not on the contract
    const d = Math.hypot(e.x - cx, e.y - cy);
    if (d > st.range && !st.preyAnywhere) continue;
    const score = e.dist;                              // frontmost of the marked
    if (score > bestScore) { bestScore = score; best = e; }
  }
  return best;
};

// Some evolutions hunt by decree — the Ballista and Comet Sling always take
// the mightiest foe, and the player can't talk them out of it.
export const forcedAim = (st) => (st.targeting === "strongest" ? "strong" : null);

// A raised skeleton (or a wraith) climbs out of the ground for riseMs; until it
// is up nothing may target or hurt it (owner, 2026-10-01: towers were striking
// the dead down before they stood).
// (a sea serpent under the water counts the same: nothing sees it but the
// River Watch's boats, whose loop asks for it by name — engine/serpent.js)
// A wraith (or wight) still behind a blue pip drifts low enough for the
// ground-only halls' physical blows to strike the shield: stones and their
// splash, Bladewheel spikes, Powder Works shards (owner, 2026-11-10). Once its
// pips are gone they pass through it again, so those halls stop aiming at it.
export const lowShield = (e) => !!(e.haunts && e.guard > 0);
export const isRising = (e, tms) => (e.riseAt !== undefined && tms - e.riseAt < e.riseMs) || !!e.submerged;

// How many foes a splash of radius r centred on `e` would also catch.
const crowdAt = (g, e, r) => {
  let n = 0;
  for (const o of g.enemies) if (!o.dead && within(o.x - e.x, o.y - e.y, r)) n++;
  return n;
};

// The foe a tower shoots this volley, or null if nothing is in reach.
// Each mode is a score to maximise, so the scan stays a single pass.
export const pickTarget = (g, t, st) => {
  const mode = forcedAim(st) || t.aim || "first";
  const min = st.minRange || 0;
  let best = null, bestScore = -Infinity, doomed = null, doomedScore = -Infinity;
  const now = g.time * 1000;
  for (const e of g.enemies) {
    if (e.dead || isRising(e, now) || (st.groundOnly && e.flying && !(st.scorchHaunts && e.haunts) && !(st.dtype === "phys" && lowShield(e)) && !(WX.fliersLow && WX.groundHitsLow))) continue;
    const ex = e.x - t.x, ey = e.y - t.y;
    if (!within(ex, ey, st.range) || (min > 0 && Math.hypot(ex, ey) < min) || !canSee(t, e, st.range)) continue;   // (canSee: fog and grave mist, weather.js)
    // shots already in the air will finish it: look past it, so a crowd
    // isn't met by six arrows into one goblin and none into the rest
    const sure = (e.incoming || 0) >= e.hp;
    let score;
    if (mode === "last") score = -e.dist;
    else if (mode === "strong") score = e.hp;
    else if (mode === "weak") score = -e.hp;
    // crowd first, then the frontmost of equally crowded spots
    else if (mode === "most") score = crowdAt(g, e, st.splash) * 1e6 + e.dist;
    else score = e.dist;
    // a falconer's bird takes the sky before anything on the ground
    if (st.airMult && e.flying) score += 1e9;
    // a neutral sea monster (serpent.js) is shot only when it holds one of
    // ours, or when nothing of the army is in reach
    if (e.neutral && !e.menacing) score -= 1e13;
    if (sure) { if (score > doomedScore) { doomedScore = score; doomed = e; } }
    else if (score > bestScore) { bestScore = score; best = e; }
  }
  return best || doomed;
};

// Where the bowmen of a mixed company post themselves (the Crossbow Company,
// the Levy's archers, Hale's crossbows; owner, 2026-10-07): a little way back
// down the road from the front line at (x, y), toward the castle, spread across
// the lanes, so they loose over the soldiers' shoulders at whatever those
// engage, and a foe that walks past meets them like any soldier.
export const BOWS_BACK = 44;
export const bowPosts = (x, y, n) => {
  const at = nearestOnPath(x, y).dist ?? 0, back = Math.min(at + BOWS_BACK, TOTAL_LEN - 70);
  const out = [];
  for (let i = 0; i < n; i++) { const [lx, ly] = lanePos(back, n === 1 ? 0 : (i / (n - 1) - 0.5) * LANE_OFF); out.push([lx, ly]); }
  return out;
};

// World positions where a garrison's knights stand, around its rally flag.
export const unitSlots = (t) => {
  const st = getStats(t), n = st.count || 1;
  if (t.kind === "assassin") return coverSlots(t).slice(0, n);   // (idle by the tent, off the road)
  // a mixed company (the Crossbow Company): the knights stand shoulder to
  // shoulder at the front, the crossbowmen back down the road behind them
  // (mounted knights, a horse's length long, stand further apart)
  const bows = Math.min(st.bows || 0, n - 1);
  const base = bows ? [[-12, -8], [12, -8], [0, -8], [0, 4]] : st.rider ? [[0, -17], [-23, 4], [23, 4], [0, 22]] : [[0, -11], [-14, 3], [14, 3], [0, 15]];
  const front = base.slice(0, n - bows).map(([dx, dy]) => [t.rally.x + dx, t.rally.y + dy]);
  return bows ? front.concat(bowPosts(t.rally.x, t.rally.y, bows)) : front;
};

// Ensure a garrison has the right number of knight units, and refresh their max HP.
// Pass `g` when enemies may be engaged, so trimmed units release their foes.
export const syncUnits = (t, g) => {
  const st = getStats(t);
  const n = st.count || 1;
  if (!t.units) t.units = [];
  if (t.units.length > n) {
    // count shrank (e.g. Grand Champion): living units stay, extras stand down
    t.units.sort((a, b) => (a.state === "dead") - (b.state === "dead"));
    for (const u of t.units.slice(n)) {
      const e = g?.enemies.find((x) => x.blockedBy === u.id);
      if (e) { e.blockedBy = null; e.engaged = false; }
    }
    t.units.length = n;
  }
  while (t.units.length < n) {
    const slots = unitSlots(t);
    const i = t.units.length;
    // a Knight Hall's men step out of its door and march to the flag (the build
    // phase runs them too, update.js), rather than appearing on it
    const door = t.kind === "knight";
    const bow = i >= n - (st.bows || 0), hp = bow ? st.bowHp : st.hp;
    t.units.push({ id: nextId(), hp, maxHp: hp, x: door ? t.x : slots[i][0], y: door ? t.y + 10 : slots[i][1], state: "rally", targetId: null, atkCd: 0, respawn: 0, face: 1, swing: 0, healGlow: 0, atkBuff: 0, shield: false, shieldCd: 0, frenzy: 0 });
  }
  // the LAST `bows` of a mixed company are crossbowmen (they take the rear slots)
  const bows = st.bows || 0;
  t.units.forEach((u, i) => {
    const bow = i >= n - bows;
    if (bow) { u.bow = true; u.rig = "errantBow"; } else if (u.bow) { delete u.bow; delete u.rig; }
    u.maxHp = bow ? st.bowHp : st.hp;
    if (u.state !== "dead") u.hp = Math.min(u.hp, u.maxHp);
  });
};

// Where a new Knight Hall's garrison first stands: the closest point on the
// road's centre line, slid back onto the rally circle's rim if the road lies
// beyond it. (No road to be found: just south of the hall, as before.)
const defaultRally = (x, y) => {
  const r = nearestOnPath(x, y);
  if (!Number.isFinite(r.d)) return { x, y: y + 28 };
  const reach = RALLY_RANGE * 0.96, k = r.d > reach ? reach / r.d : 1;
  return { x: x + (r.x - x) * k, y: y + (r.y - y) * k };
};

// Build a fresh tower object; knights also muster a rally point south of the hall.
export const makeTower = (kind, x, y, level = 1, branch = null, invested = null, rank4 = null) => {
  const t = {
    id: nextId(), kind, x, y, level, branch, rank4, cd: 0, aim: "first",
    invested: invested ?? TOWERS[kind].cost, lastAim: Math.PI, anim: 0, shotIdx: 0, critIdx: 0,
  };
  if (kind === "knight") {
    // a new hall posts its knights on the nearest spot of the road, the middle
    // of it (owner, 2026-09-30) — as near as the rally circle reaches
    t.rally = defaultRally(x, y);
    syncUnits(t);
  }
  if (kind === "catapult") {
    // the roller's bearing flag — harmless on the lobbing path, essential on
    // the rolling one; set downroad by default so a fresh roller still works
    t.rally = { x, y: y + 40 };
  }
  if (kind === "assassin") {
    // the covert's blades wait by the tent's door (no flag to move)
    t.rally = coverMuster(t);
    t.aim = "prey";
    syncUnits(t);
  }
  if (kind === "trapsmith") { t.charges = 1; t.chargeCd = 0; }   // one trap ready at ribbon-cutting
  if (kind === "sunforge") { t.ramp = 1; t.beamId = null; }
  if (kind === "band") { t.solo = []; }   // the Heralds' chosen halls (engine/band.js)
  return t;
};

// ---- the archer tower's shape ----
// Where the deck sits and where each archer stands on it, shared by the
// painter and the engine so an arrow always leaves the bow that loosed it.
// `h` is the deck's height above the ground anchor; `spots` are [dx, dy]
// offsets from the deck's centre.
export const archerLayout = (t) => {
  if (t.branch === "b") return { h: 52, hw: 10, pw: 14, big: true, spots: [[0, -3]] };
  if (t.branch === "a") return { h: 40, hw: 12, pw: 18, big: false, spots: [[-10, 0], [9, -1], [0, -8]] };
  if (t.level === 1) return { h: 24, hw: 10, pw: 13, big: false, spots: [[0, -2]] };
  if (t.level === 2) return { h: 32, hw: 11, pw: 15, big: false, spots: [[-6, -1], [6, -2]] };
  return { h: 40, hw: 12, pw: 17, big: false, spots: [[-10, 0], [9, -1], [0, -7]] };
};
