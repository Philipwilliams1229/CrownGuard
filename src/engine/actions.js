// ============ GAME ACTIONS ============
// Player-driven and economy operations that mutate the game state `g`:
// placement checks, build / upgrade / evolve / sell, wave start & restart,
// and the shared damage helper. Each takes `g` explicitly.

import { kingFalls } from "./goblinking.js";
import { setterNear, setBones } from "./court.js";
import { W, H, WALL_W, LANE_OFF, PATH_HALF } from "../data/constants.js";
import { footOf, footsClash, footPoints, inFoot, HALL_GAP } from "./footing.js";
import { CASTLE_WORKS, emptyWorks, workTier, nextWork, lastWork, GUARD_X } from "../data/castle.js";
import { MILITIA, militiaStats, MILITIA_STANDS, HEROES, heroStats, heroAbilities, killXp, KILL_NEAR } from "../data/bands.js";
import { PTS, nearestOnPath, onRoad, posAt, angleAt, TOTAL_LEN, lanePos } from "./path.js";
import { DECOR, PONDS, inRiver, inSea, seaDepthAt, decorFootprint, atWaterEdge, BRIDGES } from "../data/terrain.js";
import { REALM } from "../data/maps.js";
import { riverMouths } from "../render/water.js";
import { TOWERS } from "../data/towers.js";
import { cragBlocks } from "../data/gatecrag.js";
import { cityOf, onGateTower } from "../data/city.js";
import { barrowBlocks } from "../data/barrowgate.js";
import { waveSpec, waveHpMult, victoryWave, CROWD_WEIGHT } from "../data/waves.js";
import { ENEMIES, RISE_ONLY_IN_MOON } from "../data/enemies.js";
import { onIce } from "./slow.js";
import { makeTower, syncUnits, getStats, bowPosts, powderCrew, knowHalls, isRising } from "./towers.js";
import { nextId } from "./ids.js";
import { recordFavored, favoredFor } from "../data/profile.js";
import { sfx } from "../audio/sfx.js";
import { SANDBOX, tierOpen } from "../data/sandbox.js";
import { tierGate, addTowerXp, xpForKill, ASSIST_SHARE, HARM_XP } from "../data/towerxp.js";
import { buildClock } from "./build.js";
import { bandArrowFrom, planShot, bandFeet } from "./muzzles.js";
import { queueLanding } from "./rime.js";
import { keepWeather, layWeather } from "./weather.js";
import { heroHook, HERO_HOOKS } from "./heroes/index.js";

// The hall a tap lands on: the nearest anchor within 30 (halls stand closer now)
export const towerNear = (g, x, y) => {
  let best = null, bd = 30;
  for (const t of g.towers) { const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = t; } }
  return best;
};

// The open water of a pond a boat can use: inside its ellipse, clear of the
// reedy margin; lava pools and frozen tarns don't count.
export const pondAt = (x, y) => PONDS.find((p) => p.t !== "lava" && p.t !== "ice" && p.w >= 50
  && ((x - p.x) / (p.w / 2 - 8)) ** 2 + ((y - p.y) / (p.h / 2 - 6)) ** 2 <= 1);

// Where a hall may stand follows its footing, an ellipse the shape of its base
// (engine/footing.js, data/hallfoot.js): a small hall fits a small gap, a big one
// needs more room. `kind` null measures an Archer hall's footing.
// A hall may carry `maxOnField` (towers.js): no more than that many of its kind stand at once.
export const atHallCap = (g, kind) => { const m = kind && TOWERS[kind]?.maxOnField; return !!m && g.towers.filter((t) => t.kind === kind).length >= m; };
export const buildableAt = (g, x, y, kind = null) => {
  if (atHallCap(g, kind)) return false;
  // A hall that floats has the opposite requirement to every other: it MUST
  // stand in running water, and nothing else may.
  const afloat = !!(kind && TOWERS[kind] && TOWERS[kind].water);
  const f = footOf(kind);
  // on the board, and short of the wall's drums
  if (x - f.rx < 2 || x + f.rx > W - WALL_W + 4 || y < 22 || y + f.down > H - 2) return false;
  // nor on the foot of a city's north gate tower, which stands a step out from the wall (data/city.js)
  if (cityOf() && onGateTower(x, y - PTS[PTS.length - 1][1], f.rx, f.up, f.down)) return false;
  // the whole footing off the road (its edge is PATH_HALF from the centre line)
  const d0 = nearestOnPath(x, y).d;
  if (d0 < PATH_HALF) return false;
  const pts = footPoints(kind, x, y);
  if (d0 < PATH_HALF + Math.max(f.rx, f.up, f.down) + 1 && pts.some(([px, py]) => nearestOnPath(px, py).d < PATH_HALF)) return false;
  const [cvx, cvy] = PTS[0];
  if (Math.hypot(x - cvx, y - cvy) < 50) return false;
  // nor on the crag the gate is cut into (its shape lives in data/gatecrag.js,
  // which scenery.js paints from, so the rock and the rule agree)
  if (cragBlocks(x, y)) return false;
  // nor on the Hollowfen's great barrow (data/barrowgate.js, the same shape
  // scenery-hollow.js paints)
  if (barrowBlocks(x, y)) return false;
  // a scenery piece is a circle of half its footprint the footing may not touch
  for (const d of DECOR) if (inFoot(kind, x, y, d.x, d.y, decorFootprint(d) * 0.5 + HALL_GAP)) return false;
  // nor in a realm's no-build ground: `blocks` [{ x, y, rx, ry }] ellipses in board units (the
  // overhaul's farm on Millrace, 2026-11-22), grown by the footing as a pond is. A change to a
  // realm's blocks must bump its `layout` (data/checkpoint.js drops a battle kept on the old one).
  if (REALM.blocks) for (const b of REALM.blocks) if (((x - b.x) / (b.rx + f.rx)) ** 2 + ((y + f.cy - b.y) / (b.ry + f.ry)) ** 2 < 1) return false;
  // A floating hall (the River Watch) moors only at the EDGE of water it can row —
  // a river, a pond or mere big enough (not lava, not ice), or just off a coast.
  // Everyone else keeps off it.
  if (afloat) { if ((!inRiver(x, y, 8) && !pondAt(x, y) && !(seaDepthAt(x, y) > 6)) || !atWaterEdge(x, y)) return false; }
  else {
    // a pond is an ellipse (its picture's shape), grown by the footing
    for (const p of PONDS) if (((x - p.x) / (p.w / 2 + f.rx)) ** 2 + ((y + f.cy - p.y) / (p.h / 2 + f.ry)) ** 2 < 1) return false;
    // the sea takes nothing but the River Watch; the beach is honest ground
    if (pts.some(([px, py]) => inRiver(px, py) || inSea(px, py))) return false;
  }
  // ... except where a river opens into the sea: its funnel and silt fan
  // (water.js `mouthOf`) spread across the beach, so no hall stands there
  if (!afloat) for (const m of riverMouths()) if (Math.hypot(x - m.x, y - m.y) < m.hw * 2.2 + 14) return false;
  if (g.towers.some((t) => footsClash(kind, x, y, t.kind, t.x, t.y))) return false;
  return true;
};

