// ============ THE WORLD MAP: the Crownlands' other stops, outposts and ruins (the area lead's; the paint run, 2026-12-14) ============
// Kingshold (crown-kingshold.js), Ironmouth (crown-ironmouth.js) and the Marshal's coast (crown-marshal.js: the Wall,
// Brinewick, Kestrel Head) are their own files. This one gives every OTHER Crownlands stop a place of its own that shows
// its board's water kind, and dresses the open plateau with what an old kingdom leaves standing: a hill castle gone to
// ruin, an abbey's shell, watch towers and beacons on the step edges, a few villages and farms.
//
//   the King's Road (ir1, dry)        a royal toll tower with the crown's banner and a wayside inn
//   the Muster (muster, pond)         a palisaded muster camp by the pond, pennants
//   Stonewatch (ir2, dry)             the old stone watch: a broken tower and its fallen curtain on the knoll
//   Blackcliff (blackcliff, coast)    a fishing village at the bay's head, a ruined hall on the black cliff over it
//   Undercliff (undercliff, pond)     a village with its church along the road under the step
//   Gallows Cross (gallowscross, dry) the crossroads: a gallows, a wayside cross, a hamlet
//   Greyhelm Pass (ir4, dry)          a small fort holding the road through the woods, a beacon
//   Crowstair (crowstair, dry)        a gutted tower on the scarp's lip, a watch below
//   Warden Moor (wardenmoor, dry)     the warden's tower on the moor, a sheep pen, a farm
//   Ironford (ir3, river)             a hamlet at the crossing and the old ford-guard's fallen wall
//   Coldwater (coldwater, river)      a mill hamlet on the river and a farm
//   the uncovered north plateau       Greyhelm Castle (a hill castle in ruins), Saint Aldo's Abbey (a roofless shell)
//
// Every position is decided once in build from world values (a small spiral search for clear, dry, gentle ground off
// every way and stop); each spot is claimed (noTrees) so settle's default pass and the woods keep off it.
import * as WM from "../world.js";
import { R, hx, clamp, h2 } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { tower, keep, ruin, prop, outpost, camp, wallRun, emit, hidesStop } from "../kit/sites.js";
import { houseSprite, STYLES, village, hamlet, farm, followRoad } from "../kit/settle.js";

const ID = "crown-stops", OWN = "place:" + ID;
const STONE = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8");
const TIMB = R("#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888");
const ROPE = hx("#c8b48a"), RED = hx("#9a2c22"), BLUE = hx("#2c4a9a");
const rp = (r, t) => r[clamp(Math.round(t * (r.length - 1)), 0, r.length - 1)];

// ---------------------------------------------------------------- small sprites of our own
// a gallows: two posts and a beam, a rope (8 x 12 art px)
function gallows(lw) {
  return cached(`cs:gallows:${lw ? 1 : 0}`, () => {
    const s = sprite(10, 13, 4, 12);
    for (let y = 1; y <= 12; y++) { sset(s, 1, y, rp(TIMB, lw ? 0.7 : 0.35), 0.5); sset(s, 7, y, rp(TIMB, lw ? 0.35 : 0.7), 0.5); }
    for (let x = 0; x <= 8; x++) sset(s, x, 1, rp(TIMB, 0.8), 0.8);
    sset(s, 2, 2, rp(TIMB, 0.4), 0.4); sset(s, 6, 2, rp(TIMB, 0.4), 0.4);
    for (let y = 2; y <= 5; y++) sset(s, 4, y, ROPE, 0.6);
    sset(s, 4, 6, ROPE, 0.6); sset(s, 3, 6, ROPE, 0.4); sset(s, 5, 6, ROPE, 0.4);
    return s;
  });
}
// a pennant on a pole (crown blue or the Marshal's red)
function pennant(col, lw) {
  return cached(`cs:pen:${col.join()}:${lw ? 1 : 0}`, () => {
    const s = sprite(7, 14, 1, 13);
    for (let y = 1; y <= 13; y++) sset(s, 1, y, rp(TIMB, 0.45), 0.5);
    for (let y = 1; y <= 4; y++) for (let x = 2; x < 2 + Math.max(1, 5 - y); x++) sset(s, x, y, col, y === 1 ? 0.8 : 0.5);
    return s;
  });
}
// a drystone sheep pen: an uneven four-sided wall (no circle), a gap for the gate
function pen(lw) {
  return cached(`cs:pen2:${lw ? 1 : 0}`, () => {
    const W_ = 16, D = 9, s = sprite(W_ + 2, D + 3, (W_ >> 1) + 1, D + 2);
    for (let x = 0; x < W_; x++) for (const y of [0, D - 1]) { if (y === D - 1 && x > 6 && x < 10) continue; sset(s, x + 1, y + 1, rp(STONE, y ? 0.45 : 0.85), y ? 0.4 : 0.85); sset(s, x + 1, y + 2, rp(STONE, 0.3), 0.3); }
    for (let y = 0; y < D; y++) for (const x of [0, W_ - 1]) sset(s, x + 1, y + 1, rp(STONE, (x === 0) === lw ? 0.8 : 0.35), 0.6);
    return s;
  });
}

