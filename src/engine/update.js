// ============ MAIN UPDATE STEP ============
// Advances the whole simulation by one frame: spawns, aura effects, enemy
// movement & castle leaks, knight combat, tower firing, projectiles, wave
// clears, the build-phase auto-start horn, and effect/shake decay.
// `dt` is the raw (already clamped) seconds since the last frame.

import { RESPAWN_MS, W, H, MX, MXR, BUILD_TIME, CASTLE_HP, BASE_SPEED, PATH_HALF, LANE_OFF, pickLane } from "../data/constants.js";
import { SANDBOX, INFINITE_GOLD } from "../data/sandbox.js";
import { addTowerXp, DUTY_XP, WAGE_SHARE } from "../data/towerxp.js";
import { workTier, worksBonusHp, bowmenSpots, ballistaSpots, BOW_X, guardSpots, GUARD_X, wizardSpots } from "../data/castle.js";
import { cityOf } from "../data/city.js";
import { MILITIA, heroStats, heroXpFor, HERO_MAX_LEVEL, heroAbilities, HERO_RETINUE, retinueAt, KNIGHT_REGEN, KNIGHT_REST_REGEN, HURT_REST_MS } from "../data/bands.js";
import { RIVER_ROUTE, riverRouteAt, seaRoute, seaDepthAt, underBridge, routeSpans, clearOfSpans, stationQ, patrolOf } from "../data/terrain.js";
import { ENEMIES, RAISE_MOST } from "../data/enemies.js";
import { victoryWave, waveBonus } from "../data/waves.js";
import { PTS, posAt, angleAt, lanePos, foePos, airStart, nearestOnPath, TOTAL_LEN } from "./path.js";
import { nextId } from "./ids.js";
import { getStats, syncUnits, unitSlots, pickTarget, isPrey, pickPrey, orderFilter, archerLayout, isRising, coverMuster, knowHalls, COVER_CHASE, powderCrew, lowShield, coverClass } from "./towers.js";
import { dealDamage, releaseEnemy, startWave, pondAt, fieldHero } from "./actions.js";
import { sfx } from "../audio/sfx.js";
import { heroHook, HERO_HOOKS } from "./heroes/index.js";
import { isBuilt, fights, shocked } from "./build.js";
import { layBands, bandSoldiers } from "./bandplay.js";
// zone IV: landings, the frost shroud (fights = built and not frozen), weather
import { rimeTick, seaborne } from "./rime.js";
import { lieutTick } from "./lieutenants.js";
import { kingTick, hornCall, hornDaze, kingFalling } from "./goblinking.js";
import { courtTick, cowed } from "./court.js";
import { bombardTick } from "./bombard.js";
import { registerSeaTools, seaHold } from "./serpent.js";
import { tickWeather, WX, canSee, floodFoe, floodUnit } from "./weather.js";
import { leadPoint, easeAim } from "./aim.js";
import { quantAim, aimDeg } from "./aim.js";
import { within } from "./near.js";
import { slowFoe, settleSlow, canFreeze, freezeFoe, onIce, iced, aloft, armPace } from "./slow.js";
import { facing, musketFacing, planShot, bowFeet, bowKey, wallFeet, wallKey, bandFeet, foeFeet, musketFeet, bandKey, foeKey, arrowFrom, wallArrowFrom, staffFrom, muzzleFrom, shellFrom, flaskFrom, bandArrowFrom, bandOrbFrom, foeShotFrom, falconCount, falconKind, wheelAt, gloveBirdAt, skiffShotFrom, skiffFeet, MUSKET_LIFE, syncBirds, courtWizardTip, ballistaNose } from "./muzzles.js";

// ---- the Falconry's stoops ------------------------------------------------------
// A cast bird reaches its prey STOOP_HIT ms later (following it down) and is
// back on the wheel by STOOP_LIFE; a Storm Falcon's ricochet leg strikes
// RICOCHET_HIT into its RICOCHET_LIFE. birds.js draws the flight to match.
const STOOP_HIT = 230, STOOP_LIFE = 780, RICOCHET_HIT = 190, RICOCHET_LIFE = 420;
// The talons land: damage, the mark, the stun, and a Storm Falcon's
// ricochet into the next victim (itself a strike). A prey that fell before
// the talons arrived gives the blow to whoever stands where it was.
const resolveStrikes = (g, tms) => {
  if (!g.strikes || !g.strikes.length) return;
  const fresh = [];
  for (const s of g.strikes) {
    let v = g.enemies.find((e) => e.id === s.id && !e.dead) || null;
    if (tms < s.at) {
      if (v) { s.fx.x2 = v.x; s.fx.y2 = v.y - 6; }
      fresh.push(s);
      continue;
    }
    if (!v) {
      let bd = 24;
      for (const e of g.enemies) {
        if (e.dead || isRising(e, tms)) continue;
        const d = Math.hypot(e.x - s.fx.x2, e.y - 6 - s.fx.y2);
        if (d < bd) { bd = d; v = e; }
      }
    }
    if (!v) continue;
    dealDamage(g, v, s.dmg * (v.flying ? s.air : 1), "phys", false, false, s.src);
    if (!v.dead) {
      // (a mark that has run out is forgotten; one still running keeps the larger of each, and is never cut short)
      const live = v.markUntil > tms;
      v.markAmp = Math.max(live ? v.markAmp : 0, s.mark);
      v.markShredAmt = Math.max(live ? v.markShredAmt : 0, s.markShred);
      v.markUntil = Math.max(v.markUntil, tms + s.markDur);
      if (s.diveStun && Math.random() < s.diveStun) v.stunUntil = Math.max(v.stunUntil || 0, tms + s.diveStunDur);   // (never cutting a longer stun short, here as everywhere)
    }
    if (s.chain) {
      let nxt = null, nd = Infinity;
      for (const e of g.enemies) {
        if (e.dead || e === v || s.others.includes(e.id) || isRising(e, tms)) continue;
        const dd = Math.hypot(e.x - v.x, e.y - v.y);
        if (dd <= s.chain && dd < nd) { nd = dd; nxt = e; }
      }
      if (nxt) {
        const fx = { type: "talon", x1: v.x, y1: v.y - 6, x2: nxt.x, y2: nxt.y - 6, ttl: RICOCHET_LIFE, life: RICOCHET_LIFE, hit: RICOCHET_HIT, kind: s.kind };
        g.effects.push(fx);
        fresh.push({ ...s, at: tms + RICOCHET_HIT, id: nxt.id, fx, dmg: s.dmg * 0.5, markShred: 0, diveStun: 0, chain: 0, others: [] });
      }
    }
  }
  g.strikes = fresh;
};

// ---- the Falconry's birds, each its own hunter (owner, 2026-11-09) -------------
// A bird a level (falconCount: 1 / 2 / 3). Each keeps its own clock, its own
// standing order (`b.aim`, null = the hall's `t.aim`; the tray's targets list
// gains an All / 1 / 2 / 3 row as the River Watch's skiffs do) and its own
// PREY: the foe it last struck (and so marked) it goes back to, anywhere on
// the board, until that foe is dead. A NEW prey is only ever taken within
// the hall's range (owner, 2026-11-09). A bird
// passes over a foe a sister already hunts while it has another choice.
// The flock strikes as often as the old hall did: each bird's clock is the
// hall's `rate` x birds / `shots` (Talon Rain's three strikes a cast are its
// birds' three clocks). A far stoop takes longer (up to 3x) to land.
const FAR_STOOP = 3;
const falconPick = (g, t, st, bird, birds, tms) => {
  const mode = bird.aim || t.aim || "first";
  let best = null, bestScore = -Infinity;
  for (const e of g.enemies) {
    if (e.dead || e.submerged || isRising(e, tms)) continue;
    // a FIRST strike only within the hall's circle (owner, 2026-11-09: marks
    // anywhere let the birds reach the whole board); the chase after it is
    // the bird's own prey (flyFalcons), which it follows anywhere
    if (Math.hypot(e.x - t.x, e.y - t.y) > st.range || !canSee(t, e, st.range)) continue;
    let score = mode === "last" ? -e.dist : mode === "strong" ? e.hp : mode === "weak" ? -e.hp : e.dist;
    if (e.flying) score += 1e9;                                   // a falconer's bird takes the sky first
    if (birds.some((o) => o !== bird && o.preyId === e.id)) score -= 1e11;   // a sister's prey: only if nothing else
    if (e.neutral && !e.menacing) score -= 1e13;
    if (score > bestScore) { bestScore = score; best = e; }
  }
  return best;
};
const flyFalcons = (g, t, st, sdt, tms) => {
  const n = falconCount(t, st);
  const every = (st.rate * n) / (st.shots || 1);
  syncBirds(t, st, every);
  t.castRate = every;   // (the falconer's cast pose times itself to bird 0: halls/falconry.js)
  const away = (t.falconsAway || []).filter((a) => a.back > g.time);
  let cast = false;
  t.birds.forEach((bird, b) => {
    bird.cd -= sdt * 1000;
    if (bird.preyId != null && !g.enemies.some((e) => e.id === bird.preyId && !e.dead)) bird.preyId = null;
    if (bird.cd > 0 || away.some((a) => a.b === b)) return;
    const prey = bird.preyId != null ? g.enemies.find((e) => e.id === bird.preyId) : null;
    const v = prey && !prey.submerged ? prey : falconPick(g, t, st, bird, t.birds, tms);
    if (!v) return;
    bird.cd = every;
    bird.preyId = v.id;
    const [sx, sy] = b === 0 ? gloveBirdAt(t, "cast") : wheelAt(t, b, n, g.time);
    const far = Math.min(FAR_STOOP, Math.max(1, Math.hypot(v.x - sx, v.y - sy) / Math.max(60, st.range)));
    const hit = STOOP_HIT * far, life = STOOP_LIFE * far, back = g.time + life / 1000;
    const fx = { type: "talon", x1: sx, y1: sy, x2: v.x, y2: v.y - 6, ttl: life, life, hit, kind: falconKind(t, b), home: wheelAt(t, b, n, back) };
    g.effects.push(fx);
    away.push({ b, back });
    (g.strikes || (g.strikes = [])).push({ at: tms + hit, id: v.id, others: [v.id], fx, src: t.id, dmg: st.dmg, air: st.airMult, mark: st.mark, markDur: st.markDur, markShred: st.markShred || 0, diveStun: st.diveStun || 0, diveStunDur: st.diveStunDur || 0, chain: st.chain ? st.chainRange : 0, kind: fx.kind });
    if (b === 0) { t.cd = every; t.anim = 1; t.lastAim = Math.atan2(v.y - t.y, v.x - t.x); }
    cast = true;
  });
  if (t.birds[0]) t.cd = Math.max(0, t.birds[0].cd);
  t.falconsAway = away;
  if (cast) sfx.play("falcon");
};

// ---- the Skyknight's war-eagle -------------------------------------------------
// With the sky clear she strafes the road: a pass is PASS_MS long, a dive
// from HIGH over the prey out to one side (REACH back along her line) to the
// strike point LOW over it and LANCE short of it, where the rider's lance
// goes through at STRIKE_MS (rigs-eagle.js: fight 1's lance point is 20.5
// out and 16.8 down from her position, so it meets the prey's body there), then the climb out the far side; a wheel there
// until her next pass (st.groundRate from the last) brings her back the
// other way. draw.js plays her fight frames off eg.passAt and eg.blowAt.
export const PASS_MS = 720, STRIKE_MS = 300;
const REACH = 58, LANCE = 20, HIGH = 40, LOW = 20;
// where a pass puts her `ms` into it, over an anchor (ax, ay), going `dir`:
// the dive steepest at its top and flat at the bottom, the climb the mirror
export const passPoint = (ax, ay, dir, ms) => {
  if (ms <= STRIKE_MS) {
    const p = Math.max(0, ms) / STRIKE_MS;
    return [ax + dir * (-REACH + (REACH - LANCE) * p), ay - HIGH + (HIGH - LOW) * Math.sin(p * Math.PI / 2)];
  }
  const q = Math.min(1, (ms - STRIKE_MS) / (PASS_MS - STRIKE_MS));
  return [ax + dir * (-LANCE + (REACH + LANCE) * q), ay - LOW - (HIGH - LOW) * (1 - Math.cos(q * Math.PI / 2))];
};
// the foremost foe on foot in the tower's reach, or the one she's after
const groundPrey = (g, t, eg, st, tms) => {
  let prey = eg.gTargetId ? g.enemies.find((e) => e.id === eg.gTargetId && !e.dead && !e.flying && !e.swimming) : null;
  if (prey && Math.hypot(prey.x - t.x, prey.y - t.y) > st.range + 20) prey = null;
  if (!prey) {
    let bd = -1;
    for (const e of g.enemies) {
      if (e.dead || e.flying || e.swimming || e.dist <= bd || isRising(e, tms)) continue;
      if (Math.hypot(e.x - t.x, e.y - t.y) > st.range) continue;
      bd = e.dist; prey = e;
    }
    eg.gTargetId = prey ? prey.id : null;
  }
  return prey;
};
// Returns false when there is nothing on the road to strafe (she wheels home).
// Nothing on foot can reach her up there; the first flier in reach calls her
// back to the duel above (the caller drops the pass).
const strafe = (g, t, eg, st, tms, sdt) => {
  const prey = groundPrey(g, t, eg, st, tms);
  eg.atkCd -= sdt * 1000;
  if (eg.passAt != null) {
    const ms = tms - eg.passAt;
    // the pass rides over its prey as the prey walks; a prey that dies
    // leaves the pass flying on over where it fell
    const it = g.enemies.find((e) => e.id === eg.passPrey && !e.dead);
    if (it) { eg.passX = it.x; eg.passY = it.y; }
    const [px, py] = passPoint(eg.passX, eg.passY, eg.passDir, ms);
    const dx = px - eg.x, dy = py - eg.y, d = Math.hypot(dx, dy), v = 420 * sdt;
    if (d > 0.01) { eg.x += (dx / d) * Math.min(v, d); eg.y += (dy / d) * Math.min(v, d); }
    if (!eg.struck && ms >= STRIKE_MS) {
      // the lance goes through whoever is under it at the bottom of the dive
      eg.struck = true;
      const lx = eg.x + eg.passDir * 20.5, ly = eg.y + 16.8;
      let v2 = it && Math.hypot(it.x - lx, it.y - ly) < 30 ? it : null;
      if (!v2) {
        let bd = 20;
        for (const e of g.enemies) {
          if (e.dead || e.flying || e.swimming || isRising(e, tms)) continue;
          const dd = Math.hypot(e.x - lx, e.y - ly);
          if (dd < bd) { bd = dd; v2 = e; }
        }
      }
      if (v2) {
        dealDamage(g, v2, st.groundDmg, "phys", false, false, t.id);
        g.effects.push({ type: "spark", x: v2.x, y: v2.y - 8, ttl: 220, gold: true });
        sfx.play("falcon");
        if (v2.dead && v2.id === eg.gTargetId) eg.gTargetId = null;
      }
    }
    if (ms < PASS_MS) return true;
    eg.passAt = null;
  }
  if (!prey) return false;
  // out to the side she's on, up at the height a pass starts from; the next
  // pass as soon as she is there and the last one's beat is spent
  const dir = eg.x <= prey.x ? 1 : -1;
  const [sx, sy] = passPoint(prey.x, prey.y, dir, 0);
  const wy = sy + Math.sin(tms / 260 + t.id) * 2.5;
  const dx = sx - eg.x, dy = wy - eg.y, d = Math.hypot(dx, dy), v = 170 * sdt;
  if (d > 0.01) { eg.x += (dx / d) * Math.min(v, d); eg.y += (dy / d) * Math.min(v, d); }
  // turning back for the next pass: face the prey across the gap
  if (d < 20) eg.vx = dir;
  if (d < 12 && eg.atkCd <= 0) {
    eg.atkCd = st.groundRate;
    eg.passAt = tms; eg.passDir = dir; eg.passPrey = prey.id; eg.passX = prey.x; eg.passY = prey.y; eg.struck = false;
  }
  return true;
};
// Every gryphon knight in reach of her turns on her: hovering at her side
// (movement eases it there off its lane, e.airOx/airOy) and striking on its
// own clock. The one she holds fights back the same way. Returns true if
// they bring her down. Where one hangs: its anchor AIR_SIDE out to her side
// and AIR_DROP below hers, so its lance point (rigs-ironmounts.js fight 2, 31
// out and 29 up) lands on her rider; more on the same side stack above and
// below it (AIR_STACK). enemies.js stands a gryphon's feet ~4.5 under e.y,
// draw.js her anchor 10 under eg.y.
const AIR_SIDE = 30, AIR_DROP = 9, AIR_PULL = 46;
const AIR_STACK = [[0, 0], [4, -16], [4, 16], [8, -30], [8, 30]];
const gangOnEagle = (g, eg, tms, sdt) => {
  const ey = eg.y + 12;                       // her body, on the foes' footing
  const onSide = { 1: 0, "-1": 0 };
  for (const e of g.enemies) {
    if (e.dead || !e.airAtk || e.airFight) continue;
    if (e.stunUntil > tms && !e.immStun) continue;
    const lx = e.x - e.airOx, ly = e.y - e.airOy;
    if (Math.hypot(e.x - eg.x, e.y - ey) > e.airReach) continue;
    const fresh = tms - (e.airFightAt || -1e9) > 400;
    // it keeps the side of her it came in on
    if (fresh || !e.airSide) e.airSide = lx >= eg.x ? 1 : -1;
    e.airFight = eg.id;
    // the one in her talons stays put (she sits on it); the rest take a
    // slot at her side, at most AIR_PULL off their lanes
    if (e.blockedBy === eg.id) { e.airTx = 0; e.airTy = 0; e.face = eg.x >= e.x ? 1 : -1; }
    else {
      const [sx, sy] = AIR_STACK[Math.min(AIR_STACK.length - 1, onSide[e.airSide]++)];
      let ox = eg.x + e.airSide * (AIR_SIDE + sx) - lx, oy = eg.y + 10 + AIR_DROP + sy - 4.5 - ly;
      const ol = Math.hypot(ox, oy);
      if (ol > AIR_PULL) { ox *= AIR_PULL / ol; oy *= AIR_PULL / ol; }
      e.airTx = ox; e.airTy = oy;
      e.face = -e.airSide;
    }
    // a fresh attacker winds up before its first blow
    if (fresh && e.meleeCd <= 0) e.meleeCd = e.atkRate * 0.45;
    e.airFightAt = tms;
    e.meleeCd -= sdt * 1000 * armPace(e);
    if (e.meleeCd <= 0) {
      e.meleeCd = e.atkRate;
      e.atkAnim = 200;
      eg.hp -= e.airAtk;
      g.effects.push({ type: "hit", x: eg.x, y: eg.y + 2, ttl: 200 });
      sfx.play("hit");
      if (eg.hp <= 0) return true;
    }
  }
  return false;
};
// she falls: whatever she held goes free, and the roost raises another
const eagleFalls = (g, eg, st) => {
  releaseEnemy(g, g.enemies.find((x) => x.blockedBy === eg.id));
  eg.targetId = null; eg.passAt = null;
  eg.respawn = st.eagleRespawn;
  g.effects.push({ type: "poof", x: eg.x, y: eg.y, ttl: 450 });
  sfx.play("falcon");
};
// the field's width without the castle's wider border: logs roll off it here
const FIELD_W = W - MXR + MX;

// A pond's rowing ring for a River Watch moored in it: an ellipse inside
// the shore, with the same { total, at(q) } shape as the river's route.
const POND_ROUTES = new WeakMap();
const pondRoute = (p) => {
  let rt = POND_ROUTES.get(p);
  if (rt) return rt;
  const rx = Math.max(8, p.w / 2 - 12), ry = Math.max(6, p.h / 2 - 9);
  const total = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  rt = { total, ring: true, at: (q) => { const a = (q / total) * Math.PI * 2; return [p.x + Math.cos(a) * rx, p.y + Math.sin(a) * ry]; } };
  POND_ROUTES.set(p, rt);
  return rt;
};

// A River Watch's water and boats. Moored in a pond or mere, its skiffs row a
// ring round the open water; moored off a coast they patrol the shore;
// otherwise they work the river it is moored in. The boats take the water as
// soon as the hall is built (in the build phase too, so a player who taps a
// new watch sees its skiffs and their reach at once), each at her station
// clear of the bridges. Returns the route, or null (no water, no watch).
const launchSkiffs = (g, t, st) => {
  if (t._pond === undefined) t._pond = pondAt(t.x, t.y) || null;
  if (t._sea === undefined) t._sea = !t._pond && seaDepthAt(t.x, t.y) > 0;
  // a river or the coast is rowed only PATROL_LEN of it (terrain.js patrolOf)
  if (!t._pond && !t._sea && t._river === undefined) t._river = patrolOf(riverRouteAt(t.x, t.y), t.x, t.y);
  if (t._sea && t._seaRt === undefined) t._seaRt = patrolOf(seaRoute(), t.x, t.y);
  const rt = t._pond ? pondRoute(t._pond) : t._sea ? t._seaRt : t._river;
  if (!rt) return null;
  const n = st.count || 1;
  if (!t.units) t.units = [];
  while (t.units.length < n) {
    const sd = stationQ(rt, t.units.length, n);
    const [x, y] = rt.at(sd);
    t.units.push({ id: nextId(), hp: st.hp, maxHp: st.hp, sd, x, y, face: 1, atkCd: 0, swing: 0, respawn: 0, state: "rally", targetId: null });
  }
  if (t.units.length > n) t.units.length = n;
  if (t.menAim) { t.units.forEach((u, i) => { u.aim = t.menAim[i] ?? null; }); t.menAim = null; }   // (their orders from before a retry or a resume: actions.js menOf)
  return rt;
};

// road points every 7px, for the trapsmith's bench (rebuilt when the road changes)
let ROAD7 = null;

// A rolling log loses weight to every foe it crushes (update.js, logs).
// a log's blow falls 10% a body it rolls over, never under LOG_FLOOR of its
// weight (0.4 until 2026-11-10); each body also costs it `logDrag` of its
// momentum (towers.js), and at LOG_STALL it stops and breaks apart (owner,
// 2026-11-10: "Log roller is so op" against the Hollow's floods)
// how fast a blast effect plays: 0.6 = it lasts 1/0.6 as long (see the effects tick)
const BLAST_PACE = { boom: 0.6, fireboom: 0.6, keg: 0.6, arcane: 0.6, frost: 0.6, dust: 0.6 };
// ...and its damage lands as the ring's front reaches each foe (owner, same day):
// the front runs 0.3 -> 1 of the blast's reach over the first 0.72 of the effect's
// life, eased out (ringflash.js RING), so a foe dd from the centre is struck this
// many ms after the blow; a foe inside the first 0.3 at once. The victims are picked
// at the blast (as before); one that dies or is gone meanwhile is skipped.
const blastDelay = (dd, r, life) => {
  const f = r > 0 ? dd / r : 0;
  if (f <= 0.3) return 0;
  const q = Math.min(1, (f - 0.3) / 0.7);
  return 0.72 * (1 - Math.sqrt(1 - q)) * life / 0.6;
};
const queueHit = (g, delay, e, fn) => {
  if (delay < 1) { fn(e); return; }
  (g.blastHits ||= []).push({ at: g.time * 1000 + delay, e, fn });
};
const runBlastHits = (g) => {
  if (!g.blastHits?.length) return;
  const now = g.time * 1000;
  const due = g.blastHits.filter((h) => h.at <= now);
  if (!due.length) return;
  g.blastHits = g.blastHits.filter((h) => h.at > now);
  for (const h of due) if (!h.e.dead && g.enemies.includes(h.e)) h.fn(h.e);
};
// Permafrost Heart (owner, 2026-12-30): a foe killed while frozen bursts, and its ice strikes every foe within `r` for a
// `share` of ITS health, a physical blow each (a shield swallows it) as the pieces reach them. One that dies of it while
// frozen bursts in turn, so a frozen column can go up like a string of glass; each burst is a share of a smaller body.
const SHATTER_MS = 640, SHATTER_FLY = 160;
const shatterFoe = (g, e) => {
  const s = e.shatters, dmg = e.maxHp * s.share;
  g.effects.push({ type: "iceshatter", x: e.x, y: e.y, ttl: SHATTER_MS, life: SHATTER_MS, r: s.r, size: e.size });
  g.shattered = (g.shattered || 0) + 1;
  sfx.play("shatter");
  for (const o of g.enemies) {
    if (o.dead || o === e || o.neutral || isRising(o, g.time * 1000)) continue;
    const d = Math.hypot(o.x - e.x, o.y - e.y);
    if (d <= s.r) queueHit(g, 60 + SHATTER_FLY * d / s.r, o, (v) => dealDamage(g, v, soak(v, dmg), "phys", false, false, s.src));
  }
};
// the Plague Ghast's burst (owner, 2026-11-21): swell, split, the rot flies out; a soldier is
// scalded when it reaches him (his distance over the reach of GHAST_FLY). rings.js "plagueburst"
// reads the same numbers off the effect.
const GHAST_SWELL = 220, GHAST_FLY = 300, GHAST_LIFE = 900;
const runGhastHits = (g) => {
  if (!g.ghastHits?.length) return;
  const now = g.time * 1000, keep = [];
  for (const h of g.ghastHits) {
    if (h.at > now) { keep.push(h); continue; }
    if (h.sound) { sfx.play("plague"); h.sound = false; }
    h.done ||= new Set();
    let left = false;
    for (const t of unitHosts(g)) for (const u of t.units) {
      if (u.state === "dead" || h.done.has(u)) continue;
      const d = Math.hypot(u.x - h.x, u.y - h.y);
      if (d > h.r) continue;
      if (now < h.at + GHAST_FLY * (d / h.r)) { left = true; continue; }
      h.done.add(u);
      if (u.shield) {
        u.shield = false; u.shieldCd = 6500;
        g.effects.push({ type: "flash", x: u.x, y: u.y - 6, ttl: 300 });
      } else {
        u.hp -= h.dmg;
        g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 220 });
      }
      if (u.hp <= 0) killUnit(g, t, u);
    }
    if (left && now < h.at + GHAST_FLY) keep.push(h);
  }
  g.ghastHits = keep;
};
const LOG_FALLOFF = 0.9, LOG_FLOOR = 0.2, LOG_STALL = 0.25;
// how far out a siege ram stops a log, x its size (the ram is ~100 x 60 board px)
const LOG_RAM_REACH = 0.9;
// the Powder Keg Run's log goes up where it stops, or as it leaves the field
const logBlast = (g, lg, bx, by) => {
  g.effects.push({ type: "boom", x: bx, y: by, ttl: 420, r: lg.blast });
  g.shake = Math.max(g.shake, 6);
  sfx.play("boom");
  for (const e of g.enemies) {
    const dd = Math.hypot(e.x - bx, e.y - by);
    if (e.dead || dd > lg.blast) continue;
    queueHit(g, blastDelay(dd, lg.blast, 420), e, (v) => dealDamage(g, v, soak(v, lg.blastDmg), "phys", false, false, lg.src));
  }
};

// Where a Powder Keg Run's keg should go up (owner, 2026-11-20): just before it
// leaves the road for the LAST time on its way off the board, so the blast lands
// on the marching lanes, not in the grass at the edge. A bearing that crosses
// two stretches of road rolls on over the first; only the last stretch counts.
// Walks the straight bearing from (x, y) to the board's edge: the last point
// within the outer lanes (LANE_OFF) of the final stretch, else its last point
// on the road at all. Null when the bearing never meets the road on the board
// (then it goes up at the edge, as before).
const kegFuse = (x, y, a) => {
  const cx = Math.cos(a), cy = Math.sin(a);
  let lastRoad = null, lastLane = null, onNow = false;
  for (let s = 0; s < 2000; s += 2) {
    const px = x + cx * s, py = y + cy * s;
    if (px < 0 || px > FIELD_W || py < 0 || py > H) { if (s > 0) break; else continue; }
    const d = nearestOnPath(px, py).d;
    const on = d <= PATH_HALF;
    if (on && !onNow) lastLane = null;   // a new stretch of road: only the last one counts
    onNow = on;
    if (on) lastRoad = s;
    if (d <= LANE_OFF) lastLane = s;
  }
  return lastLane ?? lastRoad;
};

// How many bodies one blast can take (a tower may carry its own splashCap).
const SPLASH_CAP = 16;

// ---- the Powder Works' charge and its shrapnel ----
// A charge comes down ON its mark: a tight blast that hurts that foe alone,
// and then the iron flies — `frags` shards spread evenly round the circle
// (a fresh turn each burst, a little jitter in heading, reach and pace, so
// the burst breaks up rather than flying as a ring), each flying `fragReach` along
// the ground and striking the FIRST foe in its path (never the mark), a
// physical blow of `fragDmg`: a raised shield swallows a shard whole like any
// other blow. First-in-path piles the shards onto the nearest ring of bodies,
// so a burst strips whole shields off the few nearest the mark rather than a
// pip off everyone in a circle (as the old splash did): on a clump of 16
// levies (48 pips) a Grand Battery burst lands ~25 of its 32 shards and takes
// ~11 pips. Shards run the musket ball's own path-hitting code (hitIds /
// hitsLeft, pierceStrike below).
// The burst lies on the ground: its reach is squashed north-south by FRAG_SQ
// to read as a ring seen at 3/4, like the blasts (render/fx.js RY).
const FRAG_SQ = 0.8, FRAG_SPEED = 260;
const inBurst = (o, x, y, r) => {
  const dx = o.x - x, dy = (o.y - y) / FRAG_SQ;
  return dx * dx + dy * dy <= r * r;
};
// a charge's riders on a foe it (or one of its shards) struck: the Bombard
// Yard's crack (brittle, as Permafrost's), and fire
const powderRiders = (e, p, tms, burn) => {
  if (e.dead) return;
  if (burn && p.burn) {
    if (!(e.burnUntil > tms) || e.burnDps <= p.burn) { e.burnDps = p.burn; e.burnSrc = p.src; }
    e.burnUntil = Math.max(e.burnUntil || 0, tms + p.burnDur);
    if (p.burnSpreads) e.burnSpread = true;
  }
  if (p.crack) {
    e.brittleAmp = Math.max(e.brittleUntil > tms ? e.brittleAmp : 0, p.crack);
    e.brittleUntil = Math.max(e.brittleUntil, tms + p.crackDur);
  }
};
const burstCharge = (g, p, target, tms) => {
  // the mark fell before the charge came down: whoever stands on the spot
  // takes it (nobody there, and only the shrapnel does any work)
  // (the Flak Crew's air burst, p.air: its mark is a flier, and its shards strike only fliers)
  let mark = target && !!target.flying === !!p.air ? target : null;
  if (!mark) {
    let nd = Infinity;
    for (const e of g.enemies) {
      if (e.dead || !!e.flying !== !!p.air || isRising(e, tms)) continue;
      const dd = Math.hypot(e.x - p.tx, e.y - p.ty);
      if (dd <= (e.size || 14) * 0.6 + 4 && dd < nd) { nd = dd; mark = e; }
    }
  }
  if (p.dud) {
    // damp powder: it lands, hisses and goes out — no blast, no shards
    g.effects.push({ type: "wxfizzle", x: p.tx, y: p.ty, ttl: 700, life: 700 });
    sfx.play("fizzle");
    g.duds = (g.duds || 0) + 1;
    return;
  }
  sfx.play("boom");
  // an air burst is the Flak Crew's star shell (render/flakburst.js), drawn at the flier's body (a flier
  // hovers ~7 over its point, its body ~3 above that); a ground burst is the charge's blast and its scorch
  if (p.air) g.effects.push({ type: "flakburst", x: p.tx, y: p.ty - 10, r: p.fragReach, ttl: 640, life: 640 });
  else {
    g.effects.push({ type: "keg", x: p.tx, y: p.ty, ttl: 320, r: 14 });
    g.effects.push({ type: "scorch", x: p.tx, y: p.ty, ttl: 2000, life: 2000, r: 9, seed: Math.random() * 6 });
  }
  if (mark) {
    dealDamage(g, mark, p.dmg, "phys", false, false, p.src);
    powderRiders(mark, p, tms, true);
  }
  const n = p.frags | 0;
  if (n <= 0) return;
  const turn = Math.random() * Math.PI * 2, step = (Math.PI * 2) / n;
  const hot = p.fragBurn;
  for (let i = 0; i < n; i++) {
    const a = turn + i * step + (Math.random() - 0.5) * step * 0.5;
    const reach = p.fragReach * (0.9 + Math.random() * 0.2);
    const ex = Math.cos(a), ey = Math.sin(a) * FRAG_SQ;
    g.projectiles.push({
      id: nextId(), x: p.tx, y: p.ty, sx: p.tx, sy: p.ty, targetId: null, tx: p.tx + ex * reach, ty: p.ty + ey * reach,
      total: Math.hypot(ex, ey) * reach, angle: Math.atan2(ey, ex),
      speed: FRAG_SPEED * (0.75 + Math.random() * 0.5), delay: 0, dmg: p.fragDmg, dtype: "phys", pierce: false, splash: 0,
      burn: hot ? p.burn : 0, burnDur: hot ? p.burnDur : 0, burnSpreads: hot && p.burnSpreads, hot,
      crack: p.crack || 0, crackDur: p.crackDur || 0, slow: 0, slowDur: 0,
      kind: "frag", src: p.src, hitsLeft: 1, hitIds: mark ? [mark.id] : [], ground: !p.air, air: !!p.air, v: i & 3,
    });
  }
};
// the first foe a shard's step [p, p + step along its heading] passes through
// (a shard is small and quick: a fast game would step it clean over a
// goblin, so it sweeps the whole step rather than testing where it stands).
// Only what lies AHEAD of it, and a body a little narrower than a musket
// ball's mark, so a burst in a packed crowd spreads over it instead of
// emptying into whoever stands against the mark.
const fragVictim = (g, p, step) => {
  const ux = Math.cos(p.angle), uy = Math.sin(p.angle);
  let best = null, bestAlong = Infinity;
  for (const e of g.enemies) {
    if (e.dead || p.hitIds.includes(e.id) || isRising(e, g.time * 1000)) continue;
    if (p.air ? !e.flying : e.flying && !lowShield(e)) continue;   // (an air burst's shards strike only fliers)
    const r = (e.size || 14) * 0.5 + 2;
    const ex = e.x - p.x, ey = e.y - p.y;
    const along = ex * ux + ey * uy;
    if (along < 0 || along > step + r || along >= bestAlong) continue;
    if (Math.abs(ex * uy - ey * ux) > r) continue;
    best = e; bestAlong = along;
  }
  return best;
};

