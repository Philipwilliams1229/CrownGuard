// ============ THE WORLD MAP: THE GOBLIN WARRENS, the Greenwood's last level (gw5, the chapter's boss seat) ============
// The paint run, 2026-12-13/14 (brief: the Greenwood shared artist brief; look: concept/worldmap/style-greenwood-warrens.js
// and its still .shots/wms_greenwood-warrens.png: its recipes and tones, never its positions).
//
// THE PLACE: the horde's own den on the pine hill east of the march, at the Greenwood's north tip under the Greyfells.
// The layout's pine wood covers a real rise of the ground (world height ~12 at (656, 256), the road ~2.5, a saddle ~5-6
// east of it, then the fells): the warrens have eaten a clearing into that wood. On the crest the warchief's long hide
// hall with the horde's red banner; burrow mouths dug into every slope we look at, each with its fan of raw spoil; torn
// turf and bare earth, worn paths from mouth to mouth and up to the hall, smoking vents, a midden in the saddle; a broken
// palisade only along the west brow that faces the road, a gap where the track comes up from the march with a watch
// platform and skull poles either side, a stake line on the south brow; the muster ground trampled flat in the saddle,
// the horde drawn up on it, hide tents and lean-to dens round its edges, cook fires and their smoke, a wolf pen; a watch
// platform on the north knoll looking up at the pass; and round it all the felled band where the wood is being eaten:
// stumps and log stacks along the claim's edge where the pines and oaks still stand. Never a ring, never an oval wall.
//
// SEAM SAFETY: everything is planned once in build() from world values (h2 on world cells, W.heightAt); the layer reads
// only its samples' world fields and the plan; the sprite pass emits the same items for the same world rect.
import { R, hx, mix, clamp, sstep, h2, vn, fbm, bay, pick, dSeg, grade, INK } from "../kit/core.js";
import { sprite, sset, cached } from "../kit/stamp.js";

const ID = "greenwood-warrens", OWN = "place:" + ID;

// ---------------------------------------------------------------- tones (the reference patch's ramps)
const WILD = R("#4b652c", "#5d7a36", "#728f42", "#8aa24f", "#a3b262");
const HIDE = R("#3e2c20", "#5a402c", "#79583a", "#987650", "#b39467", "#c9ae82");
const HIDE_D = R("#21160f", "#33231a", "#4a3222", "#634530", "#7f5c3e", "#9c7850");
const CHAR = R("#1c1714", "#2a221d", "#3a2f27", "#4c3e32");
const TRAMP = R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e");
const SPOIL = R("#4e3a26", "#664c30", "#80613c", "#9a784c", "#b08d5e");
const NEEDLE = R("#3a3a22", "#4a4a28", "#5c5a30", "#6e6a3a");          // the felled pine floor: needles and duff
const TIMBER = R("#3a291b", "#523b27", "#6c5134", "#866942");
const BARK = R("#2e2117", "#45321f", "#5e462c");
const STONE = R("#5e5758", "#776e6c", "#908680", "#a99e94", "#c1b7a8", "#d6ccbc");
const BONE = hx("#e8e0c8"), BLOOD = hx("#8e2a22"), BLOOD_L = hx("#b8402e"), DARK = hx("#1a1216"), GOB = hx("#3e5a22"), GOB_L = hx("#6a8a34");
const FIRE = [hx("#a03a18"), hx("#e86a20"), hx("#ffb040"), hx("#ffe08a")];
const SMOKE = [hx("#8c8a88"), hx("#a8a6a2"), hx("#c4c2bc")];

// ---------------------------------------------------------------- the ground (world units)
// the claim's outline: the clearing eaten into the pine wood (west and north the pines stand on), out over the saddle
// to the fells' foot (east) and into the oak wood's corner (south). Jittered along its length so its edge is ragged.
const BASE = [[634, 237], [641, 233.5], [650, 232], [659, 233], [667, 236.5], [673, 241], [677.5, 247], [679, 255],
  [679.5, 264], [678.5, 273], [676, 281], [671, 288], [664, 293.5], [655, 296], [646, 294.5], [639.5, 290], [635, 284],
  [632.5, 277], [632, 270], [633, 263], [632.5, 255], [633, 246]];
const HALL = { x: 655.5, y: 258.5 };                // the warchief's hall: its foot (south front, middle) on the crest
const MUSTER = { x: 668.5, y: 271, rx: 6.6, ry: 4.6, a: 0.35 };   // the trampled muster ground in the saddle
const MIDDEN = { x: 664, y: 260.5, rx: 3.2, ry: 2.0 };
const PEN = { x: 667, y: 286.5 };
// the track up from the march: through the pine fringe, the gap in the west palisade, up to the hall's door
const TRACK = [[0, 0], [626, 264.5], [634, 264], [641, 263.2], [647, 262.2], [652, 261.4]];
const GATE = { x: 635.5, y: 264.1 };

let PLAN = null;   // the build's plan (one world a bake)

function jitterOutline(P) {
  const out = [];
  for (let n = 0; n < P.length; n++) {
    const [ax, ay] = P[n], [bx, by] = P[(n + 1) % P.length], L = Math.hypot(bx - ax, by - ay), m = Math.max(1, Math.round(L / 2.2));
    const nx = (by - ay) / L, ny = -(bx - ax) / L;
    for (let k = 0; k < m; k++) {
      const t = k / m, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, j = (h2(Math.round(x * 3), Math.round(y * 3), 3101) - 0.5) * 2.4 * (k ? 1 : 0.4);
      out.push([x + nx * j, y + ny * j]);
    }
  }
  return out;
}
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
function edgeD(P, x, y) { let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const v = dSeg(x, y, P[j][0], P[j][1], P[i][0], P[i][1]); if (v < d) d = v; } return d; }
const segsD = (pts, x, y) => { let d = 1e9; for (let n = 1; n < pts.length; n++) { const v = dSeg(x, y, pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1]); if (v < d) d = v; } return d; };
const ellQ = (E, x, y) => { const dx = x - E.x, dy = y - E.y, c = Math.cos(E.a || 0), s = Math.sin(E.a || 0); return Math.hypot((dx * c + dy * s) / E.rx, (-dx * s + dy * c) / E.ry); };