// ---------------------------------------------------------------- planning
const plan = { items: [] };
function okAt(W, M, x, y, r = 1.2) {
  if (!W.landAt(x, y) || W.waterAt(x, y)) return false;
  for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
    const a = x + dx, b = y + dy;
    if (!W.landAt(a, b) || W.waterAt(a, b) || M.onWay(W, a, b, 0.8)) return false;
  }
  if (M.claimedBy(W, x, y) !== null) return false;
  const k = W.grid, i = clamp(Math.floor(x - k.x0), 0, k.w - 1), j = clamp(Math.floor(y - k.y0), 0, k.h - 1), kk = j * k.w + i;
  if (Math.hypot(W.NX[kk], W.NY[kk]) > 0.3) return false;
  if (W.RV && Math.abs(W.RV[kk]) < (W.RH[kk] || 1.5) + 1.2) return false;
  for (const st of W.stops) if (Math.hypot(st.x - x, st.y - y) < 11) return false;
  return true;
}
// a spiral search from (x, y) for clear ground; returns [x, y] or null
function find(W, M, x, y, rMax = 16, r = 1.2) {
  for (let d = 0; d <= rMax; d += 1.5) {
    const n = Math.max(1, Math.round(d * 1.6));
    for (let q = 0; q < n; q++) {
      const a = (q / n) * Math.PI * 2 + d * 0.7, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8;
      if (okAt(W, M, px, py, r)) return [px, py];
    }
  }
  return null;
}
// the nearest point of the march to (x, y) and the road's direction there
function roadAt(W, x, y) {
  const q = W.roadIx.near(x, y, 40); if (!q) return null;
  const s = q.s, l = Math.hypot(s.bx - s.ax, s.by - s.ay) || 1;
  return { x: s.ax + q.t * (s.bx - s.ax), y: s.ay + q.t * (s.by - s.ay), ux: (s.bx - s.ax) / l, uy: (s.by - s.ay) / l };
}
const stop = (W, id) => W.stops.find((s) => s.id === id);

// what stands at each place: [kind, dx, dy, opts] relative to the stop (or to an absolute point for the plateau)
const PLACES = [
  { id: "ir1", things: [["toll", 9, -6], ["inn", -10, -7], ["pennant", 12, -2]], farm: [16, -16] },
  { id: "muster", things: [["camp", -14, -8], ["pennant", -6, -12], ["pennant", -20, -3], ["pennantR", -9, -2]] },
  { id: "ir2", things: [["ruinKeep", 10, -10], ["ruinWall", 16, -4], ["ruinTower", 3, -13]] },
  { id: "blackcliff", things: [["ruinKeep", 14, -12], ["ruinHall", 22, -7], ["boat", -8, 10]], street: { from: 12, len: 30, n: 10 } },
  { id: "undercliff", things: [["pennant", 8, -8]], street: { from: 13, len: 40, n: 16, church: true } },
  { id: "gallowscross", things: [["gallows", 6, 6], ["cross", -6, -6]], hamlet: { side: 1 } },
  { id: "ir4", things: [["fort", 10, -12], ["beacon", -14, -10]] },
  { id: "crowstair", things: [["ruinTower", 9, -8], ["ruinWall", 15, -5], ["watch", -12, 6]] },
  { id: "wardenmoor", things: [["warden", 10, -7], ["pen", -12, -6]], farm: [-16, 14] },
  { id: "ir3", things: [["ruinWall", -12, -8], ["boat", 8, 10]], hamlet: { side: -1 } },
  { id: "coldwater", things: [["mill", 10, 6]], hamlet: { side: -1 }, farm: [-18, -12] },
  // the uncovered north plateau (absolute points)
  { at: [842, 520], things: [["castle", 0, 0]] },
  { at: [726, 556], things: [["abbey", 0, 0]] },
  { at: [946, 560], things: [["beacon", 0, 0]] },
  { at: [700, 520], things: [["watch", 0, 0]] },
  { at: [600, 760], things: [["ruinTower", 0, 0]] },
];
const SIZE = { ruinKeep: 4, castle: 6, abbey: 5, camp: 6, fort: 5, inn: 2, toll: 1.6, mill: 2, pen: 3, ruinHall: 3, ruinWall: 3, warden: 1.6, ruinTower: 1.8 };