// a spike, a musket ball or a shard striking one body on its way through
const pierceStrike = (g, p, e, tms) => {
  dealDamage(g, e, p.kind === "frag" ? soak(e, p.dmg) : p.dmg, p.dtype, false, false, p.src);
  p.hitIds.push(e.id);
  if (!e.dead && p.slow) slowFoe(e, p.slow, tms + p.slowDur, tms);
  // Dragon's Breath's hot shot (and its hot shards) set what they pass through alight
  if (!e.dead && p.burn) {
    if (!(e.burnUntil > tms) || e.burnDps <= p.burn) e.burnSrc = p.src;
    e.burnDps = Math.max(e.burnUntil > tms ? e.burnDps : 0, p.burn);
    e.burnUntil = Math.max(e.burnUntil, tms + p.burnDur);
    if (p.burnSpreads) e.burnSpread = true;
  }
  // the Bombard Yard's shards crack what they strike, for the musket to pick
  if (!e.dead && p.crack) powderRiders(e, p, tms, false);
  if (--p.hitsLeft <= 0) p.done = true;
};

// Build a fresh enemy instance of `type` with wave HP multiplier `mult`.
// Used by the spawn queue and by necromancers raising the dead.
// Dragonbreath: no shots, a held gout of flame. The mage swings it toward
// the foe his standing order picks (a turning speed, so a sweep across the
// road takes a moment) and it scorches everything inside the cone — range
// and half-angle `cone` — every tick, `dmg` per second, the nearest
// SPLASH_CAP bodies and no more. t.breath is what the renderer reads:
// on (0..1, eased so the jet grows and gutters), ang (ground-plane
// radians from the tower's foot), len (its reach).
const BREATH_TURN = 4.2;   // radians a second
const breathe = (g, t, sdt, tms) => {
  const st = getStats(t);
  const b = t.breath || (t.breath = { on: 0, ang: t.lastAim || 0, len: st.range });
  b.len = st.range;
  const tgt = pickTarget(g, t, st);
  if (tgt) {
    const want = Math.atan2(tgt.y - t.y, tgt.x - t.x);
    let d = want - b.ang;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const step = BREATH_TURN * sdt;
    b.ang += Math.abs(d) <= step || b.on < 0.05 ? d : Math.sign(d) * step;
    t.lastAim = b.ang;
  }
  const was = b.on;
  b.on = tgt ? Math.min(1, b.on + sdt * 5) : Math.max(0, b.on - sdt * 3);
  if (was === 0 && b.on > 0) sfx.play("firenova");
  t.anim = b.on;
  if (b.on < 0.5) return;
  const cosA = Math.cos(b.ang), sinA = Math.sin(b.ang), cone = st.cone || 0.42;
  const hit = [];
  for (const e of g.enemies) {
    if (e.dead || isRising(e, tms)) continue;
    const dx = e.x - t.x, dy = e.y - t.y, dd = Math.hypot(dx, dy);
    if (dd > st.range + (e.size || 14) * 0.4) continue;
    // inside the cone, with a little grace for a big body at the edge
    const along = dx * cosA + dy * sinA, across = Math.abs(-dx * sinA + dy * cosA);
    if (along <= 0 || across > along * Math.tan(cone) + (e.size || 14) * 0.4) continue;
    hit.push([dd, e]);
  }
  if (hit.length > SPLASH_CAP) { hit.sort((u, v) => u[0] - v[0]); hit.length = SPLASH_CAP; }
  for (const [, e] of hit) {
    dealDamage(g, e, scorch(e, st.dmg) * sdt, "magic", false, true, t.id);
    if (e.dead || !st.burn) continue;
    if (!(e.burnUntil > tms) || e.burnDps <= st.burn) { e.burnDps = st.burn; e.burnSrc = t.id; }
    e.burnUntil = Math.max(e.burnUntil || 0, tms + st.burnDur);
  }
};

// `blubber` (the Tusker, 0.4): the share of a blast's spread that gets through to him. A blow meant for him lands whole.
const soak = (e, dmg) => dmg * (e.blubber || 1);
// `fireBane` (the Rime Clans, 1.25): FIRE hurts these foes that much more: every burn, burning ground and lava, and the
// magic blows that are fire themselves (fireballs, Dragonbreath, the Brazier Wheel's ring). A bomb, a burning stone or a
// fireship's shot strikes as ever; only the burn it leaves is worse. A standing shield still stops all of it.
const scorch = (e, dmg) => dmg * (e.fireBane || 1);

// What a foe of a wave this tough (`mult`, waves.js waveHpMult) is worth, before the crowd's share (`pay`, spawnFoes).
// Exported for the wave preview's card (ui/EnemyTooltip.jsx), which must promise what the kill really pays.
export const bountyFor = (type, mult) =>
  Math.max(SANDBOX && SANDBOX.bountyMul === 0 ? 0 : 1, Math.round(ENEMIES[type].bounty * Math.min(3, 1 + Math.max(0, mult - 1) * 0.08) * (SANDBOX ? SANDBOX.bountyMul : 1)));
const makeEnemy = (type, mult) => {
  const d = ENEMIES[type];
  // some foes field a mixed party: each spawn draws one look (and its pace)
  const v = d.variants ? d.variants[Math.floor(Math.random() * d.variants.length)] : null;
  return {
    id: nextId(), type, sprite: v ? v.sprite : null,
    hp: d.hp * mult, maxHp: d.hp * mult, mult, dist: d.airline ? airStart() : 0, airline: !!d.airline, faint: d.faint || 0,
    speed: d.speed * (v?.speedMul || 1) * (SANDBOX ? SANDBOX.speedMul : 1), armor: d.armor, mres: d.mres || 0, trapBane: d.trapBane || 0, regen: d.regen || 0,
    // A foe's purse used to be fixed while its health inflated forever, so by
    // the eightieth wave you were paid a wave-one wage to kill a wave-eighty
    // troll. The purse now follows the meat, at a quarter of its rate.
    // ...but only up to three times its wage: deep in the Endless March the
    // meat inflates a hundredfold, and a purse that followed it bought out
    // the board by wave ninety and then piled up with nothing left to buy.
    bounty: bountyFor(type, mult),
    boss: !!d.boss, size: d.size, atk: d.atk, atkRate: d.atkRate, castleDmg: d.castleDmg || 1,
    lane: pickLane(d.boss || !!d.roadBlock),
    // Iron Kingdom traits: shields, discipline, charges, volleys, wards, banners
    drain: d.drain || 0,
    flying: !!d.flying, haunts: !!d.haunts, holyOnly: !!d.holyOnly, raisesOnKill: !!d.raisesOnKill, swarms: d.swarms || 0, guard: d.guard || 0, guardMax: d.guard || 0, guardFlash: 0,
    roadBlock: d.roadBlock || 0, packRange: d.packRange || 0, paceMax: d.paceMax || 1.6, capDist: Infinity,
    airAtk: d.airAtk || 0, airReach: d.airReach || 0, airFight: null, airOx: 0, airOy: 0,
    heavy: !!d.heavy, blubber: d.blubber || 0, haul: d.haul || 0,
    immSlow: !!d.immSlow, immStun: !!d.immStun, crush: !!d.crush, crushDmg: d.crushDmg || 0, heroCrush: d.heroCrush || 0, mounted: !!d.mounted,
    trampleLeft: d.trample || 0, trampleMax: d.trample || 0, trampleEvery: d.trampleEvery || 0, trampleCd: null, bogBy: null, bogUntil: 0,
    rangedAtk: d.rangedAtk || 0, rangedRange: d.rangedRange || 0, rangedRate: d.rangedRate || 0, rangedCd: 0,
    wardEvery: d.wardEvery || 0, wardHits: d.wardHits || 0, wardStep: d.wardStep || 0, wardRange: d.wardRange || 0, wardCd: null, wardFx: d.wardFx || null, wardSelf: d.wardSelf !== false,
    bannerRange: d.bannerRange || 0, bannerSpeedAmt: d.bannerSpeed || 0, bannerArmorAmt: d.bannerArmor || 0,
    bannerSpeed: 0, bannerArmor: 0, rouse: d.rouse || null, rousedUntil: 0, calmAtk: null, horn: !!d.horn, hurryUntil: 0, faceSet: false,
    // Hollow Court traits: bells that summon, bodies that split or burst
    summonEvery: d.summonEvery || 0, summonType: d.summonType || null, summonCount: d.summonCount || 0, summonAhead: !!d.summonAhead, summonAtStart: !!d.summonAtStart, summonHalt: d.summonHalt || null, summonCd: d.summonFirst ?? null,
    setRange: d.setRange || 0, wailEvery: d.wailEvery || 0, wailRange: d.wailRange || 0,   // (the Bonesetter, the Keening Widow: court.js)
    reassemble: d.reassemble || 0, reformMs: d.reformMs || 2000, reforms: false,
    splitInto: d.splitInto || null, splitDrop: !!d.splitDrop, splitChance: d.splitChance ?? null, dropStun: d.dropStun || 650, splits: undefined, deathBurst: d.deathBurst || null, deathDone: false,
    // falconry marks and alchemical shred
    markUntil: 0, markAmp: 0, markShredAmt: 0, shredAura: 0,
    x: PTS[0][0], y: PTS[0][1], face: 1, atkAnim: 0, auraSlow: 0, auraCold: 0, auraDrag: 0,
    slowUntil: 0, slowPct: 0, slow2Until: 0, slow2Pct: 0, burnUntil: 0, burnDps: 0, poisonUntil: 0, poisonDps: 0,
    brittleUntil: 0, brittleAmp: 0, burnSpread: false, thawUntil: 0, thawBy: null, shatter: undefined, shatters: undefined,
    stunUntil: 0, dead: false, blockedBy: null, engaged: false, meleeCd: 0,
    silencedUntil: 0, noHealUntil: 0, sporeOn: null,
    // things that take the water instead of the road
    swims: !!d.swims, swimming: false, swimD: 0, swimDir: 1,
    healAmt: d.heal ? d.heal * Math.sqrt(mult) : 0, healEvery: d.healEvery || 0, healCd: null,
    healPct: d.healPct || 0, healCap: (d.healCap || 0) * Math.sqrt(mult), healRange: d.healRange || 0,
    raiseEvery: d.raiseEvery || 0, paceK: d.paceK || 1, standOff: d.standOff || 0, followColumn: !!d.followColumn, raiseCd: null, revived: false, healedFlash: 0,
    // zone IV's frost shroud (engine/rime.js): ice a hall every freezeEvery ms
    freezeEvery: d.freezeEvery || 0, freezeRange: d.freezeRange || 0, freezeFor: d.freezeFor || 0, freezeFirst: d.freezeFirst ?? null, freezeCd: null,
    // the Rime Clans are cold-hardy (the Warden's slow and cold do nothing, her
    // freeze holds a third as long: slow.js), and their sea monsters move by engine/serpent.js
    frostProof: !!d.frostProof, fireBane: d.fireBane || 1, sea: d.sea || null,
    // (the sea monsters are NEUTRAL hazards, and the serpent and kraken come
    // in submerged: serpent.js)
    neutral: !!d.sea, submerged: d.sea === "serpent" || d.sea === "kraken",
    // what nearly every foe picks up as it walks, named here at birth: a foe has so many fields that each one added later
    // makes every read of him slower (in Safari's engine 10 to 20% of what a crowded wave's rules cost). `undefined` = not yet, as before.
    born: undefined, harmXp: undefined, hitFlash: undefined, px: undefined, py: undefined, _ld: undefined, _ll: undefined, gait: undefined, incoming: undefined, aiming: undefined, _rivT: undefined, _rivR: undefined, _riv: undefined, _ox: undefined, _mx: undefined, _my: undefined, _mv: undefined, _wg: undefined, _wt: undefined, _rf: undefined, burnSrc: undefined,
  };
};

// Drop a fresh enemy onto the road at distance `dist`, already walking.
// Shared by gravecaller bells and amalgams coming apart (and the sandbox's
// spawner, engine/sandboxTools.js).
export const spawnAt = (g, type, mult, dist, tms) => {
  const u = makeEnemy(type, mult);
  u.dist = Math.max(0, dist);
  u.lane = pickLane(u.boss || !!u.roadBlock);
  if (u.airline) { u.dist = Math.max(airStart(), u.dist); [u.x, u.y] = foePos(u, u.dist, u.lane); u.born = tms; g.enemies.push(u); return u; }
  const [px, py] = posAt(u.dist);
  const a = angleAt(u.dist);
  u.x = px + Math.cos(a + Math.PI / 2) * u.lane;
  u.y = py + Math.sin(a + Math.PI / 2) * u.lane;
  u.born = tms;
  g.enemies.push(u);
  return u;
};

// A knight falls: it drops whatever it was holding and starts its respawn
// clock. Shared by melee deaths and crossbow bolts.
// Anyone who fields units: a tower with a garrison, or a band (militia, hero).
export const hostStats = (h) => h.st || getStats(h);
export const unitHosts = (g) => {
  const out = [];
  for (const t of g.towers) if (t.units && isBuilt(t, g)) out.push(t);   // (a hall still going up keeps its people back)
  if (g.bands) for (const b of g.bands) out.push(b);
  return out;
};
// The Sunforge's split light (Noon Eternal): `st.split` beams, each holding its
// own foe (the toughest in reach not already held by a sister beam) and ramping
// its own focus from cold, igniting at full focus. t.lances = [{ id, ramp }];
// t.beamId / t.ramp mirror the hottest beam for the hall's glow.
const splitBeams = (g, t, st, sdt, tms) => {
  const lances = (t.lances || []).filter((l) => {
    const e = g.enemies.find((en) => en.id === l.id && !en.dead);
    return e && !isRising(e, tms) && Math.hypot(e.x - t.x, e.y - t.y) <= st.range;
  });
  const held = new Set(lances.map((l) => l.id));
  const calm = (e) => !!(e.neutral && !e.menacing);
  while (lances.length < st.split) {
    let best = null;
    for (const e of g.enemies) {
      if (e.dead || held.has(e.id) || isRising(e, tms)) continue;
      if (Math.hypot(e.x - t.x, e.y - t.y) > st.range || !canSee(t, e, st.range)) continue;
      if (!best || calm(best) > calm(e) || (calm(best) === calm(e) && e.hp > best.hp)) best = e;
    }
    if (!best) break;
    held.add(best.id);
    lances.push({ id: best.id, ramp: 1 });
  }
  let hot = null;
  for (const l of lances) {
    const e = g.enemies.find((en) => en.id === l.id);
    l.ramp = Math.min(st.rampMax, l.ramp + ((sdt * 1000) / st.rampTime) * (st.rampMax - 1));
    dealDamage(g, e, st.dps * l.ramp * sdt, "magic", false, true, t.id);
    if (!e.dead && l.ramp >= st.rampMax - 0.01 && st.igniteBurn) { e.burnUntil = tms + st.igniteDur; e.burnDps = st.igniteBurn; e.burnSrc = t.id; }
    if (!hot || l.ramp > hot.ramp) { hot = l; t.lastAim = Math.atan2(e.y - t.y, e.x - t.x); }
  }
  t.lances = lances.filter((l) => !g.enemies.find((en) => en.id === l.id).dead);
  t.beamId = hot ? hot.id : null;
  t.ramp = hot ? hot.ramp : 1;
  t.beamId2 = null;
};
// a hunter's mark (Wren's arrows, her Heartseeker): every blow lands `amp` harder on the foe for `ms`. A stronger mark
// already on it is left to run its own time, never stretched by a weaker one; a stale falconer's shred is not woken.
const markFoe = (e, amp, ms, tms) => {
  const live = e.markUntil > tms;
  if (live && (e.markAmp || 0) > amp) return;
  if (!live) e.markShredAmt = 0;
  e.markUntil = live && e.markAmp === amp ? Math.max(e.markUntil, tms + ms) : tms + ms;
  e.markAmp = amp;
};
const killUnit = (g, t, u) => {
  if (heroHook("osric").spare(g, t, u)) return;   // (Brother Osric's ward or his blessed ground: the man keeps his feet)
  u.state = "dead";
  u.respawn = hostStats(t).respawnMs || RESPAWN_MS;
  u.respawnMax = u.respawn; // render only: the hero's button fills as he comes back
  u.targetId = null;
  u.shield = false;
  releaseEnemy(g, g.enemies.find((x) => x.blockedBy === u.id));
  g.effects.push({ type: "poof", x: u.x, y: u.y, ttl: 400 });
};
// zone IV's sea monsters and frost giants hurt soldiers from engine/serpent.js
registerSeaTools({ killUnit, spawnAt, unitHosts, dealDamage });

// A wraith's victim does not stay down: where the knight fell, a new wraith
// rises out of the body (at the killer's strength, paying half). Capped, so a
// wave of them cannot turn a garrison into an endless brood.
// a foe with `drain` (the Barrow Wight) heals by that share of the harm its
// blow did (owner, 2026-11-10: "life drain")
const drainOn = (e, dealt, tms) => {
  if (!e.drain || !(dealt > 0)) return;
  e.hp = Math.min(e.maxHp, e.hp + dealt * e.drain);
  e.healedFlash = tms + 450;
};
const BROOD_CAP = 24, RISE_MS = 1300;
// the necromancer's dead rise slower than a wraith does (owner, 2026-09-30)
const NECRO_RISE_MS = 2200;
// ...and he raises only the dead within this many steps ALONG THE ROAD of
// him, ahead or behind, nearest first (owner, 2026-11-27: it was the whole
// board, so he could stand back and drag a wave out raising them a few at a
// time; along the road so a winding board gives him no more than a straight one)
const NECRO_REACH = 250;
// Free risen (`revived`, done climbing out) in a man's circle: the soldiers
// fight the dead first (owner, 2026-11-27), so a man holding a necromancer
// lets him go for one, and the necromancer slips past behind his dead. Not
// the hero: he is the player's answer to a necromancer.
const freeRisen = (circle, tms) => {
  let best = null;
  for (const e of circle) {
    if (!(e.revived || e.conjured) || e.dead || e.blockedBy || isRising(e, tms) || (e.flying && !e.haunts) || e.swimming || e.net) continue;
    if (!best || e.dist > best.dist) best = e;
  }
  return best;
};
const raiseFrom = (g, killer, u, tms) => {
  if (u.state !== "dead") return;   // (spared: killUnit)
  if (g.enemies.reduce((n, x) => n + (!x.dead && x.type === killer.type ? 1 : 0), 0) >= BROOD_CAP) return;
  const at = nearestOnPath(u.x, u.y);
  const w = spawnAt(g, ENEMIES[killer.type]?.raisesAs || killer.type, killer.mult, at.dist ?? killer.dist, tms);
  w.bounty = Math.max(1, Math.ceil(w.bounty / 2));
  // it comes up OUT of the body, on the very spot the knight fell: it stays
  // put and rises for RISE_MS (the painter fades and lifts it), then drifts
  // onto the road and joins the march
  w.born = tms - 400;
  w.riseAt = tms; w.riseMs = RISE_MS; w.riseX = u.x; w.riseY = u.y;
  g.effects.push({ type: "raise", x: u.x, y: u.y, fy: u.y + w.size * 0.55, ttl: RISE_MS, life: RISE_MS });   // fy: the risen's sole line (rings.js)
  sfx.play("raise");
};

// A ranged band (the huntress): holds the rally point, shoots the nearest
// foe in range, never blocks. Wounded by crossbowmen and plague like anyone.
// Levelling: each level tops the hero up and makes him a little more, and a
// level can wake his second ability. What he ends a won map at is paid out
// as hero stars by the shell (see CrownguardGame / profile bankHeroStars).
const levelHero = (g, b) => {
  const u = b.units[0];
  while (b.level < HERO_MAX_LEVEL && b.xp >= heroXpFor(b.level)) {
    b.xp -= heroXpFor(b.level); b.level += 1;
    b.st = heroStats(b.hero, b.level, b.talents);
    u.maxHp = b.st.hp;
    if (u.state !== "dead") u.hp = b.st.hp;
    g.effects.push({ type: "levelup", x: u.x, y: u.y, ttl: 700, life: 700 });
    const woke = heroAbilities(b.hero).find((a) => a.unlock === b.level && a.unlock > 1);
    const ret = HERO_RETINUE[b.hero];
    const joins = ret && ret.at.includes(b.level);
    g.effects.push({ type: "coin", x: u.x, y: u.y - 26, ttl: joins ? 2600 : 1400, text: woke ? `${b.name} — level ${b.level} · ${woke.name} ready!` : joins ? `${b.name} — level ${b.level} · ${ret.joins}` : `${b.name} — level ${b.level}`, big: true });
    sfx.play("ascend");
  }
  if (b.level >= HERO_MAX_LEVEL) b.xp = 0;
};

// how near a foe must come to a ranged hero to stop and fight her
const RANGED_ENGAGE = 22;
// A wraith (or wight) held by a man whose blows pass through it (`holyOnly`, enemies.js) slips his grip after SLIP_MS in all, and no
// such man can hold it again: Sir Aldric's sword could never hurt one, its claws could never outpace his mending, and the two
// stood there for ever, the wave never over (2026-12-22, found by the headless player). The claws' own 22 s limit (`clawLeft`),
// for the held. Holy men and magic hold on as before, and nothing slips while its shield still stands.
// But from a caster (Ysolde, her apprentices) it is the shield that slips: magic never breaks one, and an Aegis Magister, who
// raises his own again, stood before her for ever (2026-12-27). A holy knight's blade is steel to a shield, so he holds on.
const SLIP_MS = 22000;
const futile = (e, st, caster) => (e.guard > 0 ? !!caster && !!st.magic : !!e.holyOnly && !st.magic);
const slips = (e, st, caster) => e.slipLeft <= 0 && futile(e, st, caster);
const slipping = (e, st, ms, caster) => {
  if (!futile(e, st, caster)) return false;
  e.slipLeft = (e.slipLeft ?? SLIP_MS) - ms;
  return e.slipLeft <= 0;
};
// Whom a hunter (`hunts`: Wren) shoots first: fliers, then whoever heals, raises or shields the rest, then anyone.
// Last the ones her arrows are wasted on: a wraith with no shield left (steel passes through it) and the neutral sea monsters.
const huntRank = (e) => (e.neutral || (e.holyOnly && !(e.guard > 0)) ? 0 : e.flying ? 3 : ["healer", "raiser", "prey"].includes(coverClass(e)) ? 2 : 1);
const runRangedBand = (g, b, st, slots, sdtAll, tms) => {
  b.units.forEach((u, i) => {
    // (wading in a flooded stretch of road he moves and shoots slower: weather.js)
    const sdt = sdtAll * floodUnit(u);
    if (u.state === "dead") {
      u.respawn -= sdt * 1000;
      if (u.respawn <= 0) { u.state = "rally"; u.hp = st.hp; u.x = slots[i][0]; u.y = slots[i][1]; u.targetId = null; }
      return;
    }
    u.atkCd -= sdt * 1000;
    u.swing = Math.max(0, u.swing - sdt * 1000);
    u.healGlow = Math.max(0, (u.healGlow || 0) - sdt * 1000);
    u.shieldCd = Math.max(0, (u.shieldCd || 0) - sdt * 1000);   // (Guardian's Grace: a bowman's ward reforms as a knight's does)
    for (const gr of g.grounds) {
      if (gr.kind !== "plague" || gr.until <= tms) continue;
      if (Math.hypot(u.x - gr.x, u.y - gr.y) <= gr.r) u.hp -= gr.dps * sdt;
    }
    if (u.hp <= 0) { killUnit(g, b, u); return; }
    if (u.downUntil > tms) { u.state = "rally"; return; }   // knocked flat by a ram (trample)
    if (cowed(u, sdt, tms)) return;   // a Keening Widow's wail (court.js)
    const hx = slots[i][0], hy = slots[i][1];
    const dx = hx - u.x, dy = hy - u.y;
    const d = Math.hypot(dx, dy);
    if (d > 3) { const sp = Math.min(d, (st.unitSpeed || 100) * sdt); u.x += (dx / d) * sp; u.y += (dy / d) * sp; u.face = dx >= 0 ? 1 : -1; u.state = "moving"; return; }
    u.state = "rally";
    // A huntress on the road is not invisible: a foe that walks up to her
    // stops and fights her, as it would a knight (owner, 2026-09-30). She
    // holds one at a time and keeps shooting; the foe's blows are the same
    // as against any soldier. Rams roll over, fliers and swimmers pass.
    {   // (every ranged band: a foe that walks up to a bowman fights him, as it would any soldier)
      let held = u.targetId ? g.enemies.find((e) => e.id === u.targetId && !e.dead && e.blockedBy === u.id) : null;
      if (held && Math.hypot(held.x - u.x, held.y - u.y) > RANGED_ENGAGE + 10) { releaseEnemy(g, held); held = null; }
      if (held && slipping(held, st, sdtAll * 1000, true)) { releaseEnemy(g, held); held = null; }
      if (!held) {
        u.targetId = null;
        let bd2 = RANGED_ENGAGE;
        for (const e of g.enemies) {
          if (Math.abs(e.x - u.x) >= bd2 || Math.abs(e.y - u.y) >= bd2) continue;   // (nearly everyone: asked first)
          if (e.dead || isRising(e, tms) || (e.flying && !e.haunts) || e.swimming || e.blockedBy || e.crush || e.roadBlock || !(e.atk > 0) || slips(e, st, true)) continue;
          const dd = Math.hypot(e.x - u.x, e.y - u.y);
          if (dd < bd2) { bd2 = dd; held = e; }
        }
        if (held) { held.blockedBy = u.id; u.targetId = held.id; }
      }
      if (held) {
        held.engaged = true;
        held.face = u.x >= held.x ? 1 : -1;
        if (held.stunUntil <= tms || held.guard > 0) {
          held.meleeCd -= sdtAll * 1000 * floodFoe(held) * armPace(held);
          if (held.meleeCd <= 0) {
            held.meleeCd = held.atkRate;
            held.atkAnim = 200;
            if (u.shield) {
              u.shield = false; u.shieldCd = 6500;
              g.effects.push({ type: "flash", x: u.x, y: u.y - 6, ttl: 300 });
            } else {
              const hurt = b.kind === "hero" ? heroHook(b.hero)?.hurt : null;
              const was = u.hp;
              u.hp -= hurt ? hurt(g, b, u, held.atk, held) : held.atk;
              drainOn(held, was - Math.max(0, u.hp), tms);
              g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 200 });
              sfx.play("hit");
            }
            if (u.hp <= 0) {
              killUnit(g, b, u);
              if (held.raisesOnKill) raiseFrom(g, held, u, tms);
              return;
            }
          }
        }
      }
    }
    // loosing an Arrow Volley skyward she has no hand for anything else
    if (u.volley) {
      if (u.volley.until > tms) { u.state = "fighting"; return; }
      u.volley = null;
    }
    let best = null, bd = st.range;
    // she shoots whoever is on her first
    const onHer = u.targetId ? g.enemies.find((e) => e.id === u.targetId && !e.dead) : null;
    if (onHer) best = onHer;
    else {
      let top = -1;
      for (const e of g.enemies) {
        if (Math.abs(e.x - u.x) >= st.range || Math.abs(e.y - u.y) >= st.range) continue;
        if (e.dead || isRising(e, tms)) continue;   // (a body still climbing out, or a serpent under the water)
        const dd = Math.hypot(e.x - u.x, e.y - u.y);
        if (dd >= st.range) continue;
        const rk = st.hunts ? huntRank(e) : 0;
        if (rk > top || (rk === top && dd < bd)) { top = rk; bd = dd; best = e; }
      }
    }
    if (!best) return;
    u.face = best.x >= u.x ? 1 : -1;
    u.state = "fighting";
    // between shots the bow follows its mark (eased, then drawn at AIM_STEP; aim.js)
    const ar = u._ar || (u._ar = {});
    if (!(b.kind === "hero" && heroHook(b.hero)?.shoot) && !st.magic) {
      const W = planShot(best, tms, bandFeet(u), u.face, bandKey(u, b.kind === "hero", b.kind === "retinue"), bandArrowFrom(u, b.kind === "hero", b.kind === "retinue"), 440);
      u.aimDeg = quantAim(easeAim(ar, "a", W.deg, sdt));
    }
    if (u.atkCd > 0) return;
    u.atkCd = st.rate;
    u.swing = 160;
    const [bx0, by0] = bandArrowFrom(u, b.kind === "hero", b.kind === "retinue");   // from the bow hand
    const own = b.kind === "hero" ? heroHook(b.hero)?.shoot : null;
    if (own) { own(g, b, u, best, tms); return; }
    // a caster (Ysolde's apprentices): the Wizard Spire's plain purple orb, homing, magic, its arcane
    // burst where it lands (look only, as the Court Wizards': the blow is on the one foe)
    if (st.magic) {
      const [ox, oy] = bandOrbFrom(u);
      g.projectiles.push({
        id: nextId(), x: ox, y: oy, targetId: best.id, tx: best.x, ty: best.y, speed: 300, delay: 0,
        dmg: st.dmg * (1 + (u.atkBuff || 0)), dtype: "magic", pierce: false, splash: 0, burn: 0, burnDur: 0, slow: 0, slowDur: 0,
        kind: "orb", small: b.kind === "retinue", src: b.id, chain: 0, chainRange: 0, push: 0, wallBlast: BAND_BLAST,
      });
      sfx.play("zap");
      return;
    }
    // a straight flight to where the foe will be (aim.js); the shooter's angle is kept for the figure (`u.aimDeg`)
    const shoot = (e) => { const P = planShot(e, tms, bandFeet(u), u.face, bandKey(u, b.kind === "hero", b.kind === "retinue"), [bx0, by0], 440, undefined, e === best ? ar.a : undefined); if (e === best) u.aimDeg = quantAim(ar.a ?? P.deg); g.projectiles.push({ id: nextId(), x: P.mx, y: P.my, straight: true, targetId: e.id, tx: P.ax, ty: P.ay, speed: 440, delay: 0, dmg: st.dmg * (1 + (u.atkBuff || 0)) * (e.flying ? st.flyMult || 1 : 1), dtype: "phys", pierce: !!st.pierce, splash: 0, burn: 0, burnDur: 0, slow: st.slow || 0, slowDur: st.slowDur || 0, kind: "arrow", src: b.id, ...(st.mark ? { mark: st.mark, markDur: st.markDur } : null) }); };
    shoot(best);
    // Split Shot: now and then a second arrow for the next-nearest foe
    if (st.split && Math.random() < st.split) {
      let second = null, sd = st.range;
      for (const e of g.enemies) {
        if (e.dead || e === best || isRising(e, tms)) continue;
        const dd = Math.hypot(e.x - u.x, e.y - u.y);
        if (dd < sd) { sd = dd; second = e; }
      }
      if (second) shoot(second);
    }
    sfx.play("arrow");
  });
};

