// ============ WAVES ============
// The chosen faction's 15 scripted waves, then the ENDLESS MARCH:
// procedurally generated waves that scale forever. Each entry is
// [enemyType, count, gapMs between spawns]. Generation is seeded by wave
// number, so the preview, the actual spawns, and a restarted wave always
// agree. waveHpMult scales enemy HP up over time; waveBonus is the clear
// reward.
//
// Everything here reads from the live FACTION binding, so switching armies
// switches the whole campaign script with it.

import { FACTION } from "./factions.js";
import { SANDBOX } from "./sandbox.js";
import { ENEMIES } from "./enemies.js";
import { REALM } from "./maps.js";
import { MECH } from "./zone-flags.js";
import { tileX, tileY } from "./constants.js";
// (zone IV: is there water for a sea monster on this board? engine/serpent.js)
import { hasWater } from "../engine/serpent.js";
import { TOTAL_LEN, airStart, nearestOnPath } from "../engine/path.js";   // (marchOut: when one group overtakes another)

// A campaign level plays a stretch of its faction's WAR rather than the
// whole thing: `{ from, to, count }` means "count waves, climbing from war-
// wave `from` to war-wave `to`". The war is the eighteen scripted waves and
// then generated ones; a level's waves are sampled evenly along it, so a
// ten-wave opener climbs gently through the first eight war-waves and a
// twenty-five-wave finale marches from the seventh to the thirtieth. Free
// Play leaves this null and gets the full script plus the Endless March.
export let WINDOW = null;
export function setWaveWindow(w) { WINDOW = w; }

// Where wave `w` of this level sits in the war. Used for what marches and
// for how hard it hits.
const absWaveF = (w) => (WINDOW ? WINDOW.from + (WINDOW.to - WINDOW.from) * (w - 1) / Math.max(1, WINDOW.count - 1) : w);
const absWave = (w) => Math.round(absWaveF(w));

// How long the marching army's scripted campaign runs before the Endless
// March takes over. A call, not a constant, because the answer changes with
// the faction — and with the level.
export const scriptedWaves = () => (WINDOW ? WINDOW.count : FACTION.waves.length);
// The wave whose clearing wins the run: a level's last, Free Play's end of
// the script (the Endless March opens after it) — or the sandbox's own cap.
// A sandbox with no cap and no script is never "won"; it just goes on.
export const victoryWave = () => (SANDBOX && !WINDOW ? SANDBOX.waves || FACTION.waves.length || Infinity : scriptedWaves());

// tiny deterministic RNG (mulberry32) — seeded by wave number so every
// glimpse of a future wave shows the truth
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Waves past the scripted 18: a growing point budget spent on 2-4 warband
// groups, with the faction's champion leading every 5th wave. The budget grew
// when the scripts did — the Endless March should never feel thinner than the
// war that preceded it.
export function genWave(w) {
  // seeded by the ABSOLUTE wave, so a campaign level's twentieth wave and
  // the next level's fifteenth agree when they are the same wave of the war
  const a = absWave(w);
  const rand = mulberry32(a * 7919);
  const past = a - FACTION.waves.length;
  let budget = 78 + past * 16 + past * past * 0.7;
  // an army with no script at all (the sandbox can strike it out) starts
  // generating from the first wave, so it ramps from a first wave's size
  if (!FACTION.waves.length) budget = 12 + a * 5 + a * a * 0.15;
  // a campaign level's generated tail is a campaign wave, not the Endless
  // March: it grows with the war, but it is meant to be held
  // (the crowd swells these counts again on top, so the budget stays lean)
  if (WINDOW) budget = 60 + past * 10 + past * past * 0.3;
  const spec = [];
  // the endless march brings its champion every fifth wave; a campaign
  // level's boss is placed by waveSpec instead
  // (the sandbox sets its own rhythm, and may rotate several champions or
  // have none at all)
  const every = FACTION.bossEvery || 5;
  if (!WINDOW && FACTION.endlessBoss && w % every === 0) {
    const bosses = FACTION.bosses?.length ? FACTION.bosses : [FACTION.endlessBoss];
    spec.push([bosses[Math.floor(w / every) % bosses.length], 1 + Math.floor(Math.max(0, past) / 10), 2600]);
    budget *= 0.55;
  }
  const picks = 2 + Math.floor(rand() * 3);
  const pool = [...FACTION.roster];
  // a campaign wave always carries a body of rank and file — the war never
  // sends a handful of trolls on their own and calls it a wave
  const chaff = WINDOW ? pool.filter((r) => r.cost <= 1.6) : [];
  for (let i = 0; i < picks && budget > 0 && pool.length; i++) {
    const grp = i === 0 && chaff.length
      ? pool.splice(pool.indexOf(chaff[Math.floor(rand() * chaff.length)]), 1)[0]
      : pool.splice(Math.floor(rand() * pool.length), 1)[0];
    const share = i === picks - 1 ? budget : budget * (0.3 + rand() * 0.4);
    let count = Math.max(1, Math.round(share / grp.cost));
    if (grp.cap) count = Math.min(count, grp.cap + Math.floor(past / 10));
    count = Math.min(count, WINDOW ? 50 : 32);
    budget -= count * grp.cost;
    // spawn gaps tighten as the march deepens, but never into a solid wall
    const gap = Math.max(240, Math.round(grp.gap * (1 - Math.min(0.45, past * 0.015))));
    spec.push([grp.type, count, gap]);
  }
  return spec;
}