// where the j-th of n necromancers comes out, as a share of the wave's road queue
const RAISER_SPREAD = [0.3, 1];
const raiserAt = (j, n) => n === 1 ? 0.6 : n === 2 ? [0.35, 0.8][j] : RAISER_SPREAD[0] + (RAISER_SPREAD[1] - RAISER_SPREAD[0]) * j / (n - 1);
const ARCHER_SPREAD = [0.4, 1], ARCHER_GAP = 350;   // archers' place in their column (startWave)
// ============ WHAT A KEPT WAVE HOLDS ============
// ONE record, the battle as it stands between waves: `takeSnapshot` writes it, `restartWave` lays it out again, and both a
// retried wave and a campaign battle picked up after the game was closed (data/checkpoint.js) come back from it, so the two
// always give the same battle. The rule: whatever the player owns, has ordered or is waiting for as the horn sounds is IN the
// record (the lists below, and takeSnapshot); whatever belongs to the fight is swept (SWEPT, and restartWave), the men who
// were in it come back fresh; the session's own things (speed, camera, tallies, a win already taken) are left alone.
// Something new that lasts from one wave to the next is forgotten by Retry Wave and by CONTINUE until it is written here:
// add it, then to scripts/resume-test.mjs, which sets everything, sends it through JSON and fails on a loss.
//   - plain JSON, each field read as if it might be missing: a record kept by an older build must still load;
//   - no ids: a hall and his men are new ones when laid out (the Heralds' halls are kept as places in the list);
//   - no times: a resumed battle's clock starts again at 0 (a barricade's `at` says only which row is the older).
const BATTLE_KEEPS = ["wave", "gold", "goldCarry", "lives", "militiaCd", "masonCd"];
const HALL_KEEPS = ["kind", "x", "y", "level", "branch", "rank4", "invested", "aim",
  "kills", "dmgOut", "liveTime", "formDmg", "formTime", "mintBonus", "paidTotal",   // (what it has done; a mint's compounding)
  "charges", "chargeCd"];                                                           // (a Trapsmith's rack)
const SWEPT = ["enemies", "projectiles", "effects", "blastHits", "ghastHits", "bombs", "strikes", "grounds", "spawnQueue", "corpses", "traps", "logs", "volleys", "bands"];
// The men of a hall who may each hold an order of their own (`aim`, null = the hall's): boats, blades, falcons, the Powder
// Works' two. Boats and falcons are made only as the battle runs, so a hall just laid out holds their orders in `t.menAim`
// until then (update.js launchSkiffs, muzzles.js syncBirds take them), and a record written in between reads them there.
const menOf = (t) => (t.kind === "riverwatch" || t.kind === "assassin" ? t.units : t.kind === "falconry" ? t.birds : t.kind === "gunpowder" ? powderCrew(t) : null);
const keepHall = (t, _, halls) => {
  const r = {}, men = menOf(t);
  for (const k of HALL_KEEPS) if (t[k] != null) r[k] = t[k];
  r.rally = t.rally ? { ...t.rally } : null;
  if (men?.length) r.men = men.map((m) => m.aim ?? null); else if (t.menAim) r.men = t.menAim;
  if (t.solo?.length) r.solo = t.solo.map((id) => halls.findIndex((o) => o.id === id)).filter((i) => i >= 0);
  return r;
};
const layHall = (r) => {
  const t = makeTower(r.kind, r.x, r.y, r.level, r.branch, r.invested, r.rank4);
  for (const k of HALL_KEEPS) if (r[k] != null) t[k] = r[k];
  if (r.rally && t.rally) { t.rally = { ...r.rally }; if (t.units) syncUnits(t); }
  const men = r.men && menOf(t);
  if (men?.length) men.forEach((m, i) => { if (i < r.men.length) m.aim = r.men[i]; }); else if (r.men) t.menAim = r.men;
  return t;
};
// a hero as the wave found him: his level, xp and post, his abilities still recharging, so a restart can't refill them. One
// on his way out before the first horn (swapHero) is not kept: the one the player chose in his place is, at his post.
const keepHero = (g, b) => {
  const next = g.heroSwap?.[b.id];
  return next ? { key: next.key, level: 1, xp: 0, talents: { ...next.talents }, rally: { ...next.rally }, abCd: {} }
    : { key: b.hero, level: b.level, xp: b.xp, talents: { ...(b.talents || {}) }, rally: { ...b.rally }, abCd: { ...(b.abCd || {}) } };
};
const copyRow = (r) => ({ ...r, segs: r.segs.map((sg) => ({ ...sg })) });
// the barricades keep their damage; a wreck and the shudder of the last blow go with the fight, and every kept row is older
// than any set from now on
const layRows = (rows) => {
  const left = (rows || []).filter((r) => !r.brokeAt), last = Math.max(0, ...left.map((r) => r.at || 0));
  return left.map((r) => { const c = copyRow(r); c.at = (r.at || 0) - last; for (const sg of c.segs) sg.hitAt = 0; return c; });
};
export const takeSnapshot = (g) => {
  const s = {};
  for (const k of BATTLE_KEEPS) s[k] = g[k] || 0;
  s.towers = g.towers.map(keepHall);
  s.castle = g.castle ? { ...g.castle } : null;
  s.castleRanks = g.castleRanks ? { ...g.castleRanks } : null;
  s.barricades = g.barricades ? g.barricades.map(copyRow) : null; s.spikeKey = g._spikeKey;
  s.towerXp = { ...(g.towerXp || {}) };
  // every hero on the field (several on some levels: art/briefs/two-heroes.md); a record kept before that has
  // one `hero` instead (read both with snapHeroes)
  s.heroes = heroBands(g).map((b) => keepHero(g, b));
  s.weather = keepWeather(g);
  return s;
};
export const startWave = (g) => {
  if (!g || g.phase !== "build") return;
  g.snapshot = takeSnapshot(g);
  if (g.buildUntil != null) {
    const rem = Math.max(0, g.buildUntil - g.time);
    const bonus = Math.min(25, Math.ceil(rem * 1.0));
    if (bonus > 0) {
      g.gold += bonus;
      if (g.run) g.run.goldEarned += bonus;
      g.effects.push({ type: "coin", x: W / 2, y: 60, ttl: 1100, text: `Early horn! +${bonus}g`, big: true });
    }
    g.buildUntil = null;
  }
  g.wave += 1;
  g.phase = "combat";
  const mult = waveHpMult(g.wave);
  const queue = [];
  let delay = 400;
  const spec = waveSpec(g.wave);
  const ov = spec.overlap || 0;
  const spans = [], spread = [], raisers = [];
  let wallAt = null, lastAt = delay;
  for (const grp of spec) {
    const [type, count, gap, pay = 1] = grp;
    if (grp.amid != null) continue;           // escorts are placed below
    if (grp.landing != null) continue;        // a landing party comes by sea (below)
    if (grp.clock === -2) { raisers.push(grp); continue; }   // necromancers: spread along the wave (below)
    if (grp.clock != null && grp.clock < 0) { spread.push(grp); continue; }   // later rams: spread through the column (below)
    if (grp.clock != null) {                  // a staggered group: its own clock, off the road's queue
      for (let i = 0; i < count; i++) queue.push({ type, at: grp.clock + i * gap, mult, pay });
      continue;
    }
    const start = delay;
    if (wallAt == null && ENEMIES[type]?.roadBlock) wallAt = start;
    for (let i = 0; i < count; i++) { queue.push({ type, at: delay, mult, pay }); lastAt = delay; delay += gap; }
    spans[spec.indexOf(grp)] = [start, delay - gap];
    // the next group sets out before this one is done, deep in the war —
    // but only rank and file stream in together; the trolls, shamans and
    // warchiefs still get a road to themselves, so a wall stays readable
    const o = (CROWD_WEIGHT[type] ?? 0) >= 0.4 ? ov : 0;
    delay = start + (delay - start) * (1 - o) + 900 * (1 - o);
  }
  // the 2nd and 3rd rams of a wave (waves.js shapeCompany) each lead a share
  // of the column: they come out a third and two thirds of the way along it
  for (const grp of spread) {
    const [type, count, , pay = 1] = grp, a0 = wallAt ?? 400;
    for (let j = 1; j <= count; j++) queue.push({ type, at: Math.round(a0 + (lastAt - a0) * j / (count + 1)), mult, pay });
  }
  // necromancers (waves.js raisersLast) come out spread along the whole wave,
  // amid its troops (owner, 2026-11-27): one alone at 60% of the way, two at
  // 35% / 80%, three or more evenly from 30% to the very end (RAISER_SPREAD)
  for (const grp of raisers) {
    const [type, count, , pay = 1] = grp, a0 = 400, span = Math.max(0, lastAt - a0);
    for (let j = 0; j < count; j++) queue.push({ type, at: Math.round(a0 + span * raiserAt(j, count)), mult, pay });
  }
  // an escort (the Iron Kingdom's Aegis Magister, waves.js escortOf) walks in
  // the thick of the group it came with: its heads spread evenly through
  // that group's middle, the first a quarter of the way in
  // (archers, waves.js archersAmid, fill its back half instead: from 40% of
  // the way in to its end, never closer than ARCHER_GAP ms, so a big company
  // of bows runs on a little past the column's tail rather than bunching)
  for (const grp of spec) {
    if (grp.amid == null) continue;
    const [type, count, , pay = 1] = grp;
    const [a0, a1] = spans[grp.amid] || [400, 400];
    if (ENEMIES[type]?.rangedAtk) {
      const lo = a0 + (a1 - a0) * ARCHER_SPREAD[0], hi = a0 + (a1 - a0) * ARCHER_SPREAD[1];
      const step = count > 1 ? Math.max(ARCHER_GAP, (hi - lo) / (count - 1)) : 0;
      for (let i = 0; i < count; i++) queue.push({ type, at: Math.round(count > 1 ? lo + step * i : (lo + hi) / 2), mult, pay });
      continue;
    }
    for (let i = 0; i < count; i++) queue.push({ type, at: Math.round(a0 + (a1 - a0) * (0.25 + 0.5 * (count > 1 ? i / (count - 1) : 0.4))), mult, pay });
  }
  // zone IV: the wave's landing groups board one longship, which puts out
  // part-way through the wave (engine/rime.js queueLanding; waves.js landingsOf)
  queueLanding(g, spec, mult, delay, queue);
  queue.sort((p, q) => p.at - q.at);
  g.spawnQueue = queue;
  g.spawnTimer = 0;
  g.livesAtWaveStart = g.lives;      // the Dragon's Hoard pays only clean waves
  // Minefield Doctrine: the smiths seed the road themselves as the horn blows
  if (!g.traps) g.traps = [];
  for (const t of g.towers) {
    if (t.kind !== "trapsmith") continue;
    const st = getStats(t);
    if (!st.autoSeed) continue;
    let seeded = 0;
    for (let tries = 0; tries < 60 && seeded < st.autoSeed && t.charges > 0; tries++) {
      const d = Math.random() * TOTAL_LEN;
      // any of the three lanes, like the smith's own laying (update.js)
      const lo = (Math.floor(Math.random() * 3) - 1) * LANE_OFF, na = angleAt(d) + Math.PI / 2;
      const [rx, ry] = posAt(d);
      const px = rx + Math.cos(na) * lo, py = ry + Math.sin(na) * lo;
      if (Math.hypot(px - t.x, py - t.y) > st.range) continue;
      if (g.traps.some((tr) => Math.hypot(tr.x - px, tr.y - py) < 8)) continue;
      const floats = !!(st.balloon && ((t.layIdx = (t.layIdx || 0) + 1) % st.balloon === 0));
      g.traps.push({ x: px, y: py, a: angleAt(d), byTower: t.id, branch: t.branch, rank4: t.rank4, st0: st,
        kind: floats ? "balloon" : (st.trapKind || "spike"), sky: floats });
      t.charges -= 1;
      seeded++;
    }
  }
  sfx.play("horn");
  // Announce it on the board. A wave with a boss in it says so by name —
  // there should never be a moment where a dragon arrives unheralded.
  const champion = queue.map((s) => s.type).find((t) => ENEMIES[t]?.boss);
  g.banner = {
    text: champion ? ENEMIES[champion].name.toUpperCase() : `WAVE ${g.wave}`,
    sub: champion ? "the horde has brought its champion" : null,
    boss: !!champion,
    t0: g.time,
  };
};

