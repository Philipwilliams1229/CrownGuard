// ============ THE WORLD MAP: Wightwood, the Hollowfen's level-8 seat (place artist hww, 2026-12-14) ============
// A half-drowned keep-town in the dead wood. The town stood on a low holm at the east end of the Wight Pool (the
// layout's lake, 970,1306 rx10 ry6: the kit paints it) and the water came up over it: a flood of black water (this
// file's own, inside its claim) runs on from the pool round the holm and out among the grey dead trees. On the holm:
// a broken square keep with one taller ruined tower, a curtain that follows the holm's ragged shore (breached, its
// south-east end gone under the water), dark tall houses (one still lived in, its window lit), and in the drowned
// quarter and the flood beyond it roofs and gables standing out of the water. A timber causeway comes off the march
// east of the stop, over the flood to the gate. The stop (950,1290) stays clear: the keep stands across the pool from it.
// Look after concept/worldmap/style-hollow-wightwood.js (its recipes, never its positions); the stone darker and dirtier
// than the kit's hollow stone. LOW, WET, DROWNED: nothing like the Throne of Dust.
//
// Seam safety: every field is a function of WORLD x, y (fbm / vn / h2 on world coordinates); the items are planned once
// in build (world units) and filtered by the ways once ways exist (W._hww), so every window emits the same list.
import * as WM from "../world.js";
import { R, hx, mix, tint, clamp, h2, vn, fbm, rng, bay, INK, LIFT } from "../kit/core.js";
import { sprite, sset, cached, sunLeft } from "../kit/stamp.js";

const ID = "hollow-wightwood", OWN = "place:" + ID;

// ---------------------------------------------------------------- the ground plan (world units)
const POOL = { x: 970, y: 1306, rx: 10, ry: 6 };                // the layout's Wight Pool (read only)
const ISLE = { x: 985.5, y: 1309.2, rx: 10.2, ry: 5.4 };        // the holm
const FLOOD = { x: 987.5, y: 1311.5, rx: 19, ry: 10.5 };        // the flood round it
// drowned hollows out in the dead wood (the flood's fingers)
const SAT = [{ x: 1003, y: 1320, rx: 6, ry: 3.2 }, { x: 974, y: 1319.5, rx: 5.5, ry: 3 }, { x: 997, y: 1324, rx: 4.5, ry: 2.4 },
  { x: 1006.5, y: 1311, rx: 3.6, ry: 2.6 }, { x: 986, y: 1300, rx: 9, ry: 5.4 }];
// the causeway off the march to the gate, then the street running down into the drowned quarter
const CAUSE = [[982.9, 1287.4], [983.4, 1291], [984.1, 1295], [984.9, 1299], [985.5, 1302.4], [985.8, 1305.2]];
const STREET = [[985.8, 1305.2], [985.9, 1307.2], [988.4, 1309.4], [991.4, 1311.4]];
const BOX = [964, 1286, 1012, 1329];                            // everything this file paints or stands up

// ---------------------------------------------------------------- palettes (darker and dirtier than the kit's hollow)
const STONE = R("#1d1a18", "#292521", "#36302a", "#443d34", "#544b3f", "#665c4b", "#7a6f5b");
const MOSS = R("#1c2618", "#27341e", "#334325", "#40532c", "#4e6234");
const SLATE = R("#1e2024", "#292b31", "#35383e", "#43464c", "#57595c");
const TIMB = R("#15120e", "#1f1a14", "#2a231b", "#362d22", "#43392b");
const THATCH = R("#241d14", "#32281a", "#433520", "#544428", "#665330");
const BONE = R("#3c3832", "#56514a", "#726c64", "#8f897e", "#aca598", "#c6bfb0");
const BARK = R("#1a1714", "#28231d", "#352e25");
const BEARD = [hx("#94a08a"), hx("#6e7a66")];
const PEAT = R("#1b1612", "#251e17", "#30271d", "#3b3124");
const MUD = R("#2a241d", "#352d24", "#41382c", "#4e4434", "#5c513e");
const GWIN = hx("#6cc488"), WIN = hx("#e8a848"), HOLE = hx("#110e10"), RAG = hx("#1c1820");

