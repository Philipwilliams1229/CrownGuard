// ============ THE PROFILE ============
// Everything that outlives a single battle: all-time tallies, commander XP,
// the stars earned per level, and which permanent skill nodes have been
// bought. One record in localStorage, separate from campaign progress
// (campaign.js) so wiping a campaign doesn't cost you your skill tree.
//
// PERK_MODS is a live binding the engine reads every frame — it is
// recomputed only when a node is bought, never per-tower-per-frame.

import { SKILLS, foldMods, spentOn, nextCost, nodeUnlocked, isMaxed } from "./skills.js";
import { HERO_TALENTS, talentCost, talentsSpent, heroLevelOf, VALOR_PER_LEVEL, VALOR_FIRST_WIN } from "./bands.js";
import { TOWERS } from "./towers.js";

const KEY = "crownguard.profile.v1";

// Levels are rated out of five stars (they were out of three until
// 2026-09-25; older saves are rescaled on load, see loadProfile).
export const MAX_STARS = 5;

const EMPTY = () => ({
  xp: 0,
  starScale: MAX_STARS,
  starsSpent: 0,
  // best star rating per level id — stars are awarded on the DELTA, so
  // replaying a level can only ever top up a worse result
  stars: {},
  // { towerKind: { nodeId: rank } } — rank 1..3, missing means untouched
  perks: {},
  // { towerKind: { branch, rank4: { a: "aa", b: "bb" } } } — the paths the
  // player last chose by hand; Master Builds replay them in one click
  favored: {},
  // { aldric: { xp, points, talents: { bulwark: 2, slam: 1 } } } — the hero's
  // LASTING experience (his level is heroLevelOf(xp), bands.js), his valor
  // (`points`: paid for each level he gains and each first win he fights in,
  // bankHeroXp) and the ranks bought with it in the War Room. (`bestBy`, the
  // best level he ended each map at, belongs to the old per-battle levels.)
  heroes: {},
  heroXpV: 1,       // heroes carry lasting xp (2026-12-14); see seedHeroXp
  // { towerKind: xp } — each hall type's own experience, earned by using it
  // (data/towerxp.js); the paths and finals open as it grows
  towerXp: {},
  stats: {
    levelsCleared: 0,   // clears, including repeats
    levelsLost: 0,
    wavesCleared: 0,
    kills: 0,
    goldEarned: 0,
    towersBuilt: 0,
    leaks: 0,           // enemies that reached the castle
    perfect: 0,         // levels finished on a full castle
  },
});

export function loadProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    const p = EMPTY();
    const out = {
      ...p, ...raw,
      stars: raw.stars && typeof raw.stars === "object" ? raw.stars : {},
      perks: raw.perks && typeof raw.perks === "object" ? raw.perks : {},
      favored: raw.favored && typeof raw.favored === "object" ? raw.favored : {},
      heroes: raw.heroes && typeof raw.heroes === "object" ? raw.heroes : {},
      towerXp: raw.towerXp && typeof raw.towerXp === "object" ? raw.towerXp : {},
      stats: { ...p.stats, ...(raw.stats || {}) },
    };
    // Tower XP came later (2026-10-05). A save that has already fought is
    // not locked out of what it had: every hall starts with the paths open
    // and the finals still to be earned.
    if (!raw.towerXp && (raw.stats?.levelsCleared > 0 || raw.stats?.kills > 0)) {
      out.towerXp = Object.fromEntries(Object.keys(TOWERS).map((k) => [k, VETERAN_XP]));
    }
    // Ratings used to be out of three: a flawless 3 becomes a flawless 5,
    // a 2 (60% of the castle or better) a 3, a bloody 1 stays a 1. Stars
    // already spent stay spent, so the rescale hands out the difference.
    if (raw.starScale !== MAX_STARS) {
      const OLD = { 1: 1, 2: 3, 3: 5 };
      out.stars = Object.fromEntries(Object.entries(out.stars).map(([id, n]) => [id, OLD[n] ?? n]));
      out.starScale = MAX_STARS;
    }
    // Skills used to be a flat list of bought nodes; they are ranked now.
    // Rather than guess what an old list is worth, hand every star back and
    // let the player re-spend them on the new trees.
    if (Object.values(out.perks).some((v) => Array.isArray(v))) {
      out.perks = {};
      out.starsSpent = 0;
    }
    return out;
  } catch {
    return EMPTY();
  }
}