export const restartWave = (g) => {
  if (!g || !g.snapshot) return;
  const s = g.snapshot;
  for (const k of SWEPT) g[k] = [];
  // the newer heroes clear their own lingering effects (engine/heroes/<key>.js reset)
  for (const k in HERO_HOOKS) HERO_HOOKS[k].reset?.(g);
  // (summonFight: a fight called up in Free Play is over; left up, the next real wave would end as one, unpaid.
  // shipWave: the wave's one longship has yet to sail. castleCd: the wall's bows stand loaded, as at any horn)
  g.saleGold = 0; g.summonFight = false; g.shipWave = null; g.castleCd = null; g.coinTally = null; g.banner = null;
  for (const k of BATTLE_KEEPS) g[k] = s[k] || 0;
  knowHalls([]);   // (or a Covert's blades would come out clear of the old halls, their own tent among them)
  g.towers = s.towers.map(layHall);
  s.towers.forEach((r, i) => { if (r.solo) g.towers[i].solo = r.solo.map((k) => g.towers[k]?.id).filter((id) => id != null); });
  if (s.castle) g.castle = { ...s.castle };
  g.castleRanks = s.castleRanks ? { ...s.castleRanks } : g.castleRanks && {};
  g.barricades = layRows(s.barricades); g._spikeKey = s.spikeKey;
  g.towerXp = { ...(s.towerXp || {}) };   // a retried wave earns its experience only once
  // (the militia goes home, and the retinue and the Gate Guard muster again)
  for (const h of snapHeroes(s)) {
    const b = fieldHero(g, h.key, h.level, h.rally.x, h.rally.y, h.talents);
    if (b) { b.xp = h.xp; b.abCd = { ...(h.abCd || {}) }; }
  }
  g.heroPick = null; g.heroSwap = null;
  g.phase = "build"; g.selectedId = null; g.buildMode = null; g.rallyFor = null; g.paused = false; g.buildUntil = null;
  layWeather(g, s.weather);
};

// Mark a tower as just raised or reworked, for the build animation
// (render/buildanim.js): when, how ("build" | "level" | "branch" | "ascend"),
// and the form it had before, so the art can grow out of the old one. A new
// hall holds its fire until its person is put in (t.readyAt, from the
// build's clock in engine/build.js). A hall reworked while its build is
// still going (until its crew is home) keeps the build: it runs on to the
// end in the form it was putting up (build.form), and the rework's own
// raise, from that form, plays once the scaffold is down.
const markRaised = (g, t, how, prev = null) => {
  const r = t.raised, now = g.time || 0;
  // a new form starts its dps average over (update.js keeps the clock)
  t.formDmg = 0; t.formTime = 0;
  if (how === "build") t.readyAt = buildClock(t.kind, t.x, t.y, now).personAt;
  const b = r && (r.how === "build" ? r : r.build);
  if (how !== "build" && b && now >= b.at && now < buildClock(t.kind, t.x, t.y, b.at).home) {
    if (!b.form) b.form = prev;
    t.raised = { at: now, how, prev: b.form, build: b };
    return;
  }
  t.raised = { at: now, how, prev };
};
const formOf = (t) => ({ level: t.level, branch: t.branch, rank4: t.rank4 });

export const placeTower = (g, kind, x, y) => {
  const def = TOWERS[kind];
  if (g.gold < def.cost || !buildableAt(g, x, y, kind)) return;
  pay(g, def.cost);
  g.towers.push(makeTower(kind, x, y));
  markRaised(g, g.towers[g.towers.length - 1], "build");
  if (g.run) g.run.towersBuilt += 1;
  g.buildMode = null;
  sfx.play("place");
  // it lands: a ring of dust off the footings and a knock through the ground
  g.effects.push({ type: "dust", x, y: y + 10, ttl: 380, r: 26 });
  g.shake = Math.max(g.shake, 3);
};