// The Masons' barricades (castle works, castle.js masons): rows of stake frames across the road,
// one frame to a lane, set where the player taps (actions.js placeBarricade; owner, 2026-11-18). They
// keep their damage; a row whose frames are all broken lies as a wreck WRECK_MS, then is cleared.
// When the guild's tier changes, every standing row takes the new material and health (keeping each
// frame's share of damage). `g.barricades` is a list of rows { dist, at, segs: [{ lane, hp, maxHp,
// thorns, mat }] }, sorted by dist (furthest from the gate first: barricadePass relies on it).
// LEAK_BACK: a foe that gets through hits the castle this far short of the
// road's end, just behind the halberdiers, not a step inside the gate.
const LEAK_BACK = 20;
const SPIKE_HOLD = 7, WRECK_MS = 6000;
export const SPIKE_LANES = [-LANE_OFF, 0, LANE_OFF];
const syncBarricades = (g, tms) => {
  const tier = g.castle && PTS.length ? workTier(g.castle, "masons", g.castleRanks) : null;
  if (!g.barricades?.length) return;
  if (!tier) { g.barricades = []; return; }
  const key = `${tier.spikeHp}:${tier.mat}:${tier.thorns}`;
  if (g._spikeKey !== key) {
    for (const row of g.barricades) for (const sg of row.segs) {
      const f = Math.max(0, sg.hp) / sg.maxHp;
      sg.hp = tier.spikeHp * f; sg.maxHp = tier.spikeHp; sg.thorns = tier.thorns; sg.mat = tier.mat || "wood";
    }
    g._spikeKey = key;
  }
  for (const row of g.barricades) if (!row.brokeAt && row.segs.every((sg) => sg.hp <= 0)) row.brokeAt = tms;
  g.barricades = g.barricades.filter((row) => !row.brokeAt || tms - row.brokeAt < WRECK_MS);
};
// a foe on foot meets a barricade: it halts before the frame in its lane and
// hacks at it, pricked by the spikes at each blow. A siege ram rolls through;
// a foe with no blow to strike (atk 0) simply walks on.
const barricadePass = (g, e, stunned, sdt, tms) => {
  if (!(e.atk > 0) && !e.crush) return;
  const k = e.lane < -LANE_OFF / 2 ? 0 : e.lane > LANE_OFF / 2 ? 2 : 1;
  for (const row of g.barricades) {
    const sg = row.segs[k];
    if (sg.hp <= 0 || e.dist > row.dist) continue;
    if (e.dist < row.dist - SPIKE_HOLD) return;      // not there yet, and the rows further in are further still
    if (e.crush) {
      sg.hp = 0;
      const [bx, by] = lanePos(row.dist, sg.lane);
      g.effects.push({ type: "dust", x: bx, y: by, ttl: 420, r: 20 });
      g.shake = Math.max(g.shake, 3);
      sfx.play("hit");
      return;
    }
    e.dist = Math.min(e.dist, row.dist - SPIKE_HOLD);
    e.barred = tms;
    // (held by a man, or in the Masons' net, his blows are for them: their code runs the same clock, `meleeCd`)
    if (stunned || e.net || (e.blockedBy && e.engaged)) return;
    e.meleeCd -= sdt * 1000 * floodFoe(e) * armPace(e);
    if (e.meleeCd <= 0) {
      e.meleeCd = e.atkRate;
      e.atkAnim = 200;
      sg.hp -= e.atk * (e.heavy ? 2 : 1);   // (a Tusker's weight behind his tusks)
      sg.hitAt = tms;
      const [bx, by] = lanePos(row.dist, sg.lane);
      g.effects.push({ type: "hit", x: bx, y: by - 6, ttl: 200 });
      sfx.play("clink");
      if (sg.hp <= 0) g.effects.push({ type: "dust", x: bx, y: by, ttl: 420, r: 16 });
      else dealDamage(g, e, sg.thorns, "phys", false, false, null);
    }
    return;
  }
};

// The Gate Guard (castle works): halberdiers on the road before the gate,
// fielded as a band so they block exactly as a garrison's knights do — one
// foe on foot each, never a flier or a swimmer. Kept in step with the works
// every tick: raised mid-run, the new man walks out; a fallen one comes back
// at his post after respawnMs.
const syncGateGuard = (g) => {
  const tier = g.castle && PTS.length ? workTier(g.castle, "guards", g.castleRanks) : null;
  let b = g.bands?.find((x) => x.kind === "gateguard");
  if (!tier) { if (b) g.bands = g.bands.filter((x) => x !== b); return; }
  if (!g.bands) g.bands = [];
  const gy = PTS[PTS.length - 1][1];
  const st = { count: tier.count, hp: tier.men, dmg: tier.dmg, rate: tier.rate, range: tier.range, unitSpeed: 80, respawnMs: 8000, sweep: tier.sweep || null, armor: tier.armor || 0, brace: !!tier.brace };
  if (!b) {
    b = { id: nextId(), kind: "gateguard", st, rally: { x: GUARD_X, y: gy }, units: [] };
    g.bands.push(b);
  }
  b.st = st;
  b.rally.x = GUARD_X; b.rally.y = gy;
  b.slots = guardSpots(gy, st.count);
  // (every work refunded and only the first tier bought back while the clock stood still, on the victory card say: a third man
  // with no post stopped every tick after it with a fault. Whoever he held is let go as any dead man's hold is)
  if (b.units.length > st.count) b.units.length = st.count;
  while (b.units.length < st.count) {
    const [x, y] = b.slots[b.units.length];
    b.units.push({ id: nextId(), hp: st.hp, maxHp: st.hp, x, y, face: -1, atkCd: 0, swing: 0, respawn: 0, state: "rally", targetId: null });
  }
  for (const u of b.units) { if (u.maxHp !== st.hp) { u.hp = Math.min(st.hp, u.hp + Math.max(0, st.hp - u.maxHp)); u.maxHp = st.hp; } }
};

// The hero's retinue (bands.js HERO_RETINUE): followers who join at set
// levels, fielded as their own band so they fight with the ordinary band
// code — squires block as knights do, archers shoot from their posts. Their
// rally is the hero's, so they go wherever he is sent; a newcomer steps out
// of the hero's own spot with a flourish.
const RETINUE_SLOTS = { melee: [[-17, 9], [17, 9]], ranged: [[-16, 13], [16, 13]] };
const syncRetinue = (g) => {
  if (!g.bands) return;
  // one retinue per hero on the field (several heroes on some levels); a retinue whose hero is gone goes too
  const heroes = g.bands.filter((x) => x.kind === "hero" && !x.leaving);
  const ids = new Set(heroes.map((h) => h.id));
  if (g.bands.some((x) => x.kind === "retinue" && !ids.has(x.heroId))) g.bands = g.bands.filter((x) => x.kind !== "retinue" || ids.has(x.heroId));
  for (const hero of heroes) syncRetinueOf(g, hero);
};
const syncRetinueOf = (g, hero) => {
  let b = g.bands.find((x) => x.kind === "retinue" && x.heroId === hero.id);
  const def = HERO_RETINUE[hero.hero];
  const n = def ? retinueAt(hero.hero, hero.level) : 0;
  if (!n) { if (b) g.bands = g.bands.filter((x) => x !== b); return; }
  if (!b) {
    b = { id: nextId(), kind: "retinue", heroId: hero.id, hero: hero.hero, name: def.name, rig: def.rig, st: { ...def.st, count: 0 }, rally: hero.rally, units: [] };
    g.bands.push(b);
  }
  b.rally = hero.rally;
  b.st.count = n;
  b.slots = RETINUE_SLOTS[def.st.ranged ? "ranged" : "melee"].slice(0, n).map(([dx, dy]) => [hero.rally.x + dx, hero.rally.y + dy]);
  while (b.units.length < n) {
    const hu = hero.units[0];
    const x = hu.state !== "dead" ? hu.x : hero.rally.x, y = hu.state !== "dead" ? hu.y : hero.rally.y;
    b.units.push({ id: nextId(), hp: def.st.hp, maxHp: def.st.hp, x, y, face: hu.face || -1, atkCd: 0, swing: 0, respawn: 0, state: "rally", targetId: null });
    g.effects.push({ type: "levelup", x, y, ttl: 700, life: 700 });
    g.effects.push({ type: "dust", x, y: y + 6, ttl: 400 });
  }
};

// Has a standoff captain's column marched on without him? Counts his foot
// troops within COLUMN_SPAN of road behind him and ahead of him: those still
// with him (behind, beside, or held in a fight with your soldiers, which his
// ward already reaches from where he stands) against those walking free more
// than COLUMN_PAST ahead. True when the free ones ahead are the greater part.
// (his column is its foot rank and file: no archers, healers or other
// captains, rams, riders' horses in the air, or neutral monsters)
const COLUMN_SPAN = 260, COLUMN_PAST = 40, COLUMN_LAG = 60, COLUMN_WAIT_MS = 20000;
const inColumn = (o, e) => o !== e && !o.dead && !o.neutral && !o.flying && !o.swimming && !o.boss && !o.rangedAtk && !o.packRange && !o.roadBlock;
const columnGone = (g, e) => {
  let ahead = 0, here = 0;
  for (const o of g.enemies) {
    if (!inColumn(o, e)) continue;
    const dd = o.dist - e.dist;
    if (dd < -COLUMN_SPAN || dd > COLUMN_SPAN) continue;
    if (dd > COLUMN_PAST && !o.blockedBy) ahead++; else here++;
  }
  return ahead > here;
};
// Is the fight over for a foe who hangs back (owner, 2026-11-17: necromancers
// stood off at the end of a wave raising the dead a few at a time, and the
// wave dragged on)? True when none of the living rank and file is left
// within COLUMN_SPAN of road of him (killed, or marched on); the risen
// (`revived`) are not his column. Then a standoff foe (necromancer,
// magister, gravecaller) stops hanging back and marches on. Mid-wave he hangs
// back as before. Archers keep their STAND_MS: letting them walk on too made
// Iron / Hollow ~12% harder in the sims (the walking-on-mid-wave version
// +17% / +39%).
// How far down the road the furthest live comrade on foot is, once a tick (the
// archers' rule in the enemy loop: fliers, swimmers, sea monsters and other
// archers don't count; the risen do, they walk with the column)
const frontOf = (g, tms) => {
  if (g._frontAt === tms) return g._front;
  let f = -Infinity;
  for (const o of g.enemies) {
    if (o.dead || o.neutral || o.flying || o.swimming || o.rangedAtk) continue;
    if (o.dist > f) f = o.dist;
  }
  g._frontAt = tms; g._front = f;
  return f;
};
const columnSpent = (g, e) => {
  for (const o of g.enemies) {
    if (!inColumn(o, e) || o.revived) continue;
    const dd = o.dist - e.dist;
    if (dd >= -COLUMN_SPAN && dd <= COLUMN_SPAN) return false;
  }
  return true;
};
// ...and the other way (owner, 2026-11-08: "one just charged ahead even when
// there was a huge group of soldiers behind him"): while most of his column
// is more than COLUMN_LAG behind him, and at least three of them, he waits
// for it, up to COLUMN_WAIT_MS a wave, so he walks in its thick, not before it.
const columnBehind = (g, e) => {
  let behind = 0, here = 0;
  for (const o of g.enemies) {
    if (!inColumn(o, e)) continue;
    const dd = o.dist - e.dist;
    if (dd < -COLUMN_SPAN || dd > COLUMN_SPAN) continue;
    if (dd < -COLUMN_LAG) behind++; else here++;
  }
  return behind >= 3 && behind > here;
};

// How long a foe may stand still before it marches on regardless (see the
// enemy loop): archers (rangedAtk) and standoff foes (necromancer, magister)
// alike, 30 s since 2026-11-08 (owner; was 14)
const STAND_MS = 30000;
// ...but archers only 15 s (owner, 2026-11-17: "shorten the archer wait")
const ARCHER_STAND_MS = 15000;

// Does this man mend at the rest rate? Not in a sword fight, and not hurt in
// the last HURT_REST_MS (bands.js). Any drop in health since the last call
// counts as hurt, whatever dealt it, so call it every tick and then `mended`.
const resting = (u, tms) => {
  if (u.hp < (u.prevHp ?? u.hp)) u.hurtAt = tms;
  const hurt = u.hurtAt != null && tms >= u.hurtAt && tms - u.hurtAt < HURT_REST_MS;
  return u.state !== "fighting" && !hurt;
};
const mended = (u) => { u.prevHp = u.hp; };

// A ram's trample (owner, 2026-11-08): the man it hits is down this long, and
// it will not trample him again for RAM_RETRAMPLE_MS (he hacks at its flank)
const RAM_KNOCK_MS = 1500, RAM_RETRAMPLE_MS = 4000;
// Trample one man (a knight, militiaman, gate guard, the hero or his men, any
// band's): `crushDmg` (none = the old outright kill), he lets go of whatever
// he held, is thrown off the ram's path and down RAM_KNOCK_MS, and takes its
// flank rather than its front for RAM_RETRAMPLE_MS.
// A HERO is struck for `heroCrush` of his own max health instead (owner, 2026-11-28:
// only the heroes, and the Grand Champion, should live through one).
const trample = (g, host, u, ram, tms) => {
  if (host.kind === "hero" && ram.heroCrush) u.hp -= ram.heroCrush * (u.maxHp || u.hp);
  else u.hp -= ram.crushDmg ? ram.crushDmg * (1 - (host.st?.armor || 0)) : u.hp;
  g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 260 });
  g.effects.push({ type: "dust", x: u.x, y: u.y + 6, ttl: 420, r: 14 });
  g.shake = Math.max(g.shake, 4);
  sfx.play("hit");
  for (const x of g.enemies) if (x.blockedBy === u.id) releaseEnemy(g, x);   // (all of them: Captain Hale holds several)
  if (u.holds) u.holds = [];
  u.targetId = null; u.state = "rally";
  if (u.hp <= 0) { killUnit(g, host, u); return; }
  u.downUntil = tms + RAM_KNOCK_MS;
  u.flankOf = ram.id; u.flankUntil = tms + RAM_RETRAMPLE_MS;
  // thrown clear of its path, off to the side of the road it rolls on
  const [, , ra] = lanePos(ram.dist, ram.lane || 0);
  const side = Math.sign((u.x - ram.x) * -Math.sin(ra) + (u.y - ram.y) * Math.cos(ra)) || 1;
  u.x += -Math.sin(ra) * side * 14; u.y += Math.cos(ra) * side * 14;
};
// ...and every man a ram rolls over, whether or not he stepped out to meet
// it (owner, same day: "make it so heroes get hit too, and any reinforcements
// they call"): within RAM_REACH of it, the River Watch's boats excepted
const RAM_REACH = 18;
const rollOver = (g, ram, tms) => {
  for (const h of unitHosts(g)) {
    if (h.kind === "riverwatch" || h.kind === "assassin" || h.leaving) continue;   // (a blade cuts from the side, never in its path)
    for (const u of h.units) {
      if (u.state === "dead" || (u.flankOf === ram.id && u.flankUntil > tms)) continue;
      if (Math.hypot(u.x - ram.x, u.y - ram.y) < RAM_REACH) trample(g, h, u, ram, tms);
    }
  }
};

// The Harpooner's rope (enemies.js `haul` { pull, ms, daze }): the throw is an ordinary ranged blow, but the point is
// barbed, and a soldier it takes is dragged up to `pull` toward the thrower, letting go of whoever he held, and is
// dazed a moment when it is over; then he walks back to his post. Never a hero, the Grand Champion, a rider, a man
// braced at the gate, a boat or a blade of the Covert: those only take the blow. The thrower's death slackens the rope.
const HAUL_WIND = 700, HAUL_HOLD = 1050, HAUL_FLY = 140;   // (his `cast` clip: arm back, the throw, the pull; pixrigs.js)
const haulable = (h, u) => h.kind !== "hero" && h.kind !== "assassin" && h.kind !== "riverwatch" && !h.leaving && !u.seizedBy && !hostStats(h).giant && !hostStats(h).rider && !hostStats(h).brace;
const throwRope = (g, e, u, host, tms) => {
  const caught = haulable(host, u);
  e.winding = false;
  g.effects.push({ type: "rope", foe: e, unit: u, caught, x: e.x, y: e.y, ttl: caught ? HAUL_FLY + e.haul.ms : HAUL_FLY + 160, life: caught ? HAUL_FLY + e.haul.ms : HAUL_FLY + 160 });
  if (!caught) return;
  const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy) || 1, k = Math.min(e.haul.pull, Math.max(0, d - 16)) / d;
  u.haul = { by: e, x0: u.x, y0: u.y, x1: u.x + dx * k, y1: u.y + dy * k, at: tms + HAUL_FLY, ms: e.haul.ms, daze: e.haul.daze };
};
const runHauls = (g, tms) => {
  for (const h of unitHosts(g)) for (const u of h.units) {
    const r = u.haul; if (!r) continue;
    if (u.state === "dead" || r.by.dead) { u.haul = null; continue; }
    if (tms < r.at) continue;
    if (!r.on) {
      r.on = true; if (!r.kick) g.hauls = (g.hauls || 0) + 1;
      for (const o of g.enemies) if (o.blockedBy === u.id) releaseEnemy(g, o);
      u.targetId = null; u.state = "rally"; u.downUntil = Math.max(u.downUntil || 0, r.at + r.ms + r.daze);
      if (!r.kick) sfx.play("whistle");
    }
    const k = Math.min(1, (tms - r.at) / r.ms), s = r.kick ? 1 - (1 - k) ** 1.6 : k * k * (3 - 2 * k);   // (booted by the Goblin King: off like a shot, and he lands on his back)
    u.x = r.x0 + (r.x1 - r.x0) * s; u.y = r.y0 + (r.y1 - r.y0) * s;
    if (k >= 1) { u.haul = null; g.effects.push({ type: "dust", x: u.x, y: u.y + 6, ttl: 380, r: 13 }); }
  }
};

// One garrison's (or band's) fighters for one tick: respawn, hold the rally
// point, seize a passing foe, walk to it, trade blows. Shared by the Knight
// Garrison, the militia and the melee hero.
const CIRCLE = [];   // (one list, filled afresh by each band that asks)
const runMelee = (g, t, st, slots, sdtAll, tms) => {
      // The foes in the band's circle, gathered once for all its men when the first of them needs one: nobody marches while
      // the men act, and whoever is raised meanwhile is still climbing out, so the list holds good for all of them. (Every
      // idle man used to go through the whole horde three times a tick.)
      let circle = null;
      const inCircle = () => {
        if (circle) return circle;
        const R = st.range * 0.92, { x, y } = t.rally;
        circle = CIRCLE; circle.length = 0;
        for (const e of g.enemies) if (within(e.x - x, e.y - y, R)) circle.push(e);
        return circle;
      };
      t.units.forEach((u, i) => {
        // (wading in a flooded stretch of road he moves and strikes slower: weather.js)
        const sdt = sdtAll * floodUnit(u);
        if (u.state === "dead") {
          u.respawn -= sdt * 1000;
          if (u.respawn <= 0) { u.state = "rally"; u.hp = st.hp; u.x = slots[i][0]; u.y = slots[i][1]; u.targetId = null; u.frenzy = 0; u.shield = false; u.shieldCd = 0; }
          return;
        }
        if (st.heal && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + st.heal * sdt);
        // a Knight Hall's men mend on their own (bands.js KNIGHT_REGEN), faster at their post
        // (the rest rate only after HURT_REST_MS unharmed: `resting`)
        if (t.kind === "knight") {
          const rest = resting(u, tms);
          if (u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * (rest ? KNIGHT_REST_REGEN : KNIGHT_REGEN) * sdt);
          mended(u);
        }
        u.atkCd -= sdt * 1000;
        u.swing = Math.max(0, u.swing - sdt * 1000);
        u.healGlow = Math.max(0, (u.healGlow || 0) - sdt * 1000);
        u.shieldCd = Math.max(0, (u.shieldCd || 0) - sdt * 1000);
        // plague ground eats at any knight who stands his post in it
        for (const gr of g.grounds) {
          if (gr.kind !== "plague" || gr.until <= tms) continue;
          if (Math.hypot(u.x - gr.x, u.y - gr.y) <= gr.r) u.hp -= gr.dps * sdt;
        }
        if (u.hp <= 0) { killUnit(g, t, u); return; }
        // seized by a sea monster: he stands and hacks at it (serpent.js seaHold)
        if (u.seizedBy && seaHold(g, t, st, u, tms)) return;
        // knocked aside by a ram (below): down for RAM_KNOCK_MS
        if (u.downUntil > tms) { u.state = "rally"; return; }
        // cowed by a Keening Widow's wail: he gives ground, holding no one (court.js)
        if (cowed(u, sdt, tms)) return;

        let target = u.targetId ? g.enemies.find((e) => e.id === u.targetId && !e.dead) : null;
        // tight leash: knights break off quickly once a foe leaves the rally circle
        if (target && Math.hypot(target.x - t.rally.x, target.y - t.rally.y) > st.range + 12) { if (target.blockedBy === u.id) releaseEnemy(g, target); target = null; u.targetId = null; }
        if (target && target.blockedBy === u.id && slipping(target, st, sdtAll * 1000)) { releaseEnemy(g, target); target = null; }
        if (!target && u.targetId) u.targetId = null;
        // A man who had no foe of his own and joined a comrade's fight (below)
        // leaves it the moment a free foe comes into reach: holding the road
        // comes first.
        const joined = target && target.blockedBy !== u.id ? target : null;
        if (joined) { target = null; u.targetId = null; }
        // the dead first (freeRisen): a man holding a necromancer drops him
        // for a free risen in his circle, and the necromancer walks on
        const fightsDead = t.kind !== "hero";
        if (fightsDead && target && (target.raiseEvery || (target.summonEvery && !target.summonAtStart && !target.boss)) && target.blockedBy === u.id) {
          const r = freeRisen(inCircle(), tms);
          if (r) { releaseEnemy(g, target); r.blockedBy = u.id; u.targetId = r.id; u.state = "moving"; target = r; }
        }

        if (!target) {
          let best = fightsDead ? freeRisen(inCircle(), tms) : null, bestDist = -1;
          if (!best) for (const e of inCircle()) {
            if (e.dead || isRising(e, tms) || (e.flying && !e.haunts) || e.swimming || e.blockedBy || e.net || slips(e, st)) continue;
            if (e.crush && u.flankOf === e.id && u.flankUntil > tms) continue;   // the ram that just trampled him: he takes its flank instead (below)
            if (e.dist > bestDist) { bestDist = e.dist; best = e; }
          }
          if (best) { best.blockedBy = u.id; u.targetId = best.id; u.state = "moving"; target = best; }
        }
        // Ganging up (owner, 2026-11-08): with no free foe in reach, an idle man
        // joins a comrade's fight (any of ours: a knight, the hero, a militiaman,
        // a bowman a foe has caught) on a held foe within his circle, the
        // sturdiest first, so a lone strong foe left held by one man falls
        // faster. He holds nothing (the foe stays its holder's), and the foe
        // strikes back only at its holder. Never a ram, a flier or a swimmer.
        if (!target) {
          let best = joined && !joined.dead && joined.blockedBy != null && !isRising(joined, tms) ? joined : null;
          if (!best) for (const e of inCircle()) {
            if (e.dead || e.blockedBy == null || e.blockedBy === u.id || e.crush || isRising(e, tms) || (e.flying && !e.haunts) || e.swimming) continue;
            if (!best || e.hp > best.hp) best = e;
          }
          if (best) { u.targetId = best.id; target = best; }
        }
        // A man a ram has trampled and who still stands hacks at its flank as
        // it rolls past (never in front of it: he holds nothing), until
        // RAM_RETRAMPLE_MS is up and he may step in its way again.
        if (!target && u.flankOf != null && u.flankUntil > tms) {
          const ram = g.enemies.find((e) => e.id === u.flankOf && !e.dead);
          if (ram && Math.hypot(ram.x - t.rally.x, ram.y - t.rally.y) <= st.range + 12) {
            const dx = ram.x - u.x, dy = ram.y - u.y, d = Math.hypot(dx, dy);
            u.face = dx >= 0 ? 1 : -1;
            if (d > 24) {
              const sp = (st.unitSpeed || 95) * sdt;
              u.x += (dx / d) * sp; u.y += (dy / d) * sp; u.state = "moving";
            } else {
              u.state = "fighting";
              if (u.atkCd <= 0) {
                u.atkCd = st.rate; u.swing = 180;
                dealDamage(g, ram, st.dmg * (1 + (u.atkBuff || 0)), st.magic ? "magic" : "phys", st.magic, false, t.id, !!st.magic);
                g.effects.push({ type: "spark", x: ram.x, y: ram.y - 6, ttl: 160, gold: !!st.magic });
                sfx.play("clink");
              }
            }
            return;
          }
        }

        if (target) {
          const holds = target.blockedBy === u.id;
          // a joiner takes a side of the foe of his own (by his place in the hall)
          const ja = holds ? 0 : (i * 2.1 + 1) % (Math.PI * 2);
          const ax = holds ? target.x : target.x + Math.cos(ja) * 12, ay = holds ? target.y : target.y + Math.sin(ja) * 8;
          const dx = ax - u.x, dy = ay - u.y;
          const d = Math.hypot(dx, dy);
          if (d > (holds ? 17 : 6)) {
            if (holds) target.engaged = d < 30 && !target.crush;   // a ram never slows for the man walking out to it
            const sp = (st.unitSpeed || 95) * sdt;
            u.x += (dx / d) * sp; u.y += (dy / d) * sp;
            u.face = dx >= 0 ? 1 : -1;
            u.state = "moving";
          } else {
            // Siege Ram: no man holds six wheels of oak and iron. Whoever
            // steps in front of it is trampled for `crushDmg` (owner,
            // 2026-11-08: 175; it used to kill outright) and thrown aside,
            // down RAM_KNOCK_MS, and it rolls on without a pause. A man who
            // lives takes its flank (above) and is not trampled again by it
            // for RAM_RETRAMPLE_MS.
            if (target.crush) { trample(g, t, u, target, tms); return; }
            if (holds || !ENEMIES[target.type]?.king) target.engaged = true;   // (the Goblin King stops for the man who holds him, not for one who has come to help: he stood there with no one to strike)
            // Cavalier: the charge rides its first blocker down and gallops on.
            // Whoever steps up second is the one who actually holds him.
            // (a storm's mud bogs the charge down — more often as the rain builds, weather.js. One throw of the dice as he meets
            // the man, not one every tick until it fails: that let nearly every charge through on half-soaked ground. A chief
            // who gathers himself again, `trampleEvery`, is thrown for again then)
            let charges = holds && target.trampleLeft > 0 && !(target.bogBy === u.id && tms < target.bogUntil);
            if (charges && WX.noCharge > 0 && Math.random() < WX.noCharge) { charges = false; target.bogBy = u.id; target.bogUntil = tms + (target.trampleEvery || 1e12); }
            if (charges) {
              target.trampleLeft -= 1;
              u.hp -= target.atk * 2 * (1 - (st.armor || 0));
              // braced (the Gate Guard's tier 3 on: castle.js guards `brace`): the charge breaks on the
              // halberd, he keeps his feet and holds the rider
              if (st.brace) {
                target.trampleLeft = 0;
                g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 260 });
                if (u.hp <= 0) { killUnit(g, t, u); return; }
              } else {
              g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 260 });
              g.shake = Math.max(g.shake, 3);
              releaseEnemy(g, target);
              u.targetId = null;
              u.state = "rally";
              if (u.hp <= 0) killUnit(g, t, u);
              return;
              }
            }
            u.state = "fighting";
            u.face = target.x - u.x >= 0 ? 1 : -1;
            if (holds && !target.faceSet) target.face = -u.face;   // (faceSet: the Goblin King in the middle of a move)
            if (u.atkCd <= 0) {
              // frenzy: each hit stacks attack speed (no hall has it now; the engine keeps it)
              const frenzyMul = st.frenzy ? 1 - Math.min(0.45, (u.frenzy || 0) * 0.06) : 1;
              u.atkCd = st.rate * frenzyMul;
              u.swing = 180;
              const dealt = st.dmg * (1 + (u.atkBuff || 0));
              // a holy knight's blade is still steel: while a shield stands
              // his blow breaks a pip like any other (only magic from afar
              // glances off) — else a Paladin who stuns and heals could hold a
              // shielded levy forever and the wave would never end
              const holy = st.magic && !(target.guard > 0);
              const hpBefore = target.hp;
              dealDamage(g, target, dealt * onIce(target, tms), holy ? "magic" : "phys", st.magic, false, t.id, !!st.magic);
              const done = Math.max(0, hpBefore - target.hp);   // what the blow actually took off
              sfx.play("clink");
              if (st.frenzy) u.frenzy = (u.frenzy || 0) + 1;
              // lifesteal feeds on the damage actually done — none dealt (a wraith, a
              // standing shield, armour that turns it), none healed
              if (st.lifesteal && done > 0 && u.hp < u.maxHp) { u.hp = Math.min(u.maxHp, u.hp + done * st.lifesteal); u.healGlow = 200; }
              g.effects.push({ type: "spark", x: target.x, y: target.y - 6, ttl: 160, gold: !!st.magic || u.atkBuff > 0 });
              if (st.stun && Math.random() < st.stun) target.stunUntil = Math.max(target.stunUntil || 0, tms + st.stunDur);
              if (t.kind === "hero") heroHook(t.hero)?.strike?.(g, t, u, target, dealt, tms);
              if (target.dead) { u.targetId = null; u.state = "rally"; }
            }
            if (holds && !target.dead && (target.stunUntil <= tms || target.guard > 0) && target.atk > 0) {
              target.meleeCd -= sdtAll * 1000 * floodFoe(target) * armPace(target);
              if (target.meleeCd <= 0) {
                target.meleeCd = target.atkRate;
                target.atkAnim = 200;
                if (u.shield) {
                  // Guardian's Grace: the ward swallows the blow whole
                  u.shield = false; u.shieldCd = 6500;
                  g.effects.push({ type: "flash", x: u.x, y: u.y - 6, ttl: 300 });
                } else {
                  const hurt = t.kind === "hero" ? heroHook(t.hero)?.hurt : null;
                  const was = u.hp;
                  u.hp -= (hurt ? hurt(g, t, u, target.atk, target) : target.atk) * (1 - (st.armor || 0));   // (st.armor: the Gate Guard's plate)
                  drainOn(target, was - Math.max(0, u.hp), tms);
                  g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 200 });
                  sfx.play("hit");
                }
                if (u.hp <= 0) {
                  killUnit(g, t, u);
                  if (target.raisesOnKill) raiseFrom(g, target, u, tms);
                }
              }
            }
          }
        } else {
          const hx = slots[i][0], hy = slots[i][1];
          const dx = hx - u.x, dy = hy - u.y;
          const d = Math.hypot(dx, dy);
          // never step past the post: a fast unit at 4x speed would otherwise
          // overshoot it every tick and jitter there forever
          if (d > 3) { const sp = Math.min(d, (st.unitSpeed ? st.unitSpeed * 0.9 : 85) * sdt); u.x += (dx / d) * sp; u.y += (dy / d) * sp; u.face = dx >= 0 ? 1 : -1; u.state = "moving"; }
          else { u.state = "rally"; u.frenzy = 0; }
        }
      });
};

// A Knight Garrison's people for one tick. Most halls are all swordsmen
// (runMelee); a mixed company (the Crossbow Company: `bows` of its `count`
// are crossbowmen, flagged `u.bow` by syncUnits) runs each half as a band of
// its own over the same unit objects, as the Levy's upper tiers do — the
// knights hold the road, the crossbowmen loose from behind them at the
// nearest foe in reach, fliers included.
const runGarrison = (g, t, st, slots, sdt, tms) => {
  if (!st.bows) { runMelee(g, t, st, slots, sdt, tms); return; }
  const half = (keep) => ({ ...t, units: t.units.filter((u) => !!u.bow === keep) });
  const slotsOf = (keep) => slots.filter((_, i) => !!t.units[i].bow === keep);
  runMelee(g, half(false), st, slotsOf(false), sdt, tms);
  runRangedBand(g, half(true), { ...st, hp: st.bowHp, dmg: st.bowDmg, rate: st.bowRate, range: st.bowRange, ranged: true }, slotsOf(true), sdt, tms);
};