const BOSSES = new Set(["dragon", "goblinking", "marshal", "hollowking", "rimejarl"]);
const ENEMY_BOSS = (t) => !!ENEMIES[t]?.boss;

// ---- THE CROWD ----
// Past the opening waves the war gets bigger, not just tougher: every wave
// brings MORE of its rank and file, packed tighter on the road — the Bloons
// feeling of a screen filling up. `crowd(a)` is the swell at war-wave `a`;
// each type feels it by its WEIGHT (chaff swarms, brutes thicken a little,
// captains and bosses never multiply). A swollen group pays less a head, so
// the purse grows far slower than the horde does: more to kill, not more to
// spend.
export const CROWD_WEIGHT = {
  goblin: 1, bat: 0.8, wolf: 0.9, orc: 0.6, boarrider: 0.3, armored: 0.45, rafter: 0.6,
  shaman: 0.1, troll: 0.1, hobgoblin: 0, necro: 0,
  levy: 1, crossbow: 0.7, sergeant: 0.45, cavalier: 0.4, gryphon: 0.35, chaplain: 0.15, ram: 0, magister: 0, unseated: 0, unhorsed: 0, loosehorse: 0,
  skeleton: 1, ghoul: 0.9, bonearcher: 0.7, wraith: 0.3, wight: 0, ghast: 0.4, crypt: 0.35, gravecaller: 0, amalgam: 0.2,
  thrall: 1, huscarl: 0.45, rimeseer: 0.1, longship: 0,
  berserker: 0.6, rimerider: 0.35, skald: 0.1, frostgiant: 0.1, frostowl: 0.6, harpooner: 0.1, tusker: 0, rimejarl: 0, seaserpent: 0, kraken: 0, krakenarm: 0,
};
// A faction may swell less (`crowdScale` in factions.js): the Greenwood is
// a horde and swells fully; the Iron Kingdom and the Hollow Court both swell
// at 0.6 (the Iron Kingdom's columns are big in its script instead, and it
// was measured: 0.7 and up swamped the chapter's late levels).
// Capped at 6x: deep in the Endless March a group of 32 already becomes ~190,
// and the road (and an iPad) has only so much room.
export const crowd = (a) => Math.min(6, 1 + Math.max(0, a - 3) * 0.12 * (FACTION.crowdScale ?? 1));
// a foe may have a `minGap` (enemies.js): it never streams in closer than that,
// swell or no swell (the wraith, which is a nightmare in a bunch)
const gapFloor = (type, g) => Math.max(g, ENEMIES[type]?.minGap || 0);
const swell = (spec, a, warm = 1) => spec.map(([type, count, gap0]) => {
  const gap = gapFloor(type, gap0);
  const k = 1 + (crowd(a) - 1) * warm * (CROWD_WEIGHT[type] ?? 0);   // a may be fractional
  if (k <= 1.001 || BOSSES.has(type)) return [type, count, gap, 1];
  const n = Math.round(count * k);
  // the stream tightens as it thickens, so a wave runs longer but not
  // proportionally longer — and never into a solid wall
  const g2 = Math.max(90, gapFloor(type, Math.round(gap / Math.pow(k, 0.9))));
  // pay per head falls almost as fast as the heads multiply
  return [type, n, g2, Math.pow(count / n, 1)];
});

// A level may lean on its chaff: `window.push` (levels-*.js) multiplies the
// heads of every rank-and-file group (crowd weight 0.9+) from the very first
// wave, unwarmed — the way to make an early level of a chapter bite for a
// player who arrives with the last chapter's towers. Each extra head pays
// less (the purse grows by about k^0.2, not k).
const push = (spec, k) => {
  if (!(k > 1)) return spec;
  const out = spec.map(([type, count, gap, pay = 1], i) => {
    if ((CROWD_WEIGHT[type] ?? 0) < 0.9) return [type, count, gap, pay];
    const n = Math.round(count * k);
    return [type, n, Math.max(90, Math.round(gap / Math.pow(k, 0.6))), pay * Math.pow(count / n, 0.8)];
  });
  out.overlap = spec.overlap;
  return out;
};