// ---- Master Builds ----
// One click, one finished tower. The plan replays the paths the player last
// chose by hand (per kind, per branch), defaulting to the first of each.
export const masterPlan = (kind, lockBranch = null) => {
  const def = TOWERS[kind];
  const fav = favoredFor(kind);
  const branch = lockBranch || (def.branches[fav.branch] ? fav.branch : "a");
  const br = def.branches[branch];
  const keys = br.rank4 ? Object.keys(br.rank4) : [];
  const pick = fav.rank4?.[branch];
  const rank4 = keys.length ? (keys.includes(pick) ? pick : keys[0]) : null;
  const cost = def.cost + def.levels[1].cost + def.levels[2].cost + br.cost + (rank4 ? br.rank4[rank4].cost : 0);
  return { branch, rank4, cost, name: rank4 ? br.rank4[rank4].name : br.name };
};

// The cheapest possible full build — the "money has gotten crazy" threshold
// past which the Master Builds toggle first shows itself.
export const MASTER_MIN = Math.min(...Object.keys(TOWERS).map((k) => {
  const def = TOWERS[k];
  const br = def.branches.a;
  const r4 = br.rank4 ? br.rank4[Object.keys(br.rank4)[0]].cost : 0;
  return def.cost + def.levels[1].cost + def.levels[2].cost + br.cost + r4;
}));

// Every final form a tower can be bought as, in menu order: each branch's
// two ascensions (or the branch itself where no ascension exists).
export const masterPlans = (kind) => {
  const def = TOWERS[kind];
  const out = [];
  for (const bk of Object.keys(def.branches)) {
    const br = def.branches[bk];
    const base = def.cost + def.levels[1].cost + def.levels[2].cost + br.cost;
    if (br.rank4) {
      for (const rk of Object.keys(br.rank4)) out.push({ branch: bk, rank4: rk, cost: base + br.rank4[rk].cost, name: br.rank4[rk].name });
    } else {
      out.push({ branch: bk, rank4: null, cost: base, name: br.name });
    }
  }
  return out;
};

export const placeMasterTower = (g, kind, x, y, pick = null) => {
  const def = TOWERS[kind];
  let plan = masterPlan(kind);
  if (pick && def.branches[pick.branch]) {
    const br = def.branches[pick.branch];
    const rank4 = br.rank4 ? (br.rank4[pick.rank4] ? pick.rank4 : Object.keys(br.rank4)[0]) : null;
    plan = {
      branch: pick.branch, rank4,
      cost: def.cost + def.levels[1].cost + def.levels[2].cost + br.cost + (rank4 ? br.rank4[rank4].cost : 0),
      name: rank4 ? br.rank4[rank4].name : br.name,
    };
  }
  const tier = plan.rank4 ? 5 : 4;
  if (g.gold < plan.cost || !buildableAt(g, x, y, kind) || !tierOpen(tier) || !tierGate(kind, tier, g).open) return;
  pay(g, plan.cost);
  g.towers.push(makeTower(kind, x, y, 3, plan.branch, plan.cost, plan.rank4));
  markRaised(g, g.towers[g.towers.length - 1], "build");
  // a master purchase is as deliberate as a hand-built one — remember it
  recordFavored(kind, { branch: plan.branch, ...(plan.rank4 ? { rank4: { [plan.branch]: plan.rank4 } } : {}) });
  if (g.run) g.run.towersBuilt += 1;
  g.buildMode = null;
  sfx.play("ascend");
  g.effects.push({ type: "dust", x, y: y + 10, ttl: 380, r: 26 });
  g.effects.push({ type: "evolve", x, y, ttl: 900 });
  g.effects.push({ type: "flash", x, y: y - 10, ttl: 550 });
  g.shake = Math.max(g.shake, 4);
};

// Everything a standing tower still lacks, bought in one stroke. A chosen
// branch is respected; whatever is unchosen follows the favored plan.
export const completionCost = (t) => {
  const def = TOWERS[t.kind];
  const plan = masterPlan(t.kind, t.branch);
  let cost = 0;
  for (let l = t.level; l < 3; l++) cost += def.levels[l].cost;
  if (!t.branch) cost += def.branches[plan.branch].cost;
  if (!t.rank4 && plan.rank4) cost += def.branches[plan.branch].rank4[plan.rank4].cost;
  return { ...plan, cost };
};

export const completeTower = (g, t) => {
  if (t.rank4) return;
  const c = completionCost(t);
  if (g.gold < c.cost) return;
  pay(g, c.cost); t.invested += c.cost;
  const prevC = formOf(t);
  t.level = 3; t.branch = t.branch || c.branch; t.rank4 = c.rank4;
  markRaised(g, t, "ascend", prevC);
  sfx.play("ascend");
  if (t.kind === "knight") { syncUnits(t, g); for (const u of t.units) if (u.state !== "dead") u.hp = u.maxHp; }
  if (t.kind === "assassin") syncUnits(t, g);   // (a new blade steps out at once, not at the next horn)
  g.effects.push({ type: "evolve", x: t.x, y: t.y, ttl: 900 });
  g.effects.push({ type: "flash", x: t.x, y: t.y - 10, ttl: 550 });
};

export const upgradeTower = (g, t) => {
  const def = TOWERS[t.kind];
  if (t.branch || t.level >= 3 || !tierOpen(t.level + 1)) return;
  const cost = def.levels[t.level].cost;
  if (g.gold < cost) return;
  const prevL = formOf(t);
  pay(g, cost); t.level += 1; t.invested += cost;
  markRaised(g, t, "level", prevL);
  sfx.play("upgrade");
  if (t.kind === "knight") { syncUnits(t, g); for (const u of t.units) if (u.state !== "dead") u.hp = u.maxHp; }
  if (t.kind === "assassin") syncUnits(t, g);   // (a new blade steps out at once, not at the next horn)
  g.effects.push({ type: "levelup", x: t.x, y: t.y, ttl: 600, life: 600 });
};

export const branchTower = (g, t, key) => {
  const br = TOWERS[t.kind].branches[key];
  if (t.branch || t.level < 3 || g.gold < br.cost || !tierOpen(4) || !tierGate(t.kind, 4, g).open) return;
  const prevB = formOf(t);
  pay(g, br.cost); t.branch = key; t.invested += br.cost;
  markRaised(g, t, "branch", prevB);
  recordFavored(t.kind, { branch: key });
  sfx.play("evolve");
  if (t.kind === "knight") { syncUnits(t, g); for (const u of t.units) if (u.state !== "dead") u.hp = u.maxHp; }
  if (t.kind === "assassin") syncUnits(t, g);   // (a new blade steps out at once, not at the next horn)
  g.effects.push({ type: "evolve", x: t.x, y: t.y, ttl: 900 });
  g.effects.push({ type: "flash", x: t.x, y: t.y - 10, ttl: 450 });
};

// Rank-4 "Final Ascension": a branched tower evolves once more, permanently.
export const ascendTower = (g, t, key) => {
  if (!t.branch || t.rank4 || !tierOpen(5) || !tierGate(t.kind, 5, g).open) return;
  const r4 = TOWERS[t.kind].branches[t.branch].rank4?.[key];
  if (!r4 || g.gold < r4.cost) return;
  const prevR = formOf(t);
  pay(g, r4.cost); t.rank4 = key; t.invested += r4.cost;
  markRaised(g, t, "ascend", prevR);
  recordFavored(t.kind, { rank4: { [t.branch]: key } });
  sfx.play("ascend");
  if (t.kind === "knight") { syncUnits(t, g); for (const u of t.units) if (u.state !== "dead") u.hp = u.maxHp; }
  if (t.kind === "assassin") syncUnits(t, g);   // (a new blade steps out at once, not at the next horn)
  g.effects.push({ type: "evolve", x: t.x, y: t.y, ttl: 900 });
  g.effects.push({ type: "flash", x: t.x, y: t.y - 10, ttl: 550 });
};

