// The chiefs' seconds in command (art/briefs/mini-bosses.md; owner, 2026-12-12: "use what we have as
// placeholders and go ahead and wire it all in"). Each leads the LAST wave of his chapter's level 8.
// Most of what they do is the engine's own seams (summon, raise, drain, trample, frost shroud, the
// rider's fall); this file holds the two tricks no foe had before, run every frame after rimeTick:
//   slam  { every, r, dmg, down, first? }   the Troll Warlord's ground slam: while soldiers stand within
//         r, every `every` ms he brings the boulder down: each takes `dmg` (x sqrt wave mult) and is
//         knocked flat `down` ms (u.downUntil, as a ram's trample), and every foe a flattened man was
//         holding is let go, so the Warlord and his guard walk on past them
//   hurl  { every, range, shock, first?, fx } a hall struck from afar: the nearest built hall within
//         `range` that a blow can stop (build.js takesShock) stops `shock` ms (t.shockLeft, the storm's lightning stun).
//         The Warlord's boulder throw, the Gryphon Marshal's dive. `fx` names the look
// Neither works while the lieutenant is stunned, silenced, rising or held in a net.
import { ENEMIES } from "../data/enemies.js";
import { isBuilt, takesShock } from "./build.js";
import { seaToolsRef } from "./serpent.js";
import { sfx } from "../audio/sfx.js";

const hosts = (g) => (seaToolsRef.unitHosts ? seaToolsRef.unitHosts(g) : []);
const kill = (g, h, u) => seaToolsRef.killUnit?.(g, h, u);
const busy = (e, tms) => (e.stunUntil > tms && !e.immStun && !(e.guard > 0)) ||   // (a raised shield shrugs a stun off here too)
  e.silencedUntil > tms || e.riseAt !== undefined || e.net;

const slam = (g, e, st, ms, tms) => {
  e.slamCd = (e.slamCd ?? st.first ?? st.every * 0.5) - ms;
  if (e.slamCd > 0 || busy(e, tms)) return;
  const hit = [];
  for (const h of hosts(g)) for (const u of h.units) {
    if (u.state === "dead" || u.leaving || u.seizedBy) continue;
    if (Math.hypot(u.x - e.x, u.y - e.y) <= st.r) hit.push([h, u]);
  }
  if (!hit.length) return;            // no one to flatten: the slam waits, ready
  e.slamCd = st.every;
  e.atkAnim = 520;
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
    u.target = null;
    flat.add(u.id);
  }
  // whoever the flattened men were holding is free to walk on
  for (const o of g.enemies) if (!o.dead && o.blockedBy != null && flat.has(o.blockedBy)) o.blockedBy = null;
};

const hurl = (g, e, st, ms, tms) => {
  e.hurlCd = (e.hurlCd ?? st.first ?? st.every * 0.6) - ms;
  if (e.hurlCd > 0 || busy(e, tms)) return;
  let best = null, bd = st.range;
  for (const t of g.towers) {
    if (!isBuilt(t, g) || !takesShock(t) || t.shockLeft > 0) continue;   // (nor a hall whose men are out on the field: it would not notice)
    const d = Math.hypot(t.x - e.x, t.y - e.y);
    if (d <= bd) { bd = d; best = t; }
  }
  if (!best) return;                  // nothing in reach: ready for the first hall that is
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
    if (d.slam) slam(g, e, d.slam, ms, tms);
    if (d.hurl) hurl(g, e, d.hurl, ms, tms);
  }
  // a struck hall comes round even on a level with no weather (weather.js does it otherwise)
  if (!g.weather) for (const t of g.towers) if (t.shockLeft > 0) t.shockLeft = g.phase === "combat" ? Math.max(0, t.shockLeft - ms) : 0;
};