// ---------------------------------------------------------------- build: claim, the track, the plan
function build(W, M) {
  const poly = jitterOutline(BASE);
  M.claim(W, { pts: poly, noTrees: true }, OWN);
  // the track starts on the march's centre line where it passes west of the gate
  const q = W.roadIx.near(622, 264, 20);
  const p0 = q ? [q.s.ax + (q.s.bx - q.s.ax) * clamp(q.t ?? 0.5), q.s.ay + (q.s.by - q.s.ay) * clamp(q.t ?? 0.5)] : [615.5, 264];
  const track = TRACK.map((p, i) => (i === 0 ? p0 : p));
  M.addWay(W, { pts: track, kind: "track", hw: 0.6, owner: OWN });
  const H = (x, y) => W.heightAt(x, y);
  const inside = (x, y, pad = 0) => inPoly(poly, x, y) && edgeD(poly, x, y) > pad;
  const P = { poly, track, bbox: bboxOf(poly, 2), items: [], burrows: [], paths: [], stumpsAt: [], M };
  const taken = [];
  const free = (x, y, r) => taken.every(([a, b, c]) => Math.hypot(x - a, y - b) > r + c);
  const take = (x, y, r) => taken.push([x, y, r]);
  const onTrack = (x, y, pad) => segsD(track, x, y) < 0.6 + pad;
  const add = (kind, x, y, o = {}) => { P.items.push({ kind, x, y, foot: o.foot ?? 0.8, ...o }); if (o.r) take(x, y, o.r); };
  // the hall and the yard before its door
  add("hall", HALL.x, HALL.y, { foot: 3.3, r: 4.7 }); take(HALL.x, HALL.y - 2.5, 4);
  add("banner", HALL.x + 4.6, HALL.y + 0.8, { foot: 0.4, big: 1, r: 0.6 });
  // ---- burrow mouths: on the slopes we look at (south, west and east faces), height 5.5 .. 11.5, spaced, off the
  // track, the yard, the muster; candidates on a world grid with a hashed jitter, best (steepest toward us) first
  const cand = [];
  for (let gy = 236; gy <= 294; gy += 2.5) for (let gx = 634; gx <= 680; gx += 2.5) {
    const x = gx + (h2(gx * 4, gy * 4, 3111) - 0.5) * 2, y = gy + (h2(gx * 4, gy * 4, 3112) - 0.5) * 2;
    if (!inside(x, y, 3.2)) continue;
    const h = H(x, y), dS = H(x, y - 1) - H(x, y + 1), dW = H(x + 1, y) - H(x - 1, y);
    if (h < 5.2 || h > 11.8) continue;
    const face = dS * 1.0 + Math.abs(dW) * 0.55;               // a south face shows the mouth best; a side face still reads
    if (face < 0.55) continue;
    cand.push([face + h2(gx, gy, 3113) * 0.4, x, y]);
  }
  cand.sort((a, b) => b[0] - a[0] || a[1] - b[1] || a[2] - b[2]);
  for (const [, x, y] of cand) {
    if (P.burrows.length >= 17) break;
    if (onTrack(x, y, 2.4) || ellQ(MUSTER, x, y) < 1.35 || ellQ(MIDDEN, x, y) < 1.4) continue;
    if (!free(x, y, 2.4)) continue;
    const big = P.burrows.length < 4 && H(x, y) > 8;
    P.burrows.push([x, y, big ? 1 : 0]); take(x, y, big ? 2.6 : 2.1);
    add("burrow", x, y, { big, lit: h2(Math.round(x), Math.round(y), 3114) < 0.35, foot: 1.1 });
  }
  // a few mouths pushed out into the felled band toward the woods
  for (const [x, y] of [[641, 240], [647, 289.5], [637.5, 282], [674, 285.5]]) {
    if (inside(x, y, 1.5) && free(x, y, 2.2) && !onTrack(x, y, 2.4)) { P.burrows.push([x, y, 0]); take(x, y, 2.1); add("burrow", x, y, { big: false, lit: false, foot: 1.1 }); }
  }
  // worn paths: each mouth to its nearest neighbour uphill-ish, and the upper ones to the hall's yard
  const yard = [HALL.x - 1, HALL.y + 2.6];
  for (const [x, y] of P.burrows) {
    let best = null, bd = 9;
    for (const [u, v] of P.burrows) { const d = Math.hypot(u - x, v - y); if (d > 0.5 && d < bd && (v < y + 1)) { bd = d; best = [u, v]; } }
    if (best) P.paths.push([[x, y + 0.6], [best[0], best[1] + 0.6]]);
    if (Math.hypot(x - yard[0], y - yard[1]) < 13) P.paths.push([[x, y + 0.6], [(x + yard[0]) / 2 + (h2(Math.round(x), Math.round(y), 3115) - 0.5) * 2, (y + yard[1]) / 2], yard]);
  }
  P.paths.push([[MUSTER.x - 4, MUSTER.y - 2], [MIDDEN.x + 1, MIDDEN.y + 2], [HALL.x + 3, HALL.y + 2.4]]);
  P.paths.push([[MUSTER.x - 2, MUSTER.y + 4], [PEN.x - 1, PEN.y - 2]]);
  // ---- the gate in the west palisade: a watch platform north of the gap, skull poles either side, a totem inside
  add("watch", GATE.x + 0.6, GATE.y - 3.2, { foot: 1.0, r: 1.4 });
  add("skull", GATE.x + 0.2, GATE.y + 2.3, { foot: 0.3, r: 0.5 });
  add("skull", GATE.x + 0.3, GATE.y - 1.7, { foot: 0.3, r: 0.5 });
  add("totem", 643.5, 260.8, { foot: 0.4, r: 0.6, seed: 1 });
  add("totem", 649.2, 264.4, { foot: 0.4, r: 0.6, seed: 4 });
  add("skull", HALL.x - 4.8, HALL.y + 1.6, { foot: 0.3, r: 0.5 });
  add("skull", HALL.x + 1.8, HALL.y + 3.0, { foot: 0.3, r: 0.5 });
  // ---- the palisade: the west brow only (it faces the road), broken, open at the gate; a short run on the north brow
  P.walls = [
    [[639.5, 240.5], [637.2, 245.5], [636.1, 251], [635.8, 256.5], [635.6, 261.6]],
    [[635.7, 266.7], [636.0, 271.5], [637.4, 276.5], [640.2, 281.2]],
    [[647.5, 237.6], [652.5, 236.2], [657.5, 236.6]],
  ];
  for (const run of P.walls) for (const [x, y] of run) take(x, y, 0.8);
  // a stake line on the south brow, a few stakes leaning out of the breaks
  for (let k = 0; k < 6; k++) { const x = 645 + k * 2.3, y = 287 + (k * k) * 0.06 + (h2(k, 1, 3116) - 0.5) * 0.8; if (inside(x, y, 1) && free(x, y, 0.8)) add("stakes", x, y, { foot: 0.7, seed: k, r: 0.9 }); }
  add("stakes", 642.4, 284.2, { foot: 0.7, seed: 7, r: 0.9 });
  // ---- vents on the hilltop, smoking
  for (const [x, y] of [[651, 252.5], [660, 253], [648.5, 257], [658.5, 248.5], [653, 246.5]]) if (free(x, y, 0.8) && !onTrack(x, y, 1)) add("vent", x, y, { foot: 0.5, r: 0.9 });
  // ---- the muster ground: the horde drawn up, fires; tents and lean-to dens round its edge (north and east first)
  add("horde", MUSTER.x - 1.6, MUSTER.y + 1.6, { foot: 2.2, r: 2.6 }); add("horde", MUSTER.x + 2.4, MUSTER.y - 1.2, { foot: 2.2, r: 2.6 });
  add("fire", MUSTER.x + 3.6, MUSTER.y - 2.2, { foot: 0.6, r: 1 });
  add("fire", MUSTER.x - 3.6, MUSTER.y + 3.4, { foot: 0.6, r: 1 });
  add("fire", HALL.x - 5.6, HALL.y + 4.6, { foot: 0.6, r: 1 });
  {
    let n = 0;
    for (let k = 0; k < 90 && n < 20; k++) {
      const a = -2.6 + k * 0.29 + (h2(k, 2, 3117) - 0.5) * 0.25, rr = 1.08 + h2(k, 3, 3117) * 0.45;
      const c = Math.cos(MUSTER.a), s = Math.sin(MUSTER.a), u = Math.cos(a) * MUSTER.rx * rr, v = Math.sin(a) * MUSTER.ry * rr;
      const x = MUSTER.x + u * c - v * s, y = MUSTER.y + u * s + v * c;
      if (!inside(x, y, 1.6) || !free(x, y, 1.7) || H(x, y) > 9) continue;
      const den = h2(k, 4, 3117) < 0.3;
      add(den ? "den" : "tent", x, y, { foot: 1.0, r: 1.7, w: 6 + ((h2(k, 5, 3117) * 3) | 0), paint: h2(k, 6, 3117) < 0.3, seed: k }); n++;
    }
    // the chief's tents either side of the hall and dens among the mouths on the hill's east shoulder
    for (const [x, y, t] of [[HALL.x - 7.2, HALL.y + 1.2, "chief"], [HALL.x + 7.4, HALL.y + 2.6, "chief"], [662.5, 249.5, "den"], [646.5, 270.5, "den"], [644, 251.5, "den"], [661.5, 279.5, "tent"], [653.5, 285.5, "den"],
      [643.5, 244.5, "tent"], [648.5, 242.0, "den"], [653.5, 241.0, "tent"], [657.5, 243.0, "tent"], [645.5, 247.5, "tent"], [663.5, 244.5, "den"], [670.5, 250.5, "tent"], [673.5, 255.5, "tent"], [658.5, 280.5, "den"]]) {
      if (inside(x, y, 1.5) && free(x, y, 1.6) && !onTrack(x, y, 1.6)) add(t === "den" ? "den" : "tent", x, y, { foot: 1.1, r: 1.8, chief: t === "chief", w: 7, seed: Math.round(x) });
    }
  }
  add("pen", PEN.x, PEN.y, { foot: 2.2, r: 3.8 });
  add("watch", 667.5, 241.5, { foot: 1.0, r: 1.4 });               // the north knoll, looking up at the pass
  add("watch", 675.8, 279.6, { foot: 1.0, r: 1.4 });               // the fells' foot
  add("totem", 663.5, 266.2, { foot: 0.4, r: 0.6, seed: 2 });
  add("skull", 672.5, 264.6, { foot: 0.3, r: 0.5 });
  add("banner", 666.3, 241.9, { foot: 0.4, r: 0.6 });
  add("banner", 639.8, 264.6, { foot: 0.4, r: 0.6 });
  add("banner", 673.6, 270.2, { foot: 0.4, r: 0.6 });
  // ---- the felled band: stumps and log stacks along the claim's edge where a wood still stands outside it
  const woods = (W.L.woods || []).filter((w) => w.pts && w.pts.some(([x, y]) => Math.abs(x - 655) < 70 && Math.abs(y - 265) < 70));
  const woodOut = (x, y) => woods.some((w) => inPoly(w.pts, x, y));
  for (let gy = 232; gy <= 298; gy += 1.6) for (let gx = 630; gx <= 682; gx += 1.6) {
    const x = gx + (h2(gx * 5, gy * 5, 3121) - 0.5) * 1.4, y = gy + (h2(gx * 5, gy * 5, 3122) - 0.5) * 1.4;
    if (!inPoly(poly, x, y)) continue;
    const e = edgeD(poly, x, y); if (e > 6.5) continue;
    // the nearest outward direction: step out along the gradient of the edge distance
    const ex = edgeD(poly, x + 0.5, y) - edgeD(poly, x - 0.5, y), ey = edgeD(poly, x, y + 0.5) - edgeD(poly, x, y - 0.5), el = Math.hypot(ex, ey) || 1;
    if (!woodOut(x - ex / el * (e + 2.5), y - ey / el * (e + 2.5))) continue;
    if (h2(Math.round(x * 3), Math.round(y * 3), 3123) > 0.42 - e * 0.04) continue;
    if (onTrack(x, y, 1) || !free(x, y, 0.7)) continue;
    if (h2(Math.round(x * 3), Math.round(y * 3), 3124) < 0.16 && free(x, y, 1.8)) { add("logs", x, y, { foot: 0.9, r: 1.6 }); continue; }
    add("stump", x, y, { foot: 0.3, r: 0.55, shadow: 0.5 });
  }
  P.woodsN = woods.length; P.woods = woods.map((w) => w.pts);
  PLAN = P; W._gww = P;
}
function bboxOf(P, m) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a - m, b - m, c + m, d + m]; }