export const releaseEnemy = (g, e) => { if (!e) return; e.blockedBy = null; e.engaged = false; };

// Gold from halls sold in the LAST wave stays on the field (owner, 2026-12-22): it used to be carried home, so
// selling everything as the last foe fell turned 70% of the board into castle works. `g.saleGold` is what such sales
// have paid and hasn't been spent since; `goldHome` is what a win banks. Sales before the last horn count as before,
// since the last wave must then be held without the hall.
const pay = (g, cost) => { g.gold -= cost; if (g.saleGold) g.saleGold = Math.max(0, g.saleGold - cost); };
export const lastWaveSale = (g) => !SANDBOX && !g.victory && g.phase === "combat" && g.wave >= victoryWave();
export const goldHome = (g) => Math.max(0, Math.floor(g.gold - (g.saleGold || 0)));

export const sellTower = (g, t) => {
  if (t.units) for (const u of t.units) { const e = g.enemies.find((x) => x.blockedBy === u.id); releaseEnemy(g, e); }
  if (t.eagle) releaseEnemy(g, g.enemies.find((x) => x.blockedBy === t.eagle.id));
  const refund = Math.floor(t.invested * (SANDBOX ? SANDBOX.sellRefund : 0.7));
  if (lastWaveSale(g)) g.saleGold = (g.saleGold || 0) + refund;
  g.gold += refund;
  sfx.play("sell");
  g.towers = g.towers.filter((x) => x.id !== t.id);
  g.selectedId = null;
};

// which of the fallen a necromancer can call back
const CORPSE_CAP = 120;
// (the Hollowfen's own; the Greenwood's stay for a sandbox army that mixes the two)
const CORPSE_TYPES = new Set(["skeleton", "ghoul", "bonearcher", "goblin", "wolf", "orc", "armored", "boarrider", "troll", "slinger"]);

// `tick` marks the slow bleed of fire, poison and standing in lava — it is
// passed so that shields can tell a blow from a burn.
// `srcId` is the tower that owns this damage, so a long run can be read back
// as a ledger: who actually earned their footprint and who was decoration.
export const dealDamage = (g, e, amount, dtype, pierce, tick, srcId, holy = false, slips = false) => {
  let dmg = amount;
  // a raised body climbing out of the ground can't be hurt until it is up
  if (e.riseAt !== undefined && g.time * 1000 - e.riseAt < e.riseMs) return;
  // a sea serpent under the water: only a River Watch's boats can reach it (engine/serpent.js)
  if (e.submerged && g._towerById?.get(srcId)?.kind !== "riverwatch") return;
  // Raised shields and chaplain / magister wards (the blue pips) answer only
  // to steel (owner, 2026-09-28): each PHYSICAL blow takes one pip and is
  // swallowed WHOLE, however big it was, so a boulder wasted costs more than
  // an arrow wasted — strip them with quick blows, or with splash that takes
  // a point off a whole column at once. While a pip stands, magic glances off
  // and burns, poison, cold and lava do nothing at all: only physical blows
  // break a shield, and nothing else gets through it. Save one: the Covert's
  // blades (and their venom) SLIP UNDER the pips (`slips`, owner 2026-11-09),
  // a knife in the gap that neither spends a pip nor is stopped by one.
  if (e.guard > 0 && !slips) {
    if (!tick) {
      if (dtype === "phys") e.guard -= 1;
      e.guardFlash = g.time * 1000 + 300;
      sfx.play("tink");
    }
    return;
  }
  // a wraith is smoke to everything PHYSICAL: arrows, stones, plain steel and
  // traps pass through. Magic works (less its mres) — wizards, fire, poison and
  // the Paladin tree's holy blows (`holy` = the caller is one) alike; among the
  // knights only the Paladin tree can touch it
  // (after the shield, so a wraith's pips break like anyone's: steel, arrows
  // and stones strip them, though once they are gone they pass through it;
  // owner, 2026-11-10)
  if (e.holyOnly && !holy && dtype !== "magic") return;
  const tmsD = g.time * 1000;
  // a falconer's mark: everything hits the marked harder
  if (e.markUntil > tmsD) dmg *= 1 + (e.markAmp || 0);
  // a marshal's banner hardens everything marching under it; marks and
  // alchemy strip it back off
  const shred = (e.markUntil > tmsD ? e.markShredAmt || 0 : 0) + (e.shredAura || 0);
  const armor = Math.min(0.85, Math.max(0, e.armor - shred + (e.bannerArmor || 0)));
  if (dtype === "phys" && !pierce) dmg *= 1 - armor;
  // rune wards: magic fizzles against warded foes
  if (dtype === "magic") dmg *= 1 - (e.mres || 0);
  // Permafrost brittleness: frozen-through flesh takes extra physical damage
  if (dtype === "phys" && e.brittleUntil > g.time * 1000) dmg *= 1 + (e.brittleAmp || 0.35);
  // credit the ledger before the body falls, so the killing blow counts
  const credited = Math.max(0, Math.min(dmg, e.hp));
  const src = srcId != null && g._towerById ? g._towerById.get(srcId) : null;
  if (src) { src.dmgOut = (src.dmgOut || 0) + credited; src.formDmg = (src.formDmg || 0) + credited; }
  // the Trapsmith learns from the harm it does, not only its kills
  // (data/towerxp.js HARM_XP): a blow pays its share of the foe's health in
  // the foe's kill XP, never more than the whole (`e.harmXp`, a mended foe)
  if (src && HARM_XP.has(src.kind) && !SANDBOX && g.towerXp && credited > 0 && e.maxHp > 0) {
    const worth = xpForKill(e.bounty);
    const share = Math.min(worth - (e.harmXp || 0), (worth * credited) / e.maxHp);
    if (share > 0) { addTowerXp(g, src.kind, share); e.harmXp = (e.harmXp || 0) + share; }
  }
  e.hp -= dmg;
  // brief white flash on solid hits (DoT ticks are too small to strobe)
  if (dmg >= 3) e.hitFlash = g.time * 1000 + 110;
  if (e.hp <= 0 && !e.dead) {
    if (src) src.kills = (src.kills || 0) + 1;
    // each hall type learns from its kills (data/towerxp.js; a Trapsmith's
    // kill pays only what its blows have not already); the Warden Mage, who
    // kills nothing herself, from every foe that falls in her aura
    if (!SANDBOX && g.towerXp) {
      const worth = xpForKill(e.bounty);
      if (src) addTowerXp(g, src.kind, HARM_XP.has(src.kind) ? Math.max(0, worth - (e.harmXp || 0)) : worth);
      if (src?.kind !== "support" && g.towers.some((tw) => tw.kind === "support" && Math.hypot(tw.x - e.x, tw.y - e.y) <= (getStats(tw).range || 0))) addTowerXp(g, "support", worth * ASSIST_SHARE);
      // the King's Band learns from the kills of the halls it plays for (the Warden's share)
      if (src?.tune && src.kind !== "band") addTowerXp(g, "band", worth * ASSIST_SHARE);
    }
    // the hero learns only from deaths: his own kills in full, and a share
    // of any that fall within a few strides of him (bands.js killXp)
    {
      // each hero as if he fought alone (owner, 2026-12-11)
      for (const hb of heroBands(g)) {
        const hu = hb.units[0];
        if (src === hb || (hu && hu.state !== "dead" && Math.hypot(hu.x - e.x, hu.y - e.y) < KILL_NEAR)) hb.xp = (hb.xp || 0) + killXp(e, src === hb);
      }
    }
    e.dead = true;
    if (ENEMIES[e.type]?.king) kingFalls(g, e);   // the tribes break and run (goblinking.js)
    if (e.shatter && e.shatter.until > tmsD) e.shatters = e.shatter;   // (Permafrost Heart: update.js shatterFoe)
    // a necromancer's risen fall with him (owner, 2026-11-17): back to bones,
    // no bounty, the ones still climbing out too
    if (e.raiseEvery) {
      for (const o of g.enemies) {
        if (o.dead || o.raisedBy !== e.id) continue;
        o.dead = true; o.hp = 0;
        g.risenFell = (g.risenFell || 0) + 1;
        g.effects.push({ type: "death", etype: o.sprite || o.type, x: o.x, y: o.y, face: o.face, mv: o.swimming ? 0 : o._mv, ttl: 550, life: 550, revived: true, lite: true });
      }
    }
    // a Risen knocked apart by steel, arrows or stones gets back up, once
    // (`reassemble`, enemies.js); magic and holy blows end it (update.js).
    // Only under the blood moon (g.moonUp, engine/weather.js) unless the old
    // rule is switched back on (RISE_ONLY_IN_MOON false, enemies.js)
    // ...or, at any hour, within reach of a living Bonesetter (court.js)
    if (e.reassemble && !e.revived && dtype === "phys" && !holy) {
      const setter = setterNear(g, e);
      if (setter) setBones(g, setter, e);
      if (setter || !RISE_ONLY_IN_MOON || g.moonUp) e.reforms = true;
    }
    // a transmuter's aura makes every nearby death pay better — in fractions,
    // carried over, so a one-coin goblin in the aura pays 1.25 and not 2
    let pay = e.bounty;
    for (const tw of g.towers) {
      if (tw.kind !== "goldworks" || tw.branch !== "b") continue;
      const stB = getStats(tw);
      if (stB.bountyAura && Math.hypot(tw.x - e.x, tw.y - e.y) <= stB.auraRange) {
        pay = Math.max(pay, e.bounty * (1 + stB.bountyAura));
      }
    }
    g.goldCarry = (g.goldCarry || 0) + pay;
    e.bounty = Math.floor(g.goldCarry);
    g.goldCarry -= e.bounty;
    g.gold += e.bounty;
    sfx.play("crunch");
    sfx.play("coin");
    if (g.run) { g.run.kills += 1; g.run.goldEarned += e.bounty; }
    // A crowd pays a coin or two a head; a "+1" over every goblin would bury
    // the road in numbers. Small purses are tallied and shown as one sum
    // every few kills; a fat one (a troll, a warchief) still shows at once.
    const tms = g.time * 1000;
    if (e.bounty >= 5) g.effects.push({ type: "coin", x: e.x, y: e.y - 14, ttl: 700, text: `+${e.bounty}` });
    else if (e.bounty > 0) {
      const t = g.coinTally || (g.coinTally = { sum: 0, n: 0, t0: tms });
      t.sum += e.bounty; t.n += 1;
      if (t.n >= 6 || tms - t.t0 > 450) {
        g.effects.push({ type: "coin", x: e.x, y: e.y - 14, ttl: 700, text: `+${t.sum}` });
        g.coinTally = { sum: 0, n: 0, t0: tms };
      }
    }
    // death animation: flash white, then crumble into pixels — a mixed-party
    // (`mv`: the heading up / down the screen the board last drew it with, render/march.js
    // vertOf; the crumble uses the same front / back / foreshortened view, draw.js)
    // foe crumbles in the look it actually wore. When the road is already
    // littered with crumbling bodies, the rest just flash and puff: a
    // hundred-goblin rout must not cost a hundred thousand pixels a frame.
    let dying = 0;
    for (const fx of g.effects) if (fx.type === "death" && !fx.lite) dying++;
    // (a gryphon crumbles without its knight: he has just dropped to the road;
    // a boar rider's lancer leaps clear half the time, `splitChance`, and the
    // boar crumbles alone — otherwise the pair go down together)
    if (e.splitInto) e.splits = e.splitChance == null || (!e.revived && Math.random() < e.splitChance);
    // (_ox / _oy: where he is DRAWN while his weapon needs room, render/enemies.js ROOM; undefined in the sims)
    if (!ENEMIES[e.type]?.king) g.effects.push({ type: "death", etype: (e.splitInto && e.splits !== false && ENEMIES[e.type]?.deathSkin) || e.sprite || e.type, x: e.x + (e._ox || 0), y: e.y + (e._ox ? e._oy : 0), face: e.face, mv: e.swimming ? 0 : e._mv, ttl: 550, life: 550, revived: !!e.revived, lite: dying >= 16 && !e.boss, ice: e.frozenUntil > g.time * 1000 ? e._ice : undefined });   // (_ice: the frame the ice caught, render/enemies.js; undefined in the sims)
    // where the fallen fell is remembered, never drawn (the bones on the road went
    // 2026-12-26, owner) — a necromancer may call them back (once)
    // — but only while the wave that felled them goes on: when it is cleared
    // they are forgotten (update.js), and a necromancer raises only
    // this wave's dead (owner, 2026-10-01). Never a boss or champion; the
    // oldest give way past CORPSE_CAP; nor a Risen about to pull itself together
    // (`reforms`), or it would get up twice
    if (!e.revived && !e.reforms && !e.boss && !ENEMIES[e.type]?.boss && CORPSE_TYPES.has(e.type)) {
      if (!g.corpses) g.corpses = [];
      g.corpses.push({ type: e.type, sprite: e.sprite, x: e.x, y: e.y, dist: e.dist, lane: e.lane, hp0: e.maxHp, size: e.size, wave: g.wave });
      if (g.corpses.length > CORPSE_CAP) g.corpses.shift();
    }
  }
};