// The size of a Court Wizard's burst where his orb lands (look only): the Wizard Spire's level-2 splash
const WALL_BLAST = 30;
// ...and an apprentice's (Ysolde's retinue) a little smaller: a level-1 Spire's
const BAND_BLAST = 22;
// The Gate Ballista's chain harpoon (castle works tier 4): every third bolt carries it, but never
// into a boss or a siege ram (owner, 2026-11-30): a harpoon due while the ballista shoots at one is
// kept for its next bolt at a foe it can hold, so none is wasted on a target it would not pin.
const pinnable = (e) => !e.boss && !e.roadBlock && !e.crush;
const harpoon = (cd, bal, target) => {
  if (!bal.pin) return 0;
  cd.balShots = (cd.balShots || 0) + 1;
  if (cd.balShots < 3 || !pinnable(target)) return 0;
  cd.balShots = 0;
  return bal.pin;
};

// ---- the tick's passes, one function each ----
// (they were one 2300-line updateGame, too big for a JavaScript engine to optimise: keep each pass its own function)
const bandsAndBarricades = (g, sdt, tms) => {
  if (!g.paused && (g.phase === "combat" || g.phase === "build")) {
    // ---- the River Watch's boats are on the water from the moment it's built ----
    for (const t of g.towers) if (t.kind === "riverwatch" && isBuilt(t, g)) launchSkiffs(g, t, getStats(t));
    // ---- the bands: militia, the hero, and the Gate Guard ----
    syncGateGuard(g);
    syncBarricades(g, tms);
    // a garrison walks to its flag in the quiet of the build phase too, so a
    // new hall's knights (or a re-posted flag) take their ground before the horn
    // (in battle the combat pass below runs them)
    if (g.phase === "build") for (const t of g.towers) {
      if (t.kind !== "knight" || !isBuilt(t, g)) continue;
      syncUnits(t, g);
      runGarrison(g, t, getStats(t), unitSlots(t), sdt, tms);
    }
    syncRetinue(g);
    if (g.bands) {
      g.militiaCd = Math.max(0, (g.militiaCd || 0) - sdt * 1000);
      g.masonCd = Math.max(0, (g.masonCd || 0) - sdt * 1000);   // (the Masons' barricade recharging, actions.js placeBarricade)
      for (const b of g.bands) {
        if (b.kind === "militia") {
          // (a call with no one left standing is done with)
          if (b.units.every((u) => u.state === "dead")) { b.gone = true; continue; }
          // The horn's own timer (owner, 2026-10-07): when it is ready to sound
          // again the old call is recalled, so the horn is always on hand. Men
          // in a fight finish it first; only when none is engaged do they leave.
          // (Hale's levy keeps its own rules: no clock.)
          if (!b.levy && (g.militiaCd || 0) <= 0) {
            b.recalled = true;
          }
          if (b.recalled && !b.units.some((u) => u.state !== "dead" && (u.state === "fighting" || g.enemies.some((e) => !e.dead && e.blockedBy === u.id)))) {
            for (const u of b.units) if (u.state !== "dead") g.effects.push({ type: "poof", x: u.x, y: u.y, ttl: 350 });
            b.gone = true;
            continue;
          }
          b.life -= sdt * 1000;
          if (b.life <= 0) {
            for (const u of b.units) { if (u.state !== "dead") { releaseEnemy(g, g.enemies.find((x) => x.blockedBy === u.id)); g.effects.push({ type: "poof", x: u.x, y: u.y, ttl: 350 }); } }
            b.gone = true;
            continue;
          }
        }
        if (b.kind === "hero" && b.leaving) {
          // he runs into the castle; when he is through the gate the new hero walks out of it
          const u = b.units[0], sw = g.heroSwap?.[b.id], [gx, gy] = PTS[PTS.length - 1];
          const dx = gx - u.x, dy = gy - u.y, d = Math.hypot(dx, dy);
          const step = ((b.st?.unitSpeed || 105) * 1.5) * sdt;
          u.face = dx >= 0 ? 1 : -1;
          u.state = "moving";
          u.fade = Math.max(0, Math.min(1, (d - 4) / 26));
          if (d <= step + 3) {
            b.gone = true;
            g.effects.push({ type: "dust", x: gx, y: gy + 6, ttl: 420, r: 20 });
            if (sw) {
              const nb = fieldHero(g, sw.key, 1, gx, gy, sw.talents);
              if (nb) { nb.rally = sw.rally; nb.units[0].emerge = 0; nb.units[0].fade = 0; nb.units[0].face = -1; }
              g.effects.push({ type: "flash", x: gx, y: gy - 6, ttl: 380 });
            }
            if (g.heroSwap) { delete g.heroSwap[b.id]; if (!Object.keys(g.heroSwap).length) g.heroSwap = null; }
          } else { u.x += (dx / d) * step; u.y += (dy / d) * step; }
          continue;
        }
        if (b.kind === "hero") {
          b.st = heroStats(b.hero, b.level, b.talents);
          const u = b.units[0];
          u.maxHp = b.st.hp;
          // a hero just out of the gate solidifies as he steps into the light
          if (u.emerge !== undefined) { u.emerge += sdt; u.fade = Math.min(1, u.emerge / 0.7); if (u.fade >= 1) { delete u.emerge; delete u.fade; } }
          levelHero(g, b);
          // passive regeneration (bands.js HERO_REGEN): a share of max health a second, faster at rest
          // (the rest rate only after HURT_REST_MS unharmed: `resting`)
          if (u.state !== "dead") {
            const rest = resting(u, tms);
            if (u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * (rest ? b.st.restRegen : b.st.regen) * sdt);
            mended(u);
          }
          if (u.state === "dead") { b.deadFor = (b.deadFor || 0) + sdt * 1000; u.dash = null; }
          // abilities recharge whatever he is doing, dead or alive
          if (b.abCd) for (const k in b.abCd) b.abCd[k] = Math.max(0, b.abCd[k] - sdt * 1000);
          // Valiant Charge: he rides at his mark, trampling and throwing back
          // everything on foot in his path, and holds the spot when he arrives
          if (u.dash && u.state !== "dead") {
            const a = b.st.abil.charge;
            const dx = u.dash.tx - u.x, dy = u.dash.ty - u.y, d = Math.hypot(dx, dy);
            const step = (u.dash.speed || 380) * sdt;
            const k = d <= step ? 1 : step / d;
            const x0 = u.x, y0 = u.y, mx = dx * k, my = dy * k, m2 = mx * mx + my * my || 1;
            u.x += mx; u.y += my;
            u.face = dx >= 0 ? 1 : -1;
            u.state = "moving";
            if (Math.random() < 0.5) g.effects.push({ type: "dust", x: u.x, y: u.y + 6, ttl: 300, r: 9 });
            for (const e of g.enemies) {
              if (e.dead || e.flying || e.swimming || u.dash.hit.includes(e.id)) continue;
              // (measured to the whole of this frame's stride, so a fast ride steps over no one)
              const f = Math.max(0, Math.min(1, ((e.x - x0) * mx + (e.y - y0) * my) / m2));
              if (Math.hypot(e.x - x0 - mx * f, e.y - y0 - my * f) > a.width) continue;
              u.dash.hit.push(e.id);
              dealDamage(g, e, a.dmg * onIce(e, tms), "phys", false, false, b.id);
              if (!e.dead && !e.boss && !e.heavy) { e.dist = Math.max(0, e.dist - a.knock); releaseEnemy(g, e); }
              g.effects.push({ type: "hit", x: e.x, y: e.y - 6, ttl: 220 });
            }
            if (k === 1) { u.dash = null; u.state = "rally"; g.shake = Math.max(g.shake, 4); g.effects.push({ type: "dust", x: u.x, y: u.y + 6, ttl: 420, r: 26 }); }
            else continue;                   // mid-charge: no ordinary fighting
          }
          // the newer heroes' own doings (engine/heroes/<key>.js); true skips the fighting
          const tick = heroHook(b.hero)?.tick;
          if (tick && u.state !== "dead" && !(u.cowUntil > tms) && tick(g, b, u, sdt, tms)) continue;
        }
        const st = b.st;
        const n = st.count || 1;
        const base = [[0, -8], [-12, 6], [12, 6]];
        const slots = b.slots || base.slice(0, n).map(([dx, dy]) => [b.rally.x + dx, b.rally.y + dy]);
        if (st.bows) {
          // a mixed band (the Levy's upper tiers): the swordsmen hold the road
          // as any garrison does, the archers loose from the rear. Each half is
          // run as a band of its own over the same unit objects
          const bowAt = (u) => !!u.bow;
          const half = (keep) => ({ ...b, units: b.units.filter((u) => bowAt(u) === keep) });
          const slotsOf = (keep) => slots.filter((_, i) => bowAt(b.units[i]) === keep);
          runMelee(g, half(false), st, slotsOf(false), sdt, tms);
          runRangedBand(g, half(true), { ...st, hp: st.bow.men, dmg: st.bow.dmg, rate: st.bow.rate, range: st.bow.range, ranged: true }, slotsOf(true), sdt, tms);
        } else if (st.ranged) runRangedBand(g, b, st, slots, sdt, tms);
        else runMelee(g, b, st, slots, sdt, tms);
        // at their posts the halberdiers face the road, not the gate behind them
        if (b.kind === "gateguard") for (const u of b.units) if (u.state === "rally") u.face = -1;
        // the last tier's halberd sweeps (castle.js guards `sweep`): each man on
        // his own clock (staggered so they swing in turn), only with a foe on
        // foot in the half-circle before him (engine/heroes/hale.js `halberdSweep`, reached through its hook: importing hale.js here is a cycle)
        if (b.kind === "gateguard" && st.sweep) b.units.forEach((u, i) => {
          if (u.state === "dead" || u.hp <= 0 || u.downUntil > tms) return;
          if (u.sweepCd == null) u.sweepCd = st.sweep.every * (0.4 + 0.3 * i);
          u.sweepCd -= sdt * 1000;
          if (u.sweepCd > 0) return;
          const f = u.face < 0 ? -1 : 1, R = st.sweep.r;
          const any = g.enemies.some((e) => !e.dead && !e.flying && !e.swimming && !isRising(e, tms) && (e.x - u.x) * f >= -4 && Math.hypot((e.x - u.x) * f, (e.y - u.y) / 0.7) <= R);
          if (!any) { u.sweepCd = 0; return; }
          u.sweepCd = st.sweep.every;
          HERO_HOOKS.hale.halberdSweep(g, b, u, { ...st.sweep, k: 1 }, i, tms);
          g.sweeps = (g.sweeps || 0) + 1;
        });
      }
      g.bands = g.bands.filter((b) => !b.gone);
    }
    // the newer heroes' lingering effects (engine/heroes/<key>.js)
    for (const k in HERO_HOOKS) HERO_HOOKS[k].world?.(g, sdt, tms);
    // Arrow Volley: Wren looses `beats` flights skyward, `gap` apart after
    // her `lead`; each comes down `flight` later and strikes everything in
    // its ring once — fliers too. (The arrows linger, stuck in the ground,
    // until `until`; draw.js.)
    if (g.volleys && g.volleys.length) {
      for (const v of g.volleys) {
        while (v.loosed < v.beats && v.t0 + v.lead + v.loosed * v.gap <= tms) { v.loosed++; sfx.play("arrow"); }
        while (v.landed < v.beats && v.t0 + v.lead + v.landed * v.gap + v.flight <= tms) {
          v.landed++;
          for (const e of g.enemies) {
            if (e.dead || e.swimming || Math.hypot(e.x - v.x, e.y - v.y) > v.r) continue;
            dealDamage(g, e, v.dmg, "phys", false, false, v.src);
            if (Math.random() < 0.5) g.effects.push({ type: "hit", x: e.x, y: e.y - 6, ttl: 200 });
          }
        }
      }
      g.volleys = g.volleys.filter((v) => v.until > tms);
    }

    // (a hall still going up holds its fire, its aura and its people until
    // its person is in: isBuilt, engine/build.js)
    for (const t of g.towers) {
      if (t.kind !== "trapsmith" || !fights(t, g)) continue;
      const st = getStats(t);
      if ((t.charges || 0) < st.maxCharges) {
        t.chargeCd = (t.chargeCd ?? st.chargeEvery) - sdt * 1000;
        if (t.chargeCd <= 0) { t.charges = (t.charges || 0) + 1; t.chargeCd = st.chargeEvery; }
      }
      // level-ups can raise the ceiling; never hold more than it allows
      t.charges = Math.min(t.charges || 0, st.maxCharges);
      t.layCd = Math.max(0, (t.layCd || 0) - sdt * 1000);
      // `maxCharges` is also the most of his traps that may lie on the road
      // at once (owner, 2026-11-08): a worn-out strip makes room for the next
      let down = 0;
      if (g.phase === "combat" && (t.charges || 0) > 0 && t.layCd <= 0) for (const tr of g.traps) if (tr.byTower === t.id) down++;
      if (g.phase === "combat" && (t.charges || 0) > 0 && t.layCd <= 0 && down < st.maxCharges) {
       // a throw lays `layCount` traps for one charge (the Caltrop Field: three)
       const throwN = Math.min(st.layCount || 1, st.maxCharges - down);
       let laid = 0;
       for (let k = 0; k < throwN; k++) {
        // Density is the smith's whole argument now: he fills his stretch of
        // road rather than rationing it, so the only limit is how fast the
        // bench works. He still prefers bare ground, but 6px is "bare".
        // (road samples cached per road; traps bucketed in 30px cells, since
        // a late board carries hundreds of them and the scan was quadratic)
        if (!ROAD7 || ROAD7.len !== TOTAL_LEN) { ROAD7 = []; ROAD7.len = TOTAL_LEN; for (let d = 10; d < TOTAL_LEN - 8; d += 7) ROAD7.push([...posAt(d), angleAt(d)]); }
        const grid = new Map();
        for (const tr of g.traps) { const k = ((tr.x / 30) | 0) * 1000 + ((tr.y / 30) | 0); (grid.get(k) || grid.set(k, []).get(k)).push(tr); }
        let best = null, bestSpread = 6;
        const r2 = st.range * st.range;
        // every lane of the road, not just its crown: a trap springs on what
        // walks within 15 of it, and the outer lanes run LANE_OFF either side.
        // The smith takes the lanes in turn (middle, one side, the other), so
        // each is stocked alike; if his lane has no room, any lane will do.
        const LANES = [0, -LANE_OFF, LANE_OFF];
        const want = LANES[(t.laneIdx || 0) % 3];
        const layIn = (lanes) => { for (const [rx, ry, pa] of ROAD7) {
          if ((rx - t.x) * (rx - t.x) + (ry - t.y) * (ry - t.y) > r2) continue;
          const nx = Math.cos(pa + Math.PI / 2), ny = Math.sin(pa + Math.PI / 2);
          for (const lo of lanes) {
            const px = rx + nx * lo, py = ry + ny * lo;
            let near2 = 3600;
            const cx = (px / 30) | 0, cy = (py / 30) | 0;
            for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
              const list = grid.get((cx + i) * 1000 + cy + j);
              if (list) for (const tr of list) { const dd = (tr.x - px) * (tr.x - px) + (tr.y - py) * (tr.y - py); if (dd < near2) near2 = dd; }
            }
            const spread = Math.sqrt(near2);
            if (spread > bestSpread) { bestSpread = spread; best = [px, py, pa]; }
          }
        } };
        layIn([want]);
        if (!best) layIn(LANES);
        if (best) t.laneIdx = (t.laneIdx || 0) + 1;
        if (best) {
          // a yard with aerostats floats every Nth charge instead of burying it
          const floats = !!(st.balloon && ((t.layIdx = (t.layIdx || 0) + 1) % st.balloon === 0));
          // `a`: the road's heading there, so a spike plank can lie across it
          // a spike strip (`trapHits`) stays down and strikes up to that many
          // foes, each once (`hit`); everything else springs once and is gone
          const strip = floats ? null
            : st.trapHits ? { hitsLeft: st.trapHits, hitsMax: st.trapHits, hit: new Set() }
            : st.trapCatches ? { catchLeft: st.trapCatches, catchMax: st.trapCatches, hit: new Set(), holdId: null, holdUntil: 0, rearmAt: 0 }
            : null;
          g.traps.push({ x: best[0], y: best[1], a: best[2], byTower: t.id, branch: t.branch, rank4: t.rank4, st0: st,
            kind: floats ? "balloon" : (st.trapKind || "spike"), sky: floats, ...strip });
          laid++;
          g.effects.push({ type: "dust", x: best[0], y: best[1], ttl: 300, r: 14 });
        }
        if (!best) break;
       }
       if (laid) {
          t.charges -= 1;
          t.layCd = 420;
          sfx.play("place");
       }
      }
    }
  }
};

const HURRY = ENEMIES.goblinking.horn.hurry.speed;
const spawnFoes = (g, sdt, tms, justSpawned) => {
    while (g.spawnQueue.length && g.spawnQueue[0].at <= g.spawnTimer) {
      const s = g.spawnQueue.shift();
      // a `single` foe (the siege ram) waits its turn: while one of its kind
      // is still on the road, the next is put back a beat and tried again
      if (ENEMIES[s.type]?.single && (g.enemies.some((x) => !x.dead && x.type === s.type) || justSpawned.has(s.type))) {
        const q = { ...s, at: g.spawnTimer + 500 };
        let k = 0; while (k < g.spawnQueue.length && g.spawnQueue[k].at <= q.at) k++;
        g.spawnQueue.splice(k, 0, q);
        continue;
      }
      const e = makeEnemy(s.type, s.mult);
      if (ENEMIES[s.type]?.single) justSpawned.add(s.type);
      // a crowd pays less a head; a thinned opening (waves.js openRamp) more
      if (s.pay != null && s.pay !== 1) e.bounty = Math.max(1, Math.round(e.bounty * s.pay));
      e.born = tms;                       // the renderer fades them out of the wood
      if (s.hurry) e.hurryUntil = tms + s.hurry;   // (called by the Goblin King: he runs to catch him up)
      // a swimmer puts in at the bank nearest the gate and takes the river
      if (e.swims && RIVER_ROUTE) {
        e.swimming = true;
        e.swimD = RIVER_ROUTE.entry;
        e.swimDir = RIVER_ROUTE.dir;
        const [wx, wy] = RIVER_ROUTE.at(e.swimD);
        e.x = wx; e.y = wy; e.lane = 0;
      }
      // a longship putting out from the sea edge, or a raider it landed (rime.js)
      if (s.ship || s.landAt != null) seaborne(g, e, s, tms);
      g.enemies.push(e);
      // something that size doesn't arrive quietly
      if (e.boss) {
        g.shake = Math.max(g.shake, 6);
        sfx.play("bossHorn");
        g.effects.push({ type: "dust", x: e.x, y: e.y + 6, ttl: 420, r: 40 });
      }
    }
};

const supportAuras = (g, sdt, tms) => {
    for (const t of g.towers) {
      if (t.kind !== "support" || !fights(t, g)) continue;
      const st = getStats(t);
      // the Rimecaller line's cold between the rings of ice: a slow, and Absolute Zero's bite
      if (st.slow || st.colddps) for (const e of g.enemies) {
        if (e.dead || e.frostProof || !within(e.x - t.x, e.y - t.y, st.range)) continue;   // (cold-hardy Rime foes feel no chill: enemies.js frostProof)
        e.auraSlow = Math.max(e.auraSlow, st.slow);
        e.auraCold = Math.max(e.auraCold, st.slow);   // the only FROST slow: drawn as the cold mist
        if (st.colddps) dealDamage(g, e, st.colddps * sdt, "magic", false, true, t.id);
      }
      // the ring of ice, every form's own work (owner, 2026-12-30; the Rimecaller's alone before): slow.js has the freeze
      if (st.nova) {
        const r = st.novaR || st.range, near = (o) => Math.hypot(o.x - t.x, o.y - t.y) <= r;
        // it charges on its clock, then holds the charge until there is someone it can freeze (owner,
        // 2026-11-18: a nova only when it has someone to freeze)
        t.novaCd = Math.max(0, (t.novaCd ?? st.novaEvery * 0.5) - sdt * 1000);
        if (t.novaCd <= 0 && g.enemies.some((e) => canFreeze(e, tms, t.id) && !isRising(e, tms) && near(e))) {
          t.novaCd = st.novaEvery;
          t.castAt = tms;   // she raises her hand (halls/warden.js; picture only)
          g.effects.push({ type: "frostnova", x: t.x, y: t.y, ttl: 800, life: 800, r });
          sfx.play("nova");
          for (const e of g.enemies) {
            if (e.dead || aloft(e) || !near(e)) continue;
            const takes = canFreeze(e, tms, t.id) && !isRising(e, tms);   // (asked before the blow: it never breaks a shield anyway)
            dealDamage(g, e, soak(e, st.nova), "magic", false, false, t.id);
            if (e.dead || !takes) continue;
            const held = freezeFoe(e, st.novaFreeze, tms, t.id);
            if (!held) continue;
            if (st.brittle) { e.brittleAmp = Math.max(e.brittleUntil > tms ? e.brittleAmp || 0 : 0, st.brittle); e.brittleUntil = Math.max(e.brittleUntil, tms + st.brittleDur * held / st.novaFreeze); }
            if (st.shatter) e.shatter = { until: tms + held, r: st.shatter.r, share: st.shatter.share, src: t.id };
          }
          // the Lifebinder's ring mends as it freezes
          if (st.pulse) for (const host of unitHosts(g)) for (const u of host.units) {
            if (u.state === "dead" || u.hp >= u.maxHp || Math.hypot(u.x - t.x, u.y - t.y) > st.range) continue;
            u.hp = Math.min(u.maxHp, u.hp + u.maxHp * st.pulse); u.healGlow = 400;
          }
        }
      }
      if (st.heal || st.buff || st.shield) {
        for (const t2 of unitHosts(g)) {
          for (const u of t2.units) {
            if (u.state === "dead") continue;
            if (Math.hypot(u.x - t.x, u.y - t.y) > st.range) continue;
            if (st.heal && u.hp < u.maxHp) { u.hp = Math.min(u.maxHp, u.hp + st.heal * sdt); u.healGlow = 250; }
            if (st.buff) u.atkBuff = Math.max(u.atkBuff, st.buff);
            // Guardian's Grace: grant a ward that swallows one blow, then reforms
            if (st.shield && !u.shield && (u.shieldCd || 0) <= 0) u.shield = true;
          }
        }
      }
    }
};

const skyknights = (g, sdt, tms) => {
    for (const t of g.towers) {
      if (t.kind !== "falconry" || !fights(t, g)) continue;
      const st = getStats(t);
      if (!st.skyknight) continue;
      if (!t.eagle) t.eagle = { id: nextId(), hp: st.eagleHp, maxHp: st.eagleHp, x: t.x, y: t.y - 44, targetId: null, atkCd: 0, respawn: 0, hurtCd: 0 };
      const eg = t.eagle;
      eg.maxHp = st.eagleHp;
      if (eg.respawn > 0) {
        eg.respawn -= sdt * 1000;
        if (eg.respawn <= 0) { eg.hp = eg.maxHp; eg.x = t.x; eg.y = t.y - 44; eg.targetId = null; eg.passAt = null; }
        continue;
      }
      // which way she's flying, for the painter (last tick's travel)
      if (eg.px != null && Math.abs(eg.x - eg.px) > 0.05) eg.vx = eg.x - eg.px;
      eg.px = eg.x;
      // anything that mends knights mends the eagle: it is a unit on the field,
      // not a projectile, and a wounded bird is the whole tower being wounded
      for (const h of g.towers) {
        if (h.kind !== "support" || !isBuilt(h, g)) continue;
        const hs = getStats(h);
        if (!hs.heal || eg.hp >= eg.maxHp) continue;
        if (Math.hypot(h.x - eg.x, h.y - eg.y) > hs.range) continue;
        eg.hp = Math.min(eg.maxHp, eg.hp + hs.heal * sdt);
        eg.healGlow = 220;
      }
      for (const kt of g.towers) {
        if (kt.kind !== "knight" || eg.hp >= eg.maxHp || !isBuilt(kt, g)) continue;
        const ks = getStats(kt);
        if (!ks.heal || !kt.rally) continue;
        if (Math.hypot(kt.rally.x - eg.x, kt.rally.y - eg.y) > ks.range + 20) continue;
        eg.hp = Math.min(eg.maxHp, eg.hp + ks.heal * 0.5 * sdt);
        eg.healGlow = 220;
      }
      eg.healGlow = Math.max(0, (eg.healGlow || 0) - sdt * 1000);
      // the gryphons round her, each on its own clock (meleeCd / atkAnim, so
      // the painter plays its fight): a fresh one winds up before its lance
      if (gangOnEagle(g, eg, tms, sdt)) { eagleFalls(g, eg, st); continue; }
      let target = eg.targetId ? g.enemies.find((e) => e.id === eg.targetId && !e.dead) : null;
      // (a wraith slips her talons as it does a man's grip, and for good: they pass through it, and with a healer by her she held it for ever)
      if (target && target.blockedBy === eg.id && slipping(target, st, sdt * 1000)) { releaseEnemy(g, target); target = null; }
      if (!target) {
        eg.targetId = null;
        let best = null;
        for (const e of g.enemies) {
          if (e.dead || !e.flying || isRising(e, tms) || slips(e, st)) continue;
          if (e.blockedBy && e.blockedBy !== eg.id) continue;
          if (Math.hypot(e.x - t.x, e.y - t.y) > st.range + 40) continue;
          if (!best || e.hp > best.hp) best = e;
        }
        if (best) { eg.targetId = best.id; target = best; }
      }
      if (target) eg.passAt = null;
      eg.latched = false;
      if (!target && st.groundDmg && strafe(g, t, eg, st, tms, sdt)) continue;
      if (!target) {
        // no war in the sky: wheel home above the roost
        const wx = t.x + Math.cos(g.time * 1.1 + t.id) * 24;
        const wy = t.y - 44 + Math.sin(g.time * 1.1 + t.id) * 8;
        eg.x += (wx - eg.x) * Math.min(1, sdt * 3);
        eg.y += (wy - eg.y) * Math.min(1, sdt * 3);
        continue;
      }
      const dxE = target.x - eg.x, dyE = target.y - 12 - eg.y;
      const dE = Math.hypot(dxE, dyE);
      if (dE > 14) {
        const v = 130 * sdt;
        eg.x += (dxE / dE) * Math.min(v, dE);
        eg.y += (dyE / dE) * Math.min(v, dE);
        if (target.blockedBy === eg.id) { target.blockedBy = null; target.engaged = false; }
      } else {
        // talons in: the enemy is HELD — dragon or no dragon
        if (target.blockedBy == null || target.blockedBy === eg.id) {
          if (target.blockedBy !== eg.id || !target.engaged) { sfx.play("roc"); g.effects.push({ type: "spark", x: target.x, y: target.y - 12, ttl: 300, gold: true }); }
          target.blockedBy = eg.id; target.engaged = true;
        }
        eg.x = target.x; eg.y = target.y - 12; eg.latched = true;
        eg.atkCd -= sdt * 1000;
        if (eg.atkCd <= 0) { eg.atkCd = st.eagleRate; eg.blowAt = tms; dealDamage(g, target, st.eagleDmg, "phys", false, false, t.id); }
        // the held thing fights back: a gryphon with its lance (gangOnEagle),
        // anything else by sheer thrashing
        if (!target.airAtk) {
          eg.hurtCd -= sdt * 1000;
          if (eg.hurtCd <= 0) {
            eg.hurtCd = target.atkRate > 0 ? target.atkRate : 800;
            eg.hp -= target.atk > 0 ? target.atk : (target.boss ? 30 : 9);
            if (eg.hp <= 0) eagleFalls(g, eg, st);
          }
        }
      }
    }
};

const springTraps = (g, sdt, tms, egrid) => {
    for (let ti = g.traps.length - 1; ti >= 0; ti--) {
      const tr = g.traps[ti];
      const owner = g._towerById.get(tr.byTower);
      // a trap stays what it was laid as (`st0`): a smith who has since taken a path or a final, or been sold, does not
      // turn his old strips into ten bombs each. While his form is the same his levels, skills and the Band reach it.
      const st = owner && owner.branch === tr.branch && owner.rank4 === tr.rank4 ? getStats(owner) : tr.st0;
      const wantsFly = !!tr.sky || tr.kind === "balloon";
      // Jaws (`trapCatches`: Springworks, Guillotine Gate) bite ONE foe and
      // hold it `root` ms, then spring open and re-set, until they have made
      // `catchLeft` catches. Bosses are bitten but never held. A Guillotine's
      // catch left under `execute` of its health (not a boss) is finished, and
      // that spends the jaw. A foe is caught by the same jaw only once.
      if (tr.catchLeft != null) {
        if (tr.holdId != null) {
          const held = g.enemies.find((e) => e.id === tr.holdId);
          if (held && !held.dead && tms < tr.holdUntil) continue;
          tr.holdId = null; tr.rearmAt = tms + 300;
        }
        if (tr.catchLeft <= 0) { g.traps.splice(ti, 1); continue; }
        if (tms < tr.rearmAt) continue;
        let prey = null;
        const jx = (tr.x / 30) | 0, jy = (tr.y / 30) | 0;
        for (let i = -1; i <= 1 && !prey; i++) for (let j = -1; j <= 1 && !prey; j++) {
          const list = egrid.get((jx + i) * 1000 + jy + j);
          if (list) for (const e of list) {
            if (e.dead || e.flying || e.swimming || tr.hit.has(e.id) || Math.hypot(e.x - tr.x, e.y - tr.y) >= 15) continue;
            prey = e; break;
          }
        }
        if (!prey) continue;
        tr.hit.add(prey.id); tr.catchLeft--;
        sfx.play("trapSnap");
        g.effects.push({ type: "dust", x: tr.x, y: tr.y, ttl: 300, r: 16 });
        const bane = prey.trapBane || 0;
        dealDamage(g, prey, st.trapDmg * (bane || 1), "phys", !!bane, false, tr.byTower);
        if (prey.dead) { tr.rearmAt = tms + 300; continue; }
        if (st.execute && !prey.boss && !(prey.guard > 0) && prey.hp / prey.maxHp <= st.execute) {   // (a shield still up would swallow the finishing blow, and the jaw be spent on nothing)
          dealDamage(g, prey, prey.hp + 9999, "phys", true, false, tr.byTower);
          g.traps.splice(ti, 1);
          g.effects.push({ type: "dust", x: tr.x, y: tr.y, ttl: 340, r: 22 });
          continue;
        }
        if (prey.boss || !st.root) { tr.rearmAt = tms + 300; continue; }
        prey.stunUntil = Math.max(prey.stunUntil || 0, tms + st.root);
        tr.holdId = prey.id; tr.holdUntil = tms + st.root;
        continue;
      }
      let victim = null;
      const cx = (tr.x / 30) | 0, cy = (tr.y / 30) | 0, reach = wantsFly ? 20 : 15;
      for (let i = -1; i <= 1 && !victim; i++) for (let j = -1; j <= 1 && !victim; j++) {
        const list = egrid.get((cx + i) * 1000 + cy + j);
        if (list) for (const e of list) {
          if (e.dead || (wantsFly ? !e.flying : e.flying)) continue;
          if (Math.hypot(e.x - tr.x, e.y - tr.y) < reach) { victim = e; break; }
        }
      }
      if (!victim) continue;
      // A spike strip stays down: it strikes each foe that walks over it once,
      // light and alone (no blast), until it has struck `hitsLeft` of them
      if (tr.hitsLeft != null) {
        let struck = 0;
        for (let i = -1; i <= 1 && tr.hitsLeft > 0; i++) for (let j = -1; j <= 1 && tr.hitsLeft > 0; j++) {
          const list = egrid.get((cx + i) * 1000 + cy + j);
          if (list) for (const e of list) {
            if (tr.hitsLeft <= 0) break;
            if (e.dead || e.flying || tr.hit.has(e.id) || Math.hypot(e.x - tr.x, e.y - tr.y) >= reach) continue;
            tr.hit.add(e.id); tr.hitsLeft--; struck++;
            const bane = e.trapBane || 0;
            dealDamage(g, e, st.trapDmg * (bane || 1), "phys", !!bane, false, tr.byTower);
            if (!e.dead && st.slow) slowFoe(e, st.slow, tms + st.slowDur, tms);
          }
        }
        if (struck && (tr.hitPlink = (tr.hitPlink || 0) + 1) % 3 === 1) sfx.play("trapSnap");
        if (tr.hitsLeft <= 0) { g.traps.splice(ti, 1); g.effects.push({ type: "dust", x: tr.x, y: tr.y, ttl: 260, r: 12 }); }
        continue;
      }
      g.traps.splice(ti, 1);
      const r4 = tr.branch ? tr.branch + (tr.rank4 || "") : "";
      g.effects.push({ type: tr.branch === "b" ? "boom" : "dust", x: tr.x, y: tr.y - (wantsFly ? 14 : 0), ttl: 340, r: st.splash || 34 });
      sfx.play(tr.branch === "b" ? "boom" : "trapSnap");
      g.shake = Math.max(g.shake, tr.branch === "b" ? 4 : 2);
      // a trap's blast bites like any other: the nearest SPLASH_CAP bodies
      const caught = [];
      for (const e of g.enemies) {
        if (e.dead || (wantsFly ? !e.flying : e.flying) || isRising(e, tms)) continue;
        const dd = Math.hypot(e.x - tr.x, e.y - tr.y);
        if (dd <= (st.splash || 34)) caught.push([dd, e]);
      }
      if (caught.length > SPLASH_CAP) { caught.sort((u, v) => u[0] - v[0]); caught.length = SPLASH_CAP; }
      for (const [dd, e] of caught) {
        // the springer eats the full bite; the splash takes the rest
        const full = e === victim;
        // a guillotine finishes the nearly-dead outright
        if (full && st.execute && !e.boss && e.hp / e.maxHp <= st.execute) {
          dealDamage(g, e, e.hp + 9999, "phys", true, false, tr.byTower);
          continue;
        }
        // a foe with `trapBane` (the siege ram: traps smash its wheels) takes
        // trap blows through its armor and that many times over
        const bane = e.trapBane || 0;
        dealDamage(g, e, full ? st.trapDmg * (bane || 1) : soak(e, st.trapDmg * 0.6 * (bane || 1)), "phys", !!bane, false, tr.byTower);
        if (e.dead) continue;
        if (full && st.root && !e.boss) e.stunUntil = Math.max(e.stunUntil, tms + st.root);
        if (st.stunAll) e.stunUntil = Math.max(e.stunUntil, tms + st.stunAll);
        if (st.burn) { e.burnUntil = tms + st.burnDur; e.burnDps = st.burn; e.burnSrc = tr.byTower; }
        if (st.slow) slowFoe(e, st.slow, tms + st.slowDur, tms);
      }
      if (st.caltrops) g.grounds.push({ src: tr.byTower, x: tr.x, y: tr.y, r: 40, dps: 0, slowPct: st.caltropSlow || 0.35, until: tms + st.caltrops, kind: "caltrops" });
    }
};

