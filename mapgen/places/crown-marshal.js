// ============ THE WORLD MAP: the Lord Marshal's south coast (the Crownlands; the paint run, 2026-12-14) ============
// Three places on the Hoarfirth's south shore, in the order the march meets them (from the east):
//   BRINEWICK (stop brinewick, coast): a small fishing port where the march reaches the bay: a street of cottages along
//     the stop's two ways down to the shore (the site track and roads.js's quay lane), a croft behind each house, the
//     jetty (roads.js's, the boat leg to Kestrel Head puts out from it), a stone pier east of it with boats, net racks,
//     a fish store and the Marshal's customs tower on the strand.
//   THE MARSHAL'S WALL (layout `places` "The Marshal's Wall", the owner's black bar [[714,965],[643,1059]]): a curtain
//     wall with drum towers on the clifftop along the river gorge's east rim, from a sea tower with a beacon at the river
//     mouth to the plateau spur's lip, then down to the bar's south end. No road crosses it (no gate). The Marshal's
//     muster camp stands behind it (east). Nothing is built west of it.
//   KESTREL HEAD (stop kestrel, coast; layout `places` "Kestrel Keep"): the islet in the bay holding the Marshal's
//     SEA-KEEP: a dark square keep and a tall donjon inside a ring wall on the islet's east end (a sea gate onto a
//     landing stage), a curtain along the north shore round the west tip, a few roofs in the yard, the landing (the
//     stop, its track and roads.js's jetty) open on the south, war cogs at anchor. Dark, grim and strong: the Marshal's
//     stone is the crown's darkened (grim()), his banners oxblood.
// The stops' marker spots stay clear (sites.hidesStop is asked for every standing thing). Positions are world values
// (constants, or read from the ways after finishWays), so every bake window emits the same items.
import * as WM from "../world.js";
import { R, hx, mix, tint, clamp, h2, vn, bay, dSeg, INK } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";
import { tower, gate, prop, wallRun, emit, hidesStop, camp, scaled } from "../kit/sites.js";
import { houseSprite, STYLES, noFields } from "../kit/settle.js";
import { curtain, drum, gatehouse as gateHouse, drumsAlong, alongAt } from "./crown-masonry.js";

const OWN = "place:crown-marshal";
// ---------------------------------------------------------------- palettes
const MRED = R("#3a1414", "#5e1c1c", "#8a2626", "#a83a30", "#c45040");        // the Marshal's oxblood
const GRIMC = hx("#24222c");                                                    // his stone: the crown's, darkened
const DSTONE = R("#2e2a30", "#433d42", "#5a5254", "#746a66", "#8e8278", "#a89a8a");
const KROOF = R("#1e2434", "#2a3248", "#3a4660", "#4e5c78", "#66748e");
const TIMB = R("#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888");
const ROCK = R("#2a262c", "#3c363c", "#524a4c", "#6a605c", "#857a70", "#9e9282");
const TURF = R("#2a3420", "#3e4a26", "#56602e", "#6e7a38");
const PAVE = R("#4a4440", "#625a52", "#7c7368", "#988e80", "#b2a796");
const SAIL = R("#6a5a48", "#a08e74", "#c8b898", "#e0d2b2", "#f0e6cc");
const BLUEB = hx("#2c4a9a");
const DARK = hx("#1c1618"), HOLE = hx("#141014"), WIN = hx("#1a1a24");
const rp = (ramp, t) => ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
const put = (s, i, j, ramp, t) => sset(s, i, j, rp(ramp, t), clamp(t, 0, 1));

// ---------------------------------------------------------------- the geography (map units, from the world: see probes)
const BRINE = { x: 757, y: 1024 };
const PIER = [[776.6, 1009.9], [780.2, 1005.4]];      // Brinewick's stone pier (painted; not a way)
const QFRONT = [[768.6, 1006.3], [776.6, 1009.9]];    // the stone quay front between the jetty and the pier
const KEST = { x: 828, y: 960 };
const RING = [[834.5, 956], [839.5, 955.6], [843, 958.4], [843.6, 961.6], [840.6, 964.1], [835.8, 964.9], [833.6, 960.6]];
const NCURT = [[833.9, 955.5], [829.6, 953.6], [824, 954.1], [819, 956.4], [815.2, 959.2], [813.2, 962.6], [815.6, 966.1]];
const SEAGATE = [838.2, 964.5];
const LANDING = [[838.2, 965.2], [838.6, 968.2]];    // the sea gate's stair down to the water
const ISLE_BOX = [806, 948, 850, 972];
const CAMP = { x: 703, y: 1004 };

function inPoly(P, x, y) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  return c;
}
// the Kestrel quay's ways (its stop -> shore -> jetty tip), read from W.quays at paint time
function kestQuay(W) {
  let P = null;
  return (x, y) => {
    if (x < ISLE_BOX[0] || x > ISLE_BOX[2] || y < ISLE_BOX[1] || y > ISLE_BOX[3]) return false;
    // (the quay's lane and jetty, and the stop site's track down to the shore beside it)
    if (!P) P = (W.ways || []).filter((w) => /^(roads:quay|roads:jetty|site:kestrel)$/.test(w.owner || "") && w.pts.some(([u, v]) => u > ISLE_BOX[0] && u < ISLE_BOX[2] && v > ISLE_BOX[1] && v < ISLE_BOX[3])).map((w) => w.pts);
    return P.some((pts) => segD(pts, x, y) < 1.4);
  };
}
const segD = (pts, x, y) => { let d = 1e9; for (let n = 1; n < pts.length; n++) d = Math.min(d, dSeg(x, y, pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1])); return d; };