// A faction may open each campaign level on a thinner flood (`openRamp`,
// factions.js: { from, waves }): its rank-and-file heads (crowd weight 0.9+)
// start at `from` of their count on a level's wave 1 and grow evenly to the
// full count by wave `waves` (owner, 2026-11-10: the Hollow's first waves
// overran the player before the halls were up). Applied after `push`.
const openRamp = (spec, w) => {
  const r = FACTION.openRamp;
  if (!r || !WINDOW) return spec;
  const k = Math.min(1, r.from + (1 - r.from) * (w - 1) / Math.max(1, r.waves - 1));
  if (k >= 1) return spec;
  // (fewer heads, the same purse: each pays 1/k, so the halls still rise)
  const out = spec.map(([type, count, gap, pay = 1]) => {
    if ((CROWD_WEIGHT[type] ?? 0) < 0.9) return [type, count, gap, pay];
    const n = Math.max(1, Math.round(count * k));
    return [type, n, gap, pay * (count / n)];
  });
  out.overlap = spec.overlap;
  return out;
};

// ---- THE WALL ----
// A wall (the siege ram, `roadBlock` in enemies.js): the first is out of the
// wood first, with its escort (`escort` in enemies.js: levies and
// crossbows) right behind it: the army marches in its lee. If the wave holds
// more than one, the rest come out further along the column, each leading
// its share of it (`clock: -1`, see shapeCompany and startWave). Applied after
// the swell, before escortOf (which decides whether a magister walks with it).
// A raiser (the necromancer, `raiseEvery`) walks AMID his wave, spread along
// it (owner, 2026-11-27: they used to be queued behind everything, so three
// came out together at the very end and were easy; "more spread out ... more
// mixed in", one at the end is fine). Every raiser head of the wave is merged
// into one group marked `clock: -2`; startWave (actions.js) spreads them over
// the wave's road queue (RAISER_SPREAD). Applied after shapeCompany and before
// any `amid` index is set (the merged group goes last, so none moves).
// (the Gravecaller too, owner 2026-11-29: `raiser` = raises or tolls up dead,
// never a boss nor a horn that calls from the wood)
const raiser = (t) => { const d = ENEMIES[t]; return !!d && !d.boss && (!!d.raiseEvery || (!!d.summonEvery && !d.summonAtStart)); };
const raisersLast = (spec) => {
  if (!spec.some((g) => raiser(g[0]))) return spec;
  const raisers = spec.filter((g) => raiser(g[0]));
  const out = spec.filter((g) => !raiser(g[0]));
  const byType = new Map();
  for (const [t, n, , pay = 1] of raisers) { const e = byType.get(t); if (e) e[1] += n; else byType.set(t, [t, n, 0, pay]); }
  for (const grp of byType.values()) { grp.clock = -2; out.push(grp); }
  out.overlap = spec.overlap;
  return out;
};
// Every ram leads a column (owner, 2026-11-08: "siege ram should only spawn
// with large columns behind it ... wave 20 on Ironmouth had one spawn at the
// end"; it used to follow on its own 20 s clock, alone). The order is the
// owner's: the cavalry charge first (horses ride round a wall), then the
// ram, then the foot column with its healers and magisters in the thick of
// it (gatherEscort / escortOf) and the archers at its back (archersAmid). A
// wave gets one ram per RAM_COLUMN heads of foot rank and file at most; the
// 2nd and 3rd are marked `clock: -1` and startWave spreads them through the
// column (a third / two thirds of the way along), so each leads its share.
const WALLS_MAX = 3, RAM_COLUMN = 12;
const columnFoot = (t) => { const d = ENEMIES[t]; return !!d && !d.roadBlock && !d.mounted && !d.flying && !d.rangedAtk && !BOSSES.has(t) && !ENEMY_BOSS(t) && (CROWD_WEIGHT[t] ?? 0) >= 0.3; };
const shapeCompany = (spec, a) => {
  const wallT = spec.find((g) => ENEMIES[g[0]]?.roadBlock)?.[0];
  if (!wallT) return spec;
  let walls = Math.max(1, Math.min(WALLS_MAX, spec.filter((g) => g[0] === wallT).reduce((n, g) => n + g[1], 0)));
  const rest = spec.filter((g) => g[0] !== wallT).map((g) => g.slice());
  const horse = rest.filter((g) => ENEMIES[g[0]]?.mounted), foot = rest.filter((g) => !ENEMIES[g[0]]?.mounted);
  const out = [...horse, [wallT, 1, 0, 1], ...foot];
  out.overlap = spec.overlap;
  const groupOf = (t) => out.find((g) => g[0] === t);
  for (const [t, base, per, gap] of ENEMIES[wallT].escort || []) {
    if (!FACTION.types.includes(t)) continue;
    const want = Math.round(base + per * a);
    const g = groupOf(t);
    if (g) { if (g[1] < want) g[1] = want; }
    else out.push([t, want, gap, 1]);
  }
  const column = out.reduce((n, g) => n + (columnFoot(g[0]) ? g[1] : 0), 0);
  walls = Math.max(1, Math.min(walls, Math.floor(column / RAM_COLUMN)));
  if (walls > 1) { const more = [wallT, walls - 1, 0, 1]; more.clock = -1; out.push(more); }
  return out;
};

