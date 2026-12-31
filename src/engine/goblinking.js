// ============ THE GOBLIN KING (The Goblin Warrens, Greenwood 15; owner, 2026-12-31; art/briefs/iron-hobgoblin-r1.md) ============
// The goblin who united the tribes. His def (enemies.js `goblinking`) carries `king`; four things are his alone:
//   the horn   `horn` { party, every, below, hurry, gap }: his `summon` clock (update.js) calls `party`, some of every tribe, out of
//              the wood at the head of the road, and blows oftener as he weakens: `every[i]` ms once his health is under `below[i]`.
//              Whoever he calls runs `hurry.speed` faster for `hurry.ms` (e.hurryUntil), so they catch him up
//   the blows  `spear` { after, dmg, reach }: his ordinary blow is the axe (`atk`); `after` ms later the spear follows it in, through
//              the first man to whoever stands behind him. He stands to finish the pair even when the axe has done its work
//              `kick` { every, wind, hold, dmg, back, fly, daze, bowl }: the man holding him is booted `back` steps down the road, and
//              whoever he flies into goes over with him. Not a rider or a giant: they only take the blow
//              `axe` { every, range, near, wind, hold, dmg, speed }: thrown at a hero or a bowman standing off (g.bombs, bombard.js)
//   his fall   `kingFalls` (actions.js dealDamage): his crown rolls off, whoever was still to come stays in the wood, and every foe on
//              the field breaks and runs for the trees. They pay nothing and harm no one, and the wave is won once he lies still
// One move at a time (the horn is one); a stun, a silence, a net or the ice before the blow breaks a move off. The picture reads
// e.comboing / comboLeft, e.kicking / kickLeft, e.throwing / throwLeft (pixrigs.js `casts`). Run once a tick, after lieutTick.
import { ENEMIES } from "../data/enemies.js";
import { H, W } from "../data/constants.js";
import { TOTAL_LEN, angleAt, lanePos } from "./path.js";
import { getStats } from "./towers.js";
import { iced } from "./slow.js";
import { seaToolsRef } from "./serpent.js";
import { sfx } from "../audio/sfx.js";

const hosts = (g) => (seaToolsRef.unitHosts ? seaToolsRef.unitHosts(g) : []);
const kill = (g, h, u) => seaToolsRef.killUnit?.(g, h, u);
const busy = (e, tms) => (e.stunUntil > tms && !e.immStun) || iced(e, tms) || e.silencedUntil > tms || e.riseAt !== undefined || !!e.net || !!e.seized;
const calling = (e) => e.summonCd != null && (e.summonCd <= e.summonHalt[0] || e.summonEvery - e.summonCd < e.summonHalt[1]);
const up = (h, u) => u.state !== "dead" && !u.leaving && !u.seizedBy && h.kind !== "assassin" && h.kind !== "riverwatch" && !h.leaving;
const statsOf = (h) => h.st || getStats(h);
const men = (g) => hosts(g).flatMap((h) => h.units.filter((u) => up(h, u)).map((u) => [h, u]));

const strike = (g, h, u, dmg) => {
  if (u.shield) { u.shield = false; u.shieldCd = 6500; g.effects.push({ type: "flash", x: u.x, y: u.y - 6, ttl: 300 }); return true; }
  u.hp -= dmg * (1 - (statsOf(h).armor || 0));
  g.effects.push({ type: "hit", x: u.x, y: u.y - 10, ttl: 240 });
  if (u.hp <= 0) { kill(g, h, u); return u.state !== "dead"; }
  return true;
};
const letGo = (g, u) => { for (const o of g.enemies) if (o.blockedBy === u.id) { o.blockedBy = null; o.engaged = false; } };

// a move's clock: `on` its flag, `left` runs from `wind` down through 0 (the blow) to -hold. True on the tick of the blow
const run = (e, on, left, cd, st, ms, tms) => {
  if (e[left] > 0 && busy(e, tms)) { e[on] = false; e.haltUntil = 0; e[cd] = st.every / 3; return false; }
  const was = e[left]; e[left] -= ms;
  if (e[left] <= -st.hold) e[on] = false;
  return was > 0 && e[left] <= 0;
};
const begin = (e, on, left, cd, every, st, tms) => { e[on] = true; e[left] = st.wind; e[every] = st.every; e[cd] = st.every + st.wind; e.haltUntil = tms + st.wind + st.hold; };

// ---- the axe, then the spear ----
const COMBO = 1684;                      // the rest of his attack clip after the axe has landed (frame 3 of 20, 2000 ms: pixrigs.js)
const combo = (g, e, st, ms, tms) => {
  // (the axe has just landed: his blow's clock went back to the top since the last tick)
  if (!e.comboing && e.meleeWas != null && e.meleeCd > e.meleeWas + 1 && e.meleeCd > e.atkRate * 0.8) {
    e.comboing = true; e.comboLeft = 0; e.comboEvery = 1e6; e.speared = false; e.haltUntil = tms + COMBO;
  }
  if (e.comboing) {
    if (busy(e, tms)) { e.comboing = false; e.haltUntil = 0; }
    else {
      e.comboLeft -= ms;
      if (!e.speared && e.comboLeft <= -st.after) {
        e.speared = true; g.kingSpears = (g.kingSpears || 0) + 1;
        const f = e.face < 0 ? -1 : 1;
        for (const [h, u] of men(g)) { const a = (u.x - e.x) * f; if (a > -4 && a <= st.reach && Math.abs(u.y - e.y) <= st.wide) strike(g, h, u, st.dmg); }
        sfx.play("clink");
      }
      if (e.comboLeft <= -COMBO) e.comboing = false;
    }
    if (e.comboing) e.meleeCd = Math.max(e.meleeCd, COMBO + e.comboLeft + 340);     // (his next axe has its whole wind-up)
  }
  e.meleeWas = e.meleeCd;
};