// ---------------------------------------------------------------- the wall's line: shore to shore across the neck
// (owner, 2026-12-14: "Yes to the long wall"). The layout's `pts` (place "The Marshal's Wall") run from the Hoarfirth,
// a little off the strand east of the river mouth, down the river gorge's east rim (the owner's bar), along the river to
// the mere, round the mere's south side and west over the lowland into Aldmouth Bay. Walked at build time: every inner
// point that stands in or by the river / mere is pushed to the Marshal's side (east, then south), so the water is the
// wall's moat; the first and last points stay in the sea (the sea towers' feet), so no man walks round either end.
const WALL_PTS = [[720, 982], [711, 990], [690, 1004], [664, 1030], [643, 1058], [618, 1074], [604, 1088], [588, 1093], [570, 1095], [553, 1096]];
const SEA_OUT = [2.2, 7.2];   // how deep in the water (shore distance) each end's sea tower stands: north, south
function wallPts(W) {
  const pl = W.L && (W.L.places || []).find((p) => p.name === "The Marshal's Wall");
  return pl && Array.isArray(pl.pts) && pl.pts.length > 1 ? pl.pts : WALL_PTS;
}
function wallLine(W) {
  const PTS = wallPts(W);
  const sea = (x, y) => !W.landAt(x, y) || W.waterAt(x, y) === "sea";
  const wetAt = (x, y) => { const w = W.waterAt(x, y); return w === "river" || w === "lake"; };
  const wet = (x, y, r) => { if (wetAt(x, y)) return true; for (let a = 0; a < 8; a++) if (wetAt(x + Math.cos(a * 0.785) * r, y + Math.sin(a * 0.785) * r)) return true; return false; };
  // densify (1 unit), with each point's travel direction
  const D = [];
  for (let n = 1; n < PTS.length; n++) {
    const [ax, ay] = PTS[n - 1], [bx, by] = PTS[n], L = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L;
    for (let s = n === 1 ? 0 : 1; s <= L + 1e-6; s += 1) D.push([ax + ux * Math.min(s, L), ay + uy * Math.min(s, L), ux, uy]);
  }
  // the land run: the first and last dry points; keep one point SEA_OUT into the water beyond each
  let i0 = D.findIndex((q) => !sea(q[0], q[1])), i1 = D.length - 1; while (i1 > 0 && sea(D[i1][0], D[i1][1])) i1--;
  if (i0 < 0 || i1 <= i0) return [];
  const raw = [];
  // walk out from the last dry point until the water is SEA_OUT[end] deep in shore distance (past the painted strand:
  // the bay's south end is a broad wet beach, the Hoarfirth's north end a narrow cliff foot), at most 16 units
  const seaEnd = (i, dir, want) => {
    const [x, y, ux, uy] = D[i];
    let t = 0.5; while (t < 16 && !(W.at(x - ux * dir * t, y - uy * dir * t).shore <= -want)) t += 0.5;
    return [x - ux * dir * t, y - uy * dir * t];
  };
  raw.push(seaEnd(i0, 1, SEA_OUT[0]));
  for (let i = i0; i <= i1; i++) {
    let [x, y, ux, uy] = D[i];
    const ex = uy, ey = -ux;                 // the Marshal's side: right of the line's travel (east, then south)
    let k = 0;
    while (k < 30 && wet(x, y, 2.2)) { x += ex * 0.5; y += ey * 0.5; k++; }
    if (k >= 30) continue;
    raw.push([x, y]);
  }
  raw.push(seaEnd(i1, -1, SEA_OUT[1]));
  // smooth the inner points (three passes), then keep a vertex every ~5 units (the ends kept)
  let P = raw;
  for (let p = 0; p < 3; p++) P = P.map((q, i) => (i < 2 || i > P.length - 3 ? q : [(P[i - 1][0] + 2 * q[0] + P[i + 1][0]) / 4, (P[i - 1][1] + 2 * q[1] + P[i + 1][1]) / 4]));
  const out = [P[0]]; let acc = 0;
  for (let i = 1; i < P.length; i++) { acc += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (acc >= 5 || i >= P.length - 2) { out.push(P[i]); acc = 0; } }
  return out.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
}
// the gate: on the lowland stretch south of the mere (a cross-screen run, so the gatehouse faces the camera), where the
// way from the west would come round the mere's foot. No routed road crosses the neck today (the march's hollow -> iron
// leg runs from the Throne to ir1, well east): the gate is shut, its portcullis down.
const GATE_NEAR = [578, 1092];   // round 10: on the level stretch of the wall (layout-final, y 1092 from 560 to 596)
function gateDist(line) {
  let best = 1e9, at = 0, acc = 0;
  for (let n = 1; n < line.length; n++) {
    const [ax, ay] = line[n - 1], [bx, by] = line[n], L = Math.hypot(bx - ax, by - ay) || 1;
    const t = clamp(((GATE_NEAR[0] - ax) * (bx - ax) + (GATE_NEAR[1] - ay) * (by - ay)) / (L * L));
    const d = Math.hypot(ax + (bx - ax) * t - GATE_NEAR[0], ay + (by - ay) * t - GATE_NEAR[1]);
    if (d < best) { best = d; at = acc + L * t; }
    acc += L;
  }
  if (best >= 6) return null;
  return Math.floor(at / 13) * 13 + 6.5;   // midway between two of the wall's drums (towerEvery 13), so no drum stands in the arch
}
const bboxOf = (P, m) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a - m, b - m, c + m, d + m]; };

// ---------------------------------------------------------------- build: claims
export function build(W, M) {
  const line = wallLine(W);
  // the last run onto the bay's wet beach: from the last vertex on dry land the wall steps down to a low, broad apron
  // (a breakwater course) out to the sea tower; its foot is wet stone (ground layer)
  let iS = line.length - 1; while (iS > 0 && !(W.landAt(line[iS][0], line[iS][1]) && W.waterAt(line[iS][0], line[iS][1]) !== "sea")) iS--;
  const main = iS > 0 ? line.slice(0, iS + 1) : line, apron = iS > 0 && iS < line.length - 1 ? line.slice(iS) : null;
  W.marshal = { line, main, apron, box: bboxOf(line, 4), gate: line.length > 1 ? gateDist(main) : null };
  // (2026-12-14, the owner on Kestrel Head: "im confused by what the triangel is on the bottom part though"): the boat
  // legs' quay (roads.js) ran a planked way from the stop across the ward and out as a jetty, an A-frame over the wall.
  // The keep lands its boats by the sea gate's stair (LANDING), so Kestrel's quay ways are left unpainted (W.paved:
  // roads.js skips them) and the ward / rock is painted there instead (marshalGround's isle branch)
  W.paved ||= [];
  W.paved.push(kestQuay(W));
  // the wall's corridor (woods and settle keep off), a little wider on the cliff side
  const L = [], Rr = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    L.push([line[i][0] + nx * 3.2, line[i][1] + ny * 3.2]); Rr.push([line[i][0] - nx * 3.2, line[i][1] - ny * 3.2]);
  }
  M.claim(W, { pts: [...L, ...Rr.slice().reverse()], noTrees: true }, OWN + ":wall");
  // no field runs up to the wall or over it: a wider band either side is left as rough pasture
  const L8 = [], R8 = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    L8.push([line[i][0] + nx * 9, line[i][1] + ny * 9]); R8.push([line[i][0] - nx * 9, line[i][1] - ny * 9]);
  }
  noFields(W, [...L8, ...R8.reverse()]);
  M.claim(W, { x: CAMP.x, y: CAMP.y, r: 7, noTrees: true }, OWN + ":camp");
  // Brinewick: the port's ground, from the stop up to the strand and the pier
  M.claim(W, { pts: [[746, 1003], [757, 999.5], [767, 1002.5], [782, 1003.5], [784, 1012], [779, 1023], [764, 1027], [748, 1024]], noTrees: true }, OWN + ":brinewick");
  // Kestrel Head: the whole islet
  M.claim(W, { rect: ISLE_BOX, noTrees: true }, OWN + ":kestrel");
}