// ---- castle works ----
// The next tier of a work and what it costs, or null when it is complete.
export const nextCastleWork = (g, key) => {
  if (!g || !CASTLE_WORKS[key]) return null;
  return nextWork(g.castle, key, g.castleRanks, !!g.freeplay);
};
// Raise the next tier. The caller has already paid — from the treasury in
// the campaign, from the purse in free play.
export const raiseCastleWork = (g, key) => {
  const next = nextCastleWork(g, key);
  if (!next) return null;
  g.castle = g.castle || emptyWorks();
  const before = workTier(g.castle, key, g.castleRanks)?.hp || 0;
  // an endless rank is the run's own; a tier is the castle's
  if (next.rank) { g.castleRanks = { ...(g.castleRanks || {}), [key]: next.rank }; }
  else g.castle[key] = (g.castle[key] || 0) + 1;
  // a thicker gate is thicker at once
  if ((next.hp || 0) > before) g.lives += next.hp - before;
  const [gx, gy] = PTS[PTS.length - 1];
  g.effects.push({ type: "evolve", x: gx + 10, y: gy, ttl: 900 });
  g.effects.push({ type: "coin", x: gx - 30, y: gy - 30, ttl: 1200, text: `${CASTLE_WORKS[key].name} — ${next.label}` });
  return next;
};
// Free Play: pay from the purse and raise it.
export const buyCastleWork = (g, key) => {
  const next = nextCastleWork(g, key);
  if (!next || g.gold < next.cost) return null;
  g.gold -= next.cost;
  return raiseCastleWork(g, key);
};