export function saveProfile(p) {
  // experience only ever grows, and it is banked from outside React (the
  // battle's exits), so a profile handed in from a stale state never takes
  // back what the towers have earned since
  const xp = { ...(p.towerXp || {}) };
  for (const [k, n] of Object.entries(TOWER_XP)) xp[k] = Math.max(xp[k] || 0, n);
  p.towerXp = xp;
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode — play on */ }
  recomputePerks(p);
  TOWER_XP = xp;
  return p;
}

export function resetProfile() {
  TOWER_XP = {};
  return saveProfile(EMPTY());
}

// Remember a path the player chose by hand, so Master Builds can replay it.
// pick is { branch } or { rank4: { [branch]: key } }. Written straight to
// storage, NOT via saveProfile: favored paths can't change perks, and the
// headless sim injects veterancy into PERK_MODS that a recompute from an
// empty polyfilled store would wipe mid-battle.
export function recordFavored(kind, pick) {
  const p = loadProfile();
  const f = p.favored[kind] || (p.favored[kind] = {});
  if (pick.branch) f.branch = pick.branch;
  if (pick.rank4) f.rank4 = { ...(f.rank4 || {}), ...pick.rank4 };
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode — play on */ }
}

export const favoredFor = (kind) => loadProfile().favored[kind] || {};

// ---- heroes' stars ----
// Each hero keeps their OWN star bank (`points`), spent only on the Home
// Screen on that hero's talents and ability upgrades. Written straight to
// storage like recordFavored: a hero's stars can't change the tower perks,
// so there is nothing to recompute.
const writeRaw = (p) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ } return p; };
export const heroRecord = (p, key) => {
  const h = { points: 0, talents: {}, bestBy: {}, ...(p.heroes?.[key] || {}) };
  if (typeof h.bestBy !== "object" || !h.bestBy) h.bestBy = {};
  return h;
};
export const heroXp = (key, p = loadProfile()) => Math.max(0, heroRecord(p, key).xp || 0);
export const heroLevelNow = (key, p) => heroLevelOf(heroXp(key, p)).level;
// Bank what a hero learned (art/briefs/hero-progression.md): `gain` xp added
// to his lasting xp, VALOR_PER_LEVEL for every level it crosses, and
// VALOR_FIRST_WIN more when `firstWin` (he fought in a level's first win).
// Read and written fresh from storage (like the towers' xp), so a stale
// React profile never takes anything back. Returns
// { gain, from, to, levels, valor, total }.
export function bankHeroXp(key, gain, { firstWin = false } = {}) {
  const p = loadProfile();
  const h = heroRecord(p, key);
  const had = Math.max(0, h.xp || 0);
  const add = Math.max(0, gain || 0);
  const from = heroLevelOf(had).level, to = heroLevelOf(had + add).level;
  const levels = to - from;
  const valor = levels * VALOR_PER_LEVEL + (firstWin ? VALOR_FIRST_WIN : 0);
  if (add > 0 || valor > 0) {
    p.heroes = { ...p.heroes, [key]: { ...h, xp: had + add, points: h.points + valor } };
    writeRaw(p);
  }
  return { gain: add, from, to, levels, valor, total: h.points + valor };
}
// Old saves (before lasting levels): every hero starts where a steady
// player's would be by now. `seedFor(key, rec)` gives the xp (CrownguardGame
// works it out from the campaign's progress); valor already earned is kept.
// Runs once a save file (`heroXpV`).
export function seedHeroXp(keys, seedFor) {
  const raw = (() => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } })();
  if (raw.heroXpV) return;
  const p = loadProfile();
  const heroes = { ...p.heroes };
  for (const k of keys) {
    const h = heroRecord(p, k);
    if (h.xp == null) heroes[k] = { ...h, xp: Math.max(0, Math.round(seedFor(k, h) || 0)) };
  }
  p.heroes = heroes;
  p.heroXpV = 1;
  writeRaw(p);
}
// spend points on the next rank of talent `id`; null if it can't be bought
export function buyHeroTalent(key, id) {
  const p = loadProfile();
  const h = heroRecord(p, key);
  if (!HERO_TALENTS[key]?.some((t) => t.id === id)) return null;
  const cost = talentCost(h.talents[id] || 0);
  if (cost == null || h.points < cost) return null;
  p.heroes = { ...p.heroes, [key]: { ...h, points: h.points - cost, talents: { ...h.talents, [id]: (h.talents[id] || 0) + 1 } } };
  return writeRaw(p);
}
// hand back every point a hero's talents cost, for free
export function resetHeroTalents(key) {
  const p = loadProfile();
  const h = heroRecord(p, key);
  p.heroes = { ...p.heroes, [key]: { ...h, points: h.points + talentsSpent(h.talents), talents: {} } };
  return writeRaw(p);
}