// after the ways are closed: drop anything a later way (a settle lane, the site's track) runs under (once a world)
function settled(W) {
  const P = W._gww; if (!P) return null;
  if (!P.ok) {
    const M = P.M;
    P.ok = P.items.filter((it) => !M.onWay(W, it.x, it.y, (it.foot || 0.8) + 0.25));
    const live = new Set(P.ok);
    P.burrowsOk = P.items.filter((it) => it.kind === "burrow" && live.has(it)).map((it) => [it.x, it.y, it.big ? 1 : 0]);
  }
  return P;
}

// ---------------------------------------------------------------- the layer: the ground of the den
function denLayer(S, W) {
  const P = settled(W); if (!P) return;
  const { gw, gh, px, sun } = S, L2 = sun.L[2], lean = px < 3;
  const [bx0, by0, bx1, by1] = P.bbox;
  if (S.xs(gw - 1) < bx0 || S.xs(0) > bx1 || S.ys(gh - 1) < by0 || S.ys(0) > by1) return;
  const B = P.burrowsOk, paths = P.paths, poly = P.poly;
  const LX = sun.L[0] <= 0 ? -1 : 1;
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j); if (y < by0 || y > by1) continue;
    const ay = S.AY + j - 1;
    for (let i = 0; i < gw; i++) {
      const x = S.xs(i); if (x < bx0 || x > bx1) continue;
      const k = j * gw + i; if (!S.land[k] || S.kind[k] !== 0) continue;
      if (!inPoly(poly, x, y)) continue;
      const ax = S.AX + i - 1;
      const e = edgeD(poly, x, y) + (vn(x * 0.45, y * 0.45, 3131) - 0.5) * 2.2;
      if (e < 0) continue;
      const h = S.h[k], rel = S.light[k] - L2 + (S.shade[k] ? -0.12 : 0);
      const li = S.shade[k] || rel < -0.06 ? -1 : rel > 0.05 ? 1 : 0;
      const mott = vn(x * 0.7, y * 0.7, 3132) - 0.5;
      // how much is dug and trodden: round the burrow mouths and along the paths only (the hill stays green between)
      let nb = 9; for (const [bx, by] of B) { const d = Math.hypot(x - bx, (y - by) * 1.4); if (d < nb) nb = d; }
      const fz0 = fbm(x * 0.09, y * 0.09, 3133, 3);
      const use = Math.max(sstep(3.2, 0.8, nb), sstep(1.8, 0.3, segsD2(paths, x, y)));
      const dig = use * (0.5 + 0.5 * fz0) * sstep(4, 6.5, h);
      let c = null, lk = 0.5 + rel * 2;
      // the felled band (inside an old wood, near the standing trees) is needles, duff and torn grass; the dug hill
      // (by its height) is torn turf; anywhere else the meadow stays itself under the den's marks
      c = null;
      const fz = fbm(x * 0.09, y * 0.09, 3133, 3);
      const felled = P.woods.some((w) => inPoly(w, x, y)) ? clamp((8 - e) / 3 + (fz - 0.5) * 1.6) : 0;
      if (felled > 0.6 || (felled > 0.15 && bay(ax, ay) < felled)) c = fz > 0.5 ? pick(WILD, 0.3 + rel * 2.2 + mott * 0.5, ax, ay) : pick(NEEDLE, 0.5 + rel * 2.2 + mott * 0.4, ax, ay);
      else if (dig > 0.6 || (dig > 0.1 && bay(ax, ay) < dig * 1.6)) c = pick(WILD, 0.32 + rel * 2.2 + mott * 0.5, ax, ay);
      // the dug hill: bare spoil patches and trodden earth round the hall
      if (dig > 0.05) {
        const bare = fbm(x * 0.13, y * 0.13, 3134, 3) + dig * 0.3 + Math.max(0, 1 - Math.hypot((x - HALL.x + 3) / 11, (y - HALL.y + 2) / 4)) * 0.4;
        if (bare > 0.95 + (lean ? 0.08 : 0)) c = pick(SPOIL, 0.42 + rel * 2.2 + mott * 0.3, ax, ay);
        else if (bare > 0.8 + (lean ? 0.08 : 0)) c = pick(TRAMP, 0.4 + rel * 2.2 + mott * 0.35, ax, ay);
      }
      // the muster ground and the hall's yard: trodden flat
      const mq = ellQ(MUSTER, x, y) + (vn(x * 0.5, y * 0.5, 3135) - 0.5) * 0.35;
      const yq = Math.hypot((x - HALL.x + 0.5) / 7.5, (y - HALL.y - 2.4) / 2.6) + (vn(x * 0.6, y * 0.6, 3136) - 0.5) * 0.3;
      if (mq < 1) c = pick(TRAMP, 0.55 + rel * 2 + (mq > 0.85 ? -0.18 : 0) + (vn(x * 1.2, y * 0.8, 3137) > 0.72 ? -0.16 : 0), ax, ay);
      else if (mq < 1.12 && bay(ax, ay) < (1.12 - mq) / 0.12) c = pick(TRAMP, 0.4 + rel * 2, ax, ay);
      const gq = Math.hypot((x - GATE.x + 1.5) / 4.2, (y - GATE.y - 0.4) / 2.4) + (vn(x * 0.7, y * 0.7, 3147) - 0.5) * 0.45;
      if (gq < 1) c = pick(TRAMP, 0.45 + rel * 2 + (vn(x * 1.5, y, 3148) > 0.68 ? -0.2 : 0), ax, ay);
      if (yq < 1) c = pick(TRAMP, 0.5 + rel * 2 + (vn(x, y, 3138) > 0.7 ? -0.15 : 0), ax, ay);
      // the midden: dark refuse, ash, bones
      const dq = ellQ(MIDDEN, x, y) + (vn(x * 0.8, y * 0.8, 3139) - 0.5) * 0.5;
      if (dq < 1) { c = h2(ax, ay, 3140) < 0.035 ? BONE : vn(x * 2, y * 2, 3141) > 0.55 ? SPOIL[0] : vn(x * 1.4, y * 2, 3142) > 0.5 ? CHAR[1] : SPOIL[1]; lk = 0.3; if (dq > 0.86) c = mix(c, INK, 0.25); }
      // worn paths between the mouths and up to the hall
      if (!lean || px >= 2) { const pd = segsD2(paths, x, y); if (pd < 0.42 + (vn(x * 1.3, y * 1.3, 3143) - 0.5) * 0.3) c = pick(TRAMP, 0.58 + rel * 2 + (h2(ax, ay, 3144) - 0.5) * 0.25, ax, ay); }
      // the spoil fans: a short tongue of raw earth thrown out below each mouth, lit on the sun's side, dark at the lip
      for (const [bxx, byy, big] of B) {
        const dy = y - byy, dx = x - bxx, Lf = big ? 2.2 : 1.6; if (dy < -0.3 || dy > Lf) continue;
        const wq = Math.abs(dx) / ((big ? 1.15 : 0.9) + dy * 0.35) + (vn(x * 3, y * 3, 3145) - 0.5) * 0.35; if (wq > 1) continue;
        if (dy > Lf * 0.7 && h2(ax, ay, 3146) < (dy / Lf - 0.7) * 2.5) continue;
        const s = dx * LX; c = dy < 0.35 ? SPOIL[0] : s > 0.2 ? SPOIL[3] : SPOIL[2];
        if (wq > 0.75 && dy > 0.35) c = SPOIL[1];
        lk = s > 0 ? 0.75 : 0.4; break;
      }
      // the edge: the den's ground gives way to the meadow / the wood's floor in a dithered band (never a hard line)
      if (e < 1.6 && bay(ax, ay) > e / 1.6) continue;
      if (c) { c = grade(c, clamp(lk), sun); S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; S.noTree[k] = 1; }
    }
  }
}
function segsD2(paths, x, y) { let d = 1e9; for (const p of paths) { const v = segsD(p, x, y); if (v < d) d = v; } return d; }