// Take a work's last step down again (a refund: lastWork in castle.js says what it was worth).
// A thinner gate is thinner at once, never below one life. Returns the step or null.
export const lowerCastleWork = (g, key) => {
  const last = lastWork(g.castle, key, g.castleRanks);
  if (!last) return null;
  const before = workTier(g.castle, key, g.castleRanks)?.hp || 0;
  if (last.rank) g.castleRanks = { ...(g.castleRanks || {}), [key]: last.rank - 1 };
  else g.castle = { ...g.castle, [key]: g.castle[key] - 1 };
  const after = workTier(g.castle, key, g.castleRanks)?.hp || 0;
  if (after < before) g.lives = Math.max(1, g.lives - (before - after));
  return last;
};
// Every work taken down, step by step (refund all); returns the gold it was all worth.
export const lowerAllWorks = (g) => {
  let sum = 0;
  for (const key of Object.keys(CASTLE_WORKS)) for (let last = lowerCastleWork(g, key); last; last = lowerCastleWork(g, key)) sum += last.cost;
  return sum;
};

// The Masons' barricade (owner, 2026-11-18: "like the militia"): with the guild built and its
// masons rested (g.masonCd 0), a tap on the road sets one row of stake frames across it there
// (castle.js masons: `rows` at most standing, the oldest taken down for a new one; `cooldown` after).
// Never on a bridge's deck, at the cave mouth, or past the Gate Guard's line; not on top of another
// row. Returns true when the row stands. `canPlaceBarricadeAt` answers the same without placing.
const ROW_GAP = 26, ROAD_FROM = 70, BRIDGE_CLEAR = 12;
const barricadeSpot = (g, x, y) => {
  const tier = g?.castle ? workTier(g.castle, "masons", g.castleRanks) : null;
  if (!tier || !PTS.length) return null;
  const near = nearestOnPath(x, y);
  if (!near || near.dist == null || Math.hypot(near.x - x, near.y - y) > PATH_HALF + 14) return null;
  const gy = PTS[PTS.length - 1][1];
  const gd = nearestOnPath(GUARD_X, gy).dist ?? TOTAL_LEN - 16;
  const dist = Math.round(near.dist);
  if (dist < ROAD_FROM || dist > gd - 20) return null;
  if (BRIDGES.some((b) => dist > b.d0 - BRIDGE_CLEAR && dist < b.d1 + BRIDGE_CLEAR)) return null;
  if ((g.barricades || []).some((r) => !r.brokeAt && Math.abs(r.dist - dist) < ROW_GAP)) return null;
  return { tier, dist };
};
export const canPlaceBarricadeAt = (g, x, y) => !!barricadeSpot(g, x, y);
export const placeBarricade = (g, x, y) => {
  if (!g || (g.masonCd || 0) > 0) return false;
  const spot = barricadeSpot(g, x, y);
  if (!spot) return false;
  const { tier, dist } = spot;
  let rows = (g.barricades || []).filter((r) => !r.brokeAt);
  while (rows.length >= (tier.rows || 1)) {
    const old = rows.reduce((a, b) => (a.at <= b.at ? a : b));
    rows = rows.filter((r) => r !== old);
    const [ox, oy] = lanePos(old.dist, 0);
    g.effects.push({ type: "dust", x: ox, y: oy, ttl: 380, r: 18 });
  }
  rows.push({ dist, at: g.time * 1000, segs: [-LANE_OFF, 0, LANE_OFF].map((lane) => ({ lane, hp: tier.spikeHp, maxHp: tier.spikeHp, thorns: tier.thorns, mat: tier.mat || "wood" })) });
  g.barricades = rows.sort((a, b) => a.dist - b.dist);
  g._spikeKey = `${tier.spikeHp}:${tier.mat}:${tier.thorns}`;
  g.masonCd = tier.cooldown;
  g.rowsSet = (g.rowsSet || 0) + 1;
  for (const lane of [-LANE_OFF, 0, LANE_OFF]) { const [bx, by] = lanePos(dist, lane); g.effects.push({ type: "dust", x: bx, y: by, ttl: 420, r: 16 }); }
  sfx.play("place");
  return true;
};

// ---- bands ----
// Call the militia to a spot: a few farmers, for a while, for nothing. What
// the horn raises (how many, how hard, how long, how soon again) is the Levy
// works' tier, if one is built (bands.js militiaStats); none, the plain two.
export const callMilitia = (g, x, y) => {
  if (!g || (g.militiaCd || 0) > 0 || SANDBOX?.militia === false) return false;
  ({ x, y } = onRoad(x, y));   // the militia musters on the road, as the hero does (owner, 2026-11-20)
  if (!g.bands) g.bands = [];
  // the horn answered again: whoever is left of the last call is replaced by fresh men
  for (const old of g.bands) {
    if (old.kind !== "militia" || old.levy) continue;
    for (const m of old.units) if (m.state !== "dead") { releaseEnemy(g, g.enemies.find((e) => e.blockedBy === m.id)); g.effects.push({ type: "poof", x: m.x, y: m.y, ttl: 350 }); }
    old.gone = true;
  }
  g.bands = g.bands.filter((b) => !b.gone);
  const st = militiaStats(g.castle, g.castleRanks);
  const stands = MILITIA_STANDS[st.count];
  const id = nextId();
  const units = [];
  // the archers (the last `bows`) post themselves a little back down the road
  // from the call, in reach of whatever the men in front engage (towers.js bowPosts)
  const nBows = Math.min(st.bows || 0, st.count - 1);
  const posts = nBows ? bowPosts(x, y, nBows) : [];
  const slotAt = (i) => {
    const b = i - (st.count - nBows);
    if (b >= 0) return posts[b];
    const [dx, dy] = stands ? stands[i] : [i ? 12 : -12, 6];
    return [x + dx, y + (stands ? dy : 6)];
  };
  for (let i = 0; i < st.count; i++) {
    const [dx, dy] = stands ? stands[i] : [i ? 12 : -12, 6];
    // the last `bows` of the band are archers (the Levy's upper tiers)
    const bow = i >= st.count - (st.bows || 0);
    const hp = bow ? st.bow.men : st.hp;
    const u = { id: nextId(), hp, maxHp: hp, x: x + dx, y: y + (stands ? dy : 6), face: 1, atkCd: 0, swing: 0, respawn: 0, state: "rally", targetId: null };
    if (bow) { u.bow = true; u.rig = st.bowRig; }
    units.push(u);
  }
  const band = { id, kind: "militia", st, rally: { x, y }, units, life: st.life };
  if (st.rig) band.rig = st.rig;
  if (stands) band.slots = stands.map((_, i) => slotAt(i));
  g.bands.push(band);
  g.militiaCd = st.cooldown;
  g.effects.push({ type: "levelup", x, y, ttl: 500, life: 500 });
  g.effects.push({ type: "dust", x, y: y + 6, ttl: 400 });
  return true;
};

// Put the hero on the field at the level's start.
export const fieldHero = (g, key, level = 1, x, y, talents = {}, xp = 0) => {
  const h = HEROES[key];
  if (!h || !g) return null;
  if (!g.bands) g.bands = [];
  const st = heroStats(key, level, talents);
  ({ x, y } = onRoad(x, y));   // a hero always stands on the road
  const band = {
    id: nextId(), kind: "hero", hero: key, name: h.name, level, xp, talents: { ...(talents || {}) }, st, rally: { x, y }, home: { x, y },
    units: [{ id: nextId(), hp: st.hp, maxHp: st.hp, x, y, face: -1, atkCd: 0, swing: 0, respawn: 0, state: "rally", targetId: null }],
  };
  g.bands.push(band);
  return band;
};
// Several heroes may stand on one level (art/briefs/two-heroes.md). heroBands: every hero on the field, in the
// order they were fielded (a leaving one included, as before). heroBand(g, id): that hero; with no id, the one the
// player is commanding (g.heroPick), else the first, so one-hero code reads as it always did.
export const heroBands = (g) => (g?.bands ? g.bands.filter((b) => b.kind === "hero") : []);
export const heroBand = (g, id = null) => {
  const all = heroBands(g);
  const want = id ?? g?.heroPick;
  return (want != null && all.find((b) => b.id === want)) || all[0] || null;
};
// a kept record's heroes: a list since 2026-12-11, one `hero` before
export const snapHeroes = (s) => (s?.heroes ? s.heroes : s?.hero ? [s.hero] : []);