// A level's last wave brings its boss, or the chief's second in command with his own guard (`lieut` in its
// window: { type, guard: [[type, count, gap], ...] }; art/briefs/mini-bosses.md). A written last wave may place the boss itself.
const lastWave = (spec, w) => {
  if (w !== WINDOW.count) return spec;
  const boss = typeof WINDOW.boss === "string" ? WINDOW.boss : FACTION.endlessBoss;   // (a level may name its own: the Goblin Warrens' king)
  if (WINDOW.boss && !spec.some(([t]) => t === boss)) spec = [...spec, [boss, 1, 0, 1]];
  if (WINDOW.lieut) spec = [...spec, ...WINDOW.lieut.guard.map(([t, n, gap]) => [t, n, gap, 1]), [WINDOW.lieut.type, 1, 0, 1]];
  return spec;
};

// ---- WHO LEAVES WITH WHOM (hand-written waves only) ----
// The marks between a written wave's groups (waves-greenwood.js: `,` follows on, `+` inside its column, `>` overtakes it
// half way down this board's road, `|` after a lull, `~` by sea) become a clock and a gap for each group, ms from the horn, which
// startWave (actions.js) reads as it does any `clock`.
const LULL = 9000, MEET = 0.5;
const raises = (t) => !!ENEMIES[t]?.raiseEvery;
// `~` (the Rimewater, waves-rime.js): the group boards the wave's ONE longship (engine/rime.js), which grounds as the head of
// the column before it comes half way down the road, or up to the beach if that is nearer: the line is struck from both ends
// at once. A board with two beaches takes them turn about, wave by wave; one with none gets no landing.
const marchOut = (spec, ov, w) => {
  let lead = null, last = 400;      // the group others are placed by: { at, span, type }; and when the road is empty behind it
  return spec.map((g) => {
    const [type, count, gap] = g, how = lead ? g.how || "," : null, c = Object.assign(g.slice(), { how: g.how });
    if (g.how === "~") {
      const spots = landingSpots(), i = spots ? w % spots.length : -1; if (i < 0) return null;
      const L = spots[i], beach = Array.isArray(L.at) ? nearestOnPath(tileX(L.at[0]), tileY(L.at[1])).dist : L.at * TOTAL_LEN;
      const mid = Math.min(TOTAL_LEN * MEET, beach) * 1000;
      c.landing = i; c.ship = FACTION.landingShip || "longship"; c.clock = Math.max(4000, Math.round((lead ? lead.at + mid / ENEMIES[lead.type].speed : mid / 72) - 6500));
      return c;
    }
    if (how === "+") {              // from a quarter to three quarters of the way along the column
      const n = Math.max(1, count - 1);
      c.clock = Math.round(lead.at + lead.span * (count > 1 ? 0.25 : 0.45)); c[2] = Math.round(lead.span * 0.5 / n);
      return c;
    }
    const span = (count - 1) * gap;
    let at = 400;
    if (how === ">") {              // the head of this group comes up with the middle of that one at MEET of the road
      const D = TOTAL_LEN * MEET * 1000;
      at = Math.max(lead.at + 600, lead.at + lead.span / 2 + D / ENEMIES[lead.type].speed - (ENEMIES[type].airline ? (TOTAL_LEN - airStart()) * MEET * 1000 : D) / ENEMIES[type].speed);   // (an owl flies the straight line: half of that)
    } else if (how === "|") at = last + LULL;
    else if (how === ",") at = raises(type) ? last + 900 : lead.at + lead.span * (1 - ((CROWD_WEIGHT[lead.type] ?? 0) >= 0.4 ? ov : 0)) + 900;
    lead = { at, span, type }; last = Math.max(last, at + span);
    c.clock = Math.round(at);
    return c;
  }).filter(Boolean);
};