// Fire, poison and burning ground: what they take off one foe this tick. `spread`: the foes not alight, for the fires that
// leap (burnSpread), gathered when the first such fire is met this tick.
const smoulder = (g, e, sdt, tms, spread) => {
  if (e.burnUntil > tms) {
    // (WX.fire: the storm's rain douses every burn, weather.js)
    dealDamage(g, e, scorch(e, e.burnDps) * WX.fire * sdt, "magic", false, true, e.burnSrc);
    // (and goes out faster in the rain: WX.burnOut)
    if (WX.burnOut > 1) { e.burnUntil -= sdt * 1000 * (WX.burnOut - 1); if (spread.cold && !(e.burnUntil > tms)) spread.cold.push(e); }
    // Wildheart Pyre / Hellburner: flames leap from burning foes to nearby unburned ones
    if (e.burnSpread) {
      const cold = spread.cold ||= [];
      for (; spread.at < g.enemies.length; spread.at++) { const o = g.enemies[spread.at]; if (!o.dead && !(o.burnUntil > tms)) cold.push(o); }   // (and whoever has risen or been tolled up since)
      let keep = 0;
      for (let k = 0; k < cold.length; k++) {
        const e2 = cold[k];
        if (e2.dead || e2.burnUntil > tms) continue;
        if (e2 !== e && within(e2.x - e.x, e2.y - e.y, 40)) {
          e2.burnUntil = tms + 1300;
          e2.burnDps = e.burnDps * 0.6;
          e2.burnSrc = e.burnSrc;          // the hall that lit it keeps the credit
        } else cold[keep++] = e2;
      }
      cold.length = keep;
    }
  } else if (e.burnSpread) e.burnSpread = false;   // (the leaping goes out with the fire that had it: a plain burn after it stays put)
  if (!e.dead && e.poisonUntil > tms) dealDamage(g, e, e.poisonDps * sdt, "magic", false, true, e.poisonSrc, false, g._towerById?.get(e.poisonSrc)?.kind === "assassin");
  // Lava and burning ground scorch anyone standing in them. Plague
  // ground is the dead's own filth — it only troubles the living knights.
  if (e.dead) return;
  for (const gr of g.grounds) {
    if (gr.kind === "plague" || (gr.kind === "fire" && e.flying)) continue;
    if (gr.until <= tms || !within(e.x - gr.x, e.y - gr.y, gr.r)) continue;
    if (gr.kind === "caltrops") { e.auraSlow = Math.max(e.auraSlow, gr.slowPct || 0.35); e.auraDrag = Math.max(e.auraDrag || 0, gr.slowPct || 0.35); continue; }
    dealDamage(g, e, (gr.kind === "lava" || gr.kind === "fire" ? scorch(e, gr.dps) * WX.fire : gr.dps) * sdt, "magic", false, true, gr.src);
  }
};

const moveFoes = (g, sdt, tms) => {
    const spread = { cold: null, at: 0 };
    const hosts = unitHosts(g);   // (who is on the field doesn't change while the foes move)
    for (const e of g.enemies) {
      if (e.dead || e.ship || e.sea) continue;    // (a longship sails by rime.js, a sea monster swims by serpent.js, not the road)
      settleSlow(e, tms);
      const ice = iced(e, tms);   // (in the ice he casts nothing: slow.js)
      if (e.regen && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + e.regen * sdt);
      // the blood moon mends the undead (engine/weather.js g.moonMend), never while they burn
      if (g.moonMend && e.hp < e.maxHp && !e.neutral && !(e.burnUntil > tms) && (e.revived || e.haunts || ENEMIES[e.type]?.faction === "hollow"))
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * g.moonMend * (ENEMIES[e.type]?.moonMend ?? 1) * sdt);
      // Goblin Shaman: a rhythmic chant mends the foes near him (the whole horde until 2026-12-22, owner)
      // Battle Chaplain: the same, but only for those near him, by a share of
      // each one's own health (capped, so a ram is not mended like a levy)
      if ((e.healAmt || e.healPct) && e.silencedUntil <= tms && !ice) {
        e.healCd = (e.healCd ?? e.healEvery * 0.6) - sdt * 1000;
        if (e.healCd <= 0) {
          e.healCd = e.healEvery;
          g.effects.push({ type: "healwave", x: e.x, y: e.y, ttl: 550, r: e.healRange || 64 });
          sfx.play("chant");
          for (const e2 of g.enemies) {
            if (e2.dead || e2.hp >= e2.maxHp || e2.noHealUntil > tms || ENEMIES[e2.type]?.noHeal) continue;   // a siege ram is never mended (owner, 2026-12-06)
            if (e.healPct && (e2.healPct || Math.hypot(e2.x - e.x, e2.y - e.y) > e.healRange)) continue;   // never a fellow healer (two chaplains held apart once out-mended a paladin for ever)
            const amt = e.healPct ? Math.min(e.healPct * e2.maxHp, e.healCap || Infinity) : e.healAmt;
            e2.hp = Math.min(e2.maxHp, e2.hp + amt);
            e2.healedFlash = tms + 450;
          }
        }
      }
      // A Lord Marshal gathers himself and charges again — no line holds him
      // for long, however many swords step up.
      if (e.trampleEvery && e.trampleLeft < e.trampleMax) {
        e.trampleCd = (e.trampleCd ?? e.trampleEvery) - sdt * 1000;
        if (e.trampleCd <= 0) { e.trampleCd = e.trampleEvery; e.trampleLeft += 1; }
      }
      // Battle Chaplain: lays a ward over the soldiers around him that eats one
      // blow each. Re-cast on a rhythm, so killing him is the only real answer.
      // The Aegis Magister casts the same way, wider, and lays one more shield
      // (`wardStep`) on everyone around him, up to three, his own among them;
      // a warder with no wardStep tops every shield back up to wardHits.
      if (e.wardEvery && e.silencedUntil <= tms && !ice) {
        e.wardCd = (e.wardCd ?? e.wardEvery * (e.wardFx === "aegis" ? 0.25 : 0.5)) - sdt * 1000;
        if (e.wardCd <= 0) {
          e.wardCd = e.wardEvery;
          g.effects.push({ type: "wardwave", x: e.x, y: e.y, ttl: e.wardFx === "aegis" ? 800 : 550, r: e.wardRange, kind: e.wardFx || "ward" });
          sfx.play("ward");
          for (const e2 of g.enemies) {
            if (e2.dead || e2.neutral || (e2 === e && !e.wardSelf) || Math.hypot(e2.x - e.x, e2.y - e.y) > e.wardRange) continue;
            const was = e2.guard || 0;
            // (a stepping warder lays one a cast on the others but tops HIMSELF
            // back up to full every cast: the Aegis Magister, owner 2026-11-08)
            // (a foe born with more pips than the ward lays, the Lord Marshal's 5,
            // is topped back up to his own; owner, 2026-11-27)
            const cap = Math.max(e.wardHits, e2.guardMax || 0);
            e2.guard = e.wardStep && e2 !== e ? Math.max(was, Math.min(cap, was + e.wardStep)) : Math.max(was, e.wardHits);
            if (e2.guard > was) e2.guardFlash = tms + 400;
          }
        }
      }
      // Gravecaller / Hollow King: the bell tolls, and fresh dead climb out of
      // the road itself just behind the caller. No corpses required — this is
      // where the flood comes from, and why the caller dies first.
      if (e.summonEvery && e.silencedUntil <= tms && !ice) {
        e.summonCd = (e.summonCd ?? e.summonEvery * 0.6) - sdt * 1000;
        if (e.summonCd <= 0) {
          e.summonCd = e.summonEvery;
          if (e.rouse) e.rousedUntil = tms + e.rouse.ms;
          if (e.summonAtStart) {
            // a horn: the party streams out of the wood at the head of the road,
            // each a tenth of a second behind the last, paying half
            const at0 = g.spawnTimer;
            if (e.horn) { for (const c of hornCall(e)) g.spawnQueue.push({ ...c, at: at0 + 200 + c.at, mult: e.mult }); g.kingHorns = (g.kingHorns || 0) + 1; hornDaze(g, e, tms); }   // (the Goblin King: some of every tribe)
            else for (let i = 0; i < e.summonCount; i++) g.spawnQueue.push({ type: e.summonType, at: at0 + 200 + i * 110, mult: e.mult, pay: 0.5 });
            g.spawnQueue.sort((p, q) => p.at - q.at);
            g.effects.push({ type: "toll", x: e.x, y: e.y - 12, ttl: e.horn ? 900 : 550, r: e.horn ? ENEMIES[e.type].horn.daze.r : 52, horn: true });   // (a horn or a war-cry: the rings, no bell)
            sfx.play("horn");
          } else {
          // (a toll ahead packs its dead into ~80 of road, so a caller standing
          // off 100 from your line never raises them behind it; and never so near
          // the gate that one costs a life the moment it is made)
          const step = e.summonAhead ? Math.min(7, 64 / Math.max(1, e.summonCount - 1)) : 7;
          for (let i = 0; i < e.summonCount; i++) {
            const u = spawnAt(g, e.summonType, e.mult * 0.8, e.summonAhead ? Math.min(TOTAL_LEN - LEAK_BACK - 30, e.dist + 16 + i * step) : e.dist - 14 - i * 7, tms);
            u.bounty = Math.max(1, Math.ceil(u.bounty / 2)); // conjured chaff pays half
            u.conjured = true;   // the dead: your soldiers fight them first (freeRisen)
            g.effects.push({ type: "raise", x: u.x, y: u.y, fy: u.y + u.size * 0.55, ttl: 600, life: 600 });
          }
          g.effects.push({ type: "toll", x: e.x, y: e.y, ttl: 550, r: 46 });
          sfx.play("toll");
          }
        }
      }
      // Necromancer: calls the fallen of this wave back to their feet at FULL strength, the nearest within NECRO_REACH (up to 5 every raiseEvery; the first at once; the clock only starts when a raise lands, so he is ready the moment one falls). 2026-10-05: reach 400 -> infinite, half -> full health, 3.8 -> 3 s, stands off soldiers (standOff) instead of fighting
      if (e.raiseEvery && e.silencedUntil <= tms && !ice) {
        e.raiseCd = (e.raiseCd ?? 0) - sdt * 1000;
        if (e.raiseCd <= 0) {
          // 2026-11-27 (owner): the NEAREST of this wave's dead within
          // NECRO_REACH of him (was the newest, anywhere on the board), so
          // they get up round him, in your knights' faces, while he walks on
          const near = [];
          for (const c of g.corpses) {
            if (c.wave !== g.wave) continue;   // only this wave's dead
            const d = Math.abs(c.dist - e.dist);   // counted ALONG THE ROAD, ahead or behind
            if (d <= NECRO_REACH) near.push([d, c]);
          }
          near.sort((a, b) => a[0] - b[0]);
          let raised = 0;
          for (const [, c] of near.slice(0, RAISE_MOST)) {
            g.corpses.splice(g.corpses.indexOf(c), 1);
            raised++;
            const u = makeEnemy(c.type, 1);
            u.hp = u.maxHp = Math.max(1, Math.round(c.hp0));
            u.dist = c.dist; u.lane = c.lane; u.x = c.x; u.y = c.y;
            u.bounty = Math.ceil(u.bounty / 2);
            u.revived = true;
            u.raisedBy = e.id;   // and falls when he does (actions.js dealDamage)
            if (c.sprite) u.sprite = c.sprite;   // it rises in the look it fell in
            // it climbs out of the ground on the spot, slowly (the wraith's
            // rising, only longer): held there, sunk and faded, then it walks
            u.born = tms - 400;
            u.riseAt = tms; u.riseMs = NECRO_RISE_MS; u.riseX = c.x; u.riseY = c.y;
            g.enemies.push(u);
            g.effects.push({ type: "raise", x: c.x, y: c.y, fy: c.y + u.size * 0.55, ttl: NECRO_RISE_MS, life: NECRO_RISE_MS });
            sfx.play("raise");
          }
          e.raiseCd = raised ? e.raiseEvery : 0;   // nothing to raise: stay ready
        }
      }
      smoulder(g, e, sdt, tms, spread);
      if (e.dead) continue;
      e.atkAnim = Math.max(0, e.atkAnim - sdt * 1000);
      // discipline and dead weight: sergeants and rams shrug off the chill and
      // the shock that stop everything else
      // (a standing shield shrugs off every status: stun and slow do nothing to a shielded foe)
      const stunned = e.stunUntil > tms && !e.immStun && !(e.guard > 0);
      // a gryphon at war with a war-eagle hangs in the air to fight her
      const held = (e.blockedBy && e.engaged) || !!e.airFight || !!e.seized || e.pinUntil > tms || !!e.net;   // (e.net: in the Masons' net)   // (e.pinUntil: the Gate Ballista's chain harpoon)   // (e.seized: in a sea monster's grip, serpent.js)
      // ---- the river road ----
      // A swimmer answers to the current, not the highway: it paddles to the
      // crossing, climbs the bank there, and joins the march already past
      // everything you built between the gate and the bridge.
      if (e.swimming) {
        if (!stunned) {
          const slowW = e.guard > 0 ? 0 : Math.max(e.chillUntil > tms ? e.chillPct : 0, e.auraChill || 0, e.immSlow ? 0 : Math.max(e.slowUntil > tms ? e.slowPct : 0, e.auraSlow || 0));
          e.swimD += e.speed * 0.85 * (1 - slowW) * sdt * e.swimDir;
        }
        const done = e.swimDir > 0 ? e.swimD >= RIVER_ROUTE.exitSwim : e.swimD <= RIVER_ROUTE.exitSwim;
        if (done) {
          e.swimming = false;
          e.dist = RIVER_ROUTE.exitRoad;
          e.lane = pickLane(e.boss || !!e.roadBlock);
          g.effects.push({ type: "dust", x: e.x, y: e.y, ttl: 420, r: 20 });
        } else {
          const [wx, wy] = RIVER_ROUTE.at(e.swimD);
          const [nx] = RIVER_ROUTE.at(e.swimD + e.swimDir * 6);
          e.x = wx; e.y = wy;
          e.face = nx >= wx ? 1 : -1;
          continue;                       // no road position, no leak check
        }
      }
      // Archers hold their ground while any friendly soldier or hero is in
      // reach, shooting from afar; once none is left standing they march on.
      // (`aiming` is last frame's answer; a budget of standing still per foe
      // keeps a healer's stalemate from holding a wave open for ever: STAND_MS)
      const standing = ((e.rangedAtk || e.standOff) && e.aiming && (e.pauseLeft ??= e.rangedAtk ? ARCHER_STAND_MS : STAND_MS) > 0) || (e.clawing && (e.clawLeft ??= 22000) > 0);
      if (standing) { if (e.clawing) e.clawLeft -= sdt * 1000; else e.pauseLeft -= sdt * 1000; }
      // a captain who follows his column waits for it when it falls behind him
      const waiting = !standing && e.followColumn && !stunned && !held && (e.waitLeft ??= COLUMN_WAIT_MS) > 0 && columnBehind(g, e);
      if (waiting) e.waitLeft -= sdt * 1000;
      const rising = e.riseAt !== undefined && tms - e.riseAt < e.riseMs;
      // the Warchief stops for his horn: he plants the banner, blows, takes it up again and marches on (`summonHalt`)
      const calling = e.summonHalt && e.silencedUntil <= tms && e.summonCd != null && (e.summonCd <= e.summonHalt[0] || e.summonEvery - e.summonCd < e.summonHalt[1]);
      if (!stunned && !held && !standing && !waiting && !rising && !calling && !(e.haltUntil > tms)) {
        // (chill: a Warden's ice on whoever it can't freeze; auraChill: Ysolde's Frost Aura; they slow even the slow-proof, bosses and the Rime Clans' giants alike)
        const slow = e.guard > 0 ? 0 : Math.max(e.chillUntil > tms ? e.chillPct : 0, e.auraChill || 0, e.immSlow ? 0 : Math.max(e.slowUntil > tms ? e.slowPct : 0, e.auraSlow || 0));
        // (WX: weather.js — a squall's flierSpeed, the storm's mud (foeSpeed: ground foes
        // only, never fliers or ships); 1 on a clear day)
        // (a ram sinks deeper in the mud, WX.ramMud; and anyone wades slower through a flooded stretch, floodFoe)
        const step = e.speed * (1 + (e.bannerSpeed || 0)) * (1 - slow) * sdt * (e.flying ? WX.flierSpeed : e.swimming || e.ship ? 1 : WX.foeSpeed * (e.roadBlock ? WX.ramMud : 1)) * floodFoe(e);
        // every foe walks its OWN lane at its own speed: round a bend the
        // inside lane is shorter, so a foe on it gains road on its neighbours
        // and the outside lane loses some — the column staggers itself.
        // (Stepping the centre line instead made inside lanes crawl.)
        // `stretch` is how much lane ground one unit of road holds here.
        let stretch = 1;
        if (e.lane && !e.airline) {
          // (where he stands on his lane is where the last tick put him, unless something moved him since)
          let x0 = e.px, y0 = e.py;
          if (e._ld !== e.dist || e._ll !== e.lane) [x0, y0] = lanePos(e.dist, e.lane);
          const [x1, y1] = lanePos(Math.min(TOTAL_LEN, e.dist + 4), e.lane);
          if (e.dist + 4 <= TOTAL_LEN) stretch = Math.max(0.4, Math.min(2.5, Math.hypot(x1 - x0, y1 - y0) / 4));
        }
        // a company marches together: a chaplain keeps the pace of the
        // soldiers around him so he stays inside the column
        let pace = 1;
        if (e.packRange) {
          let n = 0, sum = 0;
          for (const o of g.enemies) {
            if (o.dead || o === e || o.packRange || o.flying || o.boss || o.roadBlock || o.neutral) continue;
            if (!within(o.x - e.x, o.y - e.y, e.packRange)) continue;
            n++; sum += o.speed * (1 + (o.bannerSpeed || 0));
          }
          if (n >= 2) pace = Math.min(e.paceMax, (sum / n) / Math.max(1, e.speed * (1 + (e.bannerSpeed || 0))));
        }
        // a foe a step slower than his company (`paceK`, the necromancer 0.87: owner, 2026-11-27,
        // he kept ending up in front of his horde) drifts back into it instead of leading it
        pace *= e.paceK || 1;
        // never onward past a ram's rear, never backward for it either
        e.dist = Math.min(e.dist + (step * pace) / stretch, Math.max(e.capDist, e.dist));
      }
      if (g.barricades && g.barricades.length && !e.flying && !e.swimming && !rising) barricadePass(g, e, stunned, sdt, tms);
      const [nx, ny, a] = foePos(e, e.dist, e.lane);
      // the walk cycle follows the ground actually covered, so no foot slides
      if (e.px != null) e.gait = (e.gait || 0) + Math.hypot(nx - e.px, ny - e.py) / 14;
      e.px = nx; e.py = ny; e._ld = e.dist; e._ll = e.airline ? null : e.lane;
      e.x = nx; e.y = ny;
      // a wraith rising from a fallen knight stays over the body until it is up
      if (rising) {
        const k = (tms - e.riseAt) / e.riseMs, s = Math.max(0, (k - 0.6) / 0.4);
        e.x = e.riseX + (nx - e.riseX) * s; e.y = e.riseY + (ny - e.riseY) * s;
      }
      // ...and closes on her side of the sky, off its lane, easing back after
      if (e.airAtk) {
        const k = Math.min(1, sdt * 5);
        e.airOx += ((e.airFight ? e.airTx : 0) - e.airOx) * k;
        e.airOy += ((e.airFight ? e.airTy : 0) - e.airOy) * k;
        e.x += e.airOx; e.y += e.airOy;
      }
      if (!held && Math.abs(Math.cos(a)) > 0.3) e.face = Math.cos(a) >= 0 ? 1 : -1;
      // a gryphon back from an air fight turns to its road again, even where
      // the road runs straight up or down the board
      if (e.airAtk) { if (held) e.airWas = true; else if (e.airWas) { e.airWas = false; e.face = e.walkFace || e.face; } else e.walkFace = e.face; }
      // Crossbowmen: they shoot your knights from outside sword reach and
      // never break stride to do it. Nothing blocks this — only killing them.
      if (e.rangedAtk && !stunned) {
        e.rangedCd -= sdt * 1000 * floodFoe(e) * armPace(e);
        {
          let mark = null, markTower = null, bd = e.rangedRange, grip = false;
          for (const t of hosts) {
            const blade = t.kind === "assassin";
            for (const u of t.units) {
              // a Covert blade is a mark only while it stands ON the road
              // cutting at someone (owner, 2026-11-09); one in the grass, or
              // on its way, is no line to stand and shoot at
              if (u.state === "dead" || (blade && u.state !== "fighting")) continue;
              const d = Math.hypot(u.x - e.x, u.y - e.y);
              // (a harpooner looks first for a man who is holding someone, and never throws at one already roped)
              if (e.haul && (d > e.rangedRange || u.haul)) continue;
              const g1 = !!e.haul && haulable(t, u) && u.targetId != null && u.state === "fighting";
              if ((e.haul && g1 !== grip ? g1 : d < bd) && (!blade || nearestOnPath(u.x, u.y).d <= PATH_HALF)) { bd = d; mark = u; markTower = t; grip = g1; }
            }
          }
          // ...but only while its company is still ahead of it (owner, 2026-11-27: the
          // last bowmen of a wave stood off picking at the knights after the column was
          // dead); with no comrade on foot further down the road it marches on into
          // them, still shooting as it walks
          e.aiming = !!mark && frontOf(g, tms) > e.dist;
          // the harpooner stands only for the throw and the pull, and walks with his company between throws; a mark
          // that comes into reach with his arm ready still gives him his wind-up (the player's warning)
          if (e.haul) {
            if (mark && !e.blockedBy && e.rangedCd < HAUL_WIND && !e.winding) { e.rangedCd = HAUL_WIND; e.winding = true; }
            if (!mark) e.winding = false;
            e.aiming = !e.blockedBy && ((!!mark && e.rangedCd <= HAUL_WIND) || e.rangedRate - e.rangedCd < HAUL_HOLD);
            if (e.blockedBy) mark = null;            // (with a man on him he has only the point of it: his blow, `atk`)
          }
          // standing to shoot, the bow follows its mark between shots (e.aimDeg)
          if (mark) {
            e.markAt = tms;   // (for his picture only: render/enemies.js draws him shooting as he walks)
            e.face = mark.x >= e.x ? 1 : -1;
            const W = planShot(null, tms, foeFeet(e), e.face, foeKey(e), foeShotFrom(e), 0, [mark.x, mark.y - 8]);
            e.aimDeg = quantAim(easeAim(e._ar || (e._ar = {}), "a", W.deg, sdt));
          }
          if (mark && e.rangedCd <= 0) {
            e.rangedCd = e.rangedRate;
            e.atkAnim = 220;
            e.face = mark.x >= e.x ? 1 : -1;
            const [qx, qy] = foeShotFrom(e);   // from the crossbow's nose / the bow hand
            const P = planShot(null, tms, foeFeet(e), e.face, foeKey(e), [qx, qy], 0, [mark.x, mark.y - 8], e._ar?.a);   // (aimed; `e.aimDeg` is what its figure holds)
            e.aimDeg = quantAim(e._ar?.a ?? P.deg);
            if (e.haul) throwRope(g, e, mark, markTower, tms);
            else g.effects.push({ type: "bolt", x: P.mx, y: P.my, tx: P.ax, ty: P.ay, ttl: 170, arrow: e.type === "bonearcher" ? "grave" : e.type === "slinger" ? "stone" : undefined });
            sfx.play("enemyBolt");
            if (mark.shield) {
              mark.shield = false; mark.shieldCd = 6500;
              g.effects.push({ type: "flash", x: mark.x, y: mark.y - 6, ttl: 300 });
            } else {
              const was = mark.hp;
              mark.hp -= e.rangedAtk * (e.calmAtk ? e.atk / e.calmAtk : 1);   // (a slinger under the Warchief's horn)
              drainOn(e, was - Math.max(0, mark.hp), tms);   // the Head Necromancer's beam drinks what it takes
              g.effects.push({ type: "hit", x: mark.x, y: mark.y - 10, ttl: 200 });
              if (mark.hp <= 0) killUnit(g, markTower, mark);
            }
          }
        }
      }
      // A standoff foe (the necromancer, the Aegis Magister) never shoots: it keeps `standOff`
      // away from any soldier or hero, letting its dead / its column do the fighting
      if (e.standOff && !e.rangedAtk && !stunned) {
        let near = false;
        for (const t of hosts) {
          if (t.kind === "assassin") continue;   // (nor does he hang back from one)
          for (const u of t.units) if (u.state !== "dead" && Math.hypot(u.x - e.x, u.y - e.y) < e.standOff) { near = true; break; }
          if (near) break;
        }
        // a captain who follows his column (`followColumn`: the Aegis Magister)
        // stops hanging back once most of it has marched on past your soldiers
        // (owner, 2026-11-08: he waited at the first knights while the column
        // walked on without its shields): he goes after it, past the fight
        if (near && e.followColumn && columnGone(g, e)) near = false;
        if (near && columnSpent(g, e)) near = false;
        e.aiming = near;
      }
      if ((!e.rangedAtk && !e.standOff) || stunned) e.aiming = false;
      // Wraiths bunch up: any soldier within reach draws every wraith that
      // passes, and they all claw at it at once (no blocker is needed, so one
      // knight can be swarmed by many — and each one it kills raises another)
      if (e.swarms && !stunned && !held) {
        let prey = null, host = null, pd = e.swarms;
        for (const t of hosts) for (const u of t.units) {
          // (never a River Watch boat: owner, 2026-11-20, wraiths swooped on the skiffs)
          if (u.state === "dead" || t.kind === "assassin" || t.kind === "riverwatch") continue;
          const d = Math.hypot(u.x - e.x, u.y - e.y);
          if (d < pd) { pd = d; prey = u; host = t; }
        }
        e.clawing = !!prey;
        if (prey) {
          e.face = prey.x >= e.x ? 1 : -1;
          e.meleeCd -= sdt * 1000 * floodFoe(e) * armPace(e);
          if (e.meleeCd <= 0) {
            e.meleeCd = e.atkRate;
            e.atkAnim = 200;
            if (prey.shield) {
              prey.shield = false; prey.shieldCd = 6500;
              g.effects.push({ type: "flash", x: prey.x, y: prey.y - 6, ttl: 300 });
            } else {
              const was = prey.hp;
              prey.hp -= e.atk;
              drainOn(e, was - Math.max(0, prey.hp), tms);
              g.effects.push({ type: "hit", x: prey.x, y: prey.y - 10, ttl: 200 });
              sfx.play("hit");
            }
            if (prey.hp <= 0) { killUnit(g, host, prey); if (e.raisesOnKill) raiseFrom(g, e, prey, tms); }
          }
        }
      } else if (e.swarms) e.clawing = false;
      if (e.dist >= TOTAL_LEN - LEAK_BACK) {
        e.dead = true;
        const dmgC = e.castleDmg || 1;
        // the sandbox's unbreakable castle counts the blow but keeps its walls
        if (!SANDBOX?.invincible) g.lives -= dmgC;
        if (g.run) g.run.leaks += 1;
        g.shake = 5 + dmgC * 2.5;
        g.effects.push({ type: "leak", x: e.x - 10, y: e.y, ttl: 700, text: `-${dmgC}` });
        sfx.play("leak");
        // (a city's gate is an arch the foes walk in under: seen going on through it, a picture only; draw.js)
        if (cityOf()) g.effects.push({ type: "goin", x: e.x, y: e.y, ttl: 2600, e: { ...e, dead: false, blockedBy: null, engaged: false, goingIn: true } });
        // something got through the gate: stone dust and a hit on the wall
        g.effects.push({ type: "dust", x: e.x, y: e.y, ttl: 400, r: 18 + dmgC * 5 });
        g.effects.push({ type: "flash", x: e.x, y: e.y - 8, ttl: 320 });
        if (g.lives <= 0) { g.lives = 0; g.phase = "lost"; sfx.play("lost"); }
      }
    }
};

