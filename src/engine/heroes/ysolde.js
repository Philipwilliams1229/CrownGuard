// ysolde's engine hooks (see ./index.js for what each hook is and when it runs;
// data/heroes/ysolde.js for the numbers). Her bolts are lightning, her two spells
// ice and fire (owner, 2026-12-26), all MAGIC: it hurts a wraith (less its mres) and
// glances off a shield pip without breaking it (dealDamage); a shielded foe also
// shrugs off the cold.
// - Frost Aura (`fire`, id `storm`): `u.frost` { t0, until, r, slow, numb } on her; `buffs` lays it each tick.
// - Sunfall (`fire`, id `thunder`): g.sunfalls, run by `world`. It grows over her staff
//   (t0..loose; she stands still for it, and if she falls first it is lost and the
//   charge handed back), flies to the spot (loose..land), then its blast runs out to
//   `r` over BLAST_MS, striking each foe as it is reached, and the lava lies there.
import { dealDamage } from "../actions.js";
import { isRising } from "../towers.js";
import { WX } from "../weather.js";
import { sfx } from "../../audio/sfx.js";
import * as CR from "../../render/rigs-crown.js";
import { sheetsOn } from "../muzzles.js";

// The crystal on her staff, from her feet (enemies.js stands the rig's feet at
// u.y + 9), facing +x: rigs-crown.js measures it off the painted pose when it
// can (stormStaffTip); until then read off her painted frames — the staff thrust out at the
// strike, raised overhead on the "sky" sheet.
const TIP = { fight: [16, -19], sky: [5, -30], walk: [6, -24] };
// The new-style Ysolde (render/pix/newheroes/ysolde.js, the "New heroes" switch): her crystal where it is drawn
// as the bolt leaves it (concept/hero-rig-ysolde.js tipOf, art px / 2): her shot on the attack's release frame 7
// (hit 7/11). The sims have no screen and keep STORM_TIP.
// Since 2026-12-15 she is PixelLab's figure (art/heroes/ysolde-pixellab/): the crystal's middle measured off its frames
// (attack frame 7, the thrust held low at the waist; thunder frames 3-11, the staff held high), feet to crystal in board units. Re-measured
// 2026-12-15 after PixelLab's spell flashes were taken off those frames (the crystal alone, no glow).
const NEW_TIP = { fight: [22.0, -9.6], sky: [-5.5, -35.5] };
export const staffTip = (u, sheet = "fight", frame = 1) => {
  const own = sheetsOn() && NEW_TIP[sheet] ? NEW_TIP[sheet] : typeof CR.stormStaffTip === "function" ? CR.stormStaffTip(sheet, frame) : null;
  const [dx, dy] = own || TIP[sheet] || TIP.fight;
  return [u.x + (u.face < 0 ? -1 : 1) * dx, u.y + 9 + dy];
};

// a foe a bolt can leap to: alive, out of the ground, above water
const leapable = (e, tms) => !e.dead && !e.swimming && !isRising(e, tms);
// where a bolt bites a foe: its chest (a flier's body rides higher)
const chest = (e) => [e.x, e.y - (e.flying ? 12 : 6)];
// the nearest foe to (x, y) within `reach`, not one already struck. A bolt
// leaps for flesh: it passes over a foe behind a standing shield (it would
// only glance off), so a warded column does not swallow every leap.
const nearestTo = (g, x, y, reach, hit, tms) => {
  let best = null, bd = reach;
  for (const e of g.enemies) {
    if (!leapable(e, tms) || hit.has(e.id) || e.guard > 0) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d <= bd) { bd = d; best = e; }
  }
  return best;
};
// The player's own buttons play in the same real time at 1x, 2x and 4x (as
// Aldric's slam does): the look is stretched by the speed, never the rules.
const slow = (g) => Math.max(1, g.speed || 1);
const BLAST_MS = 380;

// a bolt from `from` that leaps through up to `n` foes, `first` first, each
// `fall` times the blow before; returns the struck foes' chest points
const leapThrough = (g, b, first, n, dmg, fall, reach, tms, onHit) => {
  const hit = new Set(), pts = [];
  let cur = first, amt = dmg;
  for (let k = 0; k < n && cur; k++) {
    hit.add(cur.id);
    pts.push(chest(cur));
    dealDamage(g, cur, amt, "magic", false, false, b.id);
    onHit?.(cur, k);
    amt *= fall;
    cur = nearestTo(g, cur.x, cur.y, reach, hit, tms);
  }
  return pts;
};