// Changing heroes: allowed only before the first horn (wave 0, in the build
// phase — towers may already stand). The hero in the field runs to the gate
// and is gone inside; then the new one walks out of it to the same post (the
// engine finishes the job: update.js, the `leaving` hero).
// With several heroes each swaps on his own (g.heroSwap is keyed by the leaving band's id); never into a hero
// already on the field (owner: never the same hero twice).
export const canSwapHero = (g, id = null) => { const b = heroBand(g, id); return !!g && !g.fixedHero && g.wave === 0 && g.phase === "build" && !!b && !b.leaving && !g.heroSwap?.[b.id]; };
export const swapHero = (g, key, talents = {}, id = null) => {
  const b = heroBand(g, id);
  if (!canSwapHero(g, id) || !HEROES[key] || (heroBands(g).some((o) => o.hero === key && !o.leaving) || Object.values(g.heroSwap || {}).some((w) => w.key === key))) return false;
  const [gx, gy] = PTS[PTS.length - 1];
  g.heroSwap = { ...(g.heroSwap || {}), [b.id]: { key, talents: { ...(talents || {}) }, rally: { ...b.rally } } };
  b.leaving = true;
  b.rally = { x: gx, y: gy };
  b.units[0].dash = null;
  return true;
};

// ---- the hero's abilities (bands.js HERO_ABILITIES) ----
// Where an ability stands: locked until the hero reaches its level in this
// battle, cooling down, or ready. Seconds left are rounded up for the menu.
export const heroAbilityState = (b, a) => {
  if (!b) return { state: "none" };
  if (b.level < a.unlock) return { state: "locked", unlock: a.unlock };
  const left = (b.abCd && b.abCd[a.id]) || 0;
  if (left > 0) return { state: "cooling", sec: Math.ceil(left / 1000), frac: left / (b.st.abil[a.id]?.cd || a.cd) };
  if (b.units[0].state === "dead") return { state: "down" };
  return { state: "ready" };
};
// The foe a Heartseeker takes: the BIGGEST near the tap — the most health
// it was born with, then the most left — never a flier the arrow can't reach
// (it can: she shoots anything). Null when nothing stands near.
export const heartseekerMark = (g, x, y, pick) => {
  let best = null;
  for (const e of g.enemies) {
    if (e.dead || isRising(e, g.time * 1000) || Math.hypot(e.x - x, e.y - y) > pick) continue;
    if (!best || e.maxHp > best.maxHp || (e.maxHp === best.maxHp && e.hp > best.hp)) best = e;
  }
  return best;
};
// Fire ability `id` (at the map point x, y when it takes aim). True if it went.
export const fireHeroAbility = (g, id, x, y, heroId = null) => {
  const b = heroBand(g, heroId);
  if (!b) return false;
  const def = heroAbilities(b.hero).find((a) => a.id === id);
  if (!def || heroAbilityState(b, def).state !== "ready") return false;
  const a = b.st.abil[id];
  const u = b.units[0];
  const tms = g.time * 1000;
  // the newer heroes fire their own (engine/heroes/<key>.js)
  const hook = heroHook(b.hero)?.fire;
  const went = hook ? hook(g, b, u, a, id, x, y, tms) : undefined;
  if (went === false) return false;
  if (went === true) { /* fired: the cooldown below */ }
  else if (id === "slam") {
    for (const e of g.enemies) {
      if (e.dead || e.flying || e.swimming || Math.hypot(e.x - u.x, e.y - u.y) > a.r) continue;
      // every blue shield in the ring breaks first (owner, 2026-12-26), so the blow and the stun land
      if (e.guard > 0) { e.guard = 0; e.guardFlash = tms + 300; g.effects.push({ type: "flash", x: e.x, y: e.y - 6, ttl: 300 }); }
      dealDamage(g, e, a.dmg * onIce(e, tms), "phys", false, false, b.id);
      if (!e.dead && !e.immStun) e.stunUntil = Math.max(e.stunUntil || 0, tms + a.stun);
    }
    // effects tick in game time, but this is the player's own button: stretch
    // it by the speed so it plays in the same real time at 1x, 2x and 4x —
    // the wave, then its cracks left lying a moment (rings.js)
    const k = Math.max(1, g.speed || 1);
    g.effects.push({ type: "slam", x: u.x, y: u.y + 4, ttl: 1450 * k, life: 1450 * k, wave: 450 * k, r: a.r });
    g.effects.push({ type: "dust", x: u.x, y: u.y + 6, ttl: 420 * k, r: a.r * 0.8 });
    g.shake = Math.max(g.shake, 5);
    u.slamAt = tms;   // (for the picture only: render/heroes/aldric.js)
    sfx.play("rock");
  } else if (id === "charge") {
    // he rides at the spot, however far it is (owner, 2026-12-26: he used to stop 280 out); the
    // engine carries him there (update.js) and he holds it as his new post
    const { x: tx, y: ty } = onRoad(x, y);   // and lands on the road
    releaseEnemy(g, g.enemies.find((e) => e.blockedBy === u.id));
    u.targetId = null;
    u.dash = { tx, ty, hit: [], speed: Math.max(380, Math.hypot(tx - u.x, ty - u.y) / 1.2) };   // (a long ride is a faster one: 1.2 s at most)
    b.rally = { x: tx, y: ty };
    g.effects.push({ type: "levelup", x: tx, y: ty, ttl: 500, life: 500 });
    sfx.play("horn");
  } else if (id === "volley") {
    // she turns to the spot and looses her flights up into the sky; they
    // come down on it from her side (update.js lands them, draw.js flies
    // them, enemies.js plays her "sky" frames off u.volley)
    if (!g.volleys) g.volleys = [];
    u.face = x >= u.x ? 1 : -1;
    const [hx, hy] = bandArrowFrom(u, true);
    const last = tms + a.lead + (a.beats - 1) * a.gap;
    u.volley = { t0: tms, lead: a.lead, gap: a.gap, beats: a.beats, until: last + 240 };
    g.volleys.push({
      src: b.id, x, y, r: a.r, dmg: a.dmg, beats: a.beats, gap: a.gap, lead: a.lead, flight: a.flight,
      fx: hx, fy: hy - 3, t0: tms, loosed: 0, landed: 0, until: last + a.flight + 500,
    });
  } else if (id === "heart") {
    const mark = heartseekerMark(g, x, y, a.pick);
    if (!mark) return false;                 // nothing there: keep the arrow
    u.face = mark.x >= u.x ? 1 : -1;
    const [hx, hy] = bandArrowFrom(u, true);   // from her bow hand
    // aimed like her ordinary arrows: a straight flight to where the mark will be (aim.js)
    const PH = planShot(mark, tms, bandFeet(u), u.face, "hero", [hx, hy], 720);
    u.aimDeg = PH.deg;
    g.projectiles.push({
      id: nextId(), x: PH.mx, y: PH.my, straight: true, targetId: mark.id, tx: PH.ax, ty: PH.ay, speed: 720, delay: 0,
      dmg: a.dmg, dtype: "phys", pierce: true, splash: 0, burn: 0, burnDur: 0, slow: 0, slowDur: 0,
      kind: "arrow", src: b.id, big: true, mark: a.mark, markDur: a.markDur, poison: 0, poisonDur: 0, poisonCap: 0, chain: 0, chainRange: 0,
    });
    g.effects.push({ type: "reticle", x: mark.x, y: mark.y, ttl: 700, target: mark.id });
    u.heartAt = tms;   // (for the picture only: render/heroes/wren.js)
    sfx.play("bolt");
  } else return false;
  if (!b.abCd) b.abCd = {};
  b.abCd[id] = a.cd;
  return true;
};