const castleWorks = (g, sdt, tms) => {
    if (g.castle) {
      const [gx, gy] = PTS[PTS.length - 1];
      // their reach is counted in STEPS ALONG THE ROAD back from the gate (owner, 2026-11-18), not a
      // circle round it, so a winding board gives no more than a straight one; every foe, fliers
      // too, walks by its road distance (lanePos(e.dist)); a river swimmer has none, so the straight line
      // (a `faint` foe is made out from the wall, too, only at that share of its reach)
      const steps = (e) => (e.swimming ? Math.hypot(e.x - gx, e.y - gy) : TOTAL_LEN - e.dist) / (e.faint || 1);
      g.castleCd = g.castleCd || { archers: 0, ballista: 0, shot: 0 };
      const cd = g.castleCd;
      const bows = workTier(g.castle, "archers", g.castleRanks);
      if (bows) {
        // the wall bowmen follow the nearest foe between shots (cd.aimDeg[slot], eased)
        {
          let near = null, nd = Infinity;
          for (const e of g.enemies) { if (e.dead || e.neutral || e.submerged || isRising(e, tms)) continue; const d = steps(e); if (d < bows.range && d < nd) { nd = d; near = e; } }
          if (near) {
            const sp = bowmenSpots(gy, bows.count), ar = cd._ar || (cd._ar = {});
            for (let k = 0; k < sp.length; k++) {
              const sy2 = sp[k] ?? gy;
              const W = planShot(near, tms, wallFeet(BOW_X, sy2), -1, wallKey(!!bows.pierce), wallArrowFrom(BOW_X, sy2, !!bows.pierce), 460);
              (cd.aimDeg || (cd.aimDeg = []))[k] = quantAim(easeAim(ar, "w" + k, W.deg, sdt));
            }
          }
        }
        cd.archers -= sdt * 1000;
        if (cd.archers <= 0) {
          let best = null, bd = Infinity;
          for (const e of g.enemies) { if (e.dead || e.neutral || e.submerged || isRising(e, tms)) continue; const d = steps(e); if (d < bows.range && d < bd) { bd = d; best = e; } }
          if (best) {
            cd.archers = bows.rate / bows.count;
            cd.shot = (cd.shot + 1) % bows.count;
            const spots = bowmenSpots(gy, bows.count);
            const sy = spots[cd.shot % spots.length] ?? gy;
            // when each bowman last loosed: the wall draws him drawing his
            // next shot while there is something to shoot, and at ease after
            (cd.loosed || (cd.loosed = []))[cd.shot % spots.length] = tms;
            const [wx, wy] = wallArrowFrom(BOW_X, sy, !!bows.pierce);   // from his bow hand
            // aimed: `cd.aimDeg[slot]` is the angle the wall bowman at that slot holds (castle.js draws it)
            const P = planShot(best, tms, wallFeet(BOW_X, sy), -1, wallKey(!!bows.pierce), [wx, wy], 460, undefined, cd._ar?.["w" + (cd.shot % spots.length)]);
            (cd.aimDeg || (cd.aimDeg = []))[cd.shot % spots.length] = quantAim(cd._ar?.["w" + (cd.shot % spots.length)] ?? P.deg);
            g.projectiles.push({ id: nextId(), x: P.mx, y: P.my, straight: true, targetId: best.id, tx: P.ax, ty: P.ay, speed: 460, delay: 0, dmg: bows.dmg, dtype: "phys", pierce: !!bows.pierce, splash: 0, burn: 0, burnDur: 0, slow: 0, slowDur: 0, kind: "arrow", src: null, big: !!bows.pierce });
            sfx.play("arrow");
          }
        }
      }
      const bal = workTier(g.castle, "ballista", g.castleRanks);
      if (bal) {
        // the ballistae swing to the heaviest foe in reach between bolts (cd.balAim[slot], world angle, eased)
        {
          let big = null, bh = -1;
          for (const e of g.enemies) { if (e.dead || e.neutral || e.submerged || isRising(e, tms)) continue; const d = steps(e); if (d < bal.range && e.hp > bh) { bh = e.hp; big = e; } }
          if (big) {
            const ar = cd._ar || (cd._ar = {});
            for (let k = 0; k < (bal.twin ? 2 : 1); k++) {
              const [bx2, by2] = ballistaNose(ballistaSpots(gy, bal.twin)[k], cd.balAim?.[k]);
              const [lx2, ly2] = leadPoint(big, bx2, by2, 560, tms);
              (cd.balAim || (cd.balAim = []))[k] = easeAim(ar, "b" + k, Math.atan2(ly2 - by2, lx2 - bx2) * 180 / Math.PI, sdt, true) * Math.PI / 180;
            }
          }
        }
        cd.ballista -= sdt * 1000;
        if (cd.ballista <= 0) {
          let best = null, bh = -1;
          for (const e of g.enemies) { if (e.dead || e.neutral || e.submerged || isRising(e, tms)) continue; const d = steps(e); if (d < bal.range && e.hp > bh) { bh = e.hp; best = e; } }
          if (best) {
            cd.ballista = bal.rate / (bal.twin ? 2 : 1);
            cd.bow = ((cd.bow ?? 0) + 1) % 2;   // (whose turn: a count of the ballistae's own, not the bowmen's `shot`)
            // the bolt leaves the ballista drawn on the gate tower's open top
            const [bx, by] = ballistaNose(ballistaSpots(gy, bal.twin)[bal.twin ? cd.bow : 0], cd.balAim?.[bal.twin ? cd.bow : 0]);
            // aimed straight at where the foe will be; `cd.balAim[slot]` is the world angle of its line (castle.js)
            const [lax, lay2] = leadPoint(best, bx, by, 560, tms);
            const bk = bal.twin ? cd.bow : 0, ar2 = cd._ar || (cd._ar = {});
            if (ar2["b" + bk] == null) ar2["b" + bk] = Math.atan2(lay2 - by, lax - bx) * 180 / Math.PI;
            (cd.balAim || (cd.balAim = []))[bk] = ar2["b" + bk] * Math.PI / 180;
            g.projectiles.push({ id: nextId(), x: bx, y: by, straight: true, targetId: best.id, tx: lax, ty: lay2, speed: 560, delay: 0, dmg: bal.dmg, dtype: "phys", pierce: true, splash: 0, burn: 0, burnDur: 0, slow: 0, slowDur: 0, kind: "arrow", src: null, big: true, royal: true, pin: harpoon(cd, bal, best), breaker: bal.breaker || null, ox: bx, oy: by });   // (the harpoon: every third bolt, owner)
            sfx.play("bolt");
          }
        }
      }
      // the Masons' net launcher (castle.js masons `net`, tier 4; reworked 2026-11-18, owner: "more
      // like barriers"): it throws only at a flier over a standing barricade row (within `zone` road
      // steps of one), never a boss, and reloads `every` ms. The flier comes down into the net on the road
      // (`flying` off, held in place, e.net = { hp, maxHp }) and flails at it (its own blow on its own
      // clock, `atkAnim` plays its fight frames) until the net breaks: then it flies on. Killed in it,
      // the net goes down with it. Ground halls and the halberdiers' sweep reach it meanwhile; no
      // halberdier holds it (the net does).
      const mason = workTier(g.castle, "masons", g.castleRanks);
      for (const e of g.enemies) {
        if (!e.net || e.dead) continue;
        if (e.stunUntil > tms) continue;
        e.meleeCd -= sdt * 1000 * armPace(e);
        if (e.meleeCd > 0) continue;
        e.meleeCd = e.atkRate || 900;
        e.atkAnim = 200;
        e.net.hp -= Math.max(15, e.atk || 0, e.airAtk || 0);   // (a gryphon tears with its air blow; clawless fliers struggle at 15)
        g.effects.push({ type: "hit", x: e.x + (Math.random() - 0.5) * 8, y: e.y - 6, ttl: 180 });
        // the net's barbs cut it as it struggles, as the barricade's spikes do (owner, 2026-11-18)
        if (mason) dealDamage(g, e, mason.thorns, "phys", false, false, null);
        if (e.dead) continue;
        if (e.net.hp <= 0) {
          // torn free: it flies on, and no net takes it again (owner: a bat caught again the moment it
          // got loose, for ever)
          e.net = null; e.flying = true; e.netFree = true;
          g.effects.push({ type: "dust", x: e.x, y: e.y, ttl: 380, r: 16 });
          sfx.play("whistle");
        }
      }
      const rows = (g.barricades || []).filter((r) => r.segs.some((sg) => sg.hp > 0));
      if (mason?.net && rows.length) {
        cd.net = (cd.net ?? 0) - sdt * 1000;
        if (cd.net <= 0) {
          let best = null, bd = Infinity;
          for (const e of g.enemies) {
            if (e.dead || !e.flying || e.boss || e.neutral || e.net || e.netFree || isRising(e, tms)) continue;
            const off = Math.min(...rows.map((r) => { if (!e.airline) return Math.abs(e.dist - r.dist); const [rx, ry] = posAt(r.dist); return Math.hypot(e.x - rx, e.y - ry); }));   // (a flier off the road: as the crow flies)
            if (off <= mason.net.zone && off < bd) { bd = off; best = e; }
          }
          if (!best) cd.net = 0;
          else {
            cd.net = mason.net.every;
            g.effects.push({ type: "bolt", x: gx + 6, y: gy - 30, tx: best.x, ty: best.y, ttl: 170, arrow: "quarrel" });
            releaseEnemy(g, best);
            best.flying = false; best.net = { hp: mason.net.hp, maxHp: mason.net.hp };
            best.meleeCd = best.atkRate || 900;
            best.stunUntil = Math.max(best.stunUntil || 0, tms + 600);   // (the fall knocks the wind out of it)
            g.effects.push({ type: "dust", x: best.x, y: best.y + 6, ttl: 420, r: 18 });
            g.netted = (g.netted || 0) + 1;
            sfx.play("hit");
          }
        }
      }
      // the Court Wizards (castle.js wizards): each on the top of a wall tower,
      // each on his own clock (cd.wiz[k]: ms to his next cast; cd.wizAt[k]: when
      // he last cast, for the wall's figure), an arcane orb at the most armoured
      // foe in reach of the gate, then the nearest; the last tier's bolt chains
      const wiz = workTier(g.castle, "wizards", g.castleRanks);
      if (wiz) {
        const spots = wizardSpots(gy, wiz.count, bows ? bows.count : 0);
        const wcd = cd.wiz || (cd.wiz = []), wat = cd.wizAt || (cd.wizAt = []);
        for (let k = 0; k < spots.length; k++) {
          if (wcd[k] == null) wcd[k] = wiz.rate * (0.5 + 0.5 * k / Math.max(1, spots.length));
          wcd[k] -= sdt * 1000;
          if (wcd[k] > 0) continue;
          let best = null, ba = -1, bd = Infinity;
          for (const e of g.enemies) {
            if (e.dead || e.neutral || e.submerged || isRising(e, tms)) continue;
            const d = steps(e);
            if (d > wiz.range) continue;
            const a = e.armor || 0;
            if (a > ba + 1e-6 || (Math.abs(a - ba) < 1e-6 && d < bd)) { ba = a; bd = d; best = e; }
          }
          if (!best) { wcd[k] = 0; continue; }
          wcd[k] = wiz.rate;
          wat[k] = tms;
          g.wallCasts = (g.wallCasts || 0) + 1;
          const [sx, sy] = courtWizardTip(spots[k], -1, wiz.chain ? "archmage" : "court");
          g.projectiles.push({
            id: nextId(), x: sx, y: sy, targetId: best.id, tx: best.x, ty: best.y, speed: 300, delay: 0,
            dmg: wiz.dmg, dtype: "magic", pierce: false, splash: 0, burn: 0, burnDur: 0, slow: 0, slowDur: 0,
            kind: "orb", src: null, chain: wiz.chain || 0, chainRange: wiz.chainRange || 0, push: wiz.push || 0,
            // the Wizard Spire's orb and burst at levels 1-3 (owner, 2026-11-30): its plain purple orb (no `big`)
            // and, where it lands, the Spire's arcane blast and scorch at its level-2 size. LOOK ONLY: the blow
            // is still on the one foe (splash stays 0)
            wallBlast: WALL_BLAST,
          });
          sfx.play("zap");
        }
      }
    }
};

const buryDead = (g, sdt, tms) => {
    for (const e of g.enemies) {
      if (!e.dead || e.deathDone) continue;
      e.deathDone = true;
      if (e.shatters) shatterFoe(g, e);
      // Plague Bearer: whoever dies carrying the guild's venom bursts
      if (e.sporeOn) {
        g.grounds.push({ src: e.sporeOn.src, x: e.x, y: e.y, r: e.sporeOn.r, dps: e.sporeOn.dps, until: tms + e.sporeOn.dur, kind: "spores" });
        g.effects.push({ type: "boom", x: e.x, y: e.y, ttl: 300, r: e.sporeOn.r * 0.7 });
      }
      // (a foe with only a chance to split rolled it when it was killed; one that
      // leaked or was swept never splits)
      const splits = e.splits ?? (e.splitChance == null);
      if (e.splitInto && splits && e.splitDrop) {
        // a gryphon brought down drops its knight right where it fell: he
        // hits the road in its lane, sits dazed a moment, and marches on
        const [type, n] = e.splitInto;
        for (let i = 0; i < n; i++) {
          const k = spawnAt(g, type, e.mult, e.dist - i * 9, tms);
          k.lane = e.lane;
          k.x = e.x; k.y = e.y; k.face = e.face;
          k.born = undefined;
          // (and keeps its heading on the board, render/march.js vertOf: dropped on a road running up or
          // down the screen he lands in the back / front view, not side-on until he moves; render-only state)
          if (e._mv !== undefined) { k._mv = e._mv; k._mx = k.x; k._my = k.y; }
          k.dropAt = tms;                        // the renderer drops him from the saddle
          k.stunUntil = tms + e.dropStun;        // dazed by the fall (`dropStun`, 650 ms unless the foe says)
        }
        g.effects.push({ type: "dust", x: e.x, y: e.y + 4, ttl: 420, r: 22 });
      } else if (e.splitInto && splits) {
        const [type, n] = e.splitInto;
        for (let i = 0; i < n; i++) spawnAt(g, type, e.mult, e.dist - 4 - i * 9, tms);
        g.effects.push({ type: "dust", x: e.x, y: e.y, ttl: 380, r: 30 });
        g.shake = Math.max(g.shake, 2);
      }
      // a Risen felled by a physical blow pulls its bones back together where
      // it fell, untouchable while it rises, at `reassemble` of its health and
      // half its bounty; the second time it stays down (`revived`, which also
      // paints it bone-pale)
      if (e.reforms) {
        const u = spawnAt(g, e.type, e.mult, e.dist, tms);
        u.lane = e.lane; u.x = e.x; u.y = e.y; u.face = e.face;
        if (e._mv !== undefined) { u._mv = e._mv; u._mx = u.x; u._my = u.y; }   // (its heading on the board, as a dropped rider's)
        u.hp = Math.max(1, Math.round(u.maxHp * e.reassemble));
        u.bounty = Math.max(1, Math.ceil(u.bounty / 2));
        u.revived = true;
        u.born = tms - 400;
        u.riseAt = tms; u.riseMs = e.reformMs; u.riseX = e.x; u.riseY = e.y;
        g.effects.push({ type: "raise", x: e.x, y: e.y, fy: e.y + u.size * 0.55, ttl: e.reformMs, life: e.reformMs });
        g.reformed = (g.reformed || 0) + 1;
      }
      if (e.deathBurst) {
        // (owner, 2026-11-21) the ghast swells, splits and throws its rot out (Round 7 A, the
        // first half): one hard scald, no pool. Each soldier in reach is struck as the gobbets
        // reach him: GHAST_SWELL ms of swelling, then GHAST_FLY ms to fly out to the rim.
        const b = e.deathBurst;
        g.effects.push({ type: "plagueburst", x: e.x, y: e.y, face: e.face, ttl: GHAST_LIFE, life: GHAST_LIFE, r: b.r, swell: GHAST_SWELL, fly: GHAST_FLY });
        (g.ghastHits ||= []).push({ at: tms + GHAST_SWELL, x: e.x, y: e.y, r: b.r, dmg: b.dmg, sound: true });
        if (b.dps > 0) g.grounds.push({ x: e.x, y: e.y, r: b.r * 0.8, dps: b.dps, until: tms + b.dur, kind: "plague" });
      }
    }
};

const powderWorks = (g, sdt, tms) => {
    for (const t of g.towers) {
      if (t.kind !== "gunpowder" || !fights(t, g)) continue;
      const st = getStats(t);
      // --- the bombardier: one charge on one foe, and the iron it throws ---
      // (owner, 2026-09-29: no more circles of damage — "it shoots out pieces
      // of fragment around a small explosion"). burstCharge (up top) lands it.
      t.cd = (t.cd || 0) - sdt * 1000;
      if (t.cd <= 0) {
        let near = null, nearScore = -Infinity;
        // spotted: the musketeer's last mark, out to the musket's reach, while
        // it is fresh (his last shot, and a little over his reload)
        const spotted = st.spot && t.spotId != null && tms < t.spotUntil
          ? g.enemies.find((e) => e.id === t.spotId && !e.dead && !e.flying && !isRising(e, tms) && Math.hypot(e.x - t.x, e.y - t.y) <= st.mRange) : null;
        // the Flak Crew (`flak`) fuses its charges to burst in the AIR: a flier in reach comes first
        // ("Most" there = where the most fliers are within the shard reach). Since 2026-12-03 (owner) he is a
        // mortar man on the ground and throws ONLY at fliers: with none in reach he waits
        let air = false;
        if (!spotted && st.flak) {
          const fr = st.fragReach || 40, mode = powderCrew(t)[0].aim || t.aim || "most";
          for (const e of g.enemies) {
            if (e.dead || !e.flying || e.neutral || isRising(e, tms)) continue;   // (a wraith still climbing out of a fallen man can't be hurt)
            if (Math.hypot(e.x - t.x, e.y - t.y) > st.range || !canSee(t, e, st.range)) continue;
            let score;
            if (mode === "most") {
              let crowd = 0;
              for (const o of g.enemies) if (!o.dead && o.flying && Math.hypot(o.x - e.x, o.y - e.y) <= fr) crowd++;
              score = crowd * 1e6 + e.dist;
            } else score = mode === "last" ? -e.dist : mode === "strong" ? e.hp : mode === "weak" ? -e.hp : e.dist;
            if (score > nearScore) { nearScore = score; near = e; air = true; }
          }
        }
        if (spotted) near = spotted;
        else if (!near && !st.flak) {
          // he throws by his own order (`powderCrew`, owner 2026-11-09): "Most"
          // (his first and usual: where the crowd is thickest, judged by how
          // many stand in reach of the shrapnel), First, Last, Strong or Weak
          const fr = st.fragReach || 40;
          const mode = powderCrew(t)[0].aim || t.aim || "most";
          for (const e of g.enemies) {
            if (e.dead || e.flying || isRising(e, tms)) continue;
            if (Math.hypot(e.x - t.x, e.y - t.y) > st.range || !canSee(t, e, st.range)) continue;
            let score;
            if (mode === "most") {
              let crowd = 0;
              for (const o of g.enemies) if (!o.dead && !o.flying && inBurst(o, e.x, e.y, fr)) crowd++;
              score = crowd * 1e6 + e.dist;
            } else score = mode === "last" ? -e.dist : mode === "strong" ? e.hp : mode === "weak" ? -e.hp : e.dist;
            if (e.neutral && !e.menacing) score -= 1e13;   // (a sea monster last, as pickTarget has it)
            if (score > nearScore) { nearScore = score; near = e; }
          }
        }
        if (near) {
          t.cd = st.rate;
          t.anim = 1;
          t.lastAim = t.bAim = Math.atan2(near.y - t.y, near.x - t.x);
          // the charge leaves the bombardier's hand at the top of his throw
          // and comes down ON its mark (it follows him, so a long throw to a
          // spotted mark still lands where he is walking)
          const [shx, shy] = shellFrom(t);
          g.projectiles.push({
            id: nextId(), x: shx, y: shy, sx: shx, sy: shy, tx: near.x, ty: near.y, targetId: near.id,
            total: Math.hypot(near.x - shx, near.y - shy),
            // (an air burst hits `flakMult` harder, charge and shards: the Flak Crew's trade, less on the ground)
            t: 0, speed: 200, delay: 0, dmg: st.dmg * (air ? st.flakMult || 1 : 1), dtype: "phys", pierce: false, splash: 0,
            burn: st.burn || 0, burnDur: st.burnDur || 0, slow: 0, slowDur: 0,
            burnSpreads: !!st.burnSpread, crack: st.crack || 0, crackDur: st.crackDur || 0,
            frags: st.frags || 0, fragDmg: (st.fragDmg || 0) * (air ? st.flakMult || 1 : 1), fragReach: st.fragReach || 40, fragBurn: !!st.fragBurn,
            kind: "shell", src: t.id, arc: true, air,
            // the storm's rain gets into the powder: now and then a dud (weather.js WX.misfire)
            dud: WX.misfire > 0 && Math.random() < WX.misfire,
          });
          sfx.play("boom");
          g.shake = Math.max(g.shake, 2);
        }
      }
      // --- the musketeer: long, slow, and it goes through plate ---
      t.mCd = (t.mCd || 0) - sdt * 1000;
      if (t.mCd <= 0) {
        let far = null, farScore = -Infinity, farCracked = -1;
        for (const e of g.enemies) {
          if (e.dead || isRising(e, tms)) continue;
          if (Math.hypot(e.x - t.x, e.y - t.y) > st.mRange || !canSee(t, e, st.mRange)) continue;
          const mode = powderCrew(t)[1].aim || t.aim || "first";   // (his own order, or the hall's)
          let score;
          if (mode === "most") {   // the thickest knot of foes in his reach
            score = 0;
            for (const o of g.enemies) if (!o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 40) score++;
            score = score * 1e6 + e.dist;
          } else score = mode === "last" ? -e.dist : mode === "strong" ? e.hp : mode === "weak" ? -e.hp : e.dist;
          if (e.neutral && !e.menacing) score -= 1e13;
          // the Bombard Yard's musketeer shoots into the cracks first
          // (the Flak Crew's musketeer shoots fliers first, then the cracked)
          const cracked = (st.flak && e.flying ? 2 : 0) + (!!st.crack && e.brittleUntil > tms && !(e.neutral && !e.menacing) ? 1 : 0);
          if (cracked !== farCracked ? cracked > farCracked : score > farScore) { farScore = score; far = e; farCracked = cracked; }
        }
        if (far) {
          t.mCd = st.mRate;
          t.mAnim = 1;
          t.mAim = Math.atan2(far.y - t.y, far.x - t.x);
          const balls = st.mShots || 1;
          // one held breath in three lands triple
          t.mShotIdx = ((t.mShotIdx || 0) + 1) % (st.mCrit || 1);
          const crit = st.mCrit && t.mShotIdx === 0 ? 3 : 1;
          // the ball leaves the musket's muzzle and flies from there straight
          // through its mark (it used to start 20 over the hall and fly a line
          // aimed from the hall's foot, passing over small foes side-on). The
          // hall never turns: each man faces his own last shot (muzzles.js).
          // the Long Muskets: his mark is the bombardier's next target
          if (st.spot) { t.spotId = far.id; t.spotUntil = tms + st.mRate + 200; }
          const gunKey = "musket:" + (t.rank4 === "ba" ? "sharp" : t.rank4 === "bb" ? "grape" : "plain");
          const fm = musketFacing(t);   // (he faces his own last shot, set just above)
          const PM = planShot(far, tms, musketFeet(t), fm, gunKey, muzzleFrom(t), 620, undefined, t._ar?.m);
          t.mDeg = quantAim(t._ar?.m ?? PM.deg);              // what his figure holds (gunpowder.js)
          const [mzx, mzy] = [PM.mx, PM.my];
          const aim0 = Math.atan2(PM.ay - mzy, PM.ax - mzx);
          for (let i = 0; i < balls; i++) {
            const spread = balls > 1 ? (i - (balls - 1) / 2) * (st.mSpread || 0.2) : 0;
            const a2 = aim0 + spread;
            const reach = st.mRange;
            g.projectiles.push({
              x: mzx, y: mzy, tx: mzx + Math.cos(a2) * reach, ty: mzy + Math.sin(a2) * reach,
              t: 0, speed: 620, delay: 0, dmg: st.mDmg * crit / (balls > 1 ? 1 : 1), dtype: "phys",
              pierce: !!st.mPierce, splash: 0, burn: st.mBurn || 0, burnDur: st.mBurnDur || 0, slow: 0, slowDur: 0,
              burnSpreads: !!st.burnSpread, hot: !!st.mBurn,
              kind: "ball", src: t.id, hitsLeft: balls > 1 ? 1 : 2, hitIds: [],
            });
          }
          sfx.play("musket");
          g.shake = Math.max(g.shake, crit > 1 ? 3 : 1);
        }
      }
      t.mAnim = Math.max(0, (t.mAnim || 0) - sdt * 3.2);
    }
};

const riverWatches = (g, sdt, tms) => {
    for (const t of g.towers) {
      if (t.kind !== "riverwatch" || !fights(t, g)) continue;
      const st = getStats(t);
      const rt = launchSkiffs(g, t, st);         // its water, and its boats on it
      if (!rt) continue;                         // no water, no watch
      const n = st.count || 1;
      // where the river runs nearest a given spot, as a distance along it.
      // The river is sampled once per route, and each foe's answer is kept
      // for the tick — every skiff of every watch asks about every foe, and
      // scanning the whole river each time was most of a late-game tick.
      if (rt._samples === undefined) {
        rt._samples = [];
        for (let q = 0; q <= rt.total; q += 10) { const [px, py] = rt.at(q); rt._samples.push([q, px, py]); }
      }
      const nearOnRiver = (x, y, e) => {
        if (e && e._rivT === tms && e._rivR === rt) return e._riv;
        // (only the samples that can be nearest to anything in this 16-px square of the board: worked out once a square)
        let bd2 = Infinity, bq = 0;
        const cx = Math.floor(x / 16), cy = Math.floor(y / 16), key = cx * 4096 + cy, cells = rt._cells || (rt._cells = new Map());
        let near = cells.get(key);
        if (!near) {
          const mx = cx * 16 + 8, my = cy * 16 + 8, half = 11.4;
          let lim = Infinity;
          for (const s of rt._samples) lim = Math.min(lim, Math.hypot(s[1] - mx, s[2] - my));
          near = rt._samples.filter((s) => Math.hypot(s[1] - mx, s[2] - my) <= lim + 2 * half);
          cells.set(key, near);
        }
        for (const [q, px, py] of near) {
          const dd = (px - x) * (px - x) + (py - y) * (py - y);
          if (dd < bd2) { bd2 = dd; bq = q; }
        }
        const r = { q: bq, d: Math.sqrt(bd2) };
        if (e) { e._rivT = tms; e._rivR = rt; e._riv = r; }
        return r;
      };
      // a skiff rows under a bridge but never stops there (terrain.js)
      routeSpans(rt);
      t.units.forEach((u, i) => {
        u.maxHp = st.hp;
        if (u.state === "dead") {
          u.respawn -= sdt * 1000;
          if (u.respawn <= 0) { u.state = "rally"; u.hp = st.hp; u.sd = (rt.total * (i + 1)) / (n + 1); u.targetId = null; u.shieldCd = 0; }
          return;
        }
        u.atkCd -= sdt * 1000;
        u.swing = Math.max(0, u.swing - sdt * 1000);
        u.healGlow = Math.max(0, (u.healGlow || 0) - sdt * 1000);
        u.shieldCd = Math.max(0, (u.shieldCd || 0) - sdt * 1000);   // (Guardian's Grace: a boat's ward reforms as a knight's does)
        if (u.hp <= 0) { killUnit(g, t, u); return; }

        // pick the foe furthest along the road that a boat can actually reach
        // (fliers too: owner, 2026-11-08 — the muskets shoot up at them)
        let mark = null, markQ = 0, markScore = -Infinity;
        for (const e of g.enemies) {
          // (a sea monster is the boats' quarry, even a serpent under the water: serpent.js)
          if (e.dead || (e.swimming && !e.ship && !e.sea) || (isRising(e, tms) && !e.submerged)) continue;
          const nr = nearOnRiver(e.x, e.y, e);
          if (nr.d > st.range || !canSee(u, e, st.range)) continue;   // (fog / grave mist hide it from the boat, weather.js)
          // each skiff may carry her own order (u.aim); without one she follows the hall's
          const mode = u.aim || t.aim || "first";
          const score = mode === "last" ? -e.dist : mode === "strong" ? e.hp : mode === "weak" ? -e.hp : e.dist;
          if (score > markScore) { markScore = score; mark = e; markQ = nr.q; }
        }
        const home = (rt.total * (i + 1)) / (n + 1);
        const want = clearOfSpans(rt, mark ? markQ : home, u.sd);
        const row = (st.rowSpeed || 78) * sdt;
        // round a pond the short way; along a river, up or down it
        let gap = want - u.sd;
        if (rt.ring) { gap = ((gap % rt.total) + rt.total * 1.5) % rt.total - rt.total / 2; }
        if (Math.abs(gap) > 1) u.sd += Math.sign(gap) * Math.min(row, Math.abs(gap));
        u.sd = rt.ring ? ((u.sd % rt.total) + rt.total) % rt.total : Math.max(0, Math.min(rt.total, u.sd));
        const [bx, by] = rt.at(u.sd);
        const [nx] = rt.at(Math.min(rt.total, u.sd + 6));
        u.x = bx; u.y = by;
        u.state = mark ? "moving" : "rally";
        if (!mark) { u.face = nx >= bx ? 1 : -1; u.aimDeg = 0; if (u._ar) u._ar.a = undefined; return; }
        u.face = mark.x >= u.x ? 1 : -1;
        // the gunner turns his musket to the mark between shots (u.aimDeg, eased; his boat keeps it to +-40)
        const sar = u._ar || (u._ar = {}), SW = planShot(null, tms, skiffFeet(u, g.time), u.face, "skiff", skiffShotFrom(u, g.time), 0, [mark.x, mark.y - 6]);
        u.aimDeg = quantAim(Math.max(-40, Math.min(40, easeAim(sar, "a", Math.max(-40, Math.min(40, SW.deg)), sdt))));
        if (Math.hypot(mark.x - u.x, mark.y - u.y) > st.range || u.atkCd > 0) return;
        if (rt._spans.length && underBridge(u.x, u.y)) return;   // no shooting from under the deck
        // the musket goes off from the bow (the Fireships' hot shot bursts in
        // flame at the mark); the ball is quick enough to land at once
        u.atkCd = st.rate;
        u.swing = 200;
        u.targetId = mark.id;
        const [mzx, mzy] = skiffShotFrom(u, g.time, u.aimDeg || 0);
        g.effects.push({ type: "musket", x: mzx, y: mzy, tx: mark.x, ty: mark.y - 6, ttl: MUSKET_LIFE, life: MUSKET_LIFE, fire: !!st.burn, splash: st.splash || 0 });
        sfx.play(st.splash ? "boom" : "musket");
        dealDamage(g, mark, st.dmg, "phys", !!st.pierce, false, t.id);
        if (st.splash) {
          for (const e2 of g.enemies) {
            if (e2.dead || e2 === mark || e2.flying) continue;
            if (Math.hypot(e2.x - mark.x, e2.y - mark.y) > st.splash) continue;
            dealDamage(g, e2, soak(e2, st.dmg * 0.55), "phys", false, false, t.id);
          }
        }
        // (the burst stays on the ground; a flier takes it only as the mark)
        for (const e2 of g.enemies) {
          if (e2.dead || (e2.flying && e2 !== mark)) continue;
          const dd = Math.hypot(e2.x - mark.x, e2.y - mark.y);
          if (dd > (st.splash || 1)) continue;
          if (st.burn) { e2.burnUntil = tms + st.burnDur; e2.burnDps = st.burn; e2.burnSrc = t.id; }
          if (st.stun && Math.random() < st.stun) e2.stunUntil = Math.max(e2.stunUntil || 0, tms + st.stunDur);
        }
        if (!mark.dead) {
          if (st.slow) slowFoe(mark, st.slow, tms + st.slowDur, tms);
          if (st.burn && !st.splash) { mark.burnUntil = tms + st.burnDur; mark.burnDps = st.burn; mark.burnSrc = t.id; }
        }
        if (st.poolDps && !mark.flying) g.grounds.push({ src: t.id, x: mark.x, y: mark.y, r: st.poolR || 30, dps: st.poolDps, until: tms + (st.poolDur || 2600), kind: "lava" });
      });
    }
};