export default {
  // Her ordinary shot (runRangedBand, the clock already reset): lightning,
  // so it lands the instant she looses — no bolt in flight to dodge or to
  // waste on a foe already dead. It leaps on to `chain` more foes within
  // `chainRange`, each `chainFall` of the last. The house's own chain-bolt
  // look (fx.js drawChain) draws it.
  shoot(g, b, u, target, tms) {
    const st = b.st;
    // she does not waste a bolt on a standing shield while there is flesh in
    // reach (the foe at her throat she answers whatever it wears)
    if (target.guard > 0 && target.id !== u.targetId) {
      const bare = nearestTo(g, u.x, u.y, st.range, new Set(), tms);
      if (bare) { target = bare; u.face = target.x >= u.x ? 1 : -1; }
    }
    const from = staffTip(u, "fight", 1);
    // (the storm's charged air: one leap more, weather.js WX.charged)
    const pts = leapThrough(g, b, target, 1 + (st.chain || 0) + (WX.charged >= 0.5 ? 1 : 0), st.dmg * (1 + (u.atkBuff || 0)), st.chainFall ?? 0.6, st.chainRange || 60, tms);
    g.effects.push({ type: "bolt", pts: [from, ...pts], ttl: 200, seed: Math.random() * 10 });
    sfx.play("zap");
  },

  fire(g, b, u, a, id, x, y, tms) {
    if (id === "storm") {
      // Frost Aura: one cold blow all round her, then the cold stays with her (`buffs` below)
      const k = slow(g);
      u.cast = { kind: "frost", t0: tms, until: tms + 320 * k };
      u.frost = { t0: tms, until: tms + a.dur, r: a.r, slow: a.slow, numb: a.numb };
      for (const e of g.enemies) if (leapable(e, tms) && Math.hypot(e.x - u.x, e.y - u.y) <= a.r) dealDamage(g, e, a.dmg, "magic", false, false, b.id);
      g.effects.push({ type: "frostnova", x: u.x, y: u.y + 6, ttl: 800 * k, life: 800 * k, r: a.r });
      g.shake = Math.max(g.shake || 0, 3);
      sfx.play("nova");
      sfx.play("frost");
      return true;
    }
    if (id === "thunder") {
      // Sunfall: the ball grows over her raised staff, then flies (the world hook below)
      u.face = x >= u.x ? 1 : -1;
      const [sx, sy] = staffTip(u, "sky", 2), fly = Math.max(260, (Math.hypot(x - sx, y - sy) / a.speed) * 1000);
      u.cast = { kind: "sunfall", t0: tms, until: tms + a.delay + 260 };
      (g.sunfalls ||= []).push({ unit: u.id, band: b.id, x, y, sx, sy, r: a.r, dmg: a.dmg, poolR: a.poolR, poolDps: a.poolDps, poolDur: a.poolDur,
        t0: tms, loose: tms + a.delay, land: tms + a.delay + fly, hit: null });
      sfx.play("arcane");
      return true;
    }
    return undefined;
  },

  // While she casts she does nothing else (render/heroes/ysolde.js pose):
  // a blink for the cold, the whole growing of the ball for Sunfall.
  tick(g, b, u, sdt, tms) {
    if (!u.cast) return false;
    if (tms >= u.cast.until) { u.cast = null; return false; }
    u.state = "fighting";
    return true;
  },

  // The cold round her: `auraChill`, cleared with the other auras each tick (update.js), slows even the slow-proof and the
  // Rime Clans, and `auraNumb`, their blows (slow.js armPace); who stands behind a blue shield feels none of it (update.js movement). It goes out if she falls.
  buffs(g, sdt, tms) {
    for (const b of g.bands || []) if (b.hero === "ysolde") for (const u of b.units) {
      if (!u.frost) continue;
      if (u.state === "dead" || tms >= u.frost.until) { u.frost = null; continue; }
      for (const e of g.enemies) if (leapable(e, tms) && Math.hypot(e.x - u.x, e.y - u.y) <= u.frost.r) { e.auraChill = Math.max(e.auraChill || 0, u.frost.slow); e.auraNumb = Math.max(e.auraNumb || 0, u.frost.numb); }
    }
  },

  world(g, sdt, tms) {
    const list = g.sunfalls;
    if (!list || !list.length) return;
    for (const sf of list) {
      if (sf.done) continue;
      const b = (g.bands || []).find((x) => x.id === sf.band), u = b?.units.find((x) => x.id === sf.unit);
      if (tms < sf.loose) {
        // she fell with it still growing: the fire goes out, and she may try again
        if (!u || u.state === "dead") { sf.done = true; if (b?.abCd) b.abCd.thunder = 0; g.effects.push({ type: "poof", x: sf.sx, y: sf.sy, ttl: 400 }); sfx.play("fizzle"); }
        continue;
      }
      if (!sf.gone) { sf.gone = true; sfx.play("firenova"); }
      if (tms < sf.land) continue;
      if (!sf.hit) {
        sf.hit = new Set();
        g.effects.push({ type: "fireboom", x: sf.x, y: sf.y, ttl: 320, r: sf.r });
        g.effects.push({ type: "scorch", x: sf.x, y: sf.y, ttl: 2600, life: 2600, r: sf.r * 0.7, frost: false, seed: Math.random() * 6 });
        g.grounds.push({ src: sf.band, x: sf.x, y: sf.y, r: sf.poolR, dps: sf.poolDps, until: tms + sf.poolDur, born: tms, kind: "lava" });
        g.shake = Math.max(g.shake || 0, 7);
        sfx.play("boom");
      }
      // the wave of it runs out from the middle, and each foe is struck once as it passes
      const q = Math.min(1, (tms - sf.land) / BLAST_MS), front = sf.r * (0.3 + 0.7 * q);
      for (const e of g.enemies) {
        if (sf.hit.has(e.id) || !leapable(e, tms) || Math.hypot(e.x - sf.x, e.y - sf.y) > front) continue;
        sf.hit.add(e.id);
        dealDamage(g, e, sf.dmg * (e.fireBane || 1) * (e.blubber || 1), "magic", false, false, sf.band);
      }
      if (q >= 1) sf.done = true;
    }
    g.sunfalls = list.filter((sf) => !sf.done);
  },

  // a retried wave drops any fire still in the air
  reset(g) {
    g.sunfalls = [];
    for (const b of g.bands || []) if (b.hero === "ysolde") for (const u of b.units) { u.cast = null; u.frost = null; }
  },
};