// ---- the kick ----
const kick = (g, e, st, ms, tms, free) => {
  e.kickCd = Math.max(0, (e.kickCd ?? st.first) - ms);
  if (e.kicking) {
    if (!run(e, "kicking", "kickLeft", "kickCd", st, ms, tms)) return;
    const all = men(g);
    const near = all.filter(([, u]) => Math.hypot(u.x - e.x, u.y - e.y) <= 40);
    const hit = near.find(([, u]) => u.id === e.blockedBy) || near[0];
    sfx.play("rock");
    if (!hit) return;                    // (he fell, or stepped back, as the boot came up)
    const [h, u] = hit, s = statsOf(h);
    g.kingKicks = (g.kingKicks || 0) + 1; g.shake = Math.max(g.shake || 0, 3);
    if (!strike(g, h, u, st.dmg) || s.rider || s.giant) return;
    const x0 = u.x, y0 = u.y, to = Math.min(TOTAL_LEN - 46, Math.max(e.dist, e.dist + 16) + st.back), [x1, y1] = lanePos(to, e.lane || 0);
    letGo(g, u);
    u.haul = { by: e, kick: true, x0, y0, x1, y1, at: tms, ms: st.fly, daze: st.daze };
    // whoever stands in the way goes over with him
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (const [h2, o] of all) {
      if (o === u || o.state === "dead" || o.haul) continue;
      const k = Math.max(0, Math.min(1, ((o.x - x0) * dx + (o.y - y0) * dy) / L2));
      if (Math.hypot(o.x - x0 - dx * k, o.y - y0 - dy * k) > st.wide || statsOf(h2).giant || statsOf(h2).rider) continue;
      if (!strike(g, h2, o, st.bowl)) continue;
      letGo(g, o); o.targetId = null; if (o.holds) o.holds = [];
      o.downUntil = Math.max(o.downUntil || 0, tms + st.fly * k + st.daze * 0.7);
      g.effects.push({ type: "dust", x: o.x, y: o.y + 6, ttl: 380, r: 13 });
    }
    return;
  }
  if (e.kickCd > 0 || !free || !e.blockedBy || !e.engaged || busy(e, tms)) return;
  // (he sends the man on down the road, so he turns that way first; on a stretch up or down the board, to the man's side)
  const c = Math.cos(angleAt(e.dist)), m = men(g).find(([, u]) => u.id === e.blockedBy);
  if (Math.abs(c) > 0.3) e.face = c > 0 ? 1 : -1; else if (m) e.face = m[1].x < e.x ? -1 : 1;
  begin(e, "kicking", "kickLeft", "kickCd", "kickEvery", st, tms);
};

// ---- the axe, thrown ----
const throwAxe = (g, e, st, ms, tms, free) => {
  e.throwCd = Math.max(0, (e.throwCd ?? st.first) - ms);
  if (e.throwing) {
    if (!run(e, "throwing", "throwLeft", "throwCd", st, ms, tms)) return;
    const m = men(g).find(([, u]) => u.id === e.throwAt);
    if (!m) return;
    const [, u] = m, f = e.face < 0 ? -1 : 1, x = e.x + (e._ox || 0) + f * 24, y = e.y + e.size * 0.55 - 40;
    (g.bombs ||= []).push({ axe: true, x, y, up: 40, f, man: u, tx: u.x, ty: u.y, at: tms, fly: Math.max(220, Math.hypot(u.x - x, u.y - y) / st.speed * 1000), dmg: st.dmg });
    g.kingThrows = (g.kingThrows || 0) + 1; sfx.play("arrow");
    return;
  }
  if (e.throwCd > 0 || !free || busy(e, tms)) return;
  let best = null, bs = Infinity;
  for (const [h, u] of men(g)) {
    const hero = h.kind === "hero"; if (!hero && !u.bow && !statsOf(h).ranged) continue;
    const d = Math.hypot(u.x - e.x, u.y - e.y); if (d < st.near || d > st.range) continue;
    const s = d + (hero ? 0 : 1e4); if (s < bs) { bs = s; best = u; }          // a hero first, then the nearest bowman
  }
  if (!best) return;                     // no one stands off from him: the axe waits
  e.throwAt = best.id; if (!e.blockedBy && Math.abs(best.x - e.x) > 6) e.face = best.x < e.x ? -1 : 1;
  begin(e, "throwing", "throwLeft", "throwCd", "throwEvery", st, tms);
};
// the axe comes down (bombard.js, for a bomb with `axe`)
export const axeLands = (g, b) => {
  for (const h of hosts(g)) for (const u of h.units) if (u === b.man && up(h, u) && Math.hypot(u.x - b.tx, u.y - b.ty) < 30) {
    g.kingAxes = (g.kingAxes || 0) + 1; strike(g, h, u, b.dmg); g.shake = Math.max(g.shake || 0, 2); sfx.play("hit"); return;
  }
  g.effects.push({ type: "dust", x: b.tx, y: b.ty + 6, ttl: 340, r: 11 });      // (he stepped aside)
};