const coverts = (g, sdt, tms) => {
    for (const t of g.towers) {
      if (t.kind !== "assassin" || !fights(t, g)) continue;
      syncUnits(t, g);
      const st = getStats(t);
      // no rally flag (owner, 2026-11-09): the reach is a ring round the tent
      // and the blades wait by its door (an old save's flag is pulled home)
      t.rally = coverMuster(t);
      const slots = unitSlots(t);
      t.units.forEach((u, i) => {
        if (u.state === "dead") {
          u.respawn -= sdt * 1000;
          if (u.respawn <= 0) { u.state = "rally"; u.hp = st.hp; u.x = slots[i][0]; u.y = slots[i][1]; u.targetId = null; u.shieldCd = 0; }
          return;
        }
        u.atkCd -= sdt * 1000;
        u.swing = Math.max(0, u.swing - sdt * 1000);
        u.healGlow = Math.max(0, (u.healGlow || 0) - sdt * 1000);
        u.shieldCd = Math.max(0, (u.shieldCd || 0) - sdt * 1000);   // (Guardian's Grace: a blade's ward reforms as a knight's does)
        for (const gr of g.grounds) {
          if (gr.kind !== "plague" || gr.until <= tms) continue;
          if (Math.hypot(u.x - gr.x, u.y - gr.y) <= gr.r) u.hp -= gr.dps * sdt;
        }
        if (u.hp <= 0) { killUnit(g, t, u); return; }

        let target = u.targetId ? g.enemies.find((e) => e.id === u.targetId && !e.dead) : null;
        // a blade takes a mark only within the tent's reach, but once on it he
        // hunts it out to COVER_CHASE times that reach (owner, 2026-11-09)
        // before he lets it go and comes home
        if (target && !st.preyAnywhere && Math.hypot(target.x - t.x, target.y - t.y) > st.range * COVER_CHASE) { target = null; u.targetId = null; }
        // and an ORDER outranks whatever the blade happens to be doing: the
        // moment a named foe walks into reach, the current throat is forgotten.
        // Each blade may hold his own order (`u.aim`; null = the hall's), as a
        // River Watch's skiffs and a Falconry's birds do.
        const aim = u.aim || t.aim;
        const order = orderFilter(t, st, aim);
        if (target && order && !order(target)) {
          const named = pickPrey(g, t, st, aim);
          if (named && order(named)) { target = named; u.targetId = named.id; }
        }
        if (!target) {
          target = pickPrey(g, t, st, aim);
          u.targetId = target ? target.id : null;
        }
        if (!target) {
          // no orders worth walking for: melt back to the muster
          const [sx, sy] = slots[i];
          const dx0 = sx - u.x, dy0 = sy - u.y, d0 = Math.hypot(dx0, dy0);
          if (d0 > 2) {
            const sp = (st.unitSpeed || 120) * sdt;
            u.x += (dx0 / d0) * Math.min(sp, d0);
            u.y += (dy0 / d0) * Math.min(sp, d0);
            u.face = dx0 >= 0 ? 1 : -1;
            u.state = "moving";
          } else u.state = "rally";
          return;
        }

        const dx = target.x - u.x, dy = target.y - u.y;
        const d = Math.hypot(dx, dy);
        if (d > 15) {
          const sp = (st.unitSpeed || 120) * sdt;
          u.x += (dx / d) * sp; u.y += (dy / d) * sp;
          u.face = dx >= 0 ? 1 : -1;
          u.state = "moving";
        } else {
          u.state = "fighting";
          u.face = dx >= 0 ? 1 : -1;
          if (u.atkCd <= 0) {
            u.atkCd = st.rate;
            u.swing = 200;
            const prey = isPrey(target);
            let dmg = st.dmg * (prey ? st.preyMult : 1);
            // a blade of the Court finishes what is already dying
            if (st.cull && !target.boss && target.hp / target.maxHp <= st.cull) dmg = target.hp + 99999;
            // the venom rides the blade in — even a killing cut leaves it behind
            if (st.venom) {
              const cur = target.poisonUntil > tms ? target.poisonDps : 0;
              target.poisonDps = Math.max(cur, st.venom);
              target.poisonUntil = tms + st.venomDur;
              target.poisonSrc = t.id;
              if (st.venomNoHeal) target.noHealUntil = tms + st.venomDur;
              if (st.spores) target.sporeOn = { dps: st.spores, r: st.sporeR, dur: st.sporeDur, src: t.id };
            }
            dealDamage(g, target, dmg * onIce(target, tms), "phys", !!st.pierce, false, t.id, false, true);   // (under any shield: `slips`)
            if (!target.dead && st.silence) {
              target.silencedUntil = tms + st.silence;
              g.effects.push({ type: "silence", x: target.x, y: target.y - target.size - 6, ttl: 900 });
            }
            g.effects.push({ type: "shadowstep", x1: u.x, y1: u.y - 8, x2: target.x, y2: target.y - 4, ttl: 260, life: 260, prey });
            sfx.play("stab");
            if (target.dead) u.targetId = null;
          }
        }
      });
    }
};

const fireHalls = (g, sdt, tms) => {
    for (const t of g.towers) {
      if (!shocked(t)) t.anim = Math.max(0, t.anim - sdt * 4);   // (a stunned hall's picture holds still)
      if (!fights(t, g)) { if (t.breath?.on > 0 && !shocked(t)) t.breath.on = Math.max(0, t.breath.on - sdt * 3); continue; }   // (a Dragonbreath shut in ice gutters out; only a struck hall holds its picture)
      if (t.kind === "knight" || t.kind === "support" || t.kind === "trapsmith" || t.kind === "assassin" || t.kind === "riverwatch" || t.kind === "gunpowder" || t.kind === "band") continue;   // (the King's Band never fires)
      if (t.kind === "goldworks" && !t.branch) continue;   // the mint pulls no trigger
      // The Sunforge holds its beam instead of firing: same target, growing
      // heat; a new target starts the focus from cold.
      if (t.kind === "sunforge") {
        const st = getStats(t);
        // Noon Eternal (owner, 2026-11-20): `split` beams, each on a foe of its own
        // with its own focus, instead of one beam that spills over at full focus
        if (st.split > 1) { splitBeams(g, t, st, sdt, tms); continue; }
        t.lances = null;
        let tgt = t.beamId != null ? g.enemies.find((e) => e.id === t.beamId && !e.dead) : null;
        if (tgt && (isRising(tgt, tms) || Math.hypot(tgt.x - t.x, tgt.y - t.y) > st.range)) tgt = null;
        if (!tgt) {
          let best = null;
          for (const e of g.enemies) {
            if (e.dead || isRising(e, tms)) continue;   // (no beam on a body still climbing out, or a monster under the water)
            // (a neutral sea monster only when it holds one of ours, or nothing else is there)
            if (Math.hypot(e.x - t.x, e.y - t.y) <= st.range && canSee(t, e, st.range) && (!best || !!(best.neutral && !best.menacing) > !!(e.neutral && !e.menacing) || (!!(best.neutral && !best.menacing) === !!(e.neutral && !e.menacing) && e.hp > best.hp))) best = e;
          }
          tgt = best;
          t.beamId = best ? best.id : null;
          t.ramp = 1;
        }
        t.beamId2 = null;
        if (tgt) {
          t.ramp = Math.min(st.rampMax, (t.ramp || 1) + ((sdt * 1000) / st.rampTime) * (st.rampMax - 1));
          const atMax = t.ramp >= st.rampMax - 0.01;
          t.lastAim = Math.atan2(tgt.y - t.y, tgt.x - t.x);
          dealDamage(g, tgt, st.dps * t.ramp * sdt, "magic", false, true, t.id);
          if (!tgt.dead) {
            if (st.beamSlow) slowFoe(tgt, atMax && st.wellRoot ? 0.95 : st.beamSlow, tms + 200, tms);
            if (atMax && st.igniteBurn) { tgt.burnUntil = tms + st.igniteDur; tgt.burnDps = st.igniteBurn; tgt.burnSrc = t.id; }
          }
          if (atMax && st.beamSplash) {
            for (const e of g.enemies) {
              if (e.dead || e === tgt) continue;
              if (Math.hypot(e.x - tgt.x, e.y - tgt.y) <= st.beamSplash) dealDamage(g, e, st.dps * 0.5 * sdt, "magic", false, true, t.id);
            }
          }
          if (st.beams > 1) {
            let second = null;
            for (const e of g.enemies) {
              if (e.dead || e === tgt || isRising(e, tms)) continue;
              if (Math.hypot(e.x - t.x, e.y - t.y) > st.range || !canSee(t, e, st.range)) continue;
              const calm = !!(e.neutral && !e.menacing), was = !!second && !!(second.neutral && !second.menacing);   // (a sea monster last, as the first beam has it)
              if (!second || was > calm || (was === calm && e.hp > second.hp)) second = e;
            }
            if (second) {
              dealDamage(g, second, st.dps * Math.max(1, t.ramp * 0.5) * sdt, "magic", false, true, t.id);
              if (!second.dead) {
                t.beamId2 = second.id;
                if (st.beamSlow) slowFoe(second, st.beamSlow, tms + 200, tms);
              }
            }
          }
          if (tgt.dead) { t.beamId = null; t.ramp = 1; }
        }
        continue;
      }
      if (t.kind === "wizard" && t.branch === "a" && t.rank4 === "b") { breathe(g, t, sdt, tms); continue; }
      if (t.kind === "falconry" && !getStats(t).skyknight) { flyFalcons(g, t, getStats(t), sdt, tms); continue; }
      t.cd -= sdt * 1000;
      if (t.cd > 0) continue;
      const st = getStats(t);
      const target = pickTarget(g, t, st);
      if (!target) continue;
      t.cd = st.rate;
      t.anim = 1;
      t.lastAim = Math.atan2(target.y - t.y, target.x - t.x);
      if (st.roller) {
        // ---- the Log Roller ----
        // It does not aim at a foe; it aims at a BEARING, the one you set with
        // its flag. The log leaves the cradle and grinds on until it is off the
        // board, taking everything it touches with it.
        // It rolls in ONE straight line from the cradle, straight through the
        // flag and on until it leaves the board — the road doesn't bend it.
        // (Its hit reaches the whole width of the road wherever it crosses.)
        const bearing = t.rally ? Math.atan2(t.rally.y - t.y, t.rally.x - t.x)
          : t.logAim != null ? t.logAim : 0;
        if (!g.logs) g.logs = [];
        g.logs.push({
          id: nextId(), src: t.id, x: t.x, y: t.y, a: bearing, via: null, bearing,
          speed: st.logSpeed || 118, speed0: st.logSpeed || 118, mom: 1, drag: st.logDrag ?? 0.03,
          dmg: st.logDmg || 120, w: st.logWidth || 22,
          stun: st.logStun || 0, slow: st.logSlow || 0, slowDur: st.logSlowDur || 0,
          burn: st.logBurn || 0, burnDur: st.logBurnDur || 0,
          blast: st.logBlast || 0, blastDmg: st.logBlastDmg || 0,
          hitIds: [], spin: 0, rolled: 0,
          fuse: st.logBlast ? kegFuse(t.x, t.y, bearing) : null,
        });
        sfx.play("rock");
        g.shake = Math.max(g.shake, 3);
        t.anim = 1;
        t.lastAim = bearing;
        continue;
      }
      if (t.kind === "archer") {
        sfx.play(getStats(t).bolt ? "bolt" : "arrow");
        const lay = archerLayout(t);
        let offs;
        if (t.branch === "a") {
          t.shotIdx = (t.shotIdx + 1) % 3;
          offs = [lay.spots[t.shotIdx]];
        } else {
          offs = lay.spots;
        }
        // Dragonslayer: every st.crit-th shot is a heartseeker at critMult damage
        let dmgMul = 1;
        if (st.crit) {
          t.critIdx = ((t.critIdx || 0) + 1) % st.crit;
          if (t.critIdx === 0) dmgMul = st.critMult || 3;
        }
        const per = t.branch ? st.dmg : st.dmg / offs.length;   // (never rounded: a +5% rank on 15 a shot would be lost)
        // each arrow leaves its own archer's bow hand (the Ballista's bolt,
        // its nose): muzzles.js arrowFrom
        offs.forEach((spot, i) => {
          const [ax, ay] = arrowFrom(t, spot);
          // aimed: each bowman holds his own angle (`t.bowAim[spot]`, archer.js draws it) and the
          // shot flies straight to where the foe will be; the Ballista's bolt keeps its nose
          const spd = st.bolt ? 560 : 460;
          const sk = lay.spots.indexOf(spot), hold = t._ar?.["b" + sk];   // (`lay`, the very list `spot` came from: archerLayout makes a new one each call)
          const P = planShot(target, tms, bowFeet(t, spot), facing(t), bowKey(t), [ax, ay], spd, undefined, hold);
          (t._ar || (t._ar = {}))["b" + sk] ??= P.deg;
          (t.bowAim || (t.bowAim = []))[sk] = quantAim(t._ar["b" + sk]);
          g.projectiles.push({
            id: nextId(), x: P.mx, y: P.my, targetId: target.id, straight: true,
            tx: P.ax, ty: P.ay, speed: spd, delay: i * 90,
            dmg: per * dmgMul, dtype: st.dtype, pierce: !!st.pierce, splash: 0,
            burn: 0, burnDur: 0, slow: 0, slowDur: 0, kind: "arrow", src: t.id,
            big: !!st.bolt || dmgMul > 1,
            poison: st.poison || 0, poisonDur: st.poisonDur || 0, poisonCap: st.poisonCap || 0,
            chain: st.chain || 0, chainRange: st.chainRange || 0,
          });
        });
      } else if (t.kind === "catapult") {
        // Rocks lob toward where the target is HEADED — a fixed landing point,
        // no homing. Lead the shot by projecting the enemy along the road for
        // the rock's flight time (fast enemies can dodge; clumps get crushed).
        const rockSpeed = t.branch === "a" ? 270 : 240;
        sfx.play("catapult");
        const d0 = Math.hypot(target.x - t.x, target.y - t.y);
        const slowNow = Math.max(target.slowUntil > tms ? target.slowPct : 0, target.auraSlow || 0, target.auraChill || 0);
        const lead = Math.min(target.dist + target.speed * (1 - slowNow) * (d0 / rockSpeed) * 0.85, TOTAL_LEN - 1);
        const [lx, ly] = target.airline ? foePos(target, lead) : posAt(lead);
        const la = angleAt(lead);
        const ax = lx + Math.cos(la + Math.PI / 2) * target.lane;
        const ay = ly + Math.sin(la + Math.PI / 2) * target.lane;
        const shots = st.shots || 1;
        for (let i = 0; i < shots; i++) {
          const ox = shots > 1 ? (Math.random() - 0.5) * 46 : 0;
          const oy = shots > 1 ? (Math.random() - 0.5) * 34 : 0;
          // the stone leaves the arm's tip where it slams into its stop
          // (halls/catapult.js spec: a trebuchet's sling tops out higher)
          const f = ax >= t.x ? 1 : -1;
          const sx = t.x + f * (t.branch === "a" ? 20 : 14), sy = t.y - (t.branch === "a" ? 50 : 35 + t.level);
          g.projectiles.push({
            id: nextId(), x: sx, y: sy, sx, sy, targetId: null,
            tx: ax + ox, ty: ay + oy, speed: rockSpeed, delay: i * 130,
            dmg: st.dmg, dtype: st.dtype, pierce: false, splash: st.splash || 0, splashCap: st.splashCap || 0,
            burn: st.burn || 0, burnDur: st.burnDur || 0, slow: st.slow || 0, slowDur: st.slowDur || 0,
            kind: "rock", src: t.id, frag: !!st.frag, ground: !!st.groundOnly,
            total: Math.hypot(ax + ox - sx, ay + oy - sy),
            big: t.branch === "a",
          });
        }
      } else if (t.kind === "spiker") {
        if (st.nova) {
          // Brazier Wheel: a ring of flame scorches everything in reach
          g.effects.push({ type: "firenova", x: t.x, y: t.y, ttl: 450, r: st.range });
          sfx.play("firenova");
          for (const e of g.enemies) {
            // the rings lick up at a wraith, which drifts low over the road
            if (e.dead || (e.flying && !(st.scorchHaunts && e.haunts))) continue;
            if (Math.hypot(e.x - t.x, e.y - t.y) > st.range) continue;
            dealDamage(g, e, scorch(e, soak(e, st.dmg)), st.dtype, false, false, t.id);
            if (!e.dead && st.burn) {
              e.burnUntil = tms + st.burnDur;
              e.burnDps = st.burn; e.burnSrc = t.id;   // (whoever lights a burn signs it: the burn tick pays the kill, and the hall's XP, to burnSrc)
              if (st.burnSpread) e.burnSpread = true;
            }
          }
        } else {
          // a full ring of spikes, the whole ring rotating a little each volley
          const n = st.spikes || 8;
          sfx.play("spike");
          // the wheel lets fly as a spoke swings onto the nearest foe, so the
          // ring always puts one spike straight down the thickest line
          let near = null, nd = Infinity;
          for (const e of g.enemies) {
            if (e.dead || e.flying || isRising(e, tms)) continue;
            const d = (e.x - t.x) ** 2 + (e.y - t.y) ** 2;
            if (d < nd) { nd = d; near = e; }
          }
          t.spinOff = near ? Math.atan2(near.y - (t.y - 8), near.x - t.x) : (t.spinOff || 0) + 0.37;
          for (let i = 0; i < n; i++) {
            const ang = (i / n) * Math.PI * 2 + t.spinOff;
            g.projectiles.push({
              id: nextId(), x: t.x, y: t.y - 8, sx: t.x, sy: t.y - 8, targetId: null,   // (sx / sy: render only, fx.js SPIKE_CLEAR)
              tx: t.x + Math.cos(ang) * st.range, ty: t.y - 8 + Math.sin(ang) * st.range,
              speed: 360, delay: 0, dmg: st.dmg, dtype: st.dtype, pierce: false, splash: 0,
              burn: 0, burnDur: 0, slow: st.slow || 0, slowDur: st.slowDur || 0,
              kind: "spike", src: t.id, hitsLeft: st.spikePierce || 1, hitIds: [], angle: ang, ground: true,
            });
          }
        }
      } else if (t.kind === "falconry") {
        // a Skyknight's mews has no birds left to throw — she is riding it
        if (st.skyknight) { t.cd = 400; continue; }
        // the bird stoops: instant talons, a mark left behind, and — for the
        // storm mews — a ricochet into the next victim
        const hits = [target];
        if (st.shots > 1) {
          for (const e of g.enemies) {
            if (hits.length >= st.shots) break;
            if (e.dead || hits.includes(e)) continue;
            if (Math.hypot(e.x - t.x, e.y - t.y) <= st.range) hits.push(e);
          }
        }
        // The birds are cast: the one on her glove first (it leaves her hand
        // as she throws the arm out), any more (Talon Rain) from their places
        // on the wheel. Each stoops on its prey, following it, and the talons
        // land STOOP_HIT ms later (resolveStrikes); it beats back up to its
        // place on the wheel by STOOP_LIFE. The hall hides a bird while it is
        // away (t.falconsAway) — halls/falconry.js, birds.js drawStoop.
        const n = falconCount(t, st);
        const away = (t.falconsAway || []).filter((a) => a.back > g.time);
        const free = [];
        for (let b = 0; b < n; b++) if (!away.some((a) => a.b === b)) free.push(b);
        hits.forEach((v, i) => {
          const b = free[i] ?? i % n, back = g.time + STOOP_LIFE / 1000;
          const [sx, sy] = b === 0 ? gloveBirdAt(t, "cast") : wheelAt(t, b, n, g.time);
          const fx = { type: "talon", x1: sx, y1: sy, x2: v.x, y2: v.y - 6, ttl: STOOP_LIFE, life: STOOP_LIFE, hit: STOOP_HIT, kind: falconKind(t, b), home: wheelAt(t, b, n, back) };
          g.effects.push(fx);
          away.push({ b, back });
          (g.strikes || (g.strikes = [])).push({ at: tms + STOOP_HIT, id: v.id, others: hits.map((h) => h.id), fx, src: t.id, dmg: st.dmg, air: st.airMult, mark: st.mark, markDur: st.markDur, markShred: st.markShred || 0, diveStun: st.diveStun || 0, diveStunDur: st.diveStunDur || 0, chain: st.chain ? st.chainRange : 0, kind: fx.kind });
        });
        t.falconsAway = away;
        sfx.play("falcon");
      } else if (st.arc) {
        // Stormcaller: lightning strikes instantly and arcs down the line
        let cur = target, mult = 1;
        const hitIds = new Set();
        const pts = [staffFrom(t)];   // the bolt leaves the head of the mage's staff
        for (let j = 0; j < st.arc && cur; j++) {
          dealDamage(g, cur, st.dmg * mult, "magic", false, false, t.id);
          if (st.zapStun && !cur.dead && Math.random() < st.zapStun) cur.stunUntil = Math.max(cur.stunUntil || 0, tms + (st.zapStunDur || 600));
          hitIds.add(cur.id);
          pts.push([cur.x, cur.y - 6]);
          g.effects.push({ type: "spark", x: cur.x, y: cur.y - 6, ttl: 200, gold: true });
          mult *= st.arcFall ?? 0.7;
          let nxt = null, nd = Infinity;
          for (const e of g.enemies) {
            if (e.dead || hitIds.has(e.id) || isRising(e, tms)) continue;   // (a leap at a body still climbing out was lost, and the bolt went on from it)
            const dd = Math.hypot(e.x - cur.x, e.y - cur.y);
            if (dd <= (st.arcRange || 90) && dd < nd) { nd = dd; nxt = e; }
          }
          cur = nxt;
        }
        g.effects.push({ type: "bolt", pts, ttl: 220, seed: Math.random() * 10 });
      sfx.play("zap");
      } else {
        // Midas Cannon: count the shots — every Nth flies gilded
        let midas = false;
        if (st.midas) {
          t.midasIdx = ((t.midasIdx || 0) + 1) % st.midas;
          midas = t.midasIdx === 0;
        }
        // Inferno Throne: only every Nth fireball leaves the ground burning
        let pooled = !!st.poolDps;
        if (pooled && st.poolEvery) {
          t.poolIdx = ((t.poolIdx || 0) + 1) % st.poolEvery;
          pooled = t.poolIdx === 0;
        }
        // the Wizard Spire's orb leaves the head of the mage's staff as he
        // drives it at the foe; the Transmuter's flask his hand at the release
        // (the Midas Cannon's shot its gilded muzzle): muzzles.js
        const alch = t.kind === "goldworks" && t.branch === "b";
        const [sx, sy] = t.kind === "wizard" ? staffFrom(t) : alch ? flaskFrom(t) : [t.x, t.y - 30];
        g.projectiles.push({
          id: nextId(), x: sx, y: sy, targetId: target.id,
          tx: target.x, ty: target.y, speed: 300, delay: 0,
          dmg: st.dmg, dtype: st.dtype, pierce: !!st.pierce, splash: st.splash || 0, splashCap: st.splashCap || 0,
          burn: st.burn || 0, burnDur: st.burnDur || 0, slow: st.slow || 0, slowDur: st.slowDur || 0,
          poolDps: pooled ? st.poolDps : 0, poolDur: st.poolDur || 0, poolR: st.poolR || 0, poolKind: st.poolKind,
          burnSpreads: !!st.burnSpread, midas, big: pooled && !!st.poolEvery,
          kind: "orb", src: t.id,
        });
      }
    }
};

const rollLogs = (g, sdt, tms) => {
    if (g.logs && g.logs.length) {
      for (const lg of g.logs) {
        const step = lg.speed * sdt;
        // down the ramp to the road first, then off along its bearing
        if (lg.via && Math.hypot(lg.via[0] - lg.x, lg.via[1] - lg.y) <= step) { lg.x = lg.via[0]; lg.y = lg.via[1]; lg.via = null; lg.a = lg.bearing; }
        lg.x += Math.cos(lg.a) * step;
        lg.y += Math.sin(lg.a) * step;
        lg.rolled = (lg.rolled || 0) + step;
        lg.spin += step * 0.09;
        // a siege ram is a wall across the road: a log that meets it breaks on
        // it (owner, 2026-11-28). It strikes the ram once with its FULL weight
        // (the first-body blow, through the plate) and goes no further; the
        // Powder Keg goes up against it. Bodies in front of the ram are still
        // crushed first; nothing behind it is touched.
        let ram = null, ramAlong = Infinity;
        for (const e of g.enemies) {
          if (e.dead || !(e.roadBlock || e.heavy) || e.flying) continue;   // (`heavy`: the Tusker's bulk stops it as well)
          const dx = e.x - lg.x, dy = e.y - lg.y;
          const along = dx * Math.cos(lg.a) + dy * Math.sin(lg.a);
          const across = Math.abs(-dx * Math.sin(lg.a) + dy * Math.cos(lg.a));
          const reach = (e.size || 34) * LOG_RAM_REACH;
          if (along < -10 || along > 10 + reach || across > Math.max(lg.w * 0.5, PATH_HALF) + reach) continue;
          if (along < ramAlong) { ram = e; ramAlong = along; }
        }
        for (const e of g.enemies) {
          if (e.dead || e.flying || e.roadBlock || e.heavy || lg.hitIds.includes(e.id) || isRising(e, tms)) continue;   // (it rolls over a body still in the ground)
          // distance from the enemy to the log's axle line, across its width.
          // The log reaches the whole road, all three lanes, however narrow it
          // is drawn: it takes its bearing from the centreline, and a foe in
          // an outer lane must not step round it.
          const dx = e.x - lg.x, dy = e.y - lg.y;
          const along = dx * Math.cos(lg.a) + dy * Math.sin(lg.a);
          const across = Math.abs(-dx * Math.sin(lg.a) + dy * Math.cos(lg.a));
          if (Math.abs(along) > 10 || across > Math.max(lg.w * 0.5, PATH_HALF) + (e.size || 14) * 0.5) continue;
          if (ram && along >= ramAlong) continue;   // behind the ram: the log never gets there
          lg.hitIds.push(e.id);
          // every body it rolls over takes some of its weight: 10% less for
          // the next, never under 40% — the head of a column takes the worst
          // (armor counts now: pierce false; owner, 2026-11-10)
          dealDamage(g, e, lg.dmg * Math.max(LOG_FLOOR, Math.pow(LOG_FALLOFF, lg.hitIds.length - 1)), "phys", false, false, lg.src);
          g.effects.push({ type: "dust", x: e.x, y: e.y, ttl: 260, r: 16 });
          if (!e.dead) {
            if (lg.stun && !e.immStun) e.stunUntil = Math.max(e.stunUntil, tms + lg.stun);
            if (lg.slow && !e.immSlow) slowFoe(e, lg.slow, tms + lg.slowDur, tms);
            if (lg.burn) { e.burnUntil = tms + lg.burnDur; e.burnDps = lg.burn; e.burnSrc = lg.src; }
          }
          // every body it crushes costs it momentum; spent, it stops dead
          lg.mom -= lg.drag;
          lg.speed = lg.speed0 * Math.max(0, lg.mom);
          if (lg.mom <= LOG_STALL) { lg.stalled = true; break; }
        }
        if (ram && !lg.stalled) {
          dealDamage(g, ram, lg.dmg, "phys", true, false, lg.src);
          g.effects.push({ type: "dust", x: lg.x, y: lg.y, ttl: 520, r: 30 });
          g.shake = Math.max(g.shake, 5);
          lg.stalled = true;
        }
        if (lg.stalled) {
          // it grinds to a halt in the crowd and breaks apart (the powder keg
          // goes up right there, in the thick of them)
          lg.done = true;
          g.effects.push({ type: "dust", x: lg.x, y: lg.y, ttl: 520, r: 30 });
          if (lg.blast) logBlast(g, lg, lg.x, lg.y);
          else sfx.play("rock");
          continue;
        }
        // the powder keg goes up on the road, just before it rolls off it for good
        if (lg.blast && lg.fuse != null && lg.rolled >= lg.fuse) {
          lg.done = true;
          const back = lg.rolled - lg.fuse;
          logBlast(g, lg, lg.x - Math.cos(lg.a) * back, lg.y - Math.sin(lg.a) * back);
          continue;
        }
        // off the board: the powder keg makes its point on the way out
        if (lg.x < -40 || lg.x > FIELD_W + 40 || lg.y < -40 || lg.y > H + 40) {
          lg.done = true;
          if (lg.blast) logBlast(g, lg, Math.max(0, Math.min(FIELD_W, lg.x)), Math.max(0, Math.min(H, lg.y)));
        }
      }
      g.logs = g.logs.filter((lg) => !lg.done);
    }
};

const trackAims = (g, sdt, tms) => {
    for (const t of g.towers) {
      if ((t.kind !== "archer" && t.kind !== "gunpowder") || !fights(t, g)) continue;   // (a struck or frozen hall's picture holds still)
      const st = getStats(t), ar = t._ar || (t._ar = {});
      if (t.kind === "archer") {
        if (!t.bowAim) continue;
        let mk = t.trackId ? g.enemies.find((e) => e.id === t.trackId && !e.dead) : null;
        if (mk && (Math.hypot(mk.x - t.x, mk.y - t.y) > st.range || t.cd < 500)) mk = null;
        if (!mk) { mk = pickTarget(g, t, st); t.trackId = mk ? mk.id : null; }
        if (!mk) continue;
        t.lastAim = Math.atan2(mk.y - t.y, mk.x - t.x);
        const lay = archerLayout(t), spd = st.bolt ? 560 : 460;
        lay.spots.forEach((spot, k) => {
          const W = planShot(mk, tms, bowFeet(t, spot), facing(t), bowKey(t), arrowFrom(t, spot), spd);
          t.bowAim[k] = quantAim(easeAim(ar, "b" + k, W.deg, sdt));
        });
      } else if (t.mAim != null) {
        let mk = t.trackId ? g.enemies.find((e) => e.id === t.trackId && !e.dead) : null;
        if (mk && (isRising(mk, tms) || Math.hypot(mk.x - t.x, mk.y - t.y) > st.mRange)) mk = null;
        if (!mk) for (const e of g.enemies) if (!e.dead && !isRising(e, tms) && Math.hypot(e.x - t.x, e.y - t.y) <= st.mRange && (!mk || e.dist > mk.dist)) mk = e;
        t.trackId = mk ? mk.id : null;
        if (!mk) continue;
        t.mAim = Math.atan2(mk.y - t.y, mk.x - t.x);
        const W = planShot(mk, tms, musketFeet(t), musketFacing(t), "musket:" + (t.rank4 === "ba" ? "sharp" : t.rank4 === "bb" ? "grape" : "plain"), muzzleFrom(t), 620);
        t.mDeg = quantAim(easeAim(ar, "m", W.deg, sdt));
      }
    }
};

