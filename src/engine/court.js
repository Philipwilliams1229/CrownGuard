// ============ THE HOLLOW COURT'S TWO SERVANTS (art/briefs/hollow-new-foes.md; owner, 2026-12-23) ============
//
// The Bonesetter (`setRange`): a Risen felled by a PHYSICAL blow within `setRange` of him pulls itself together once, at
//   any hour, by the Blood Moon's own rule (dealDamage, actions.js, asks setterNear). Under the full moon, when it would
//   rise anyway, the Risen near him rise at `setMoon` of their health. His `mend` (he stoops and draws the thread as he walks) is
//   only the picture of it: at most one every MEND_REST ms, so a flood falling round him never keeps him at it without a rest.
//
// The Keening Widow (`wailEvery`): with a soldier who can be cowed well inside `wailRange` (WAIL_NEAR), she stops and draws breath
//   (`wailWind` ms, a pale ring on the ground), then wails: everyone in the ring lets go of the foe he holds and gives
//   ground toward the castle for `wailCow` ms, neither holding nor striking (`u.cowUntil`: runMelee and runRangedBand,
//   update.js, ask cowed). A hero loses his hold for `wailHero` ms only. Holy men stand fast (the Paladin tree, the Grand
//   Champion among them, Osric, his templars), and so do the Covert's blades and the skiffs, who hold no line. A man just
//   cowed cannot be cowed again for COW_SAFE ms, so two widows never chain. A stun, a silence, a net or her death breaks
//   the wail off.
//
// Run once a tick from updateGame, before the foes move.
import { ENEMIES } from "../data/enemies.js";
import { getStats } from "./towers.js";
import { nearestOnPath, posAt, TOTAL_LEN } from "./path.js";
import { seaToolsRef } from "./serpent.js";
import { sfx } from "../audio/sfx.js";

const MEND_LEAD = 850, MEND_HOLD = 350, MEND_REST = 5000;   // the thread comes taut MEND_LEAD into the clip (pixrigs.js casts)
const WAIL_HOLD = 500;      // the scream is held this long after it lands
const WAIL_NEAR = 0.7;      // she begins with a soldier this far inside her reach, so the ring takes in more than the first man
const COW_SAFE = 3000;
const COW_PACE = 34;        // units a second he gives ground

const stopped = (e, tms) => (e.stunUntil > tms && !e.immStun && !(e.guard > 0)) || e.silencedUntil > tms || e.net || e.riseAt !== undefined && tms - e.riseAt < e.riseMs;

// the living setter whose reach a falling foe is in, or null (`g.setters`, gathered once a tick: 200 Risen fall in a wave)
export const setterNear = (g, e) => {
  if (g.setters) for (const s of g.setters) if (!s.dead && Math.hypot(s.x - e.x, s.y - e.y) <= s.setRange) return s;
  return null;
};
// he sets this one: the share of its health it rises with is his while the moon is up
export const setBones = (g, s, e) => {
  e.setBy = s.id;
  if (g.moonUp) e.reassemble = Math.max(e.reassemble, ENEMIES[s.type].setMoon || 0);
  s.setAsked = true;
  g.bonesSet = (g.bonesSet || 0) + 1;
  g.effects.push({ type: "setthread", s, x: e.x, y: e.y + e.size * 0.4, ttl: 620, life: 620 });
};

const steadfast = (h, st) => !!st?.magic && !st.ranged;
const cowable = (g, e, tms, r = e.wailRange) => {
  const out = [];
  for (const h of seaToolsRef.unitHosts ? seaToolsRef.unitHosts(g) : []) {
    if (h.kind === "assassin" || h.kind === "riverwatch" || h.leaving || h.gone) continue;
    let st = null;
    for (const u of h.units) {
      if (u.state === "dead" || u.leaving || u.seizedBy || u.dash || (u.brace && u.brace.until > tms) || u.cowSafe > tms) continue;
      if (Math.hypot(u.x - e.x, u.y - e.y) > r) continue;
      st ||= h.st || getStats(h);
      if (steadfast(h, st)) break;
      out.push([h, u]);
    }
  }
  return out;
};