// ---------------------------------------------------------------- Brinewick's plan: houses along its two ways
const PLANS = new WeakMap();
function wayPts(W, owner, from) {
  const w = W.ways.find((v) => v.owner === owner && Math.hypot(v.pts[0][0] - from.x, v.pts[0][1] - from.y) < 0.5);
  return w ? { pts: w.pts, hw: w.hw } : null;
}
function polyAt(pts, s) {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + l >= s || i === pts.length - 1) { const t = clamp((s - acc) / (l || 1)); return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t, ux: (pts[i][0] - pts[i - 1][0]) / (l || 1), uy: (pts[i][1] - pts[i - 1][1]) / (l || 1) }; }
    acc += l;
  }
  return { x: pts[0][0], y: pts[0][1], ux: 0, uy: -1 };
}
const plen = (pts) => { let a = 0; for (let i = 1; i < pts.length; i++) a += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return a; };
const LOOKS = STYLES.crown.pairs;
function brinePlan(W) {
  let P = PLANS.get(W); if (P) return P;
  P = { houses: [], crofts: [] };
  PLANS.set(W, P);
  const tr = wayPts(W, "site:brinewick", BRINE), ql = wayPts(W, "roads:quay", BRINE);
  const streets = [];
  if (tr) streets.push({ ...tr, sg: -1 });     // the track: houses on its west side
  if (ql) streets.push({ ...ql, sg: 1 });      // the quay lane: houses on its east side
  // and between them, where the two ways part far enough
  const taken = [];
  const free = (x, y, r) => taken.every(([a, b, q]) => Math.hypot(a - x, b - y) > r + q);
  const okFoot = (x, y, w, up) => {
    for (const [a, b] of [[0, 0], [-w, 0], [w, 0], [-w, -up * 0.5], [w, -up * 0.5], [0, -up], [-w * 0.7, -up], [w * 0.7, -up]]) {
      const qx = x + a, qy = y + b;
      if (b === 0 && (!W.landAt(qx, qy) || W.waterAt(qx, qy))) return false;
      if (WM.onWay(W, qx, qy, b === 0 ? 0.35 : 0.15)) return false;
    }
    return true;
  };
  let seed = 0;
  const tryHouse = (x, y, k, big) => {
    const pair = LOOKS[(k * 3 + 1) % LOOKS.length], w = big ? 11 : 7 + (k % 3), d = big ? 6 : 5, wh = big ? 5 : 4;
    const hw = (w + 2) / 8, up = (d + Math.round(d * 0.45) + wh + 3) / 4;
    if (!okFoot(x, y, hw, up) || !free(x, y, hw + 0.2)) return null;
    if (hidesStop(W, x, y, Math.round(up * 4), w + 2)) return null;
    const H = { x, y, k, w, d, wh, roof: pair[0], wall: pair[1], gable: big || (k % 4 === 1), chim: k % 3 !== 2 };
    taken.push([x, y, hw]); P.houses.push(H); return H;
  };
  for (const st of streets) {
    const Lg = plen(st.pts);
    for (let s = 3.2, k = 0; s < Lg - 1.2; s += 3.3, k++) {
      const p = polyAt(st.pts, s), n = [-p.uy * st.sg, p.ux * st.sg];
      if (n[0] * st.sg < 0) { n[0] = -n[0]; n[1] = -n[1]; }
      for (const off of [1.9, 2.4, 3.0, 3.7]) {
        const x = p.x + n[0] * off, y = p.y + n[1] * off;
        const H = tryHouse(x, y, seed++, false);
        if (H) {
          // its croft behind it, away from the street
          const dep = 4 + 2.2 * h2(k, st.sg, 913);
          P.crofts.push({ o: [p.x, p.y], u: [p.ux, p.uy], n, a0: -1.55, a1: 1.55, v0: off + 1.0, v1: off + 1.0 + dep, kind: (k + (st.sg > 0 ? 1 : 0)) % 3 });
          break;
        }
      }
    }
  }
  // between the two ways: a house wherever the gap holds one
  if (tr && ql) for (let y = 1008.2; y < 1020; y += 3.2) {
    const xa = xAtY(tr.pts, y), xb = xAtY(ql.pts, y);
    if (xa == null || xb == null || xb - xa < 4.3) continue;
    tryHouse((xa + xb) / 2, y, seed++, false);
  }
  // the fish store by the jetty's foot, the chapel west of the stop
  tryHouse(771.6, 1009.4, 50, true);
  tryHouse(750.2, 1019.6, 51, true);
  P.chapel = P.houses.find((h) => h.k === 51) || null;
  return P;
}
function xAtY(pts, y) { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); } return null; }