// ---------------------------------------------------------------- the sprites (4 px a unit; emit scales them)
const LW = (sun) => sun.L[0] <= 0;
function hallSprite(lw) { // the warchief's long hall: log walls, a smoked-hide roof with its ridge across the screen, gable
  // horns, a dark door with a hide flap, skulls over it, the horde's red banner on a tall pole at its east end
  return cached(`gww:hall:${lw}`, () => {
    const w = 26, wh = 7, rh = 10, poleH = 14, s = sprite(w + 7, wh + rh + poleH + 3, 2 + (w >> 1), wh + rh + poleH + 1), yb = s.oy, x0 = 2;
    for (let i = 0; i < w; i++) for (let j = 0; j < wh; j++) {   // the log wall: courses, the shaded end post
      const awayS = lw ? i >= w - 2 : i < 2, sunS = lw ? i < 2 : i >= w - 2;
      let t = j % 2 ? 2 : 3; if (awayS) t = 0; else if (sunS) t = 3; if (j === 0) t = Math.max(0, t - 1);
      sset(s, x0 + i, yb - j, TIMBER[t], awayS ? 0.25 : 0.6);
    }
    // the roof: the near slope from the eave (overhanging a pixel) up to the ridge, hipped a little at each end
    const ry = yb - wh;
    for (let j = 0; j < rh; j++) {
      const inset = Math.round(j * 0.45), y = ry - j;
      for (let i = -1 + inset; i <= w - inset; i++) {
        const endA = lw ? i > w - inset - 3 : i < inset + 2, endS = lw ? i < inset + 2 : i > w - inset - 3;
        let t = j === 0 ? 1 : j === rh - 1 ? 5 : endA ? 1 : endS ? 4 : j % 3 === 1 ? 2 : 3;
        if (h2((i + 5) >> 2, j >> 1, 3151) > 0.8 && !endA && j && j < rh - 1) t = Math.max(1, t - 1);   // patched hides
        sset(s, x0 + i, y, HIDE_D[t], endA ? 0.3 : 0.75);
      }
    }
    // the smoke hole and the ridge-pole ends with horns
    for (const i of [8, 9]) sset(s, x0 + i, ry - rh + 2, CHAR[0], 0.1);
    for (const i of [Math.round(rh * 0.45) - 1, w - Math.round(rh * 0.45)]) { sset(s, x0 + i, ry - rh, TIMBER[0], 0.4); sset(s, x0 + i - 1, ry - rh - 1, BONE, 0.9); sset(s, x0 + i + 1, ry - rh - 1, BONE, 0.9); }
    // the door: a dark mouth with a hide flap, a skull over it
    const dx = x0 + (w >> 1) - 2;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (!(j === 3 && (i === 0 || i === 3))) sset(s, dx + i, yb - j, i === 3 && j < 3 ? HIDE[2] : DARK, 0.1);
    sset(s, dx + 1, yb - 5, BONE, 0.9); sset(s, dx + 2, yb - 5, BONE, 0.9);
    // shutters / slits in the logs
    for (const i of [4, 7, 18, 21]) { sset(s, x0 + i, yb - 3, DARK, 0.1); sset(s, x0 + i, yb - 4, DARK, 0.1); }
    // the banner pole at the east end, the red banner flying east (crude, a black claw daubed on it)
    const pX = x0 + w - 3;
    for (let j = 0; j < poleH + rh - 2; j++) sset(s, pX, ry - 1 - j, TIMBER[j > poleH + rh - 4 ? 3 : 1], 0.5);
    const bt = ry - rh - poleH + 3;
    for (let j = 0; j < 6; j++) for (let i = 1; i <= 7; i++) {
      if (i > 5 && (j === 2 || j === 3)) continue;                                   // the swallow-tail cut
      if (i > 4 && j === 5) continue;
      sset(s, pX + i, bt + j + (i > 4 ? 1 : 0), (j === 0 || i === 1) ? BLOOD_L : BLOOD, lw ? (i < 4 ? 0.8 : 0.55) : 0.7);
    }
    for (const [i, j] of [[3, 2], [2, 1], [4, 1], [3, 3]]) sset(s, pX + i, bt + j, DARK, 0.2);   // a black claw daubed on it
    sset(s, pX, bt - 1, BONE, 0.9);
    return s;
  });
}
function burrowSprite(big, lit, lw) { // a mouth dug into the slope: a black arch under a timber lintel on two props, the
  // turf torn back over it, the cut earth either side; the sill at the foot (j 0), the turf lip on top
  return cached(`gww:bur:${big}:${lit}:${lw}`, () => {
    const w = big ? 11 : 9, h = big ? 6 : 5, s = sprite(w + 2, h + 2, (w >> 1) + 1, h), mid = (w - 1) / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = i - mid, edge = Math.abs(dx) / (w / 2), top = h - 1 - j;   // top 0 = the turf lip
      if (top === 0 && edge > 0.78) continue;
      if (top > 1 && edge > 0.92 && j === 0) continue;
      let c, lk = 0.5;
      if (top === 0) { c = (lw ? dx < 0 : dx > 0) ? WILD[3] : WILD[1]; lk = 0.75; }                // the torn turf over it
      else if (top === 1) { c = edge > 0.75 ? WILD[0] : TIMBER[3]; lk = 0.85; }                    // the lintel
      else if (edge > 0.72) { c = SPOIL[(lw ? dx < 0 : dx > 0) ? 3 : 1]; lk = 0.6; }             // the cut sides
      else if (edge > 0.5) { c = TIMBER[(dx < 0) === lw ? 2 : 0]; lk = 0.4; }                     // the props
      else { c = top === 2 && edge > 0.3 ? CHAR[1] : CHAR[0]; lk = 0.05; }                          // the black mouth
      sset(s, i + 1, s.oy - j, c, lk);
    }
    void lit; return s;
  });
}
function tentSprite(o, lw) { // a hide tent: ridge into the picture, the sunward slope lit, a dark door, crude red paint
  const w = o.chief ? 9 : o.w || 7, h = o.chief ? 6 : 5, paint = !!o.paint;
  return cached(`gww:tent:${w}:${h}:${paint}:${lw}`, () => {
    const s = sprite(w + 2, h + 4, (w >> 1) + 1, h + 1), mid = (w - 1) / 2;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const half = ((j + 1) / h) * (w / 2 + 0.4); if (Math.abs(i - mid) > half) continue;
      const lit = lw ? i < mid : i > mid, ridge = Math.abs(i - mid) < 0.6;
      let t = ridge ? 5 : lit ? 4 : 2; if (j === h - 1) t -= 1;
      if (paint && j === h - 2 && !ridge) sset(s, i + 1, s.oy - h + j + 1, lit ? BLOOD : mix(BLOOD, INK, 0.4), 0.6);
      else sset(s, i + 1, s.oy - h + j + 1, (o.chief ? HIDE_D : HIDE)[clamp(t, 0, 5)], lit ? 0.8 : 0.35);
    }
    const dx = Math.round(mid) + 1;
    for (let j = 0; j < (o.chief ? 3 : 2); j++) sset(s, dx, s.oy - j, DARK, 0.15);
    sset(s, dx, s.oy - h, TIMBER[0]); sset(s, dx, s.oy - h - 1, BONE, 0.9);
    if (o.chief) { sset(s, dx - 1, s.oy - h - 1, BONE, 0.9); sset(s, dx + 1, s.oy - h - 1, BONE, 0.9); }
    return s;
  });
}
function denSprite(lw, seed) { // a lean-to den: a hide sheet pitched from the ground at the back to two poles at the front
  const fl = seed & 1;
  return cached(`gww:den:${lw}:${fl}`, () => {
    const s = sprite(9, 6, 4, 4);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const top = fl ? i * 0.45 : (6 - i) * 0.45; if (3 - j > top + 0.6) continue;
      const lit = (j === 0) || (lw ? i < 3 : i > 3);
      sset(s, i + 1, 4 - j, j === 0 ? CHAR[1] : HIDE[lit ? 3 : 1], lit ? 0.7 : 0.3);
    }
    for (let i = 2; i < 6; i++) sset(s, i, 4, DARK, 0.1);                // the dark under it
    const pi = fl ? 7 : 1; for (let j = 0; j < 4; j++) sset(s, pi, 4 - j, TIMBER[1], 0.4);
    return s;
  });
}
function watchSprite(lw) { // a goblin watch platform: four poles, a plank floor high up, a ragged hide awning, bracing
  return cached(`gww:watch:${lw}`, () => {
    const s = sprite(9, 17, 4, 16);
    for (const i of [1, 7]) for (let j = 0; j < 11; j++) sset(s, i, 16 - j, TIMBER[(i === 1) === lw ? 2 : 0], 0.5);
    for (const i of [3, 5]) for (let j = 0; j < 9; j++) sset(s, i, 15 - j, TIMBER[1], 0.4);
    for (let i = 0; i < 9; i++) { sset(s, i, 5, TIMBER[3], 0.8); sset(s, i, 6, TIMBER[1], 0.4); }
    for (let j = 0; j < 3; j++) for (let i = 1 + (j >> 1); i < 8 - (j >> 1); i++) if (!(j === 2 && h2(i, 0, 3161) < 0.4)) sset(s, i, 3 - j + 1, HIDE[(lw ? i < 4 : i > 4) ? 4 : 2], 0.7);
    for (let j = 0; j < 3; j++) for (let i = 2; i < 7; i += 2) sset(s, i, 8 + j * 3, TIMBER[0], 0.3);
    sset(s, 4, 0, BONE, 0.9);
    return s;
  });
}
function totemSprite(seed, lw) {
  return cached(`gww:totem:${seed % 3}:${lw}`, () => {
    const s = sprite(5, 12, 2, 11);
    for (let j = 0; j < 9; j++) { const b = [TIMBER[2], TIMBER[1], BLOOD, TIMBER[2], BONE, TIMBER[1]][(j + seed) % 6]; sset(s, 2, 11 - j, b, lw ? 0.7 : 0.45); sset(s, lw ? 3 : 1, 11 - j, mix(b, INK, 0.35), 0.35); }
    for (const [i, j] of [[0, 1], [4, 1], [0, 0], [4, 0]]) sset(s, i, j + 1, BONE, 0.9);
    for (const [i, j] of [[1, 2], [2, 2], [3, 2], [1, 3], [3, 3]]) sset(s, i, j, BONE, 0.9); sset(s, 2, 3, CHAR[0]);
    return s;
  });
}
function skullSprite() { return cached("gww:skull", () => { const s = sprite(3, 9, 1, 8); for (let j = 0; j < 6; j++) sset(s, 1, 8 - j, TIMBER[j < 1 ? 0 : 1], 0.5); for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 2]]) sset(s, i, j, BONE, 0.9); sset(s, 1, 1, CHAR[0]); return s; }); }
function bannerSprite(lw) { // a crude red rag on a pole, flying east
  return cached(`gww:ban:${lw}`, () => {
    const s = sprite(5, 11, 0, 10);
    for (let j = 0; j < 10; j++) sset(s, 0, 10 - j, TIMBER[1], 0.5);
    for (let j = 0; j < 3; j++) for (let i = 1; i <= (j === 2 ? 2 : 3); i++) sset(s, i, 1 + j, j === 0 ? BLOOD_L : BLOOD, 0.7);
    sset(s, 0, 0, BONE, 0.9); return s;
  });
}
function stakesSprite(seed, lw) {
  return cached(`gww:stk:${seed % 4}:${lw}`, () => {
    const s = sprite(7, 6, 3, 5);
    for (let k = 0; k < 3; k++) { const i = 1 + k * 2, hg = 3 + ((h2(seed, k, 3171) * 2) | 0), lean = k === 1 && seed % 2 ? 1 : 0;
      for (let j = 0; j < hg; j++) sset(s, i + (j > 1 ? lean : 0), 5 - j, TIMBER[j === hg - 1 ? 3 : 1], j === hg - 1 ? 0.85 : 0.45); }
    return s;
  });
}
function ventSprite() { return cached("gww:vent", () => { const s = sprite(4, 3, 2, 2); for (const [i, j] of [[0, 1], [3, 1], [1, 2], [2, 2], [1, 0], [2, 0]]) sset(s, i, j, SPOIL[1], 0.4); sset(s, 1, 1, CHAR[0], 0.1); sset(s, 2, 1, CHAR[1], 0.1); return s; }); }
function fireSprite() {
  return cached("gww:fire", () => {
    const s = sprite(5, 4, 2, 2);
    for (const [i, j] of [[0, 2], [4, 2], [1, 3], [3, 3]]) sset(s, i, j, STONE[1], 0.3);
    for (const [i, j, c] of [[1, 2, 1], [2, 2, 2], [3, 2, 1], [2, 1, 3], [2, 3, 0]]) sset(s, i, j, FIRE[c], 1);
    s.raw = true; s.noInk = true; return s;
  });
}
function smokeSprite(n) { // a thin column of smoke (static), leaning east with the wind: soft blobs, darker low, paler high
  return cached(`gww:smoke:${n}`, () => {
    const s = sprite(7, 12, 1, 11);
    const blobs = n ? [[0, 9, 2, 2, 0], [1, 6, 2, 2, 1], [3, 3, 3, 2, 1], [5, 0, 2, 2, 2]] : [[0, 9, 2, 1, 0], [1, 7, 2, 1, 1], [2, 5, 1, 1, 2]];
    for (const [x, y, w, h, t] of blobs) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!((i === 0 || i === w - 1) && (j === 0 || j === h - 1) && w > 2 && h > 2)) sset(s, x + i, y + j, SMOKE[t], 0.8);
    s.noInk = true; return s;
  });
}
function penSprite(lw) { // a wolf pen: wattle hurdles round trampled dirt, gnawed bones, three grey wolves
  return cached(`gww:pen:${lw}`, () => {
    const rx = 7, ry = 3.4, s = sprite(rx * 2 + 3, Math.ceil(ry * 2) + 5, rx + 1, Math.ceil(ry) + 1);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const px = (i - s.ox + 0.5) / rx, py = (j - s.oy + 0.5) / ry, an = Math.atan2(py, px);
      const q = Math.max(Math.abs(px) * 0.92, Math.abs(py)) * (0.92 + 0.1 * Math.sin(an * 3 + 1.3)) + Math.hypot(px, py) * 0.1;
      if (q < 0.9) sset(s, i, j, h2(i, j, 3181) > 0.93 ? BONE : TRAMP[h2(i >> 1, j, 3182) > 0.6 ? 0 : 1], 0.4);
      else if (q < 1.12) { sset(s, i, j, (i + j) % 3 ? TIMBER[2] : TIMBER[3], 0.7); if (py > 0) sset(s, i, j + 1, TIMBER[1], 0.4); }
    }
    const WG = [hx("#4a4846"), hx("#7a7670"), hx("#9a958c")];
    for (const [x, y] of [[-3, 0], [1, -1], [3, 1]]) { const X = s.ox + x, Y = s.oy + y; sset(s, X, Y, WG[1], 0.7); sset(s, X + 1, Y, WG[lw ? 1 : 2], 0.7); sset(s, X + 2, Y - 1, WG[2], 0.8); sset(s, X, Y + 1, WG[0], 0.3); }
    return s;
  });
}
function hordeSprite(lw) { // the horde drawn up on the muster ground: loose ranks of goblins (a lit head over a dark body,
  // a pixel apart), a few spears, a red standard at the front
  return cached(`gww:horde:${lw}`, () => {
    const s = sprite(16, 10, 8, 8);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      if (h2(c, r, 3191) < 0.15) continue;
      const X = 1 + c * 2 + (r & 1), Y = 2 + r * 3;
      sset(s, X, Y, GOB_L, 0.9); sset(s, X, Y + 1, GOB, 0.4); sset(s, X, Y + 2, hx("#2a2a1c"), 0.1);
      if (h2(c, r, 3192) < 0.3) sset(s, X + (lw ? -1 : 1), Y - 1, TIMBER[3], 0.7);   // a spear
    }
    for (let j = 0; j < 7; j++) sset(s, 14, 8 - j, TIMBER[1], 0.5);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) sset(s, 12 + i, 2 + j, j ? BLOOD : BLOOD_L, 0.7);
    s.noInk = true; return s;
  });
}
function stumpSprite(lw) { return cached(`gww:stump:${lw}`, () => { const s = sprite(3, 3, 1, 2); sset(s, 0, 0, hx("#c9a978"), 0.9); sset(s, 1, 0, hx("#b08d5e"), 0.8); sset(s, 0, 1, BARK[lw ? 2 : 1], 0.5); sset(s, 1, 1, BARK[lw ? 1 : 2], 0.5); sset(s, lw ? 2 : 0, 1, BARK[0], 0.3); return s; }); }
function logsSprite() {
  return cached("gww:logs", () => {
    const s = sprite(8, 5, 4, 4);
    for (const [i, j] of [[1, 3], [4, 3], [2.5, 1]]) { const x = Math.round(i); sset(s, x, j, hx("#d4b886"), 0.9); sset(s, x + 1, j, hx("#b9975e"), 0.8); sset(s, x, j + 1, hx("#a8844e"), 0.6); sset(s, x + 1, j + 1, BARK[1], 0.4); }
    return s;
  });
}