// ---------------------------------------------------------------- fields
const nrm = (e, x, y) => Math.hypot((x - e.x) / e.rx, (y - e.y) / e.ry);
// the holm: < 1 inside (ragged)
const isleR = (x, y) => nrm(ISLE, x, y) + (fbm(x / 3.2, y / 3.2, 7101, 3) - 0.5) * 0.34 + (vn(x / 1.2, y / 1.2, 7102) - 0.5) * 0.09;
// the holm's drowned south-east quarter
const drownS = (x, y) => (x - ISLE.x) * 0.62 + (y - ISLE.y) * 0.8 + (vn(x / 2.2, y / 2.2, 7103) - 0.5) * 2.4 - 2.3;
const marchD = (W, x, y) => { const q = W.roadIx.near(x, y, 8); return q ? q.d : 99; };
// the flood: < 1 inside; kept 5 units off the march
function floodR(W, x, y) {
  let r = nrm(FLOOD, x, y) + (fbm(x / 6, y / 6, 7111, 3) - 0.5) * 0.34 + (vn(x / 1.8, y / 1.8, 7112) - 0.5) * 0.1;
  for (const e of SAT) r = Math.min(r, nrm(e, x, y) + (fbm(x / 2.6, y / 2.6, 7113, 2) - 0.5) * 0.5);
  const md = marchD(W, x, y); if (md < 4.6) r = Math.max(r, 1 + (4.6 - md) * 0.12);
  return r;
}
const inBox = (x, y) => x >= BOX[0] && x <= BOX[2] && y >= BOX[1] && y <= BOX[3];
// what is here: 0 outside, 1 the holm's dry ground, 2 my water (the flood or the drowned quarter); depth in units
function cellAt(W, x, y) {
  if (!inBox(x, y)) return { t: 0, d: 0 };
  const ri = isleR(x, y);
  if (ri < 1) {
    const dr = drownS(x, y);
    if (dr < 0) return { t: 1, d: 0 };
    return { t: 2, d: Math.min(0.5 + dr * 0.35, (1 - ri) * 4 + 0.6), sunk: true };
  }
  const rf = floodR(W, x, y);
  // beside the holm's drowned quarter the flood runs on over it at one depth (no shore line between the two)
  if (rf < 1) return { t: 2, d: Math.min((1 - rf) * 7, drownS(x, y) > -0.6 ? Math.max(0.7, (ri - 1) * 5 + 0.15) : (ri - 1) * 5 + 0.15) };
  return { t: 0, d: 0, rf, ri };
}
const isWater = (W, x, y) => cellAt(W, x, y).t === 2 || W.waterAt(x, y) === "lake";

// ---------------------------------------------------------------- build: claims, ways, the plan
function build(W, M) {
  // the claim: the flood's ring grown 3 units, held off the march (it may lie over the pool: the kit paints the pool)
  const pts = [];
  for (let n = 0; n < 28; n++) {
    const a = (n / 28) * Math.PI * 2; let rx = FLOOD.rx + 3.5, ry = FLOOD.ry + 4.5;
    let x = FLOOD.x + Math.cos(a) * rx, y = FLOOD.y + Math.sin(a) * ry;
    for (let k = 0; k < 12 && marchD(W, x, y) < 3.2; k++) { x += (FLOOD.x - x) * 0.08; y += (FLOOD.y - y) * 0.08; }
    pts.push([+x.toFixed(2), +y.toFixed(2)]);
  }
  M.claim(W, { pts, noTrees: true }, OWN);
  M.claim(W, { rect: [981, 1289, 988, 1300], noTrees: true }, OWN);
  M.addWay(W, { pts: CAUSE, kind: "track", hw: 0.45, owner: OWN });
  M.addWay(W, { pts: STREET, kind: "street", hw: 0.5, owner: OWN });
  W._hwwClaim = pts;
}

// the curtain: the holm's shore inset, from the north-east round by the north, west and south to the drowned quarter
function wallPts() {
  const out = [];
  for (let n = 0; n <= 10; n++) {
    const a = -0.2 - (n / 10) * 4.6;                              // from the ENE back round by N, W and S to the SE
    const ca = Math.cos(a), sa = Math.sin(a);
    let lo = 0, hi = 2.2;                                         // ray march to the holm's edge
    for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; isleR(ISLE.x + ca * ISLE.rx * m, ISLE.y + sa * ISLE.ry * m) < 1 ? (lo = m) : (hi = m); }
    const m = lo * 0.9;
    out.push([ISLE.x + ca * ISLE.rx * m, ISLE.y + sa * ISLE.ry * m]);
  }
  // straight runs between the points, so it reads as built masonry following the shore, never an arc
  return out;
}