// ---- the horn ----
// the order they come out in: every tribe spread along the whole call, so it is one mixed horde and not a parade of kinds
export const hornCall = (e) => {
  const d = ENEMIES[e.type].horn, out = [];
  for (const [type, n] of d.party) for (let i = 0; i < n; i++) out.push([type, (i + 0.5) / n]);
  out.sort((a, b) => a[1] - b[1]);
  return out.map(([type], i) => ({ type, at: i * d.gap, pay: d.pay, hurry: d.hurry.ms }));
};
const hornRate = (e, d) => {
  const k = e.hp / e.maxHp; let every = d.every[0];
  for (let i = 0; i < d.below.length; i++) if (k < d.below[i]) every = d.every[i + 1];
  if (every === e.summonEvery || calling(e)) return;                            // (never in the middle of a call: his picture reads this clock)
  e.summonEvery = every; e.summonCd = Math.min(e.summonCd, every - e.summonHalt[1] - 1);
};

// ---- his fall ----
export const kingFalls = (g, e) => {
  const tms = g.time * 1000;
  g.spawnQueue = [];
  g.effects.push({ type: "kingfall", x: e.x + (e._ox || 0), y: e.y, face: e.face < 0 ? -1 : 1, size: e.size, ttl: FALL_MS, life: FALL_MS });
  g.shake = Math.max(g.shake || 0, 8); sfx.play("bossHorn");
  let n = 0;
  for (const o of g.enemies) {
    if (o === e || o.dead || o.neutral) continue;
    o.dead = true; o.deathDone = true; o.blockedBy = null; n++;
    if (o.riseAt !== undefined || o.ship || o.swimming) continue;
    // to the nearest trees, never toward the castle: the board's west, north or south edge, whichever is closest, each on a line of his own
    const a = ((o.id * 0.618) % 1) - 0.5, to = [[o.x * 0.8, Math.PI], [o.y, -Math.PI / 2], [H - o.y, Math.PI / 2]].sort((p, q) => p[0] - q[0])[0][1] + a * 1.3, v = 105 + o.speed * 0.5 + ((o.id * 0.37) % 1) * 30;
    const wait = 200 + ((o.id * 0.73) % 1) * 500, ttl = wait + 3400;
    const c = { ...o, dead: false, engaged: false, hp: o.maxHp, stunUntil: 0, slowUntil: 0, burnUntil: 0, poisonUntil: 0, chillUntil: 0, frozenUntil: 0, pinUntil: 0, guard: 0, calmAtk: null, hurryUntil: 0, atkAnim: 0, summonCd: null, healCd: null, rangedAtk: 0, net: null, born: undefined, kingsMan: true };
    g.effects.push({ type: "flee", e: c, x: o.x, y: o.y, vx: Math.cos(to) * v, vy: Math.sin(to) * v, wait, ttl, life: ttl });
  }
  g.kingFellAtRoad = e.dist / TOTAL_LEN;   // (read by the tests)
  g.kingFled = n; g.kingFellAt = tms;
};
export const FALL_MS = 5200;             // his death clip, the crown at rest a moment, then he fades (render/kingfall.js)
// the field is cleared, but the wave is not over while he is still falling (update.js clearWave)
export const kingFalling = (g) => g.effects.some((fx) => fx.type === "kingfall");
export const OFF = (x, y) => x < -40 || y < -40 || y > H + 60 || x > W + 40;

export const kingTick = (g, sdt, tms) => {
  if (g.phase === "lost") return;
  const ms = sdt * 1000;
  for (const e of g.enemies) {
    const d = ENEMIES[e.type];
    if (!d?.king || e.dead) continue;
    hornRate(e, d.horn);
    combo(g, e, d.spear, ms, tms);
    const free = !e.comboing && !calling(e);
    kick(g, e, d.kick, ms, tms, free && !e.throwing && e.meleeCd > 200);
    throwAxe(g, e, d.axe, ms, tms, free && !e.kicking && !(e.blockedBy && e.meleeCd < 500));
    const move = e.comboing || e.kicking || e.throwing;
    e.faceSet = !!move || (!!e.blockedBy && e.meleeCd < 320);                                         // (he never turns round in the middle of a blow)
    if (move && e.summonCd <= e.summonHalt[0] + ms) e.summonCd = e.summonHalt[0] + ms;              // the horn waits its turn
    if (e.kicking || e.throwing || calling(e)) { e.meleeCd = Math.max(e.meleeCd + ms, 340); e.meleeWas = e.meleeCd; }   // and so does the axe
  }
};