function spriteOf(it, lw) {
  switch (it.kind) {
    case "hall": return hallSprite(lw);
    case "burrow": return burrowSprite(it.big ? 1 : 0, 0, lw);
    case "tent": return tentSprite(it, lw);
    case "den": return denSprite(lw, it.seed | 0);
    case "watch": return watchSprite(lw);
    case "totem": return totemSprite(it.seed | 0, lw);
    case "skull": return skullSprite();
    case "banner": return bannerSprite(lw);
    case "stakes": return stakesSprite(it.seed | 0, lw);
    case "vent": return ventSprite();
    case "fire": return fireSprite();
    case "pen": return penSprite(lw);
    case "horde": return hordeSprite(lw);
    case "stump": return stumpSprite(lw);
    case "logs": return logsSprite();
  }
  return null;
}

function denSprites(Q, W) {
  const P = settled(W); if (!P) return;
  const [bx0, by0, bx1, by1] = P.bbox;
  if (Q.x1 < bx0 - 4 || Q.x0 > bx1 + 4 || Q.y1 < by0 - 4 || Q.y0 > by1 + 4) return;
  const lw = LW(Q.sun), K = W.kit.sites, items = [];
  for (const it of P.ok) {
    const s = spriteOf(it, lw); if (!s) continue;
    items.push({ x: it.x, y: it.y, s, foot: it.foot, shadow: it.shadow ?? (it.kind === "fire" || it.kind === "pen" ? 0 : 1), id: OWN + ":" + it.kind });
    if (it.kind === "fire" || it.kind === "vent") items.push({ x: it.x + 0.05, y: it.y - 0.05, s: smokeSprite(it.kind === "fire" ? 1 : 0), foot: 0, shadow: 0, ink: 0, dz: it.kind === "fire" ? 2.2 : 1.4, id: OWN + ":smoke" });
  }
  // the palisade runs (the kit's palisade: one piece rasterised in absolute px, cut along its length)
  if (K && K.wallRun) P.walls.forEach((pts, n) => items.push(...K.wallRun(pts, "greenwood", { W, px: Q.px, sun: Q.sun, kind: "palisade", h: 5, towers: false, gates: false, key: `${OWN}:wall${n}`, id: OWN + ":palisade" })));
  if (K && K.emit) K.emit(Q, items);
}

export default {
  id: ID, region: "greenwood",
  build,
  layers: [{ name: "den", before: "woods", fn: denLayer }],
  sprites: denSprites,
};