const wail = (g, e, ms, tms) => {
  const d = ENEMIES[e.type];
  if (e.wailing) {
    if (stopped(e, tms) && e.wailLeft > 0) { e.wailing = false; e.wailCd = e.wailEvery; e.haltUntil = 0; return; }
    const was = e.wailLeft;
    e.wailLeft -= ms;
    e.meleeCd = Math.max(e.meleeCd || 0, 250);          // no clawing while she screams
    if (was > 0 && e.wailLeft <= 0) {
      const hit = cowable(g, e, tms), ids = new Set();
      g.wails = (g.wails || 0) + 1;
      for (const [h, u] of hit) {
        const ms2 = h.kind === "hero" ? d.wailHero : d.wailCow;
        u.cowUntil = tms + ms2; u.cowSafe = tms + ms2 + COW_SAFE; u.cowX = e.x;
        u.targetId = null; if (u.holds) u.holds = [];
        u.atkCd = Math.max(u.atkCd || 0, ms2);
        ids.add(u.id);
        g.cowed = (g.cowed || 0) + 1;
        g.effects.push({ type: "cowed", u, x: u.x, y: u.y, ttl: ms2, life: ms2 });
      }
      for (const o of g.enemies) if (!o.dead && o.blockedBy != null && ids.has(o.blockedBy)) { o.blockedBy = null; o.engaged = false; }
      g.effects.push({ type: "keen", x: e.x, y: e.y + 4, ttl: 520, life: 520, r: e.wailRange, cry: true });
    }
    if (e.wailLeft <= -WAIL_HOLD) e.wailing = false;
    return;
  }
  e.wailCd = Math.max(0, (e.wailCd ?? 0) - ms);
  if (e.wailCd > 0 || stopped(e, tms) || !cowable(g, e, tms, e.wailRange * WAIL_NEAR).length) return;
  e.wailCd = e.wailEvery;
  e.wailing = true; e.wailLeft = d.wailWind;
  e.haltUntil = tms + d.wailWind + WAIL_HOLD;
  g.effects.push({ type: "keen", x: e.x, y: e.y + 4, ttl: d.wailWind, life: d.wailWind, r: e.wailRange });
  sfx.play("keen");
};

const mend = (g, e, ms, tms) => {
  e.mendRest = Math.max(0, (e.mendRest || 0) - ms);
  if (e.mending) {
    e.mendLeft -= ms;
    if (e.mendLeft <= -MEND_HOLD || stopped(e, tms)) e.mending = false;   // (he stitches as he walks: owner, 2026-12-23, "casts on the march")
  } else if (e.setAsked && !e.mendRest && !e.blockedBy && !stopped(e, tms)) {
    e.mending = true; e.mendLeft = MEND_LEAD; e.mendEvery = MEND_REST; e.mendRest = MEND_REST;
  }
  e.setAsked = false;
};

export const courtTick = (g, sdt, tms) => {
  const ms = sdt * 1000;
  let setters = null;
  for (const e of g.enemies) {
    if (e.dead) continue;
    if (e.setRange) { (setters ||= []).push(e); mend(g, e, ms, tms); }
    if (e.wailEvery) wail(g, e, ms, tms);
  }
  g.setters = setters;
};

// Is this man cowed just now? Then he gives ground along the road toward the castle, his face to her, and does nothing else.
export const cowed = (u, sdt, tms) => {
  if (!(u.cowUntil > tms)) return false;
  const p = nearestOnPath(u.x, u.y);
  if (Number.isFinite(p.d) && p.dist < TOTAL_LEN - 40) {
    const [x1, y1] = posAt(p.dist + 8), dx = x1 - p.x, dy = y1 - p.y, d = Math.hypot(dx, dy) || 1, s = COW_PACE * sdt;
    u.x += (dx / d) * s; u.y += (dy / d) * s;
  }
  u.face = (u.cowX ?? u.x - 1) >= u.x ? 1 : -1;
  u.state = "moving";
  return true;
};