// ---------------------------------------------------------------- sprites made here
const GRIM = new WeakMap();
// the Marshal's stone: any kit sprite darkened toward a cold slate (banners stay strong: pure blues -> his red)
function grim(s, k = 0.34) {
  if (!s) return s;
  let m = GRIM.get(s); if (!m) GRIM.set(s, (m = new Map()));
  let g = m.get(k); if (g) return g;
  g = { ...s, c: s.c.map((c) => {
    if (!c) return c;
    if (c[0] === BLUEB[0] && c[1] === BLUEB[1] && c[2] === BLUEB[2]) return MRED[2];   // a crown-blue banner -> oxblood
    return tint(c, k, GRIMC);
  }), lk: s.lk };
  m.set(k, g); return g;
}
// a pole with the Marshal's pennant on top of a sprite (the sprite grown upward)
const FLAGS = new WeakMap();
function flagged(s, fx, fy, tall = 6) {
  let m = FLAGS.get(s); if (!m) FLAGS.set(s, (m = new Map()));
  const key = `${fx},${fy},${tall}`; if (m.has(key)) return m.get(key);
  const made = (() => {
    const o = sprite(s.w + 4, s.h + tall, s.ox, s.oy + tall);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { o.c[(j + tall) * o.w + i] = s.c[j * s.w + i]; o.lk[(j + tall) * o.w + i] = s.lk[j * s.w + i]; }
    for (let j = 0; j < tall + 1; j++) sset(o, fx, fy + tall - j, TIMB[1], 0.3);
    for (let j = 0; j < 3; j++) for (let i = 1; i <= 4 - j; i++) sset(o, fx + i, j, MRED[j === 0 ? 3 : 2 - (i > 2 ? 1 : 0)], 0.6);
    for (const kk of ["noInk", "raw", "ink"]) if (s[kk] !== undefined) o[kk] = s[kk];
    return o;
  })();
  m.set(key, made); return made;
}
// the sea-keep: a tall square keep of dark stone, corner turrets, a slate-blue hipped roof inside the parapet walk,
// two rows of slits, a door at its foot, the Marshal's banner on a pole (the reference's keep(), its stone darkened)
function seaKeep(sun) {
  const lw = sunLeft(sun);
  return cached(`mar:keep:${lw ? 1 : 0}`, () => {
    const w = 22, d = 10, wh = 26, tur = 4, top = tur + 9, s = sprite(w + 2, d + wh + top + 2, (w >> 1) + 1, d + wh + top), S = DSTONE, X = 1;
    const litX = (x) => (lw ? x < 3 : x >= w - 3), darkX = (x) => (lw ? x >= w - 3 : x < 3);
    for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
      const rim = y < 2 || x < 2 || x >= w - 2 || y >= d - 1;
      if (rim) { put(s, X + x, top + y, S, y < 2 || litX(x) ? 0.85 : 0.6); continue; }
      const hxp = (x - w / 2) / (w / 2 - 2), hyp = (y - d / 2) / (d / 2 - 1), ew = Math.abs(hxp) > Math.abs(hyp) * 1.6;
      const side = ew ? (lw ? -Math.sign(hxp) : Math.sign(hxp)) : hyp < 0 ? 0.25 : -0.15;
      put(s, X + x, top + y, KROOF, 0.48 + 0.36 * side);
    }
    for (let x = 0; x < w; x += 2) put(s, X + x, top - 1, S, 0.9);
    for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) {
      let t = litX(x) ? 0.74 : darkX(x) ? 0.16 : 0.44;
      if (y % 4 === 3 && (x + (y >> 2)) % 5 === 0) t -= 0.12;
      if (y >= wh - 3) t -= 0.08;                                            // the plinth, weed-dark
      put(s, X + x, top + d + y, S, t);
    }
    for (let x = 4; x < w - 3; x += 4) for (const yy of [5, 12, 19]) { sset(s, X + x, top + d + yy, DARK, 0.1); sset(s, X + x, top + d + yy + 1, DARK, 0.1); }
    for (let y = wh - 5; y < wh; y++) for (let x = (w >> 1) - 1; x <= (w >> 1); x++) sset(s, X + x, top + d + y, HOLE, 0.1);
    for (const tx of [0, w - 3]) for (const ty of [0, d - 3]) {
      for (let y = top + ty - tur; y < top + ty + 3; y++) for (let x = tx; x < tx + 3; x++) put(s, X + x, y, S, y === top + ty - tur ? 0.9 : litX(x) || x === tx ? 0.7 : 0.34);
    }
    // the banner pole on the roof's ridge
    const fx = X + (w >> 1), fy = top + 2;
    for (let j = 0; j < 9; j++) sset(s, fx, fy - j, TIMB[1], 0.3);
    for (let j = 0; j < 4; j++) for (let i = 1; i <= 6 - j; i++) sset(s, fx + i, fy - 8 + j, MRED[j === 0 ? 3 : i > 3 ? 1 : 2], 0.6);
    return s;
  });
}
// a cog riding at anchor, side on: hull, fore- and aftcastles with crenels, the mast and a furled (or set) red sail,
// the Marshal's pennant; or a small fishing boat with a pale sail
function cog(len, war, sail, flipIt, sun) {
  const lw = sunLeft(sun);
  return cached(`mar:cog2:${len}:${war ? 1 : 0}:${sail ? 1 : 0}:${flipIt ? 1 : 0}:${lw ? 1 : 0}`, () => {
    const mast = war ? 15 : 9, H = mast + 9, s = sprite(len + 4, H, 2 + (len >> 1), H - 2), wl = H - 3;   // wl: the waterline row
    const HULL = R("#241a16", "#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888");
    // the hull: a deep belly, the ends rising (castles on a war cog), the bottom tucked in toward bow and stern
    for (let x = 0; x < len; x++) {
      const e = Math.min(x, len - 1 - x), rise = e === 0 ? 2 : e === 1 ? 1 : 0, tuck = e < 2 ? 2 - e : 0;
      const top = wl - 3 - rise - (war && e < 4 ? 2 : 0);
      for (let y = top; y <= wl - tuck * 0.5; y++) {
        let t = y === top ? 0.9 : y === top + 1 ? 0.55 : 0.28 - (y >= wl - 1 ? 0.12 : 0);
        if (war && e < 4 && y === top && (x & 1)) { continue; }                  // the castles' crenels
        if (war && e < 4 && y === top + 2) t = 0.2;                              // the castle's deck line
        put(s, x + 2, y, HULL, t);
      }
    }
    for (let x = 2; x < len - 2; x++) sset(s, x + 2, wl + 1, hx("#1a2c3c"), 0.2);  // the hull's dark reflection
    const mx = 2 + (len >> 1);
    for (let y = wl - 3 - mast; y < wl - 3; y++) sset(s, mx, y, HULL[1], 0.3);
    const SL = war ? MRED : SAIL, sw = war ? 4 : 3, top0 = wl - 3 - mast + 2;
    if (sail) for (let y = top0; y < top0 + (war ? 8 : 6); y++) for (let x = -sw; x <= sw; x++) {
      const belly = y === top0 ? 0 : 1;                                            // the yard, then the bellied cloth
      put(s, mx + x + (belly && Math.abs(x) === sw ? 0 : 0), y, SL, y === top0 ? 0.85 : (lw ? x < 0 : x > 0) ? 0.72 : x === 0 ? 0.6 : 0.4);
    }
    else for (let x = -sw - 1; x <= sw + 1; x++) { put(s, mx + x, top0, HULL, 0.8); put(s, mx + x, top0 + 1, SL, 0.65); put(s, mx + x, top0 + 2, SL, 0.3); }
    for (let i = 1; i < (war ? 5 : 3); i++) sset(s, mx + i, top0 - 2 + (i > 2 ? 1 : 0), MRED[war ? 2 : 3], 0.6);   // the pennant
    if (!flipIt) return s;
    const o = sprite(s.w, s.h, s.w - 1 - s.ox, s.oy);
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { o.c[j * s.w + (s.w - 1 - i)] = s.c[j * s.w + i]; o.lk[j * s.w + (s.w - 1 - i)] = s.lk[j * s.w + i]; }
    return o;
  });
}
// the customs tower on Brinewick's strand: a small square stone tower, a pyramid slate roof, the red pennant
function customsTower(sun) {
  const lw = sunLeft(sun);
  return cached(`mar:customs:${lw ? 1 : 0}`, () => {
    const w = 7, wh = 14, rh = 6, s = sprite(w + 6, wh + rh + 10, (w >> 1) + 1, wh + rh + 8), X = 1, y0 = 9;
    for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) if (Math.abs(x - (w - 1) / 2) <= (y + 1) * (w / 2) / rh) put(s, X + x, y0 + y, KROOF, (lw ? x <= (w - 1) / 2 : x >= (w - 1) / 2) ? 0.78 : 0.3);
    for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) put(s, X + x, y0 + rh + y, DSTONE, (lw ? x < 2 : x > w - 3) ? 0.82 : 0.5 - (y === wh - 1 ? 0.1 : 0));
    for (const yy of [3, 8]) sset(s, X + (w >> 1), y0 + rh + yy, WIN, 0.2);
    sset(s, X + (w >> 1), y0 + rh + wh - 2, HOLE, 0.1); sset(s, X + (w >> 1), y0 + rh + wh - 1, HOLE, 0.1);
    const fx = X + (w >> 1);
    for (let j = 1; j < 9; j++) sset(s, fx, y0 - j + 1, TIMB[1], 0.3);
    for (let j = 0; j < 3; j++) for (let i = 1; i <= 4 - j; i++) sset(s, fx + i, j + 1, MRED[j === 0 ? 3 : 2], 0.6);
    return s;
  });
}
function house(H, sun) {
  return cached(`mar:house:${H.w}:${H.d}:${H.wh}:${LOOKS.indexOf(LOOKS.find((p) => p[0] === H.roof && p[1] === H.wall))}:${H.gable ? 1 : 0}:${H.chim ? 1 : 0}:${sunLeft(sun) ? 1 : 0}`,
    () => houseSprite({ w: H.w, d: H.d, wh: H.wh, roof: H.roof, wall: H.wall, gable: H.gable, chim: H.chim, big: H.w > 9 }, sun));
}