// The single source of truth for "what does wave w hold?"
// Free Play: the faction's script, then the Endless March.
// A campaign level: its slice of the script — a level that runs past the
// script's end continues into generated war-waves — with the faction's boss
// held back for the LAST wave of a level that is flagged to have one (the
// chapter's final level), and stripped from anywhere else.
// Each entry comes back as [type, count, gapMs, payMul].
export const waveSpec = (w) => {
  const a = absWave(w);
  const scripted = a <= FACTION.waves.length;
  if (!WINDOW) {
    const sp = archersAmid(gatherMore(escortOf(partyOf(raisersLast(shapeCompany(swell(dryLand(w <= scriptedWaves() ? FACTION.waves[a - 1] : genWave(w)), a), a)), a), a)));
    sp.overlap = overlap(a);
    const out = landingsOf(sp, a, 1);
    return SANDBOX ? sandboxShape(out) : out;   // (last, so the run's sliders and its cap hold for a landing party too)
  }
  // a level may write every wave itself (`waves` in its window: waves-greenwood.js; owner, 2026-12-22): the heads
  // are the real heads, so no swell, push or finale, and the line says who marches with whom (marchOut)
  if (WINDOW.waves?.[w - 1]) {
    const sp = marchOut(lastWave(dryLand(WINDOW.waves[w - 1]), w), overlap(a), w);
    sp.overlap = overlap(a);
    return sp;
  }
  // two waves of a level can land on the same war-wave; the later one comes
  // thicker, because the crowd reads the level's true (fractional) position
  // a level may write its own last wave (`finale` in its window, campaign.js;
  // owner, 2026-11-27: Cinderholt's 25th was a generated flight of bats and
  // shamans, "super underwhelming"): it goes through the same swell and
  // shaping as any other wave, so it grows with the war like the rest
  // `finale: "muster"` (the Greenwood's levels, owner the same day: "the final
  // waves ... should definitely be the hardest") builds it from the level's own
  // last war-waves instead (`musterFinale`)
  const finale = WINDOW.finale && w === WINDOW.count ? (WINDOW.finale === "muster" ? musterFinale(w) : WINDOW.finale) : null;
  let spec = dryLand(finale || (scripted ? FACTION.waves[a - 1] : genWave(w)));
  spec = spec.filter(([type]) => !BOSSES.has(type));
  // a foe this level must not send yet, and who marches for him (`swap`, campaign.js: no ironclads before Wolfrun, in the Endless March either)
  if (WINDOW.swap) spec = spec.map((g) => (WINDOW.swap[g[0]] ? [WINDOW.swap[g[0]], ...g.slice(1)] : g));
  // a faction may hold its wall back (`wallFrom`, factions.js): no siege ram
  // on a level's early waves, whatever the script says (owner, 2026-10-04)
  if (FACTION.wallFrom && w < FACTION.wallFrom) spec = spec.filter(([type]) => !ENEMIES[type]?.roadBlock);
  // a foe that needs its answer built first (the wraith: a Paladin hall) waits
  // for a later wave of the level; a stand-in, doubled, marches in its place
  spec = spec.map((g) => (ENEMIES[g[0]]?.firstWave > w ? [ENEMIES[g[0]].standIn, g[1] * 2, ...g.slice(2)] : g));
  // every level opens on its own ground: the swell comes in over its first
  // few waves, so a fresh purse never meets a full-grown horde on wave one
  spec = raisersLast(shapeCompany(openRamp(push(swell(spec, absWaveF(w), Math.min(1, 0.35 + 0.13 * (w - 1))), WINDOW.push), w), a));
  spec = archersAmid(gatherMore(escortOf(partyOf(spec, a), a)));
  spec = lastWave(spec, w);
  spec.overlap = overlap(a);
  return landingsOf(spec, a, Math.min(1, 0.35 + 0.13 * (w - 1)));
};

// A level's last wave as the muster of its last FINALE_SPAN war-waves: every
// group of each, merged by type, FINALE_K of their summed heads (the tightest
// gap kept), captains capped (FINALE_CAP), so the finale brings everything the
// level has shown at once and is its hardest wave. Built from the raw script /
// generated waves, before the swell (waveSpec swells it like any other wave).
const FINALE_SPAN = 3, FINALE_K = 0.5, FINALE_CAP = { necro: 3, hobgoblin: 2, shaman: 6, troll: 8 };
const musterFinale = (w) => {
  const seen = new Set(), raws = [];
  for (let v = w; v >= 1 && raws.length < FINALE_SPAN; v--) {
    const a = absWave(v);
    if (seen.has(a)) continue;
    seen.add(a);
    raws.push(a <= FACTION.waves.length ? FACTION.waves[a - 1] : genWave(v));
  }
  const by = new Map();
  for (const raw of raws) for (const [t, n, gap, pay = 1] of raw) {
    if (BOSSES.has(t)) continue;
    const g = by.get(t);
    if (g) { g[1] += n; g[2] = Math.min(g[2], gap); g.most = Math.max(g.most, n); } else { const ng = [t, n, gap, pay]; ng.most = n; by.set(t, ng); }
  }
  // (raisers and horn-callers are summed whole, the rest x FINALE_K; a warchief's
  // horn adds 25 goblins every 20 s, so no more of them than one wave ever sent)
  return [...by.values()].map((g) => {
    const [t, n, gap, pay] = g, d = ENEMIES[t] || {};
    const k = d.summonAtStart ? g.most / n : d.raiseEvery ? 1 : FINALE_K;
    return [t, Math.max(1, Math.min(FINALE_CAP[t] ?? Infinity, Math.round(n * k))), gap, pay];
  });
};