// ---- towers' xp ----
// Banked when a campaign battle ends (the engine's ledger is g.towerXp, see
// data/towerxp.js). `TOWER_XP` is a live binding the engine's gate reads, so
// it never parses storage mid-battle; it follows every saveProfile. Banked
// AFTER bankLevel, which saves the profile it is handed: this reads and
// writes storage fresh, as the heroes' stars do.
// A save with no towerXp yet that has fought before opens the paths.
// XP a hall type needs before its paths (tier 4) and finals (tier 5) may be
// bought; the rest of the rules are in data/towerxp.js.
export const TIER_XP = { 4: 2500, 5: 10000 };
export const VETERAN_XP = TIER_XP[4];
export let TOWER_XP = {};
export const bankedTowerXp = (kind) => Math.floor(TOWER_XP[kind] || 0);
// Returns what was added and the tiers it crossed: { gained: {kind: n}, opened: [{ kind, tier }] }
export function bankTowerXp(ledger) {
  const gained = {}, opened = [];
  const p = loadProfile();
  for (const [kind, n] of Object.entries(ledger || {})) {
    const add = Math.floor(n);
    if (!(add > 0) || !TOWERS[kind]) continue;
    const had = p.towerXp[kind] || 0;
    p.towerXp[kind] = had + add;
    gained[kind] = add;
    for (const [tier, need] of Object.entries(TIER_XP)) if (had < need && p.towerXp[kind] >= need) opened.push({ kind, tier: Number(tier) });
  }
  if (Object.keys(gained).length) writeRaw(p);
  TOWER_XP = p.towerXp;
  return { gained, opened };
}

// ---- stars ----

export const starsEarned = (p) => Object.values(p.stars).reduce((a, b) => a + b, 0);
export const starsFree = (p) => starsEarned(p) - p.starsSpent;

// How well a level was held: a full castle is five stars, a bloody win is one.
export const ratingFor = (livesLeft, maxLives) => {
  const frac = livesLeft / maxLives;
  return frac >= 0.99 ? 5 : frac >= 0.8 ? 4 : frac >= 0.6 ? 3 : frac >= 0.35 ? 2 : 1;
};

// ---- commander rank ----
// Flat 1000 XP a rank. The title is flavour; the number is the brag.

export const RANKS = [
  "Recruit", "Squire", "Serjeant", "Captain", "Banneret",
  "Castellan", "Marshal", "Warden of the Realm",
];
export const rankOf = (xp) => Math.floor(xp / 1000);
export const rankName = (xp) => RANKS[Math.min(rankOf(xp), RANKS.length - 1)];
export const rankProgress = (xp) => (xp % 1000) / 1000;

