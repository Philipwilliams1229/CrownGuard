// The chiefs' seconds in command (art/briefs/mini-bosses.md; owner, 2026-12-12: "use what we have as
// placeholders and go ahead and wire it all in"). Each leads the LAST wave of his chapter's level 8.
// Most of what they do is the engine's own seams (summon, raise, drain, trample, frost shroud, the
// rider's fall); this file holds the two tricks no foe had before, run every frame after rimeTick:
//   slam  { every, r, dmg, down, first? }   the Troll Warlord's ground slam: while soldiers stand within
//         r (and, with `near`, he is held or one stands that close), every `every` ms he brings the boulder down: each takes `dmg` (x sqrt wave mult) and is
//         knocked flat `down` ms (u.downUntil, as a ram's trample), and every foe a flattened man was
//         holding is let go, so the Warlord and his guard walk on past them. With `downMax` he stays stunned until
//         the Warlord is out of his reach, so he never takes hold of him again (owner, 2026-12-30: "long enough he
//         gets out of their range so they don't reengage"), at most `downMax` ms after the blow
//   hurl  { every, range, shock, first?, fx } a hall struck from afar: the nearest built hall within
//         `range` that a blow can stop (build.js takesShock) stops `shock` ms (t.shockLeft, the storm's lightning stun).
//         The Warlord's boulder throw, the Gryphon Marshal's dive. `fx` names the look
// `wind` / `hold` on either (the Troll Warlord's, 2026-12-30: his PixelLab figure has a clip for each): he plants his feet, winds
// up `wind` ms, strikes, and stands `hold` ms more before he walks on; the blow still falls every `every` ms. He makes one move at
// a time (a slam, a throw or his war-cry), his ordinary blows wait meanwhile, and a stun or a silence before the strike breaks it
// off. The boulder then flies `fly` ms to the hall (g.bombs, engine/bombard.js, drawn by render/bombs.js) and stuns it as it lands.
// The picture reads e.slamming / e.slamLeft / e.slamEvery and e.hurling / e.hurlLeft / e.hurlEvery (pixrigs.js `casts`).
// Neither works while the lieutenant is stunned, silenced, rising or held in a net.
import { ENEMIES } from "../data/enemies.js";
import { isBuilt, takesShock } from "./build.js";
import { getStats } from "./towers.js";
import { armPace } from "./slow.js";
import { seaToolsRef } from "./serpent.js";
import { sfx } from "../audio/sfx.js";

const hosts = (g) => (seaToolsRef.unitHosts ? seaToolsRef.unitHosts(g) : []);
const kill = (g, h, u) => seaToolsRef.killUnit?.(g, h, u);
const busy = (e, tms) => (e.stunUntil > tms && !e.immStun && !(e.guard > 0)) ||   // (a raised shield shrugs a stun off here too)
  e.silencedUntil > tms || e.riseAt !== undefined || e.net;

const calling = (e) => !!e.summonHalt && e.summonCd != null && (e.summonCd <= e.summonHalt[0] || e.summonEvery - e.summonCd < e.summonHalt[1]);
// a move under way ("slam" | "hurl"): 1 as the blow falls, 0 otherwise
const windOn = (e, k, st, ms, tms) => {
  const on = k + (k === "slam" ? "ming" : "ing"), left = k + "Left";
  if (e[left] > 0 && busy(e, tms)) { e[on] = false; e.haltUntil = 0; e[k + "Cd"] = st.every / 3; return 0; }
  const was = e[left]; e[left] -= ms;
  if (e[left] <= -st.hold) e[on] = false;
  return was > 0 && e[left] <= 0 ? 1 : 0;
};
const windUp = (e, k, st, tms) => {
  e[k + (k === "slam" ? "ming" : "ing")] = true; e[k + "Left"] = st.wind; e[k + "Every"] = st.every; e[k + "Cd"] = st.every + st.wind;
  e.haltUntil = tms + st.wind + st.hold;
};
const HAND = [35, 70];      // the rock in his hand as he lets go: ahead of him and over his feet, board units

const slam = (g, e, st, ms, tms) => {
  e.slamCd = (e.slamCd ?? st.first ?? st.every * 0.5) - ms;
  if (e.slamming) { if (!windOn(e, "slam", st, ms, tms)) return; }
  else if (e.slamCd > (st.wind || 0) || busy(e, tms) || (st.wind && (e.hurling || calling(e)))) return;
  const hit = [];
  for (const h of hosts(g)) for (const u of h.units) {
    if (u.state === "dead" || u.leaving || u.seizedBy) continue;
    if (Math.hypot(u.x - e.x, u.y - e.y) <= st.r) hit.push([h, u]);
  }
  if (!e.slamming) {
    if (!hit.length) return;            // no one to flatten: the slam waits, ready
    // (`near`: he lets them close first, so the blow takes the whole knot and not the first man in reach)
    if (st.near && e.blockedBy == null && !hit.some(([, u]) => Math.hypot(u.x - e.x, u.y - e.y) <= st.near)) return;
    if (st.wind) return windUp(e, "slam", st, tms);
    e.slamCd = st.every;
    e.atkAnim = 520;
  }
  g.lieutSlams = (g.lieutSlams || 0) + 1;
  g.effects.push({ type: "stomp", x: e.x, y: e.y + 4, ttl: 620, life: 620, r: st.r });
  g.effects.push({ type: "dust", x: e.x, y: e.y + 4, ttl: 500, r: st.r * 0.6 });
  g.shake = Math.max(g.shake || 0, 4);
  sfx.play("rock");
  const flat = new Set();
  for (const [h, u] of hit) {
    if (u.shield) { u.shield = false; u.shieldCd = 6500; }
    else u.hp -= st.dmg * Math.sqrt(e.mult || 1);
    if (u.hp <= 0) { kill(g, h, u); flat.add(u.id); continue; }
    u.downUntil = Math.max(u.downUntil || 0, tms + st.down);
    u.atkCd = Math.max(u.atkCd || 0, st.down);
    u.targetId = null; u.dazedUntil = u.downUntil; u.dazedBy = "stomp";   // (the stars over him: render/rimefx.js drawDazed)
    flat.add(u.id);
  }
  if (st.downMax) e.felled = { men: hit.filter(([, u]) => u.state !== "dead"), until: tms + st.downMax };
  // whoever the flattened men were holding is free to walk on
  for (const o of g.enemies) if (!o.dead && o.blockedBy != null && flat.has(o.blockedBy)) o.blockedBy = null;
};