// ---- LANDINGS (zone IV) ----
// A faction may send raiders by sea on some waves: `landings` maps a war-wave
// to the party aboard, `[[type, count, gap], ...]`, and `landingGen`
// ({ from, chance, party }) rolls one for generated waves (seeded by the
// wave, so the preview tells the truth). The party swells like any group. On
// a realm with `landings` (beach spots, engine/rime.js) each group comes back
// marked `landing` (the spot's index, seeded by the wave) and `ship` (the
// hull's foe type): startWave puts them aboard one longship instead of on the
// road. On a realm without a beach there is no landing party at all (owner,
// 2026-10-03; it used to march out of the wood behind the rest), so the wave
// preview and the sims show none. Appended last, so no `amid` index moves.
export const landingSpots = () => (MECH.landings && REALM && REALM.landings && REALM.landings.length ? REALM.landings : null);
const landingParty = (a) => {
  const fixed = FACTION.landings && FACTION.landings[a];
  if (fixed) return fixed;
  const gen = FACTION.landingGen;
  if (!gen || a < gen.from || a <= FACTION.waves.length) return null;
  return mulberry32(a * 613 + 29)() < gen.chance ? gen.party : null;
};
const landingsOf = (spec, a, warm) => {
  const party = landingParty(a);
  if (!party || !party.length) return spec;
  const spots = landingSpots();
  if (!spots) return spec;
  const spot = Math.floor(mulberry32(a * 53 + 11)() * spots.length);
  const out = spec.map((g) => { const c = g.slice(); if (g.amid != null) c.amid = g.amid; if (g.clock != null) c.clock = g.clock; return c; });
  for (const grp of swell(party, a, warm)) {
    grp.landing = spot; grp.ship = FACTION.landingShip || "longship";
    out.push(grp);
  }
  out.overlap = spec.overlap;
  return out;
};

// ---- SEA MONSTERS ON DRY LAND (zone IV) ----
// A foe that needs water (`water` in enemies.js: the sea serpent wants a river
// or a coast, the kraken a coast) never marches on a board without it: each
// head becomes `dry` [type, n] (n of that type a head) or, with no `dry`, the
// group is left out. Applied to the raw script, before the swell, so every
// later step (and the wave preview) sees the board's real wave.
const dryLand = (spec) => {
  if (!spec.some(([t]) => ENEMIES[t]?.water)) return spec;
  const out = [];
  for (const g of spec) {
    const d = ENEMIES[g[0]];
    if (!d?.water || hasWater(d.water)) { out.push(g); continue; }
    if (d.dry && FACTION.types.includes(d.dry[0])) out.push([d.dry[0], Math.max(1, Math.round(g[1] * d.dry[1])), g[2] || 600, ...g.slice(3)]);
  }
  out.overlap = spec.overlap;
  return out;
};