function build(W, M) {
  plan.items = [];
  for (const P of PLACES) {
    const st = P.id ? stop(W, P.id) : null, ox = st ? st.x : P.at[0], oy = st ? st.y : P.at[1];
    for (const [kind, dx, dy] of P.things) {
      const r = SIZE[kind] || 1.2;
      const at = find(W, M, ox + dx, oy + dy, 14, r); if (!at) continue;
      plan.items.push({ kind, x: at[0], y: at[1], seed: Math.round(at[0] * 3 + at[1] * 7) });
      M.claim(W, { x: at[0], y: at[1], r: r + 1.2, noTrees: true }, OWN);
    }
    const rd = st && roadAt(W, st.x, st.y);
    if (P.village && rd) {
      const sg = P.village.side, a = Math.atan2(rd.ux * sg, -rd.uy * sg);
      const sx = rd.x + Math.cos(a) * 0, sy = rd.y;
      // start along the road a little away from the stop, so the stop's clearing stays open
      village(W, M, { x: sx + rd.ux * 14, y: sy + rd.uy * 14, ang: a, len: P.village.len, n: P.village.n, style: "crown", church: !!P.village.church, green: true, lead: 5, seed: Math.round(st.x + st.y) });
    }
    if (P.street && rd) {
      // a street village ON the march, starting a little past the stop (its clearing stays open)
      for (const sg of [1, -1]) {
        const x0 = rd.x + rd.ux * sg * P.street.from, y0 = rd.y + rd.uy * sg * P.street.from;
        const pts = followRoad(W, x0, y0, rd.ux * sg, rd.uy * sg, P.street.len);
        if (pts.length < 4) continue;
        village(W, M, { street: [[x0, y0], ...pts], style: "crown", n: P.street.n, church: !!P.street.church, green: true, seed: Math.round(st.x + st.y) });
        break;
      }
    }
    if (P.hamlet && rd) {
      const sg = P.hamlet.side, a = Math.atan2(rd.ux * sg, -rd.uy * sg);
      hamlet(W, M, { x: rd.x - rd.ux * 13, y: rd.y - rd.uy * 13, ang: a, len: 18, style: "crown", lead: 4, seed: Math.round(st.x * 2 + st.y) });
    }
    if (P.farm && st) farm(W, M, { x: st.x + P.farm[0], y: st.y + P.farm[1], style: "crown" });
  }
  W.crownStops = plan;
}