const WALL = wallPts();
function plan(W) {
  if (W._hww && W._hww.ways === W.ways.length) return W._hww;
  const items = [];   // { x, y, kind, ...opts, foot }
  const add = (o) => items.push(o);
  // the keep and its tower
  add({ kind: "tower", x: 978.6, y: 1308.0, foot: 1.2 });
  add({ kind: "keep", x: 981.9, y: 1309.8, foot: 2.4 });
  // houses on the holm, along the street (one lit)
  add({ kind: "house", x: 988.7, y: 1305.6, seed: 3, st: "lit", gable: true, foot: 0.9 });
  add({ kind: "house", x: 991.4, y: 1307.0, seed: 5, st: "dark", foot: 0.9 });
  add({ kind: "house", x: 993.9, y: 1308.3, seed: 8, st: "cave", gable: true, foot: 0.9 });
  add({ kind: "house", x: 985.9, y: 1310.9, seed: 11, st: "shell", foot: 0.9 });
  add({ kind: "house", x: 990.6, y: 1304.6, seed: 13, st: "dark", foot: 0.9 });
  // the drowned quarter (inside the wall) and the flood beyond: sunk to the eaves, to the roof, to the ridge
  add({ kind: "house", x: 988.6, y: 1312.4, seed: 17, st: "dark", gable: true, sink: 4, foot: 0.8 });
  add({ kind: "house", x: 993.2, y: 1311.6, seed: 19, st: "cave", gable: true, sink: 5, foot: 0.8 });
  add({ kind: "house", x: 997.4, y: 1310.2, seed: 23, st: "dark", gable: true, sink: 6, foot: 0.7 });
  add({ kind: "house", x: 995.8, y: 1315.2, seed: 29, st: "cave", gable: true, sink: 6, foot: 0.7 });
  add({ kind: "house", x: 991.0, y: 1316.6, seed: 31, st: "dark", gable: true, sink: 7, foot: 0.7 });
  add({ kind: "house", x: 1000.4, y: 1313.4, seed: 37, st: "shell", sink: 3, foot: 0.7 });
  add({ kind: "house", x: 977.6, y: 1314.6, seed: 41, st: "dark", gable: true, sink: 6, foot: 0.7 });
  add({ kind: "stub", x: 996.6, y: 1306.8, seed: 2, sink: 1, foot: 0.6 });
  add({ kind: "stub", x: 995.4, y: 1313.0, seed: 4, sink: 2, foot: 0.6 });
  add({ kind: "stub", x: 983.4, y: 1315.0, seed: 6, sink: 1, foot: 0.6 });
  // punts: one at the drowned street's end (by the lit house's folk), one moored by the causeway
  add({ kind: "punt", x: 993.4, y: 1310.0, seed: 1, foot: 0.6 });
  add({ kind: "punt", x: 982.6, y: 1300.2, seed: 2, foot: 0.6 });
  // the dead wood standing in the water and on the flood's rim: grey trees, some hung with old man's beard
  const taken = items.map((o) => [o.x, o.y, o.kind === "keep" ? 4 : o.kind === "tower" ? 2.2 : 1.8]);
  for (const c of WM.scatterAt(2.1, 711, BOX[0] + 1, BOX[1] + 4, BOX[2] - 1, BOX[3] - 1, 1)) {
    const x = c.x, y = c.y, here = cellAt(W, x, y);
    if (c.r > 0.44) continue;
    if (WALL.some(([a, b]) => Math.hypot(a - x, b - y) < 2.4)) continue;   // not crowding the curtain
    if (here.t === 1) continue;                                   // nothing grows on the holm's dry ground
    if (here.t === 0 && !(here.rf < 1.14)) continue;             // only the flood's rim, not the whole claim
    if (here.t === 2 && isleR(x, y) < 1.15) continue;            // not under the wall
    if (W.waterAt(x, y) === "lake" && h2(c.i, c.j, 712) > 0.25) continue;   // a few in the pool
    if (marchD(W, x, y) < 3) continue;
    if (taken.some(([a, b, r]) => Math.hypot(a - x, (b - y) * 1.3) < r)) continue;
    items.push({ kind: "dead", x, y, seed: c.i * 7 + c.j * 13, big: (here.t === 2 ? 0.95 : 0.8) + 0.5 * h2(c.i, c.j, 713), beard: h2(c.i, c.j, 714) > 0.55,
      sink: here.t === 2 ? 1 + (h2(c.i, c.j, 715) > 0.5 ? 1 : 0) : 0, foot: 0.45 });
  }
  // a fallen bole or two lying in the flood
  items.push({ kind: "bole", x: 1001.5, y: 1317.2, seed: 1, foot: 0.6 }, { kind: "bole", x: 978.6, y: 1318.8, seed: 2, foot: 0.6 });
  // drop anything on a way (ways are final once the first window asks) or over a marker
  const ok = items.filter((o) => {
    if (W.wayIx && WM.onWay(W, o.x, o.y, (o.foot || 0.8) + (o.kind === "dead" ? 0.9 : 0.15))) return false;
    const hP = o.kind === "keep" ? 40 : o.kind === "tower" ? 56 : 12;
    if (W.kit?.sites?.hidesStop && W.kit.sites.hidesStop(W, o.x, o.y, hP, 24)) return false;
    return true;
  });
  W._hww = { items: ok, ways: W.ways.length, ripples: ok.filter((o) => o.sink || o.kind === "punt" || o.kind === "bole") };
  return W._hww;
}

