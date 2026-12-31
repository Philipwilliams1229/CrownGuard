// ============ THE SIEGE BOMBARDIER (art/briefs/iron-new-foes.md; owner's pick 2026-12-24) ============
//
// He quiets a hall for a moment (`lob` on his def, enemies.js). With a hall in `range` he halts, sets his feet (`set` ms) and
// thumps a bomb at it; the bomb is `fly` ms in the air with its shadow under it and a ring closing on the hall it is meant for,
// and the hall it lands on stops `shock` ms (t.shockLeft, the storm's own stun: build.js `shocked`). Then he walks on while he
// reloads (`every`). He never aims at a hall already struck, frozen or with a bomb on its way, nor at one whose men fight in the
// field (they would not notice), and never at soldiers. A stun, a silence, a net, a soldier's hold or his death before the thump
// stops the lob; a bomb once in the air lands.
//
// g.bombs: { x, y, id, at, fly, tx, ty } (drawn by render/bombs.js; `rock`: the Troll Warlord's boulder, engine/lieutenants.js; `axe`: the Goblin King's, goblinking.js). Run once a tick from updateGame, before the foes move.
import { ENEMIES } from "../data/enemies.js";
import { fights, isBuilt, takesShock } from "./build.js";
import { TOTAL_LEN } from "./path.js";
import { axeLands } from "./goblinking.js";
import { sfx } from "../audio/sfx.js";

const HOLD = 500;        // he stands this long after the thump, the smoke clearing
const FIRST = 1500;      // his first lob is up to this long after a hall comes in reach, so two of them do not fire as one
const MOUTH = 31;        // the mortar's mouth over his feet, board units

const stopped = (e, tms) => (e.stunUntil > tms && !e.immStun && !(e.guard > 0)) || e.silencedUntil > tms || e.net || e.seized || e.blockedBy != null || (e.riseAt !== undefined && tms - e.riseAt < e.riseMs);

const markFor = (g, e, range) => {
  let best = null, bd = range;
  for (const t of g.towers) {
    if (!takesShock(t) || !fights(t, g) || g.bombs?.some((b) => b.id === t.id) || g.enemies.some((o) => o !== e && !o.dead && o.lobbing && o.lobLeft > 0 && o.lobAt === t.id)) continue;
    const d = Math.hypot(t.x - e.x, t.y - e.y);
    if (d <= bd) { bd = d; best = t; }
  }
  return best;
};

const lob = (g, e, ms, tms) => {
  const L = ENEMIES[e.type].lob;
  if (e.lobbing) {
    if (e.lobLeft > 0 && stopped(e, tms)) { e.lobbing = false; e.haltUntil = 0; e.lobCd = L.every / 3; return; }
    const was = e.lobLeft, t = g.towers.find((o) => o.id === e.lobAt);
    e.lobLeft -= ms;
    if (was > 0 && e.lobLeft <= 0) {
      if (t) {
        const up = e._mv ? 0 : e.face < 0 ? -1 : 1;
        (g.bombs ||= []).push({ x: e.x + up * 9, y: e.y + e.size * 0.55 - MOUTH, id: t.id, at: tms, fly: L.fly, shock: L.shock, tx: t.x, ty: t.y });
        g.lobs = (g.lobs || 0) + 1;
        sfx.play("catapult");
      }
    }
    if (e.lobLeft <= -HOLD || (e.lobLeft <= 0 && e.blockedBy != null)) { e.lobbing = false; if (e.blockedBy != null) e.haltUntil = 0; }
    return;
  }
  e.lobCd = Math.max(0, (e.lobCd ?? ((e.id * 0.37) % 1) * FIRST) - ms);
  if (e.lobCd > 0 || stopped(e, tms) || e.dist > TOTAL_LEN - 60) return;
  const t = markFor(g, e, L.range);
  if (!t) return;
  e.lobbing = true; e.lobAt = t.id; e.lobLeft = L.set; e.lobEvery = e.lobCd = L.every;
  e.haltUntil = tms + L.set + HOLD;
  if (Math.abs(t.x - e.x) > 6) e.face = t.x < e.x ? -1 : 1;
};

export const bombardTick = (g, sdt, tms) => {
  const ms = sdt * 1000;
  // (once the castle has fallen he lobs no more; a bomb already in the air still lands, or it would hang there behind the card)
  if (g.phase !== "lost") for (const e of g.enemies) if (!e.dead && ENEMIES[e.type]?.lob) lob(g, e, ms, tms);
  if (!g.bombs?.length) return;
  const keep = [];
  for (const b of g.bombs) {
    if (b.axe && b.man.state !== "dead" && Math.hypot(b.man.x - b.tx, b.man.y - b.ty) < 40) { b.tx = b.man.x; b.ty = b.man.y; }   // (the Goblin King's axe leads a man on the walk)
    if (tms - b.at < b.fly) { keep.push(b); continue; }
    if (b.axe) { axeLands(g, b); continue; }
    const t = g.towers.find((o) => o.id === b.id);           // (sold while it flew: it falls on bare ground)
    // (`splash`: the Warlord's boulder quiets every hall that close to where it lands, sold mark or not; owner, 2026-12-30)
    const hit = b.splash ? g.towers.filter((o) => isBuilt(o, g) && takesShock(o) && Math.hypot(o.x - b.tx, o.y - b.ty) <= b.splash) : t ? [t] : [];
    for (const o of hit) {
      if (!(o.shockLeft > 0)) o.shockAt = g.time;
      o.shockLeft = o.shockMax = Math.max(o.shockLeft || 0, b.shock);
    }
    if (hit.length) {
      if (b.rock) g.lieutHallsHit = (g.lieutHallsHit || 0) + hit.length;
      if (b.rock) g.lieutHurls = (g.lieutHurls || 0) + 1; else g.lobHits = (g.lobHits || 0) + 1;
    }
    if (b.rock) {
      g.effects.push({ type: "dust", x: b.tx, y: b.ty - 2, ttl: 500, r: b.splash || 30 }, { type: "stomp", x: b.tx, y: b.ty + 2, ttl: 520, life: 520, r: b.splash || 30 });
      g.shake = Math.max(g.shake || 0, 4);
      sfx.play("rock");
      continue;
    }
    g.effects.push({ type: "keg", x: b.tx, y: b.ty, ttl: 320, r: 22 });
    g.shake = Math.max(g.shake || 0, 2);
    sfx.play("boom");
  }
  g.bombs = keep;
};