// could this man take hold of him from here? A swordsman seizes whoever comes into his band's circle (update.js runMelee: a little
// under its range, let go a little past it), a bowman only whoever walks up to him
const inReach = (g, h, u, e) => {
  const st = h.kind && h.x != null && !h.st ? getStats(h) : h.st;
  if (!st || h.kind === "assassin" || h.kind === "riverwatch") return false;
  if (st.ranged || u.bow || !h.rally) return Math.hypot(u.x - e.x, u.y - e.y) <= 36;
  return Math.hypot(h.rally.x - e.x, h.rally.y - e.y) <= st.range + 6;
};
const keepDown = (g, e, tms) => {
  const F = e.felled; if (!F) return;
  F.men = F.men.filter(([h, u]) => u.state !== "dead" && !u.leaving && tms < F.until && inReach(g, h, u, e));
  for (const [, u] of F.men) { u.downUntil = Math.max(u.downUntil, tms + 120); u.dazedUntil = Math.max(u.dazedUntil, u.downUntil); }
  if (!F.men.length) e.felled = null;
};

const hurl = (g, e, st, ms, tms) => {
  e.hurlCd = (e.hurlCd ?? st.first ?? st.every * 0.6) - ms;
  if (e.hurling) {
    if (!windOn(e, "hurl", st, ms, tms)) return;
    const t = g.towers.find((o) => o.id === e.hurlAt);
    if (!t) return;                   // (sold as he swung)
    (g.bombs ||= []).push({ rock: true, x: e.x + (e._ox || 0) + e.face * HAND[0], y: e.y + e.size * 0.55 - HAND[1], up: HAND[1], id: t.id, at: tms, fly: st.fly, shock: st.shock, splash: st.splash || 0, tx: t.x, ty: t.y });
    sfx.play("catapult");
    return;
  }
  if (e.hurlCd > (st.wind || 0) || busy(e, tms) || (st.wind && (e.slamming || calling(e)))) return;
  let best = null, bd = st.range, most = 0;
  const open = (t) => isBuilt(t, g) && takesShock(t) && !(t.shockLeft > 0);
  for (const t of g.towers) {
    if (!open(t)) continue;   // (nor a hall whose men are out on the field: it would not notice)
    const d = Math.hypot(t.x - e.x, t.y - e.y);
    if (d > st.range) continue;
    // (`splash`: where the most halls stand together, the nearest of those; else simply the nearest)
    const n = st.splash ? g.towers.filter((o) => open(o) && Math.hypot(o.x - t.x, o.y - t.y) <= st.splash).length : 1;
    if (n > most || (n === most && d <= bd)) { most = n; bd = d; best = t; }
  }
  if (!best) return;                  // nothing in reach: ready for the first hall that is
  if (st.wind) { e.hurlAt = best.id; if (e.blockedBy == null && Math.abs(best.x - e.x) > 6) e.face = best.x < e.x ? -1 : 1; return windUp(e, "hurl", st, tms); }
  e.hurlCd = st.every;
  e.atkAnim = 420;
  best.shockAt = g.time;
  best.shockLeft = best.shockMax = Math.max(best.shockLeft || 0, st.shock);
  g.lieutHurls = (g.lieutHurls || 0) + 1;
  g.effects.push({ type: st.fx === "dive" ? "dust" : "boom", x: best.x, y: best.y - 6, ttl: 420, r: 26 });
  g.effects.push({ type: "stomp", x: best.x, y: best.y + 2, ttl: 520, life: 520, r: 30 });
  g.shake = Math.max(g.shake || 0, 3);
  sfx.play("rock");
};

export const lieutTick = (g, sdt, tms) => {
  const ms = sdt * 1000;
  if (g.phase !== "lost") for (const e of g.enemies) {   // (the castle has fallen: they strike no more behind the card)
    const d = ENEMIES[e.type];
    if (!d || !d.lieutenant) continue;
    if (!e.lieutSeen) { e.lieutSeen = true; g.lieutSeen = (g.lieutSeen || 0) + 1; }
    if (e.dead) continue;
    if (e.felled) keepDown(g, e, tms);
    if (d.slam) slam(g, e, d.slam, ms, tms);
    if (d.hurl) hurl(g, e, d.hurl, ms, tms);
    if (!d.slam?.wind) continue;
    const move = e.slamming || e.hurling;
    if (move && e.summonCd != null && e.summonCd <= e.summonHalt[0] + ms) e.summonCd = e.summonHalt[0] + ms;   // the war-cry waits its turn
    if (move || calling(e)) e.meleeCd = Math.max(e.meleeCd + ms * armPace(e), 60);                                         // and so do his ordinary blows
  }
  // a struck hall comes round even on a level with no weather (weather.js does it otherwise)
  if (!g.weather) for (const t of g.towers) if (t.shockLeft > 0) t.shockLeft = g.phase === "combat" ? Math.max(0, t.shockLeft - ms) : 0;
};