// ---------------------------------------------------------------- the ground layer (before the roads)
function rampOf(W) {
  const wr = W.kit?.water?.waterRamp;
  return wr ? wr(WM.RID.hollow, "lake5") : R("#8e9a84", "#5a6a5a", "#263a31", "#1f312a", "#182822");
}
function waterCol(W, S, x, y, d, ax, ay, L5) {
  const eps = Math.max(0.3, 1.05 / S.px);
  if (d < eps) {
    const st = 1 / S.px, landNW = !isWater(W, x, y - st) || !isWater(W, x - st, y);
    return landNW ? tint(L5[4], 0.35, INK) : L5[0];
  }
  if (d < eps * 2.1) return L5[1];
  const v = d + (vn(x / 4, y / 4, 7121) - 0.5) * 0.6;
  const b = 2 + (v > 2.2 + (bay(ax, ay) - 0.5) * 0.4 ? 1 : 0) + (v > 4.2 ? 1 : 0);
  return L5[Math.min(4, b)];
}
function groundLayer(S, W) {
  if (S.px < 1) return;
  const P = plan(W), L5 = rampOf(W), { gw, gh, px } = S;
  const i0 = clamp(Math.floor((BOX[0] - S.x0) * px), 0, gw - 1), i1 = clamp(Math.ceil((BOX[2] - S.x0) * px) + 2, 0, gw - 1);
  const j0 = clamp(Math.floor((BOX[1] - S.y0) * px) + S.north, 0, gh - 1), j1 = clamp(Math.ceil((BOX[3] - S.y0) * px) + S.north + 2, 0, gh - 1);
  const put = (k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
  const get = (k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
  const fine = px >= 3;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * gw + i, x = S.xs(i), y = S.ys(j);
    if (!inBox(x, y) || S.road[k] < 2.2) continue;
    const ax = S.AX + i - 1, ay = S.AY + j - 1, kd = S.kind[k];
    if (kd === WM.WK.SEA || kd === WM.WK.RIVER) continue;
    const c = cellAt(W, x, y);
    if (kd === WM.WK.LAKE) {
      // the pool's rim where my flood meets it: no edge line between the two waters
      if (c.t === 2 && S.depth[k] < 1.6) put(k, waterCol(W, S, x, y, Math.max(S.depth[k], c.d, 1.2), ax, ay, L5));
      continue;
    }
    if (c.t === 2) {
      let col = waterCol(W, S, x, y, c.d, ax, ay, L5);
      // the drowned quarter: the streets and house-footings show under the shallow water
      if (c.sunk && fine && c.d > 0.4) {
        const u = (x - ISLE.x) * 0.8 + (y - ISLE.y) * 0.6, v = (y - ISLE.y) * 0.8 - (x - ISLE.x) * 0.6;
        const gu = ((u / 2.6) % 1 + 1) % 1, gv = ((v / 2.1) % 1 + 1) % 1;
        if ((gu < 0.13 || gv < 0.15) && h2(Math.floor(u / 2.6), Math.floor(v / 2.1), 7131) > 0.3) col = mix(col, STONE[3], 0.32);
      }
      // snags: a broken stake or a drowned root now and then
      if (fine && c.d > 0.8 && h2(Math.floor(x * 1.4), Math.floor(y * 1.4), 7132) > 0.965) col = mix(BARK[1], col, 0.2);
      // a slow drift line on the black water (pale, sparse)
      if (fine && c.d > 1.4 && ((ay + Math.floor(ax / 7)) % 5 === 0) && vn(x / 1.5, y / 0.6, 7133) > 0.72) col = mix(col, L5[1], 0.35);
      put(k, col); continue;
    }
    if (c.t === 1) {
      // the holm: trodden peat and mud, rubble, rank grass and moss in the lee of the walls
      const n = vn(x / 1.6, y / 1.6, 7141), g = fbm(x / 3, y / 3, 7142, 2), rr = isleR(x, y);
      let col = n > 0.62 ? MOSS[1 + (bay(ax, ay) < (n - 0.62) * 3 ? 1 : 0)] : g > 0.55 ? MUD[2] : PEAT[2 + (bay(ax, ay) < g ? 1 : 0)];
      if (fine && h2(Math.floor(x * 2), Math.floor(y * 2), 7143) > 0.9) col = STONE[3 + (h2(Math.floor(x * 2), Math.floor(y * 2), 7144) > 0.5 ? 1 : 0)];
      if (rr > 0.86) col = mix(col, MUD[3], 0.4);                         // the wet strand under the wall
      put(k, col); continue;
    }
    // the rim round the flood: wet mud and sedge going into the fen
    if (c.rf !== undefined && c.rf < 1.25 && M_claimed(W, x, y)) {
      const t = (c.rf - 1) / 0.25;
      if (bay(ax, ay) > t * 0.95) put(k, mix(get(k), c.rf < 1.07 ? MUD[1] : MUD[2], c.rf < 1.07 ? 0.75 : 0.45));
    }
  }
  // the lap of the water round everything standing in it (a pale broken line at its foot)
  if (fine) for (const o of P.ripples) {
    const sp = SPR_W[o.kind] || 6, hw = (sp / 2 + 1) / 4;
    for (let dy = -0.1; dy <= 0.45; dy += 1 / px) for (let dx = -hw; dx <= hw; dx += 1 / px) {
      const x = o.x + dx, y = o.y + dy;
      const i = Math.floor((x - S.x0) * px + 1), j = Math.floor((y - S.y0) * px + 1 + S.north);
      if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
      const k = j * gw + i; if (!(isWater(W, x, y))) continue;
      const edge = Math.abs(dx) > hw - 1.2 / px, row = dy > 0.2;
      if (row && h2(Math.floor(x * px), 3, 7151) < 0.5) continue;
      put(k, mix(get(k), L5[0], edge || row ? 0.45 : 0.7));
    }
  }
}
const SPR_W = { house: 9, stub: 5, punt: 8, bole: 14, dead: 3 };
function M_claimed(W, x, y) {
  const P = W._hwwClaim; if (!P) return false;
  let inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) inside = !inside;
  return inside;
}