// ---------------------------------------------------------------- sprites
function itemsOf(it, W, sun) {
  const lw = sunLeft(sun), id = `${ID}:${it.kind}:${Math.round(it.x)},${Math.round(it.y)}`, x = it.x, y = it.y, out = [];
  const add = (s, dx = 0, dy = 0, foot = 0.9, extra = {}) => { const X = x + dx, Y = y + dy; if (!s || hidesStop(W, X, Y, s.h, s.w)) return; out.push({ x: X, y: Y, s, foot, id, ...extra }); };
  switch (it.kind) {
    case "toll": add(tower("crown", { r: 3, h: 13, top: "cone", banner: true, sun })); add(houseSprite({ w: 8, d: 5, wh: 4, roof: STYLES.crown.pairs[0][0], wall: STYLES.crown.pairs[0][1] }, sun), 3.6, 1.8); break;
    case "inn": { const H = STYLES.crown.pairs[1]; add(houseSprite({ w: 13, d: 7, wh: 5, roof: H[0], wall: H[1], chim: true, big: true }, sun), 0, 0, 1.4); add(houseSprite({ w: 8, d: 5, wh: 4, roof: H[0], wall: H[1] }, sun), 3.2, 2.4, 1.0); break; }
    case "pennant": add(pennant(BLUE, lw), 0, 0, 0.4); break;
    case "pennantR": add(pennant(RED, lw), 0, 0, 0.4); break;
    case "camp": out.push(...camp("crown", { W, px: 4, sun, x, y, r: 5, n: 7, seed: it.seed, palisade: true, id })); break;
    case "ruinTower": add(ruin("crown", { kind: "tower", seed: it.seed % 7 + 1, sun })); break;
    case "ruinWall": add(ruin("crown", { kind: "wall", seed: it.seed % 5 + 2, sun }), 0, 0, 1.6); break;
    case "ruinKeep": add(keep("crown", { w: 16, d: 8, h: 13, broken: true, sun }), 0, 0, 2.2); add(prop("rubble", "crown", { seed: it.seed, sun }), 4.5, 2.5, 0.6); break;
    case "ruinHall": add(ruin("crown", { kind: "hall", seed: it.seed % 5 + 3, sun }), 0, 0, 1.8); break;
    case "rubble": add(prop("rubble", "crown", { seed: it.seed, sun }), 0, 0, 0.6); break;
    case "boat": add(prop("boat", "crown", { seed: it.seed, sun, beached: true }), 0, 0, 0.8); break;
    case "gallows": add(gallows(lw), 0, 0, 0.8); break;
    case "cross": add(prop("cross", "crown", { seed: it.seed, sun }), 0, 0, 0.5); break;
    case "fort": out.push(...outpost("crown", { W, px: 4, sun, x, y, kind: "fort", ang: 0.1, seed: it.seed, id })); break;
    case "beacon": add(prop("beacon", "crown", { sun }), 0, 0, 0.9); break;
    case "watch": out.push(...outpost("crown", { W, px: 4, sun, x, y, kind: "watch", id })); break;
    case "warden": add(tower("crown", { r: 3, h: 16, top: "flat", banner: true, sun }), 0, 0, 1.2); add(houseSprite({ w: 7, d: 5, wh: 4, roof: STYLES.crown.pairs[0][0], wall: STYLES.crown.pairs[0][1] }, sun), 3.4, 1.6); break;
    case "pen": add(pen(lw), 0, 0, 2.2, { shadow: 0.5 }); break;
    case "mill": { const H = STYLES.crown.pairs[3]; add(houseSprite({ w: 10, d: 6, wh: 6, roof: H[0], wall: H[1], chim: false }, sun), 0, 0, 1.2); break; }
    case "castle": {
      // Greyhelm Castle: a broken keep on its rise, a curtain gone in two places, a gutted drum tower
      add(keep("crown", { w: 22, d: 10, h: 17, broken: true, sun }), 0, 0, 2.6);
      out.push(...wallRun([[x - 9, y + 3], [x - 7, y - 6], [x + 6, y - 7], [x + 10, y + 1], [x + 4, y + 7]], "crown",
        { W, px: 4, sun, h: 6, towerR: 2, breaches: 2, seed: it.seed, gates: false, id: id + ":curtain", key: `cs:cast:${it.seed}` }));
      add(ruin("crown", { kind: "tower", seed: 4, sun }), 11, 6, 1.4);
      break;
    }
    case "abbey": {
      // Saint Aldo's Abbey: a roofless church, its tower standing, the cloister walls fallen
      add(ruin("crown", { kind: "hall", seed: 9, sun }), 0, 0, 2);
      add(ruin("crown", { kind: "tower", seed: 6, sun }), -5, 1.5, 1.2);
      add(ruin("crown", { kind: "wall", seed: 3, sun }), 3, 6, 1.6);
      add(prop("cross", "crown", { seed: 2, sun }), -7, 6, 0.5);
      break;
    }
  }
  return out.filter((q) => !WM.onWay(W, q.x, q.y, q.foot ?? 0.8));      // nothing stands on a road
}
function sprites(Q, W) {
  const P = W.crownStops; if (!P) return;
  const items = [];
  for (const it of P.items) {
    if (it.x < Q.x0 - 12 || it.x > Q.x1 + 12 || it.y < Q.y0 - 12 || it.y > Q.y1 + 12) continue;
    items.push(...itemsOf(it, W, Q.sun));
  }
  emit(Q, items);
}

export default { id: ID, region: "crown", build, sprites };