// ---- ESCORTS ----
// Some armies send a captain along with any column that has grown big: the
// Iron Kingdom's Aegis Magister (`escort` in factions.js). One per `per`
// heads of rank and file, up to `max`, from war-wave `from` on. The entry
// is marked `amid`: startWave spreads its heads through the middle of the
// wave's biggest group instead of sending them after everything else, so
// the mage always walks inside the company he shields.
// An escort the script already names (the goblins' shamans, `gather` in
// factions.js) is not sent as a group of its own, alone on the road: its
// heads are marked `amid` and walk through the middle of the wave's biggest
// group of rank and file, as the magister does. A wave with no such group
// (only trolls, say) keeps its escort as written.
const gatherEscort = (spec, type) => {
  // (a healer keeps to the foot column: horse and wings outrun him, so a
  // group of riders or fliers is only chosen when the wave has nothing else)
  const pick = (afoot) => {
    let big = -1, most = 0;
    spec.forEach(([t, n], i) => {
      if (t === type || BOSSES.has(t) || ENEMY_BOSS(t) || (CROWD_WEIGHT[t] ?? 0) < 0.3) return;
      // (never amid the archers: they walk amid a column themselves, archersAmid)
      if (ENEMIES[t]?.rangedAtk || ENEMIES[t]?.roadBlock) return;
      if (afoot && (ENEMIES[t]?.mounted || ENEMIES[t]?.flying)) return;
      if (n > most) { most = n; big = i; }
    });
    return big;
  };
  const big = ENEMIES[type]?.healPct ? (pick(true) >= 0 ? pick(true) : pick(false)) : pick(false);
  if (big < 0) return spec;
  const out = spec.map((g) => { const c = g.slice(); if (g.amid != null) c.amid = g.amid; if (g.clock != null) c.clock = g.clock; return c; });
  out.forEach((g) => { if (g[0] === type) { g[2] = 0; g.amid = big; } });
  out.overlap = spec.overlap;
  return out;
};
// A warchief (`party` below) never marches alone (owner, 2026-10-03): every wave
// that holds one also holds a goblin party, and he walks in the thick of it
// (`amid`, like the shaman), keeping its pace (`packRange`). The wave's own goblin
// group is the party if it is big enough; otherwise it grows to the size, or a
// party of the size is sent behind everything else. Applied after the swell, the
// ram and the raisers have been placed, so no `amid` index is disturbed.
const PARTY_BASE = 7, PARTY_PER = 0.3;      // goblins a warchief: base + per x war-wave
const partyOf = (spec, a) => {
  const chiefs = spec.filter((g) => ENEMIES[g[0]]?.summonAtStart && g[0] !== "goblin");
  if (!chiefs.length || !FACTION.types.includes("goblin")) return spec;
  const heads = chiefs.reduce((n, g) => n + g[1], 0);
  const want = Math.round(heads * (PARTY_BASE + PARTY_PER * a));
  const out = spec.map((g) => { const c = g.slice(); if (g.amid != null) c.amid = g.amid; if (g.clock != null) c.clock = g.clock; return c; });
  let big = out.findIndex((g) => g[0] === "goblin" && g.amid == null && g.clock == null);
  if (big < 0) { out.push(["goblin", want, 380, 0.7]); big = out.length - 1; }
  else if (out[big][1] < want) out[big][1] = want;
  out.forEach((g) => { if (chiefs.some((c) => c[0] === g[0])) { g[2] = 0; g.amid = big; } });
  out.overlap = spec.overlap;
  return out;
};
// Archers (`rangedAtk`: the crossbowman, the barrow archer) march in the back
// half of the wave's biggest foot column of rank and file (owner, 2026-11-08:
// they used to come after the soldiers were dead, so every tower turned on
// them at once). They are marked `amid` that group, and startWave spreads them
// from 40% of its span to its end (`ARCHER_SPREAD`), so they reach bow range
// while its front is still fighting your knights. A wave with no such column
// (only fliers or riders, say) keeps its archers as written. Applied last, so
// no other `amid` index moves.
const archersAmid = (spec) => {
  if (!spec.some((g) => ENEMIES[g[0]]?.rangedAtk && g.amid == null && g.clock == null)) return spec;
  let big = -1, most = 0;
  spec.forEach((g, i) => {
    const t = g[0], d = ENEMIES[t];
    if (!d || d.rangedAtk || g.amid != null || g.clock != null || BOSSES.has(t) || ENEMY_BOSS(t)) return;
    if ((CROWD_WEIGHT[t] ?? 0) < 0.3 || d.mounted || d.flying || d.roadBlock) return;
    if (g[1] > most) { most = g[1]; big = i; }
  });
  if (big < 0) return spec;
  const out = spec.map((g) => { const c = g.slice(); if (g.amid != null) c.amid = g.amid; if (g.clock != null) c.clock = g.clock; return c; });
  out.forEach((g) => { if (ENEMIES[g[0]]?.rangedAtk && g.amid == null && g.clock == null) { g[2] = 0; g.amid = big; } });
  out.overlap = spec.overlap;
  return out;
};