// ---------------------------------------------------------------- the boardwalk (after the roads)
const CUM = (() => { const c = [0]; for (let n = 1; n < CAUSE.length; n++) c.push(c[n - 1] + Math.hypot(CAUSE[n][0] - CAUSE[n - 1][0], CAUSE[n][1] - CAUSE[n - 1][1])); return c; })();
function nearCause(x, y) {
  let best = { d: 99, a: 0, side: 0 };
  for (let n = 1; n < CAUSE.length; n++) {
    const [ax, ay] = CAUSE[n - 1], [bx, by] = CAUSE[n], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L)), px_ = ax + dx * t, py_ = ay + dy * t, d = Math.hypot(x - px_, y - py_);
    if (d < best.d) best = { d, a: CUM[n - 1] + t * L, side: (x - px_) * dy - (y - py_) * dx > 0 ? 1 : -1 };
  }
  return best;
}
function deckLayer(S, W) {
  if (S.px < 1.5) return;
  const L5 = rampOf(W), { gw, gh, px } = S, lw = sunLeft(S.sun);
  const put = (k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
  const i0 = clamp(Math.floor((979 - S.x0) * px), 0, gw - 1), i1 = clamp(Math.ceil((996 - S.x0) * px) + 2, 0, gw - 1);
  const j0 = clamp(Math.floor((1292 - S.y0) * px) + S.north, 0, gh - 1), j1 = clamp(Math.ceil((1314 - S.y0) * px) + S.north + 2, 0, gh - 1);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * gw + i, x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    const c = cellAt(W, x, y);
    // the street where it runs down under the water: water again, the setts dim beneath
    if (c.t === 2 && c.sunk && S.way[k] < 0.7) { put(k, mix(waterCol(W, S, x, y, Math.max(c.d, 0.5), ax, ay, L5), STONE[3], 0.22)); continue; }
    const q = nearCause(x, y);
    if (q.d > 1.05 || q.a < 0.5) continue;
    // planks only over the water (and a step onto the bank at each end); on dry fen it is the track
    const wet = c.t === 2 || isWater(W, x, y) || isWater(W, x, y - 1.2) || isWater(W, x, y + 1.2);
    if (!wet) continue;
    const mend = q.a > 8.6 && q.a < 10.4;                        // a span mended in raw new timber
    const gap = q.a > 10.6 && q.a < 11.0;                        // two boards gone
    if (q.d > 0.82) {                                             // the posts beside it, every 1.6 units
      if ((q.a % 1.6) < 0.35) put(k, q.side * (lw ? -1 : 1) > 0 ? BARK[2] : BARK[0]);
      continue;
    }
    if (gap && q.d < 0.6) continue;                               // the water shows through
    if (q.d > 0.62) { put(k, tint(TIMB[1], 0.3, INK)); continue; }   // the side beams
    const row = Math.floor(q.a * px * 0.85) & 1, litSide = q.side * (lw ? -1 : 1) > 0;
    let col = mend ? (row ? BONE[2] : BONE[3]) : row ? TIMB[3] : TIMB[4];
    if (!litSide && q.d > 0.35) col = tint(col, 0.2, INK);
    if (!mend && h2(Math.floor(q.a * px), Math.round(q.d * 4), 7161) > 0.88) col = TIMB[2];
    put(k, col);
  }
}