// a point at distance a along a polyline
function wallAt(P, a) {
  for (let n = 1; n < P.length; n++) {
    const l = Math.hypot(P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1]);
    if (a <= l || n === P.length - 1) { const t = clamp(a / (l || 1)); return [P[n - 1][0] + (P[n][0] - P[n - 1][0]) * t, P[n - 1][1] + (P[n][1] - P[n - 1][1]) * t]; }
    a -= l;
  }
  return P[0];
}
// the shut gatehouse (4 px a unit; emit scales it): two square flanking towers with crenels and slits, the gate block
// between them higher than the curtain, an arch closed by two leaves of iron-banded timber, a pole with the Marshal's
// red banner over the arch. Built in the crown's stone; grim() darkens it with the wall.
function gatehouse(sun) {
  const lw = sunLeft(sun);
  return cached(`mar:gh:${lw ? 1 : 0}`, () => {
    const W0 = 28, TW = 8, TH = 27, BH = 21, top = 12, H = top + TH + 1, s = sprite(W0, H, W0 >> 1, H - 1), S = DSTONE;
    const ST = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8", "#e8dfcc");
    const foot = H - 1;
    const face = (x, y, t) => put(s, x, y, ST, t);
    // the gate block (the middle), then the towers in front of its ends
    for (let x = TW - 1; x <= W0 - TW; x++) for (let y = foot - BH; y <= foot; y++) face(x, y, 0.5 - (y >= foot - 1 ? 0.1 : 0) - ((y % 3 === 1 && (x + (y >> 1)) % 4 === 0) ? 0.1 : 0));
    for (let x = TW - 1; x <= W0 - TW; x += 2) face(x, foot - BH - 1, 0.86);
    for (let x = TW - 1; x <= W0 - TW; x++) face(x, foot - BH, 0.8);
    for (const x0 of [0, W0 - TW]) {
      for (let x = x0; x < x0 + TW; x++) for (let y = foot - TH; y <= foot; y++) {
        const edge = lw ? x === x0 : x === x0 + TW - 1, dk = lw ? x === x0 + TW - 1 : x === x0;
        face(x, y, (edge ? 0.78 : dk ? 0.28 : 0.52) - (y >= foot - 1 ? 0.1 : 0) - ((y % 3 === 1 && (x + (y >> 1)) % 4 === 0) ? 0.08 : 0));
      }
      for (let x = x0; x < x0 + TW; x += 2) face(x, foot - TH - 1, 0.88);
      for (let x = x0; x < x0 + TW; x++) face(x, foot - TH, 0.82);
      for (const yy of [8, 15]) { sset(s, x0 + (TW >> 1), foot - TH + yy, DARK, 0.1); sset(s, x0 + (TW >> 1), foot - TH + yy + 1, DARK, 0.1); }
    }
    // the arch, shut: a dark reveal, two timber leaves with iron bands and a centre seam
    const ax0 = (W0 >> 1) - 4, ax1 = (W0 >> 1) + 3, ah = 11;
    for (let x = ax0 - 1; x <= ax1 + 1; x++) for (let y = foot - ah - 1; y <= foot; y++) {
      const dx = x - (ax0 + ax1) / 2, archY = foot - ah + 3 - Math.sqrt(Math.max(0, 20 - dx * dx)) + 1;
      if (y < archY - 1) continue;
      if (x === ax0 - 1 || x === ax1 + 1 || y < archY) { face(x, y, 0.9); continue; }       // the voussoirs and jambs
      const band = (foot - y) % 4 === 1, seam = x === (W0 >> 1) - 1 || x === (W0 >> 1);
      put(s, x, y, TIMB, band ? 0.15 : seam ? 0.25 : (lw ? x < W0 >> 1 : x >= W0 >> 1) ? 0.6 : 0.42);
      if (band && (x & 1)) sset(s, x, y, IRONS, 0.5);
    }
    // the banner pole over the arch
    const fx = W0 >> 1;
    for (let j = 0; j < top; j++) sset(s, fx, foot - BH - 2 - j, TIMB[1], 0.3);
    for (let j = 0; j < 4; j++) for (let i = 1; i <= 6 - j; i++) sset(s, fx + i, foot - BH - 1 - top + j, MRED[j === 0 ? 3 : i > 3 ? 1 : 2], 0.6);
    return s;
  });
}
const IRONS = hx("#9a9aa6");