const SKEWER_STEP = 0.0145;   // seconds of battle (0.8 of a 60th is 0.0133)
const flyShots = (g, sdt, tms) => {
    if (!g.projectiles.length) return;
    let byId = null;   // who is who this tick, made when the first shot asks
    const mark = (id) => { if (!byId) { byId = new Map(); for (const e of g.enemies) byId.set(e.id, e); } const e = byId.get(id); return e && !e.dead ? e : undefined; };
    for (const p of g.projectiles) {
      // a single-target shot reserves its damage on its mark the moment it
      // exists, so the next tower to look knows that one is already dead
      if (p.pend === undefined) {
        p.pend = 0;
        if (p.targetId != null && !p.splash && p.kind !== "spike" && p.kind !== "ball") {
          const m = mark(p.targetId);
          if (m) {
            let est = p.dmg || 0;
            if (p.dtype === "phys" && !p.pierce) est *= 1 - Math.min(0.85, m.armor || 0);
            if (p.dtype === "magic") est *= 1 - (m.mres || 0);
            if (m.guard > 0) est = 0;
            p.pend = est; p.markRef = m;
            m.incoming = (m.incoming || 0) + est;
          }
        }
      }
      if (p.delay > 0) { p.delay -= sdt * 1000; continue; }
      let looks = 1;
      // spikes, musket balls and the Powder Works' shards skewer whatever
      // they pass through (no homing, no arrival hit), `hitsLeft` bodies
      if (p.kind === "spike" || p.kind === "ball" || p.kind === "frag") {
        if (p.kind === "frag") {
          const e = fragVictim(g, p, Math.min(p.speed * WX.shotSpeed * sdt, Math.hypot(p.tx - p.x, p.ty - p.y)));
          if (e) {
            pierceStrike(g, p, e, tms);
            g.effects.push({ type: "spark", x: e.x, y: e.y - 5, ttl: 180, gold: p.hot });
          }
        } else {
          // (looked at every SKEWER_STEP of its flight, the game's own step at 1x and 60 frames: at 2x and 4x it leapt twice as
          // far between looks, and the last leap, never looked at, cut a Bladewheel's reach short)
          looks = Math.max(1, Math.ceil(sdt / SKEWER_STEP));
          const leap = p.speed * WX.shotSpeed * sdt, near = looks > 1 ? g.enemies.filter((e) => within(e.x - p.x, e.y - p.y, (e.size || 14) * 0.7 + 3 + leap)) : g.enemies;   // (whoever this tick can bring it to: the field asked once, not once a look)
          for (let k = 1; ; k++) {
            for (const e of near) {
              if (e.dead || !within(e.x - p.x, e.y - p.y, (e.size || 14) * 0.7 + 3)) continue;
              if (p.hitIds.includes(e.id) || (p.ground && e.flying && !(p.dtype === "phys" && lowShield(e))) || isRising(e, tms)) continue;
              { pierceStrike(g, p, e, tms); if (p.done) break; }
            }
            if (p.done || k >= looks) break;
            const rx = p.tx - p.x, ry = p.ty - p.y, r = Math.hypot(rx, ry), s = leap / looks;
            if (r <= s + 4) { p.done = true; break; }
            p.x += (rx / r) * s; p.y += (ry / r) * s;
          }
        }
        if (p.done) continue;
      }
      // (a shard, a spike and a ball fly to a point: no mark to follow)
      const target = p.targetId == null ? null : mark(p.targetId);
      if (target && !p.straight) { p.tx = target.x; p.ty = target.y; }   // (a straight shot flies on to the point it was aimed at)
      const dx = p.tx - p.x, dy = p.ty - p.y;
      const d = Math.hypot(dx, dy);
      const stepLen = (p.speed * WX.shotSpeed * sdt) / looks;   // (WX.shotSpeed: a squall slows every shot, weather.js)
      if (d <= stepLen + 4) {
        p.done = true;
        // the Powder Works' charge: a tight blast on its mark, then the shrapnel
        if (p.kind === "shell") burstCharge(g, p, target, tms);
        else if (p.splash > 0) {
          if (!p.mini) sfx.play(p.kind === "rock" ? "rock" : p.kind === "shell" || p.burn ? "boom" : p.slow ? "frost" : "arcane");
          g.effects.push({ type: p.kind === "rock" ? (p.mini ? "shrapnelhit" : "dust") : p.kind === "shell" ? "boom" : p.burn ? "fireboom" : p.slow ? "frost" : "arcane", x: p.tx, y: p.ty, ttl: 320, r: p.splash });
          // a mark on the ground that outlives the blast: soot, or a rime of frost
          // (owner, 2026-11-17: a catapult's stone leaves no mark; its dust is enough)
          if (!p.mini && p.kind !== "rock") {
            g.effects.push({
              type: "scorch", x: p.tx, y: p.ty, ttl: 2600, life: 2600,
              r: Math.max(12, p.splash * 0.62), frost: !!p.slow && !p.burn, seed: Math.random() * 6,
            });
          }
          // A blast has a BITE: it takes the nearest `cap` bodies and no more
          // (Bloons' pierce). Splash still eats a crowd — but a big enough
          // crowd eats back, which is the whole point of sending one.
          const cap = p.splashCap || SPLASH_CAP;
          const hit = [];
          for (const e of g.enemies) {
            if (e.dead || (p.ground && e.flying && !(p.dtype === "phys" && lowShield(e))) || isRising(e, tms)) continue;   // (a body still in the ground takes no place in the cap)
            const dd = Math.hypot(e.x - p.tx, e.y - p.ty);
            if (dd <= p.splash) hit.push([dd, e]);
          }
          if (hit.length > cap) { hit.sort((u, v) => u[0] - v[0]); hit.length = cap; }
          const life = p.kind === "rock" ? 380 : 320;
          for (const [dd, e0] of hit) {
            queueHit(g, blastDelay(dd, p.splash, life), e0, (e) => {
              const tms = g.time * 1000;
              dealDamage(g, e, (p.burn && p.dtype === "magic" ? e.fireBane || 1 : 1) * (e.id === p.targetId ? 1 : e.blubber || 1) * p.dmg * (1 - 0.55 * (dd / p.splash)), p.dtype, p.pierce, false, p.src);
              if (e.dead) return;
              if (p.burn) { e.burnUntil = tms + p.burnDur; e.burnDps = p.burn; e.burnSrc = p.src; if (p.burnSpreads) e.burnSpread = true; }
              if (p.slow) slowFoe(e, p.slow, tms + p.slowDur, tms);
              // the Bombard Yard's blast cracks armor open (brittle, as Permafrost's)
              if (p.crack) {
                e.brittleAmp = Math.max(e.brittleUntil > tms ? e.brittleAmp : 0, p.crack);
                e.brittleUntil = Math.max(e.brittleUntil, tms + p.crackDur);
              }
            });
          }
          // Inferno Throne / Hellburner: the blast leaves the ground burning
          if (p.poolDps && g.phase === "combat") g.grounds.push({ src: p.src, x: p.tx, y: p.ty, r: p.poolR || 32, dps: p.poolDps, until: tms + (p.poolDur || 3000), born: tms, kind: p.poolKind || "lava" });
          // Grapeshot: the stone bursts into a spray of shrapnel
          if (p.frag) {
            g.effects.push({ type: "shrapnel", x: p.tx, y: p.ty, ttl: 420, life: 420 });
            for (let k = 0; k < 3; k++) {
              const ang = Math.random() * Math.PI * 2;
              const rr = 24 + Math.random() * 26;
              const nx = p.tx + Math.cos(ang) * rr, ny = p.ty + Math.sin(ang) * rr * 0.8;
              g.projectiles.push({
                id: nextId(), x: p.tx, y: p.ty, sx: p.tx, sy: p.ty, targetId: null,
                tx: nx, ty: ny, speed: 190, delay: k * 40,
                dmg: Math.max(1, Math.round(p.dmg * 0.4)), dtype: "phys", pierce: false,
                splash: Math.round(p.splash * 0.55), burn: 0, burnDur: 0, slow: 0, slowDur: 0,
                kind: "rock", mini: true, src: p.src, ground: p.ground, total: Math.hypot(nx - p.tx, ny - p.ty),
              });
            }
          }
        } else if (target) {
          // (a raised shield turns the gilded shot as it turns any magic: it glances off like the others, or the foe would only
          // be worth three times as much, and three times again the next time)
          if (p.midas && !target.boss && !(target.guard > 0) && !isRising(target, tms)) {
            // turned to gold where it stood: killed outright, worth triple
            target.bounty = target.bounty * 3;
            g.effects.push({ type: "midas", x: p.tx, y: p.ty, ttl: 650, life: 650 });
            sfx.play("midas");
            dealDamage(g, target, target.hp + 99999, "magic", true, false, p.src);
          } else {
            // the Gate Ballista's shield-breaker (castle.js ballista `breaker`): the bolt knocks every
            // blue pip off and marks the foe, so every blow lands `amp` harder for `ms`; it strikes after
            if (p.breaker) {
              if (target.guard > 0) { target.guard = 0; target.guardFlash = tms + 300; g.effects.push({ type: "flash", x: target.x, y: target.y - 6, ttl: 300 }); }
              target.markAmp = Math.max(target.markUntil > tms ? target.markAmp || 0 : 0, p.breaker.amp);
              target.markUntil = Math.max(target.markUntil || 0, tms + p.breaker.ms);
            }
            dealDamage(g, target, p.dmg, p.dtype, p.pierce, false, p.src);
            // Wren's arrows mark whoever they strike (Heartseeker harder and longer): every blow after lands harder
            if (p.mark && !target.dead) markFoe(target, p.mark, p.markDur, tms);
            // its chain harpoon pins the foe where it stands, staked to the ground behind it (never a
            // boss, owner 2026-11-18: "the dragon was just completely nullified"; never a siege ram,
            // owner 2026-11-30: "I dont want the ballistae chain to hold back the seige ram or any of
            // the bosses"; `pinnable` below); render/chains.js
            // draws the stuck bolt and a light chain from it to e.pinAnchor while it holds
            if (p.pin && !target.dead && pinnable(target)) {
              target.pinUntil = Math.max(target.pinUntil || 0, tms + p.pin);
              const [ax, ay] = foePos(target, Math.max(0, target.dist - 32), target.lane || 0);
              target.pinAnchor = [ax, ay + (target.flying ? 10 : 2)];
              target.pinAt = tms;
              target.pinAng = Math.atan2(p.ty - (p.oy ?? p.ty), p.tx - (p.ox ?? p.tx));   // (the bolt stays in it at the angle it flew)
              g.effects.push({ type: "dust", x: ax, y: ay + 2, ttl: 300, r: 8 });
            }
            // a Court Wizard's orb (tier 4) throws its mark back down the road: never a boss or a ram
            if (p.push && !target.dead && !target.boss && !target.roadBlock && !target.crush && !target.heavy && !target.swimming) {
              releaseEnemy(g, target);
              target.dist = Math.max(0, target.dist - p.push);
              g.effects.push({ type: "dust", x: target.x, y: target.y + 4, ttl: 300, r: 12 });
            }
          }
          if (p.pierce) g.effects.push({ type: "pierce", x: p.tx, y: p.ty, ttl: 250 });
          // a Court Wizard's bounced orb bursts where it lands: the arcane blast's look (only its
          // look: the blow is still on the one foe)
          if (p.hop) { g.effects.push({ type: "arcane", x: p.tx, y: p.ty, ttl: 320, r: 22 }); sfx.play("arcane"); }
          // a Court Wizard's orb bursts where it first lands as a Wizard Spire's does (the arcane blast and its
          // scorch, sized as the Spire's level 2); only its look: the blow is on its mark alone
          if (p.wallBlast) {
            g.effects.push({ type: "arcane", x: p.tx, y: p.ty, ttl: 320, r: p.wallBlast });
            g.effects.push({ type: "scorch", x: p.tx, y: p.ty, ttl: 2600, life: 2600, r: Math.max(12, p.wallBlast * 0.62), frost: false, seed: Math.random() * 6 });
            sfx.play("arcane");
          }
          // Briar Rangers: each hit stacks poison dps (capped), refreshing duration
          if (p.poison && !target.dead) {
            const cur = target.poisonUntil > tms ? target.poisonDps : 0;
            target.poisonDps = Math.min(p.poisonCap || p.poison, cur + p.poison);
            target.poisonUntil = tms + p.poisonDur;
            target.poisonSrc = p.src;
          }
          // Hawkeye Conclave: the arrow ricochets to one more enemy nearby
          if (p.chain > 0) {
            let next = null, nd = Infinity;
            for (const e of g.enemies) {
              if (e.dead || e.id === p.targetId || isRising(e, tms)) continue;
              const dd = Math.hypot(e.x - p.tx, e.y - p.ty);
              if (dd <= p.chainRange && dd < nd) { nd = dd; next = e; }
            }
            if (next && p.kind === "orb") {
              // (a Court Wizard's orb bounces on to the next foe in a low arc, `hop`: fx.js lifts it
              // off the ground; where it lands it bursts in the arcane blast, below)
              g.projectiles.push({
                id: nextId(), x: p.tx, y: p.ty, sx: p.tx, sy: p.ty, total: Math.hypot(next.x - p.tx, next.y - p.ty), hop: true,
                targetId: next.id, tx: next.x, ty: next.y, speed: 240, delay: 0,
                dmg: Math.max(1, Math.round(p.dmg * 0.6)), dtype: p.dtype, pierce: p.pierce, splash: 0,
                burn: 0, burnDur: 0, slow: 0, slowDur: 0, kind: "orb", src: p.src,
                chain: p.chain - 1, chainRange: p.chainRange,
              });
            } else if (next) {
              const [cx2, cy2] = leadPoint(next, p.tx, p.ty, 460, tms);
              g.projectiles.push({
                id: nextId(), x: p.tx, y: p.ty, targetId: next.id, straight: true,
                tx: cx2, ty: cy2, speed: 460, delay: 0,
                dmg: Math.max(1, Math.round(p.dmg * 0.6)), dtype: p.dtype, pierce: p.pierce, splash: 0,
                burn: 0, burnDur: 0, slow: 0, slowDur: 0, kind: "arrow", src: p.src,
                poison: p.poison, poisonDur: p.poisonDur, poisonCap: p.poisonCap,
                chain: p.chain - 1, chainRange: p.chainRange,
              });
            }
          }
        }
      } else {
        p.x += (dx / d) * stepLen;
        p.y += (dy / d) * stepLen;
        p.angle = Math.atan2(dy, dx);
      }
    }
    // landed or lost: hand back what each spent shot had reserved
    // (part of this pass, not its caller's: a spent shot left in the list would land again every tick)
    for (const p of g.projectiles) if (p.done && p.pend && p.markRef) { p.markRef.incoming -= p.pend; p.pend = 0; }
    g.projectiles = g.projectiles.filter((p) => !p.done);
};

// Between waves, and behind the victory card, nobody fights, but what the last foe left hanging still has to come to rest: every
// picture clock that only a battle runs down (a cast, a musket's smoke, Dragonbreath's jet), the shots in the air and the logs on the
// road (they land on nobody and are gone, so the main loop can see that nothing moves and draw less often), and the crews out on the
// field: the war-eagle to her roost, the boats to their stations, the blades to their tent, the fallen back on their feet, as a
// Knight Hall's men and the hero always were. With no foe on the board none of it can harm or pay.
const settle = (g, sdt, tms) => {
    const ms = sdt * 1000;
    for (const t of g.towers) {
      if (t.anim > 0) t.anim = Math.max(0, t.anim - sdt * 4);
      if (t.mAnim > 0) t.mAnim = Math.max(0, t.mAnim - sdt * 3.2);
      if (t.breath?.on > 0) t.breath.on = Math.max(0, t.breath.on - sdt * 3);
      // the crews finish the reload they were in (owner, 2026-12-27: whatever was mid progress stopped dead, "for like every tower").
      // Spent, never below 0: a hall waits for the next horn loaded, as it already did by the time a wave's first foe reached it.
      if (!fights(t, g)) continue;
      if (t.cd > 0) t.cd = Math.max(0, t.cd - ms);
      if (t.mCd > 0) t.mCd = Math.max(0, t.mCd - ms);
      if (t.novaCd > 0) t.novaCd = Math.max(0, t.novaCd - ms);   // (the Warden's next ring of ice gathers)
      if (t.birds) for (const b of t.birds) if (b.cd > 0) b.cd = Math.max(0, b.cd - ms);
    }
    if (g.castleCd?.ballista > 0) g.castleCd.ballista = Math.max(0, g.castleCd.ballista - ms);   // (and the gate's ballistae their strings)
    skyknights(g, sdt, tms);
    riverWatches(g, sdt, tms);
    coverts(g, sdt, tms);
    resolveStrikes(g, tms);
    rollLogs(g, sdt, tms);
    flyShots(g, sdt, tms);
};

const clearWave = (g, sdt, tms) => {
    if (!g.spawnQueue.length && g.enemies.length === 0 && g.phase === "combat" && !kingFalling(g)) {
      g.gold += waveBonus(g.wave);
      // the hero learns from every wave the realm lives through, alive or not
      sfx.play("waveClear");
      g.corpses = [];   // the fallen are forgotten: the next wave's necromancer starts with none
      if (g.run) g.run.goldEarned += waveBonus(g.wave);
      // every kind of hall that stood through the wave learns a little from it
      for (const k of new Set(g.towers.map((t) => t.kind))) addTowerXp(g, k, DUTY_XP);
      // the Gold Works pay out on every wave held
      for (const t of g.towers) {
        if (t.kind !== "goldworks") continue;
        const st = getStats(t);
        if (!st.income) continue;
        let pay = st.income + (t.mintBonus || 0);
        if (st.hoard) pay = g.lives >= (g.livesAtWaveStart ?? g.lives) ? pay * 2 : 0;
        if (st.compound) t.mintBonus = (t.mintBonus || 0) + st.compound;
        if (pay > 0) {
          g.gold += pay;
          t.paidTotal = (t.paidTotal || 0) + pay;
          if (g.run) g.run.goldEarned += pay;
          addTowerXp(g, "goldworks", pay * WAGE_SHARE);
          g.effects.push({ type: "coin", x: t.x, y: t.y - 26, ttl: 1100, text: `+${Math.round(pay)}g` });   // (the purse keeps the fraction; the tray rounds it too)
          sfx.play("payout");
        } else if (st.hoard) {
          g.effects.push({ type: "coin", x: t.x, y: t.y - 26, ttl: 1100, text: "the hoard withholds" });
        }
      }
      // the road is swept between waves: whatever never sprang is picked up,
      // and the smiths lay a fresh field for whatever comes next
      if (g.traps && g.traps.length) {
        for (const tr of g.traps) g.effects.push({ type: "dust", x: tr.x, y: tr.y, ttl: 260, r: 10 });
        g.traps = [];
      }
      for (const t of g.towers) if (t.kind === "trapsmith") { t.layCd = 0; t.layIdx = 0; }
      g.effects.push({ type: "coin", x: W / 2, y: 40, ttl: 1200, text: `Wave cleared! +${waveBonus(g.wave)}g`, big: true });
      // High Cathedral: each cleared wave rebuilds one castle HP — and its
      // masons don't stop at the old walls: they raise them, up to 100
      // EVERY cathedral sends its masons — the old code asked whether ANY
      // existed and then laid a single stone, so the second one was decoration
      const masons = g.towers.filter((t) => t.kind === "support" && t.branch === "b" && t.rank4 === "b").length;
      if (masons > 0 && g.lives < 100) {
        const laid = Math.min(masons, 100 - g.lives);
        g.lives += laid;
        g.effects.push({ type: "coin", x: W / 2, y: 64, ttl: 1300, text: `${g.lives > CASTLE_HP ? "The Cathedrals raise the walls" : "The Cathedrals mend the walls"} +${laid}`, big: true });
      }
      // the castle's own masons
      const guild = workTier(g.castle, "masons", g.castleRanks);
      if (guild) {
        const cap = CASTLE_HP + worksBonusHp(g.castle, g.castleRanks);
        const laid = Math.min(guild.mend, Math.max(0, cap - g.lives));
        if (laid > 0) { g.lives += laid; g.effects.push({ type: "coin", x: W / 2, y: 88, ttl: 1300, text: `The masons mend the wall +${laid}`, big: true }); }
      }
      // the campaign is won at wave 15 — once — then the Endless March is open
      if (g.wave === victoryWave() && !g.victory) { g.victory = true; g.phase = "won"; sfx.play("won"); }
      else { g.phase = "build"; g.buildUntil = g.time + (SANDBOX ? SANDBOX.buildTime : BUILD_TIME); }
    }
};

export function updateGame(g, dt) {
  // time keeps its pace while a menu is open (the old tactical half-speed is gone)
  const speed = g.speed * BASE_SPEED;
  const sdt = g.paused ? 0 : dt * speed;
  g.time += sdt;
  knowHalls(g.towers);   // (the Covert's blades wait clear of their neighbours)
  // the sandbox's bottomless coffers: whatever was spent is back by the next frame
  if (SANDBOX?.infiniteGold) g.gold = INFINITE_GOLD;
  const tms = g.time * 1000;
  // zone IV (rime.js, weather.js): the weather's clock and its live multipliers
  // (WX), longships at sea and the frost shroud. Inert on every realm without
  // `weather` / `landings` and every army without a freezer.
  tickWeather(g, sdt, tms);
  if (!g.paused) rimeTick(g, sdt, tms);
  // (once the castle has fallen the field stands still behind the card: these four throw, wail and shake the board on their
  // own. The first and third stop their men themselves, so a struck hall still comes round and a bomb in the air still lands)
  const live = !g.paused && g.phase !== "lost";
  if (!g.paused) lieutTick(g, sdt, tms);
  if (!g.paused) kingTick(g, sdt, tms);   // (the Goblin King, goblinking.js)
  if (live) runHauls(g, tms);
  if (!g.paused) bombardTick(g, sdt, tms);   // (the Siege Bombardier, bombard.js)
  if (live) courtTick(g, sdt, tms);   // (the Bonesetter and the Keening Widow, court.js)
  // who owns which id this frame — the damage ledger resolves through this
  g._towerById = new Map(g.towers.map((t) => [t.id, t]));
  if (g.bands) for (const b of g.bands) g._towerById.set(b.id, b);
  // the King's Band: lays its tune on the halls it plays for (engine/bandplay.js)
  layBands(g, sdt, tms);
  if (g.phase === "combat" && !g.paused) for (const t of g.towers) {
    t.liveTime = (t.liveTime || 0) + sdt;
    // the menu's dps clock: only the seconds a built tower has a foe in its
    // reach (around its rally flag for halls that fight there) count, and
    // it starts over with every upgrade (formDmg / formTime, actions.js)
    if ((t.readyAt || 0) > g.time || !g.enemies.length) continue;
    // (the furthest any of its crew shoots: the Powder Works' musket and the Crossbow Company's bows outreach `range`)
    const st = getStats(t), r = Math.max(st.range || 0, st.mRange || 0, st.bowRange || 0);
    if (!r) continue;
    const c = t.kind === "knight" && t.rally ? t.rally : t, boats = t.kind === "riverwatch" && t.units?.length ? t.units : null;   // (a River Watch reaches from its boats still afloat, not its dock)
    const near = (e, o) => { const rr = r + (e.size || 14) * 0.4, dx = e.x - o.x, dy = e.y - o.y; return dx * dx + dy * dy <= rr * rr; };
    // (the foe that answered last tick usually still does: ask it before the whole field)
    const inHere = (e) => !e.dead && (boats ? boats.some((u) => u.state !== "dead" && near(e, u)) : near(e, c));
    if (!(t._near && inHere(t._near))) { t._near = null; for (const e of g.enemies) if (inHere(e)) { t._near = e; break; } }
    if (t._near) t.formTime = (t.formTime || 0) + sdt;
  }
  if (!g.grounds) g.grounds = []; // lingering ground effects (lava pools)
  if (!g.traps) g.traps = [];     // the trapsmith's armed road

  // The trapsmith's bench runs in the quiet of the build phase as much as in
  // battle: charges accumulate (to the rack's limit) whether or not anyone
  // watches. But the smith walks his stretch of road and arms it himself ONLY
  // while a wave is on (owner, 2026-11-08: the field was covered before the
  // first horn): one charge at a beat, always into the widest uncovered gap
  // in his reach. Between waves he waits with his rack stocked.
  bandsAndBarricades(g, sdt, tms);

  if (!g.paused && g.phase === "combat") {
    // A foe held by someone no longer on the field — a band that stood down
    // (the retinue, the gate guard), a trimmed garrison — walks on. A stale
    // hold never lets go by itself, and the wave could never end (it stalled
    // the Citadel in the sims).
    if (g.enemies.some((e) => e.blockedBy)) {
      const holders = new Set();
      for (const t of g.towers) {
        if (t.units) for (const u of t.units) if (u.state !== "dead") holders.add(u.id);
        if (t.eagle) holders.add(t.eagle.id);
      }
      for (const b of g.bands || []) for (const u of b.units) if (u.state !== "dead") holders.add(u.id);
      for (const e of g.enemies) if (e.blockedBy && !holders.has(e.blockedBy)) { e.blockedBy = null; e.engaged = false; }
    }
    g.spawnTimer += sdt * 1000;
    const justSpawned = new Set();
    spawnFoes(g, sdt, tms, justSpawned);
    if (!g.corpses) g.corpses = []; // fresh kills a necromancer may raise
    // auraCold / auraDrag only say WHICH kind of slow it is, for the picture (fx.js drawStatus: the cold mist or the
    // dust and drag); the rules read auraSlow alone
    for (const e of g.enemies) { e.auraSlow = 0; e.auraChill = 0; e.auraNumb = 0; e.auraCold = 0; e.auraDrag = 0; e.bannerSpeed = 0; e.bannerArmor = 0; e.shredAura = 0; if (e.calmAtk != null) { e.atk = e.calmAtk; e.calmAtk = null; } if (e.hurryUntil > tms) e.bannerSpeed = HURRY; }
    // A Lord Marshal's banner drives everything marching near it: quicker feet
    // and harder plate for as long as he is on his.
    for (const b of g.enemies) {
      if (b.dead || b.silencedUntil > tms) continue;
      // the Warchief's horn, still ringing: his goblins everywhere (two horns are no more than one)
      if (b.rousedUntil > tms) for (const e of g.enemies) {
        if (e.dead || !b.rouse.types.includes(e.type)) continue;
        e.bannerSpeed = Math.max(e.bannerSpeed, b.rouse.speed);
        if (e.calmAtk == null) { e.calmAtk = e.atk; e.atk *= 1 + b.rouse.dmg; }
      }
      if (!b.bannerRange) continue;
      for (const e of g.enemies) {
        if (e.dead || e.neutral || !within(e.x - b.x, e.y - b.y, b.bannerRange)) continue;
        e.bannerSpeed = Math.max(e.bannerSpeed, b.bannerSpeedAmt);
        e.bannerArmor = Math.max(e.bannerArmor, b.bannerArmorAmt);
      }
    }
    for (const t of unitHosts(g)) for (const u of t.units) u.atkBuff = 0;
    supportAuras(g, sdt, tms);
    bandSoldiers(g, unitHosts(g));   // the Royal Tattoo's soldiers strike harder
    // the newer heroes' auras on their soldiers (engine/heroes/<key>.js buffs),
    // laid after the Support halls have cleared and set atkBuff
    for (const k in HERO_HOOKS) HERO_HOOKS[k].buffs?.(g, sdt, tms);
    // Lead to Gold: the transmuter's aura eats armor off everything inside it
    for (const t of g.towers) {
      if (t.kind !== "goldworks" || t.branch !== "b" || !fights(t, g)) continue;
      const st = getStats(t);
      if (!st.shredAura) continue;
      for (const e of g.enemies) {
        if (e.dead) continue;
        if (Math.hypot(e.x - t.x, e.y - t.y) <= st.auraRange) e.shredAura = Math.max(e.shredAura, st.shredAura);
      }
    }
    // Kingsight: the court's eye rests on the mightiest foe alive, always
    for (const t of g.towers) {
      if (t.kind !== "falconry" || !t.branch || !(t.branch + (t.rank4 || "") === "ba") || !isBuilt(t, g)) continue;
      const st = getStats(t);
      if (!st.kingsight) continue;
      let big = null;
      // (a neutral sea monster only while it holds one of ours, as every hall ranks them)
      for (const e of g.enemies) if (!e.dead && !(e.neutral && !e.menacing) && (!big || e.hp > big.hp)) big = e;
      if (big) {
        const live = big.markUntil > tms;
        big.markAmp = Math.max(live ? big.markAmp : 0, st.mark);
        big.markShredAmt = Math.max(live ? big.markShredAmt : 0, st.markShred || 0);
        big.markUntil = Math.max(big.markUntil, tms + 400);
      }
      break;
    }
    // The Skyknight: one rider, one war-eagle, one enemy of the air at a time.
    // Gryphon knights answer her in kind: every one in reach breaks off to
    // lance her (e.airFight holds it in the air at her side, movement below)
    // and a flight of them can gang up on one bird.
    for (const e of g.enemies) e.airFight = null;
    skyknights(g, sdt, tms);
    // The armed road: any foot on a trap springs it. Foes are bucketed in
    // 30px cells once, so each trap asks only its own neighbourhood.
    const egrid = new Map();
    if (g.traps.length) for (const e of g.enemies) { if (e.dead || e.swimming || isRising(e, tms)) continue;   /* (nobody treads on one from under the ground) */ const k = ((e.x / 30) | 0) * 1000 + ((e.y / 30) | 0); (egrid.get(k) || egrid.set(k, []).get(k)).push(e); }
    springTraps(g, sdt, tms, egrid);
    // A siege ram is a wall across all three lanes: nothing behind it gets
    // past while it lives. Each frame, work out how far along the road every
    // foe behind a ram may go (`capDist`). The ram itself sets the limit for
    // whoever stands nearest it in each lane; once a foe is pressed against
    // that limit, the next behind it in its lane queues up a body's length
    // back, so the whole column stacks up in the ram's lee.
    for (const e of g.enemies) e.capDist = Infinity;
    for (const w of g.enemies) {
      if (w.dead || !w.roadBlock) continue;
      const wall = w.dist - w.roadBlock;
      // (flyers sail over it and horses ride round it; and the caps are rebuilt every frame, so the
      // moment the ram dies the whole column is released at its own pace)
      const behind = g.enemies.filter((e) => !e.dead && e !== w && !e.swimming && !e.flying && !e.mounted && e.dist < w.dist);
      behind.sort((p, q) => q.dist - p.dist);
      const front = [wall, wall, wall];
      for (const e of behind) {
        const k = e.lane < -LANE_OFF / 2 ? 0 : e.lane > LANE_OFF / 2 ? 2 : 1;
        const cap = Math.min(front[k], w.dist - w.roadBlock);
        e.capDist = Math.min(e.capDist, cap);
        // pressed against the limit: the next one back queues behind it
        if (e.dist >= cap - 1) front[k] = Math.max(e.dist, cap) - 9;
      }
    }
    for (const w of g.enemies) if (!w.dead && w.crush && !w.swimming) rollOver(g, w, tms);
    moveFoes(g, sdt, tms);
    // ---- the castle's own works: bowmen on the walk, ballistae on the drums ----
    // (none of them shoots a sea monster, `neutral`: owner, 2026-11-18)
    castleWorks(g, sdt, tms);
    // ---- deaths with consequences ----
    // Amalgams come apart into ghouls; plague ghasts burst over the line.
    // Handled here, just before the fallen leave the array, so a wave can
    // never be declared clear while its last body still owes children.
    buryDead(g, sdt, tms);
    g.enemies = g.enemies.filter((e) => !e.dead);
    // a longship burns too (`fireBane`): here, past the march and the filter, so one that burns down is still on the list
    // for its sinking next tick (rime.js), as a ship an arrow sinks is
    for (const e of g.enemies) if (e.ship) smoulder(g, e, sdt, tms, { cold: null, at: 0 });

    for (const t of g.towers) {
      if (t.kind !== "knight" || !fights(t, g)) continue;
      syncUnits(t, g);
      const st = getStats(t);
      const slots = unitSlots(t);
      runGarrison(g, t, st, slots, sdt, tms);
      // Radiant Basilica: holy ground around each living paladin sears nearby foes
      if (st.sear) {
        for (const u of t.units) {
          if (u.state === "dead") continue;
          for (const e of g.enemies) {
            if (e.dead) continue;
            if (within(e.x - u.x, e.y - u.y, 42)) dealDamage(g, e, st.sear * sdt, "magic", false, true, t.id, true);
          }
        }
      }
    }


    // ---- the Powder Works ----
    // Two men on one platform who do NOT share a trigger: the bombardier lobs
    // powder at whatever is close while the musketeer takes his own slow,
    // deliberate shot at something much further out. Both grow on every
    // path, and each path is a way of working together: the Bombard Yard's
    // charges crack armor (brittle) and the musket takes the cracked first;
    // the Long Muskets' musketeer spots, and the charges follow his mark.
    powderWorks(g, sdt, tms);

    // ---- the River Watch ----
    // Boats, not battlements. The skiffs row their own river looking for
    // anything walking the banks, and they can bring a harpoon to stretches
    // of ground no tower will ever be allowed to stand on. If the water is
    // quiet they spread out and hold station.
    riverWatches(g, sdt, tms);

    // ---- the Covert's blades ----
    // Troops, not a volley. They walk out, take the mark their standing order
    // names, and cut. Nothing blocks for them and nothing blocks them: the
    // column walks straight past while the work is done in the grass. Only a
    // crossbow bolt or grave-rot ever finds one.
    coverts(g, sdt, tms);
    resolveStrikes(g, tms);   // the falcons' talons landing
    fireHalls(g, sdt, tms);

    // ---- rolling logs ----
    // A log is not a projectile: it never arrives anywhere. It rolls a straight
    // bearing, crushes what it overlaps ONCE each, and dies at the board edge.
    rollLogs(g, sdt, tms);

    // ---- aimed halls follow their mark between shots (combat and build alike): each bowman's bow
    // (t.bowAim[spot]) and the musketeer's gun (t.mDeg) ease toward the led aim point at AIM_RATE
    // and are drawn at AIM_STEP; with nothing in reach they hold. Only after a hall's first shot,
    // so it still faces away from the castle until then (muzzles.js).
    trackAims(g, sdt, tms);

    flyShots(g, sdt, tms);

    // a fight the sandbox called up between waves (sandboxSpawn) is no wave:
    // when its foes are gone the build phase simply resumes — no bonus, no
    // Gold Works payout, no victory
    if (g.summonFight && !g.spawnQueue.length && g.enemies.length === 0 && g.phase === "combat") {
      g.summonFight = false;
      g.corpses = [];
      g.phase = "build";
      g.buildUntil = g.time + (SANDBOX ? SANDBOX.buildTime : BUILD_TIME);
    }
    clearWave(g, sdt, tms);
  } else if (!g.paused && (g.phase === "build" || g.phase === "won")) settle(g, sdt, tms);   // (`else`: never in the tick that ended the wave)

  // rush mode sounds the horn the moment the build phase opens, banking the
  // full early-start bonus; otherwise the horn waits out the 30s timer
  if (!g.paused && g.phase === "build" && g.buildUntil != null && (g.rush || g.time >= g.buildUntil)) {
    startWave(g);
  }

  if (!g.paused) {
    // blasts play slower than their ttl says (owner, 2026-11-18: "I like seeing the
    // wave of damage emanate from the centre"): picture, ring and white flash all
    // read the ttl, so one pace slows them together. Visual only: the damage lands at once.
    runBlastHits(g);
    runGhastHits(g);
    for (const fx of g.effects) fx.ttl -= sdt * 1000 * (BLAST_PACE[fx.type] || 1);
    g.effects = g.effects.filter((fx) => fx.ttl > 0);
    // the storm's rain puts burning ground out faster (weather.js WX.burnOut)
    if (WX.burnOut > 1) for (const gr of g.grounds) if (gr.kind === "lava" || gr.kind === "fire") gr.until -= sdt * 1000 * (WX.burnOut - 1);
    g.grounds = g.grounds.filter((gr) => gr.until > tms);
    if (g.shake > 0) g.shake = Math.max(0, g.shake - dt * 30);
  }
}