// XP for finishing a level: the waves you held, weighted by how deep in the
// war it sits, plus a bonus for the stars you took (180 for a flawless five).
// Every win pays it, replays included. The depth runs 0 -> 1.5 across a
// chapter whatever its length (it was index x 0.15 over eleven levels; the
// chapters grew to fifteen on 2026-10-03 and kept the same range).
const depthIn = (level) => (level.chapter?.levels?.length > 1 ? level.index / (level.chapter.levels.length - 1) : 0) * 1.5;
export const xpFor = (level, waves, stars) =>
  Math.round(waves * 40 * (1 + level.chapterIndex * 0.5 + depthIn(level))) + stars * 36;

// ---- banking a finished level ----
// Returns { stars, newStars, xp, rating } so the victory screen can show what
// was just won. `run` is the g.run counter block from the engine.

export function bankLevel(p, level, { livesLeft, maxLives, waves, run, won }) {
  const s = p.stats;
  s.wavesCleared += waves;
  if (run) {
    s.kills += run.kills || 0;
    s.goldEarned += Math.round(run.goldEarned || 0);
    s.towersBuilt += run.towersBuilt || 0;
    s.leaks += run.leaks || 0;
  }
  if (!won) {
    s.levelsLost += 1;
    saveProfile(p);
    return { stars: 0, newStars: 0, xp: 0, rating: 0 };
  }
  s.levelsCleared += 1;
  if (livesLeft >= maxLives) s.perfect += 1;

  const rating = ratingFor(livesLeft, maxLives);
  const had = p.stars[level.id] || 0;
  const newStars = Math.max(0, rating - had);
  p.stars[level.id] = Math.max(had, rating);

  const xp = xpFor(level, waves, rating);
  p.xp += xp;
  saveProfile(p);
  return { stars: rating, newStars, xp, rating };
}

// A Free Play run banks its tallies too — the record is of everything you've
// fought, not just the campaign — but no stars and no XP, since there is no
// level to rate.
export function bankFreeRun(p, { waves, run }) {
  const s = p.stats;
  s.wavesCleared += Math.max(0, waves);
  if (run) {
    s.kills += run.kills || 0;
    s.goldEarned += Math.round(run.goldEarned || 0);
    s.towersBuilt += run.towersBuilt || 0;
    s.leaks += run.leaks || 0;
  }
  return saveProfile(p);
}

// ---- buying a skill node ----

// Take one node up one rank. Refuses if it's already at rank 3, if the node
// above it isn't fully ranked, or if the stars aren't there.
export function buyRank(p, kind, node) {
  const owned = p.perks[kind] || {};
  if (isMaxed(owned, node.id)) return p;
  if (!nodeUnlocked(node, owned)) return p;
  const cost = nextCost(owned, node);
  if (cost == null || starsFree(p) < cost) return p;
  p.perks = { ...p.perks, [kind]: { ...owned, [node.id]: (owned[node.id] || 0) + 1 } };
  p.starsSpent += cost;
  return saveProfile(p);
}

// Refund every rank of one tower — cheap insurance while the trees are still
// being tuned, and the player can re-spec without losing progress.
export function refundTower(p, kind) {
  const back = spentOn(kind, p.perks[kind] || {});
  if (!back) return p;
  p.perks = { ...p.perks, [kind]: {} };
  p.starsSpent = Math.max(0, p.starsSpent - back);
  return saveProfile(p);
}

// ---- what the engine reads ----
// { archer: { dmg: 1.16, rate: 0.92 }, ... } — empty unless nodes are owned.

export let PERK_MODS = {};

export function recomputePerks(p) {
  const out = {};
  for (const kind of Object.keys(SKILLS)) {
    const mods = foldMods(kind, p.perks[kind] || {});
    if (Object.keys(mods).length) out[kind] = mods;
  }
  PERK_MODS = out;
  return PERK_MODS;
}

// Prime the live binding at import time so a battle started straight from a
// reload already fights with the player's permanent upgrades.
{ const boot = loadProfile(); recomputePerks(boot); TOWER_XP = boot.towerXp || {}; }