// ---------------------------------------------------------------- the sprite pass
const RUNS = new Map();
function marshalSprites(Q, W) {
  if (Q.px < 1) return;
  const sun = Q.sun, items = [], keyPx = `${Q.px}:${sunLeft(sun) ? 1 : 0}`;
  const near = (x0, y0, x1, y1) => !(x1 < Q.x0 - 2 || x0 > Q.x1 + 2 || y1 < Q.y0 - 2 || y0 > Q.y1 + 2);
  const add = (x, y, s, foot = 0.8, id = "x", extra = {}) => { if (s) items.push({ x, y, s, foot, id: "marshal:" + id, ...extra }); };
  const native = (list, id, k) => { for (const it of list) items.push({ ...it, s: grim(it.s, k), id: "marshal:" + id }); };
  // ---- the Marshal's Wall
  const line = W.marshal && W.marshal.line;
  const B = W.marshal && W.marshal.box;
  if (line && line.length > 1 && near(B[0], B[1], B[2], B[3])) {
    let r = RUNS.get("wall:" + keyPx);
    if (!r) {
      // the finished masonry (crown-masonry.js): the curtain, its drums, the gatehouse, the sea towers, the beach apron
      const g = W.marshal.gate, main = W.marshal.main, k4 = Q.px / 4, lw = sunLeft(sun);
      // ONE curtain from sea tower to sea tower (crown-masonry.js): the main wall, then the lower beach apron on from the
      // joint drum (o.hAt), its drums drawn INTO it (the owner: the towers' "Base ... not connected"; each drum's axis on
      // the line, its foot on its own ground, the wall running into it). The gatehouse's own width (8.5 units) is the
      // curtain's gap less a unit a side (the wall runs on behind its flanking towers: owner, "still just some connecting
      // issues"), and it stands whole in front; no drum within a gatehouse's width of it.
      const GH = 3.3, gaps = g != null ? [[g - GH, g + GH]] : [], keep = g != null ? [[g - 8.4, g + 8.4]] : [];
      const totM = drumsAlong(main, 0).slice(-1)[0] ?? 0, totL = drumsAlong(line, 0).slice(-1)[0] ?? 0;
      const tA = drumsAlong(main, 13, keep).filter((a) => a > 3 && a < totM - 3);
      const MR = 8.5;                                                  // drum radius, art px at 4 px (2.1 units: the walk wall is 2.2 thick)
      const drums = tA.map((a, i) => ({ a, r: MR, h: 20, top: "flat", door: i % 3 === 1, seed: i }));
      if (W.marshal.apron) drums.push({ a: totM, r: MR, h: 20, top: "flat", seed: 41 });     // the joint with the apron
      // a sea tower at each end, standing in the water past the strand: wet stone and foam at its foot, a brazier lit
      // on its fighting top, the Marshal's banner
      drums.push({ a: 0, r: 9, h: 22, top: "flat", wet: true, brazier: true, banner: MRED[2], seed: 51 });
      drums.push({ a: totL, r: 9, h: 15, top: "flat", wet: true, brazier: true, banner: MRED[2], seed: 52 });
      const front = [];
      if (g != null) { const [gx, gy0] = alongAt(main, g), gy = Math.max(gy0, alongAt(main, g - GH)[1], alongAt(main, g + GH)[1]); front.push({ x: gx, y: gy + 2.2 / 2 + 0.2, s: gateHouse(k4, lw, { banner: MRED[2] }), foot: 1.4, native: true, onRoad: true, id: "marshal:gatehouse" }); }
      r = curtain(W, line, { px: Q.px, sun, key: "marshal:curtain", id: "marshal:wall", h: 12, thick: 2.2, walkway: true, gaps, butEvery: 0, panel: 6.5, slitEvery: 4.3,
        hAt: (a) => a > totM ? 9 : 12, slitTo: totM - 1, drums, front });
      r = r.concat(front);
      RUNS.set("wall:" + keyPx, r);
    }
    native(r, "wall", 0.22);
    // the beacon on the bank behind the north sea tower
    const [sx, sy] = line[1], [nx, ny] = line[2], l = Math.hypot(nx - sx, ny - sy) || 1;
    add(sx + (nx - sx) / l * 1.2 + 1.6, sy + (ny - sy) / l * 1.2 + 0.4, prop("beacon", "crown", { sun }), 0.9, "beacon");
    for (const it of camp("crown", { W, px: Q.px, sun, x: CAMP.x, y: CAMP.y, r: 5, n: 6, seed: 7, id: "marshal:camp" })) items.push(it);
    add(CAMP.x + 2.2, CAMP.y - 2.6, flagged(prop("pole", "crown", { sun }), 1, 0, 2), 0.4, "standard");
  }
  // ---- Brinewick
  if (near(744, 998, 786, 1028)) {
    const P = brinePlan(W);
    for (const H of P.houses) add(H.x, H.y, house(H, sun), (H.w + 2) / 8, H.k >= 50 ? "hall" : "house");
    add(774.6, 1012.4, customsTower(sun), 0.9, "customs");
    // the pier's boats, the beached boats, the net racks
    add(781.6, 1006.4, cog(14, false, true, false, sun), 0.6, "boat", { shadow: 0.4 });
    add(778.6, 1003.6, cog(10, false, false, true, sun), 0.6, "boat", { shadow: 0.4 });
    add(760.6, 1002.8, prop("boat", "crown", { sun, beached: true, seed: 3, dir: [1, 0] }), 0.8, "boat");
    add(756.6, 1001.8, prop("boat", "crown", { sun, beached: true, seed: 4, dir: [-1, 0] }), 0.8, "boat");
    for (const [x, y] of [[752.4, 1003.2], [773.4, 1007.6]]) if (!WM.onWay(W, x, y, 1.0)) add(x, y, prop("netrack", "crown", { sun, seed: 2 }), 0.8, "netrack");
  }
  // ---- Kestrel Head
  if (near(ISLE_BOX[0] - 6, ISLE_BOX[1], ISLE_BOX[2] + 8, ISLE_BOX[3] + 4)) {
    let r = RUNS.get("ring:" + keyPx);
    if (!r) {
      // (2026-12-14, the owner: "do the walls and towers around the towns too") the sea-keep's ring and the curtain out
      // to the west in the great walls' masonry, their towers built INTO them (crown-masonry.js o.drums), the sea gate
      // standing whole in its gap
      const ringL = [...RING, RING[0]], accR = [0];
      for (let n = 1; n < ringL.length; n++) accR.push(accR[n - 1] + Math.hypot(ringL[n][0] - ringL[n - 1][0], ringL[n][1] - ringL[n - 1][1]));
      let ga = 0, gd = 1e9;
      for (let a = 0; a < accR.at(-1); a += 0.1) { const [x, y] = alongAt(ringL, a), d = Math.hypot(x - SEAGATE[0], y - SEAGATE[1]); if (d < gd) { gd = d; ga = a; } }
      const accN = [0]; for (let n = 1; n < NCURT.length; n++) accN.push(accN[n - 1] + Math.hypot(NCURT[n][0] - NCURT[n - 1][0], NCURT[n][1] - NCURT[n - 1][1]));
      const D = (a, h, seed) => ({ a, r: 6, h, top: "flat", seed });
      const gs = { x: SEAGATE[0], y: SEAGATE[1] + 0.1, s: scaled(gate("crown", { w: 13, h: 10, sun }), Q.px / 4) };
      r = [
        ...curtain(W, ringL, { px: Q.px, sun, key: "marshal:ring", id: "marshal:ring", flights: 0, h: 9, thick: 1.0, gaps: [[ga - 1.5, ga + 1.5]], butEvery: 0, slitEvery: 3.6, seed: 61,
          // (the ring closes at its first vertex: that drum is given at both ends of the run, so both ends run into it)
          drums: [0, 2, 4, RING.length].filter((i) => Math.abs(accR[i] - ga) > 4).map((i) => D(accR[i], 18, 60 + (i % RING.length))), front: [gs] }),
        ...curtain(W, NCURT, { px: Q.px, sun, key: "marshal:ncurt", id: "marshal:ncurt", flights: 0, h: 8, thick: 1.0, butEvery: 0, slitEvery: 3.6, seed: 63,
          drums: [2, 4, 6].map((i) => D(accN[i], i === 2 ? 17 : 16, 70 + i)) }),
      ];
      RUNS.set("ring:" + keyPx, r);
    }
    native(r, "kestrel-wall", 0.44);
    // the sea gate (cross-screen, on the ring's south side)
    add(SEAGATE[0], SEAGATE[1] + 0.1, grim(gate("crown", { w: 13, h: 10, sun }), 0.44), 1, "seagate", { onRoad: true });
    add(838.4, 960.6, seaKeep(sun), 2.4, "keep");
    add(841.6, 957.6, flagged(grim(tower("crown", { r: 4, h: 30, top: "cone", sun }), 0.44), 5, 0, 5), 1, "donjon");
    // (the three towers on the west curtain are its drums now)
    // a few roofs in the yard: a hall and three houses
    for (const [x, y, k, big] of [[820.6, 958.2, 3, true], [818.2, 962.4, 5, false], [822.4, 962.8, 7, false], [826.6, 956.6, 9, false]]) {
      const pair = LOOKS[k % LOOKS.length], H = { w: big ? 12 : 7 + (k % 2), d: big ? 6 : 5, wh: big ? 5 : 4, roof: pair[0], wall: pair[1], gable: !big, chim: true };
      if (hidesStop(W, x, y, 16, H.w + 2)) continue;
      add(x, y, grim(house(H, sun), 0.18), (H.w + 2) / 8, "yard");
    }
    // war cogs at anchor, one moored by the jetty
    add(805.4, 958.4, cog(20, true, true, false, sun), 0.8, "cog", { shadow: 0.35 });
    add(853.2, 963.6, cog(18, true, true, true, sun), 0.8, "cog", { shadow: 0.35 });
    add(817.4, 973.6, cog(20, true, false, true, sun), 0.8, "cog", { shadow: 0.35 });
  }
  emit(Q, items);
}