// ---------------------------------------------------------------- sprites
const P_ = (s, i, j, ramp, t, lk) => sset(s, i, j, ramp[clamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)], lk ?? clamp(t));
function sink(s, n) {
  if (!n) return s;
  const o = sprite(s.w, s.h - n, s.ox, s.oy - n);
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { o.c[j * o.w + i] = s.c[j * s.w + i]; o.lk[j * o.w + i] = s.lk[j * s.w + i]; }
  return o;
}
// the keep: a square tower-house, its west half whole with merlons and a corner turret, its east half fallen in steps
// so the gutted dark inside shows (ONE shape at every hour: only the light moves); witch-green slits, a tide line where the flood stood, moss at the foot
function keepSprite(lw) {
  return cached("hww:keep:" + (lw ? 1 : 0), () => {
    const BW = 22, X0 = 2, D = 5, TOP = 9, H = 42, s = sprite(BW + 4, H, X0 + (BW >> 1), H - 1);
    const rel = (x) => x - X0;                                    // 0 on the west
    const litC = (r) => (lw ? r < 2 : r > BW - 3), darkC = (r) => (lw ? r > BW - 3 : r < 2);
    const brk = [5, 4, 6, 7, 7, 6, 9, 10, 9, 12, 13];
    const top = (x) => { const r = rel(x); return r < 11 ? TOP : TOP + brk[Math.min(brk.length - 1, r - 11)]; };
    for (let x = X0; x < X0 + BW; x++) {
      const r = rel(x), t = top(x), broken = r >= 11;
      for (let y = t; y < t + D; y++) {                           // the top, seen from above
        if (broken) sset(s, x, y, y === t ? (h2(x, y, 801) > 0.45 ? MOSS[3] : STONE[4]) : y === t + 1 ? STONE[1] : h2(x, y, 802) > 0.8 ? MOSS[1] : HOLE, y === t ? 0.7 : 0.08);
        else sset(s, x, y, y === t || y === t + D - 1 ? STONE[6] : r < 1 || r > 9 ? STONE[5] : STONE[4], y === t ? 0.9 : 0.7);
      }
      if (!broken && (x & 1) === 0) sset(s, x, t - 1, STONE[6], 0.9);
      if (broken) for (let y = TOP + 1; y < t; y++) sset(s, x, y, y === TOP + 1 ? STONE[4] : mix(STONE[1], INK, 0.3), y === TOP + 1 ? 0.6 : 0.1);   // the north wall's inner face behind the break
      for (let y = t + D; y < H; y++) {                           // the south face
        let c, lk;
        if (litC(r)) { c = STONE[5]; lk = 0.85; } else if (darkC(r)) { c = STONE[2]; lk = 0.25; } else { c = STONE[4]; lk = 0.55; }
        if ((y - TOP) % 5 === 4 && h2(x >> 1, y, 803) > 0.35) { c = mix(c, STONE[1], 0.55); lk -= 0.1; }
        if (y === H - 8) { c = mix(c, MOSS[2], 0.35); }            // the tide line: the flood stood this high
        if (y >= H - 7 && h2(x, y, 804) < 0.35 + (y - (H - 7)) * 0.12) { c = MOSS[y >= H - 2 ? 0 : 1 + (h2(x, y, 805) > 0.5 ? 1 : 0)]; lk = 0.3; }
        if (y > t + D && y < H - 8 && h2(x, 9, 806) < 0.14) { c = mix(c, MOSS[1], 0.6); }   // weeping streaks
        sset(s, x, y, c, lk);
      }
    }
    // the turret on the whole corner, rising over the merlons
    const tx0 = X0, tl = (g) => (lw ? g < 1 : g > 3), td = (g) => (lw ? g > 3 : g < 1);
    for (let y = TOP - 5; y < TOP + D + 2; y++) for (let x = tx0; x < tx0 + 5; x++) sset(s, x, y, y === TOP - 5 ? STONE[6] : tl(x - tx0) ? STONE[5] : td(x - tx0) ? STONE[2] : STONE[4], y === TOP - 5 ? 0.9 : 0.6);
    for (const dx of [0, 2, 4]) sset(s, tx0 + dx, TOP - 6, STONE[6], 0.9);
    // slits: witch-green where someone still keeps a light, dark where none does
    const xs = (r) => X0 + r;
    for (const [r, y] of [[4, 18], [8, 23], [2, 28], [6, 31]]) { sset(s, xs(r), y, GWIN, 1); sset(s, xs(r), y + 1, GWIN, 1); }
    for (const [r, y] of [[13, 24], [16, 29], [19, 33], [12, 33]]) { sset(s, xs(r), y, HOLE, 0.05); sset(s, xs(r), y + 1, HOLE, 0.05); }
    // the door, round-headed, dark
    for (let y = H - 6; y < H; y++) for (let r = 8; r <= 10; r++) if (!(y === H - 6 && r !== 9)) sset(s, xs(r), y, HOLE, 0.05);
    // a fallen block or two at the foot of the broken side
    for (const [r, y] of [[17, H - 1], [19, H - 2], [20, H - 1]]) sset(s, xs(r), y, STONE[4], 0.7);
    return s;
  });
}
// the taller tower: a gutted square tower, its top torn to one shard, a black rag on a stump of pole
function towerSprite(lw) {
  return cached("hww:tower:" + (lw ? 1 : 0), () => {
    const BW = 8, X0 = 2, H = 58, s = sprite(BW + 6, H, X0 + (BW >> 1), H - 1);
    const rel = (x) => x - X0;
    const prof = [6, 3, 3, 6, 9, 8, 13, 12];
    for (let x = X0; x < X0 + BW; x++) {
      const r = rel(x), t = prof[r];
      sset(s, x, t, r > 3 ? MOSS[3] : STONE[6], 0.8); sset(s, x, t + 1, r > 3 ? HOLE : STONE[3], 0.3);
      for (let y = t + 2; y < H; y++) {
        const li = lw ? r < 2 : r > 5, dk = lw ? r > 5 : r < 2;
        let c = li ? STONE[6] : dk ? STONE[2] : STONE[4], lk = li ? 0.9 : dk ? 0.25 : 0.55;
        if ((y % 5) === 3 && h2(x, y, 811) > 0.4) c = mix(c, STONE[1], 0.5);
        if (r === 0 && y > 34 && h2(y, 3, 812) > 0.35) { c = MOSS[2 + (h2(y, 4, 812) > 0.6 ? 1 : 0)]; lk = 0.6; }   // ivy
        if (y >= H - 3) { c = MOSS[1]; lk = 0.3; }
        sset(s, x, y, c, lk);
      }
    }
    const xs = (r) => X0 + r;
    sset(s, xs(3), 16, GWIN, 1); sset(s, xs(3), 17, GWIN, 1);
    for (const [r, y] of [[4, 30], [3, 42], [5, 50]]) { sset(s, xs(r), y, HOLE, 0.05); sset(s, xs(r), y + 1, HOLE, 0.05); }
    // the pole and its rag, on the high shard
    const px0 = xs(1);
    for (let y = 2; y < 8; y++) sset(s, px0, y, BARK[2], 0.5);
    const dir = 1;
    for (const [dx, y] of [[1, 3], [2, 3], [3, 3], [1, 4], [2, 4], [3, 4], [4, 4], [1, 5], [2, 5], [4, 6]]) sset(s, px0 + dir * dx, y, RAG, 0.4);
    return s;
  });
}
// a house of the drowned town: tall, steep slate (or rotten thatch) over tarred boards; st lit | dark | cave | shell
function houseSprite(seed, st, gable, lw) {
  return cached(`hww:h:${seed}:${st}:${gable ? 1 : 0}:${lw ? 1 : 0}`, () => {
    const w = 7 + (seed % 3), rh = gable ? 5 : 4, wh = 5, h = rh + wh + 1, s = sprite(w + 2, h + 2, (w >> 1) + 1, h + 1), X = 1, Y = 2;
    const roof = seed % 4 === 1 ? THATCH : SLATE, mid = (w - 1) / 2;
    const litL = (x) => (lw ? x < mid : x > mid);
    if (st === "shell") {
      for (let y = 0; y < 3; y++) for (let x = 0; x < w; x++) {
        const edge = x === 0 || x === w - 1 || y === 0;
        sset(s, X + x, Y + rh - 3 + y, edge ? (litL(x) ? STONE[4] : STONE[2]) : h2(x, y, seed) > 0.7 ? MOSS[1] : HOLE, edge ? 0.7 : 0.08);
      }
    } else if (gable) {
      for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) {
        const hw = 0.6 + y * (mid + 0.5) / (rh - 1); if (Math.abs(x - mid) > hw) continue;
        const inner = Math.abs(x - mid) < hw - 1.3 && y > 1;
        if (inner) sset(s, X + x, Y + y, TIMB[litL(x) ? 2 : 1], 0.4);
        else sset(s, X + x, Y + y, roof[litL(x) ? 4 : Math.abs(x - mid) < 0.6 ? 3 : 1], litL(x) ? 0.8 : 0.3);
      }
      if (rh > 3) sset(s, X + Math.round(mid), Y + rh - 2, st === "lit" ? WIN : HOLE, st === "lit" ? 1 : 0.05);
    } else {
      for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) {
        const c = y === 0 ? roof[4] : y === rh - 1 ? roof[0] : litL(x) ? roof[3] : roof[2];
        sset(s, X + x, Y + y, c, y === 0 ? 0.85 : litL(x) ? 0.65 : 0.4);
      }
    }
    if (st === "cave" && !gable) for (let x = 2; x < w - 2; x++) if (h2(x, seed, 821) > 0.45) { sset(s, X + x, Y + 1, HOLE, 0.05); if (h2(x, seed, 822) > 0.5) sset(s, X + x, Y + 2, HOLE, 0.05); }
    if (st === "cave" && gable) for (let y = 1; y < rh - 1; y++) sset(s, X + Math.round(mid) + (lw ? 1 : -1), Y + y, HOLE, 0.05);
    for (let y = rh; y < h; y++) for (let x = 0; x < w; x++) {
      const lit = litL(x) && x < (lw ? 2 : w) && x >= (lw ? 0 : w - 2);
      let c = lit ? TIMB[4] : x === (lw ? w - 1 : 0) ? TIMB[0] : x % 3 === 2 ? TIMB[1] : TIMB[2];
      if (y === h - 1) c = MOSS[1];
      sset(s, X + x, Y + y, c, lit ? 0.75 : 0.35);
    }
    const wy = Y + rh + 1, wxA = X + 1, wxB = X + w - 3;
    if (st === "lit") { sset(s, wxA, wy, WIN, 1); sset(s, wxA + 1, wy, WIN, 1); sset(s, wxB, wy + 2, HOLE, 0.05); }
    else { sset(s, wxA, wy, HOLE, 0.05); if (st !== "shell") sset(s, wxB, wy, HOLE, 0.05); }
    sset(s, X + Math.round(mid), Y + h - 2, HOLE, 0.05); sset(s, X + Math.round(mid), Y + h - 3, HOLE, 0.05);
    if (st === "lit" && !gable) { sset(s, X + w - 2, Y - 1, STONE[2], 0.4); sset(s, X + w - 2, Y - 2, STONE[3], 0.5); }
    if (st === "lit" && gable) { sset(s, X + w - 2, Y + 1, STONE[2], 0.4); sset(s, X + w - 2, Y, STONE[3], 0.5); }
    return s;
  });
}
function stubSprite(seed, lw) {
  return cached(`hww:stub:${seed}:${lw ? 1 : 0}`, () => {
    const w = 5, h = 4 + (seed % 3), s = sprite(w, h + 1, 2, h);
    for (let x = 0; x < w; x++) { const t = 1 + ((x * 3 + seed) % 3) + (x > 2 ? 1 : 0); for (let y = t; y <= h; y++) sset(s, x, y, y === t ? STONE[5] : (lw ? x < 2 : x > 2) ? STONE[4] : STONE[2], y === t ? 0.85 : 0.5); }
    return s;
  });
}
function puntSprite(seed, lw) {
  return cached(`hww:punt:${seed}:${lw ? 1 : 0}`, () => {
    const s = sprite(9, 3, 4, 2);
    for (let x = 1; x < 8; x++) { sset(s, x, 0, TIMB[4], 0.7); sset(s, x, 1, TIMB[2], 0.4); }
    for (let x = 0; x < 9; x++) sset(s, x, 2, TIMB[1], 0.2);
    if (seed % 2) for (let x = 0; x < 9; x++) if (x !== 4) sset(s, x, 1, BONE[3], 0.7);   // the pole laid along her
    return s;
  });
}
function deadSprite(seed, big, beard, lw) {
  const bb = Math.round(big * 4) / 4;
  return cached(`hww:d:${seed % 23}:${bb}:${beard ? 1 : 0}:${lw ? 1 : 0}`, () => {
    const R_ = rng(seed % 23 + 3), h = Math.round((9 + R_() * 4) * bb), w = 9, s = sprite(w, h, 4, h - 1);
    const lean = (R_() - 0.5) * 2.4, B = (seed % 3) === 0 ? [BARK[1], BONE[0], BONE[1], BONE[2], BONE[3]] : BONE;
    const line = (x0, y0, x1, y1, thick) => { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
      for (let k = 0; k <= n; k++) { const t = k / n, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t);
        sset(s, x, y, B[thick && t < 0.6 ? 3 : 2], 0.6); if (thick && t < 0.55) sset(s, x + (lw ? 1 : -1), y, B[1], 0.3); } };
    line(4, h - 1, 4 + lean, 2, true);
    line(4 + lean * 0.6, h * 0.55, 0.5 + R_() * 1.5, h * 0.25, false);
    line(4 + lean * 0.7, h * 0.42, 8 - R_() * 1.5, 1 + R_() * 2.5, false);
    if (R_() > 0.45) line(4 + lean, 3, 4 + lean + (R_() - 0.5) * 4, 0, false);
    // the sun side of each limb paler
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nb = lw ? x - 1 : x + 1; if (s.c[y * w + x] && (nb < 0 || nb >= w || !s.c[y * w + nb])) sset(s, x, y, B[Math.min(B.length - 1, 4)], 0.85); }
    if (beard) for (let y = 1; y < h * 0.55; y++) for (let x = 0; x < w; x++) if (s.c[y * w + x] && y + 1 < h && !s.c[(y + 1) * w + x] && h2(x, y, seed + 9) > 0.5) {
      const n = 1 + (h2(x, y, seed + 10) * 2.5 | 0); for (let k = 1; k <= n; k++) if (y + k < h && !s.c[(y + k) * w + x]) sset(s, x, y + k, BEARD[k === n ? 1 : 0], 0.6);
    }
    return s;
  });
}
function boleSprite(seed, lw) {
  return cached(`hww:bole:${seed}:${lw ? 1 : 0}`, () => {
    const w = 13, s = sprite(w, 4, 6, 3), fl = seed % 2;
    for (let x = 2; x < w; x++) { const X = fl ? w - 1 - x : x; sset(s, X, 1, BONE[4], 0.8); sset(s, X, 2, BONE[2], 0.4); }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) if (h2(x, y, seed) > 0.25) sset(s, fl ? w - 1 - x : x, y, BARK[2], 0.4);
    sset(s, fl ? 6 : 6, 0, BONE[3], 0.7);
    return s;
  });
}
// the curtain: the kit's wall run (towers, the gate where the causeway crosses, breaches), recoloured to the rotten stone
const DARKEN = new Map();
function darkSprite(s) {
  let o = DARKEN.get(s); if (o) return o;
  o = { ...s, c: s.c.map((c) => (c ? [c[0] * 0.58 + 3, c[1] * 0.6 + 4, c[2] * 0.54 + 3] : null)), lk: s.lk };
  DARKEN.set(s, o); return o;
}
function wallItems(W, Q) {
  let pts = wallPts();
  // the run ends where the wall goes under the water (one sunk point past the last dry one, broken down)
  const dry = pts.map((p) => drownS(p[0], p[1]) < -0.4);
  const a0 = Math.max(0, dry.indexOf(true) - 1), a1 = Math.min(pts.length - 1, dry.lastIndexOf(true) + 1);
  pts = pts.slice(a0, a1 + 1);
  // breaches where the run lies in the drowned quarter, and one on the west where the pool has eaten the strand
  const cum = [0]; for (let n = 1; n < pts.length; n++) cum.push(cum[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
  const br = [];
  let r0 = -1;
  for (let n = 0; n < pts.length; n++) {
    const sunk = drownS(pts[n][0], pts[n][1]) > -0.4;
    if (sunk && r0 < 0) r0 = cum[n];
    if ((!sunk || n === pts.length - 1) && r0 >= 0) { br.push([r0 - 0.6, cum[n] + 0.6]); r0 = -1; }
  }
  const tot = cum[cum.length - 1];
  br.push([tot * 0.52, tot * 0.52 + 2.2]);
  const items = W.kit.sites.wallRun(pts, "hollow", { W, px: Q.px, sun: Q.sun, kind: "stone", h: 6, thick: 0.9, closed: false,
    towers: true, towerR: 3, towerEvery: 13, breaches: br, key: "hww:wall", id: OWN + ":wall" });
  // a wall piece's foot is the middle of its 3-unit stretch; its footprint is the wall's own half-thickness (it stops at
  // the gate's gap, ~1.9 either side of the causeway)
  return items.map((it) => ({ ...it, s: darkSprite(it.s), foot: it.native ? 0.48 : it.foot }));
}
function sprites(Q, W) {
  if (Q.x1 < BOX[0] - 2 || Q.x0 > BOX[2] + 2 || Q.y1 < BOX[1] - 2 || Q.y0 > BOX[3] + 12) return;
  const P = plan(W), lw = sunLeft(Q.sun), S = W.kit.sites, out = [];
  for (const o of P.items) {
    let s;
    if (o.kind === "keep") s = keepSprite(lw);
    else if (o.kind === "tower") s = towerSprite(lw);
    else if (o.kind === "house") s = sink(houseSprite(o.seed, o.st, o.gable, lw), o.sink || 0);
    else if (o.kind === "stub") s = sink(stubSprite(o.seed, lw), o.sink || 0);
    else if (o.kind === "punt") s = puntSprite(o.seed, lw);
    else if (o.kind === "dead") s = sink(deadSprite(o.seed, o.big, o.beard, lw), o.sink || 0);
    else if (o.kind === "bole") s = boleSprite(o.seed, lw);
    if (!s) continue;
    out.push({ x: o.x, y: o.y, s, foot: o.foot, shadow: o.kind === "dead" ? 0.5 : o.kind === "punt" || o.kind === "bole" ? 0.25 : 1, id: OWN + ":" + o.kind });
  }
  S.emit(Q, out);
  S.emit(Q, wallItems(W, Q));
}

export default {
  id: ID, region: "hollow", build,
  layers: [{ name: "ground", before: "roads", fn: groundLayer }, { name: "deck", before: "~end", fn: deckLayer }],
  sprites,
};