// A faction may name more foes that walk amid the biggest group as its escort
// does (`gather: [types]` in factions.js — the Rime Clans' skald, whose chant
// should carry over the thick of the warband). Applied after escortOf.
const gatherMore = (spec) => {
  let out = spec;
  for (const t of FACTION.gather || []) if (out.some(([x]) => x === t)) out = gatherEscort(out, t);
  return out;
};
const escortOf = (spec, a) => {
  const e = FACTION.escort;
  if (!e || a < e.from) return spec;
  if (spec.some(([t]) => t === e.type)) return e.gather ? gatherEscort(spec, e.type) : spec;
  // behind a siege ram a magister is a harder-war treat, not a habit: from
  // war-wave 10, on about six waves in ten (seeded by the wave)
  if (spec.some(([t]) => ENEMIES[t]?.roadBlock) && !(a >= 10 && mulberry32(a * 131 + 17)() < 0.6)) return spec;
  let heads = 0, big = -1, most = 0;
  spec.forEach(([t, n], i) => {
    if (BOSSES.has(t) || ENEMY_BOSS(t) || (CROWD_WEIGHT[t] ?? 0) < 0.3) return;
    heads += n;
    // (he walks amid the foot column, never amid the archers, archersAmid)
    if (n > most && !ENEMIES[t]?.rangedAtk && !ENEMIES[t]?.roadBlock) { most = n; big = i; }
  });
  const n = Math.min(e.max, Math.floor(heads / e.per));
  if (n < 1 || big < 0) return spec;
  const grp = [e.type, n, 0, 1];
  grp.amid = big;
  const out = [...spec, grp];
  out.overlap = spec.overlap;
  return out;
};

// The sandbox's hand on a wave: more or fewer heads per group, packed
// tighter or looser. Champions never multiply. A group that rounds to zero
// keeps one head, so a wave is never empty.
export const SANDBOX_MAX_WAVE = 600;
const sandboxShape = (sp) => {
  const out = sp.map(([type, count, gap, pay = 1], i) => {
    if (BOSSES.has(type) || ENEMY_BOSS(type)) return [type, count, Math.round(gap * SANDBOX.gapMul), pay];
    const n = Math.max(1, Math.round(count * SANDBOX.countMul));
    const grp = [type, n, Math.max(60, Math.round(gap * SANDBOX.gapMul)), pay];
    if (sp[i].amid != null) grp.amid = sp[i].amid;   // an escort still walks amid its group
    if (sp[i].clock != null) grp.clock = sp[i].clock;   // a staggered wall keeps its clock
    if (sp[i].landing != null) { grp.landing = sp[i].landing; grp.ship = sp[i].ship; }   // a landing party keeps its ship
    return grp;
  });
  // however the sliders are set, a wave stays something the road (and an
  // iPad) can hold: past SANDBOX_MAX_WAVE heads, every group shrinks alike
  const total = out.reduce((a, [, n]) => a + n, 0);
  if (total > SANDBOX_MAX_WAVE) {
    const k = SANDBOX_MAX_WAVE / total;
    for (const grp of out) if (!ENEMY_BOSS(grp[0])) grp[1] = Math.max(1, Math.floor(grp[1] * k));
  }
  // an army of champions only still has to send something on the off-beats
  if (!out.length && FACTION.bosses?.length) out.push([FACTION.bosses[0], 1, 0, 1]);
  out.overlap = sp.overlap;
  return out;
};

// How far a wave's groups march side by side instead of one after another:
// 0 = each group waits for the last to finish (the teaching waves), 0.5 =
// the next group sets out when the last is only halfway out of the wood. Deep
// in the war the whole warband comes down the road at once.
export const overlap = (a) => Math.max(0, Math.min(0.5, (a - 5) / 14));

export const waveHpMult = (w) => (SANDBOX && !WINDOW ? SANDBOX.hpMul : 1) * baseHpMult(w);
const baseHpMult = (w) => {
  const a = absWave(w);
  const past = Math.max(0, a - FACTION.waves.length);
  // A campaign level climbs more gently than the Endless March: the march
  // is meant to end, a level is meant to be held.
  // The horde grows by NUMBERS more than by hide (see the crowd, above).
  // (`tough` in a level's window: its last wave is that much tougher again, eased in from its first. The Greenwood's
  // early levels need it: by their second half a player has every hall he wants, and heads alone would flood the road)
  if (WINDOW) return (1 + (a - 1) * 0.06 + past * past * 0.006) * (1 + ((WINDOW.tough || 1) - 1) * Math.min(1, (w - 1) / Math.max(1, WINDOW.count - 1)));
  // The march must end — but it was ending by arithmetic rather than by
  // anything the player could answer: at wave 85 the quadratic had outrun
  // every purse on the board. Eased so deep runs are decided by the board.
  return 1 + (a - 1) * 0.10 + past * past * 0.011;
};
// A cleared wave pays. A campaign wave pays less than an endless one: there
// are more of them, and the gold they leave behind is banked to the crown.
// (the endless bonus stops climbing at wave 60: 595 a wave from there on)
export const waveBonus = (w) => (WINDOW ? 24 + absWave(w) * 3 : Math.round((SANDBOX ? SANDBOX.waveBonusMul : 1) * (55 + Math.min(60, absWave(w)) * 9)));