// ---------------------------------------------------------------- the ground layer (before the stops' clearings)
function marshalGround(S, W) {
  const { px, gw, gh } = S, L2 = S.sun.L[2];
  const xL = S.xs(0), xR = S.xs(gw - 1), yT = S.ys(0) - 30, yB = S.ys(gh - 1) + 4;
  const P = W.marshal && (xR > 744 && xL < 786 && yB > 998 && yT < 1028) ? brinePlan(W) : null;
  const doIsle = xR > ISLE_BOX[0] && xL < ISLE_BOX[2] && yB > ISLE_BOX[1] && yT < ISLE_BOX[3];
  const line = W.marshal && W.marshal.line, doWall = line && W.marshal.box && xR > W.marshal.box[0] - 4 && xL < W.marshal.box[2] + 4 && yB > W.marshal.box[1] && yT < W.marshal.box[3] + 4;
  const doBrine = !!P;
  if (!doIsle && !doWall && !doBrine) return;
  const set = (k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
  const cur = (k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
  const REG = WM.REGIONS[WM.RID.crown] || WM.REGIONS[0], FL = REG.fields, HEDGE = REG.hedge;
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j), ay = S.AY + j - 1;
    if (y < 948 || y > 1110) continue;
    for (let i = 0; i < gw; i++) {
      const x = S.xs(i), ax = S.AX + i - 1, k = j * gw + i;
      const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
      // ---- Kestrel Head: the rock, the ward's flags, the landing stair
      if (doIsle && x > ISLE_BOX[0] && x < ISLE_BOX[2] && y > ISLE_BOX[1] && y < ISLE_BOX[3]) {
        const dl = segD(LANDING, x, y);
        if (dl < 0.7) { set(k, ((ay >> 0) & 1) ? PAVE[1 + (dl > 0.5 ? 0 : 1)] : PAVE[2 + (li > 0 ? 1 : 0)]); S.noTree[k] = 1; continue; }
        if (S.kind[k] !== 0 || (S.way[k] < 1.2 && !(W.paved && W.paved.some((f) => f(x, y))))) continue;
        if (inPoly(RING, x, y)) {     // the ward: flagstones, worn
          const f = ((ax >> 2) + (ay >> 1)) & 1;
          set(k, PAVE[clamp(1 + li + f + (h2(ax >> 2, ay >> 1, 917) < 0.2 ? -1 : 0), 0, 4)]); S.noTree[k] = 1; continue;
        }
        if (Math.hypot(x - KEST.x, y - KEST.y) < 4.2) continue;     // the landing's own ground (the stop's clearing)
        const n = vn(x * 0.7, y * 0.7, 931) + (vn(x * 2.1, y * 2.1, 933) - 0.5) * 0.4, sh = S.shore[k];
        let c;
        if (n > 0.62 && sh > 1.2) c = TURF[clamp(1 + li + (bay(ax, ay) > 0.5 ? 1 : 0), 0, 3)];
        else c = ROCK[clamp(2 + li + (n < 0.3 ? -1 : 0) + ((((ay + (ax >> 2)) % 5) === 0) ? -1 : 0), 0, 5)];
        set(k, mix(cur(k), c, sh < 0.6 ? 0.5 : 0.9)); S.noTree[k] = 1; continue;
      }
      if (S.kind[k] !== 0) {
        // the apron's foot on the bay's beach: wet, weeded stone and a fringe of foam
        if (doWall && W.marshal.apron) {
          const da = segD(W.marshal.apron, x, y);
          if (da < 1.5) { set(k, da < 1.15 ? ROCK[clamp(1 + (li > 0 ? 1 : 0) + ((((ax >> 1) + ay) & 3) === 0 ? -1 : 0), 0, 5)] : mix(cur(k), hx("#e8f0ee"), 0.45)); continue; }
        }
        // Brinewick's stone pier on the water
        if (doBrine) {
          const d = segD(PIER, x, y);
          if (d < 0.85) { const edge = d > 0.6; set(k, edge ? PAVE[li > 0 ? 3 : 0] : PAVE[((ay >> 1) & 1) ? 2 : 3]); continue; }
          if (d < 1.25 && (S.sun.L[0] <= 0 ? x > PIER[0][0] - 0.5 : x < PIER[1][0] + 0.5)) { set(k, mix(cur(k), INK, 0.35)); continue; }
        }
        continue;
      }
      // ---- the Marshal's Wall: a scarp of dark rock on its outer (west) side, a worn path along its inner side
      if (doWall) {
        const d = segD(line, x, y);
        if (d < 3.2) {
          // which side: west of the wall = the cliff
          let best = 1e9, sgn = 0;
          for (let n = 1; n < line.length; n++) {
            const ax0 = line[n - 1][0], ay0 = line[n - 1][1], bx = line[n][0], by = line[n][1], dd = dSeg(x, y, ax0, ay0, bx, by);
            if (dd < best) { best = dd; const cr = (bx - ax0) * (y - ay0) - (by - ay0) * (x - ax0); sgn = cr > 0 ? 1 : -1; }
          }
          // the line runs north-east to south-west; the left of travel (cr < 0) is the west / north-west side
          if (sgn < 0 && W.heightAt(x, y) > 3.5 && d > 0.5 && d < 2.6 + (vn(x * 0.8, y * 0.8, 941) - 0.5) * 1.2 && S.way[k] > 1) {
            const t = clamp(2 + li + (d > 1.7 ? -1 : 0) + ((((ay + (ax >> 1)) % 4) === 0) ? -1 : 0), 0, 5);
            set(k, d > 2.1 && bay(ax, ay) > 0.5 ? mix(cur(k), ROCK[t], 0.5) : ROCK[t]); S.noTree[k] = 1; continue;
          }
          if (sgn > 0 && d > 0.7 && d < 1.5 && S.way[k] > 1) { set(k, mix(cur(k), PAVE[1 + (li > 0 ? 1 : 0)], 0.55)); S.noTree[k] = 1; continue; }
        }
        if (Math.hypot(x - CAMP.x, y - CAMP.y) < 6.5) {
          const f = Math.hypot((x - CAMP.x) / 6.5, (y - CAMP.y) / 5.2) + (vn(x * 0.6, y * 0.6, 951) - 0.5) * 0.4;
          if (f < 1) { set(k, mix(cur(k), PAVE[1 + li], f < 0.7 ? 0.6 : 0.35)); continue; }
        }
      }
      // ---- Brinewick: the quay front, the crofts
      if (doBrine) {
        const dq = segD(QFRONT, x, y);
        if (dq < 1.1 && S.way[k] > 0.8) { set(k, dq > 0.85 ? PAVE[li > 0 ? 3 : 1] : PAVE[((ax >> 1) + (ay >> 1)) & 1 ? 2 : 3]); S.noTree[k] = 1; continue; }
        if (S.way[k] < 1.0 || S.road[k] < 1.0) continue;
        for (const C of P.crofts) {
          const dx = x - C.o[0], dy = y - C.o[1], a = dx * C.u[0] + dy * C.u[1], v = dx * C.n[0] + dy * C.n[1];
          if (a < C.a0 || a > C.a1 || v < C.v0 || v > C.v1) continue;
          const edge = a - C.a0 < 0.3 || C.a1 - a < 0.3 || C.v1 - v < 0.35;
          let c;
          if (edge) c = HEDGE[clamp(1 + li, 0, 2)];
          else if (C.kind === 0) c = FL[1][clamp(2 + li + ((Math.floor(v * 2) & 1) ? 0 : -1), 0, 4)];               // kale rows
          else if (C.kind === 1) c = FL[0][clamp(2 + li + ((Math.floor(a * 2.4) & 1) ? 0 : -1), 0, 4)];             // barley strips
          else c = FL[3] ? FL[3][clamp(2 + li, 0, 4)] : FL[1][2];                                                 // a green
          set(k, c); S.noTree[k] = 1; break;
        }
      }
    }
  }
}

export default {
  id: "crown-marshal", region: "crown",
  build,
  layers: [{ name: "ground", before: "sites", fn: marshalGround }],
  sprites: marshalSprites,
};
