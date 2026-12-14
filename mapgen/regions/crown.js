// ============ THE WORLD MAP: the Crownlands (the skin, and the area's own painting; the paint run, 2026-12-13/14) ============
// Tones from the approved patch, concept/worldmap/style-crown-r2.js / -fix.js (RAMP: GRASS, PAST, MOOR, BRACK, SHING, ROCK,
// SCREE, SNOW, ROAD; WATER, the reference water). Autumn: tawny turf (the owner's round-2 call), brown moor on the
// high ground, rust leaf litter, hedged fields.
//
// What this file paints on top of the kit (every choice keyed on world values, so tiles join):
//   build     denser farm country (settle overrides below), the stops' villages and hamlets, Blackcliff's port, outposts
//             and dilapidated castles, glades and rides cut into the even woods
//   layers    "crown:litter" (before fields): leaf litter and bracken on the open turf
//             "crown:steps"  (before fields): the plateau's step faces repainted: crag, broken rock and steep turf along
//                            the face (never one long wall), gullies as notches with their own scree cone
//             "crown:cliff"  (before fields): the bay's sea cliffs as weathered rock: wandering strata, grassy slumps,
//                            a turf lip and a dark wet foot (no regular blocks)
//             "crown:hedges" (before water): field boundaries as bushy hedges (2-3 art px, autumn leaf)
//   sprites   the outposts and ruins planned in build
import { R, INK, hx, mix, tint, pick, grade, clamp, sstep, lerp, h2, vn, fbm, ridged } from "../kit/core.js";

// ---------------------------------------------------------------- build: glades, rides and ragged edges in the woods
// The layout's crown woods are smooth polygons filled evenly; claims with noTrees (read by the woods' W.noTrees) cut
// glades of uneven shape inside them, one ride (a grassy track) along each wood's long axis, and bites out of the rim,
// so no wood reads as a round, even blob. All from the layout's numbers: the same on every tile.
const CROWN_WOODS = [5, 7, 14, 15, 16, 17];
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
function blob(x, y, rx, ry, seed, n = 11) {
  const out = [];
  for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, f = 0.62 + 0.55 * h2(seed, k, 1401); out.push([x + Math.cos(a) * rx * f, y + Math.sin(a) * ry * f]); }
  return out;
}
function cutWoods(W, M) {
  const L = W.L, own = "region:crown:woods";
  for (const wi of CROWN_WOODS) {
    const w = L.woods?.[wi]; if (!w?.pts) continue;
    const P = w.pts, xs = P.map((q) => q[0]), ys = P.map((q) => q[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const crownAt = (x, y) => W.regionAt(x, y) === 0;
    // glades: about one per 2200 square units, uneven, 4-11 units across
    const nG = clamp(Math.round(((x1 - x0) * (y1 - y0)) / 2200), 2, 9);
    for (let g = 0, tries = 0; g < nG && tries < 60; tries++) {
      const x = x0 + (x1 - x0) * h2(wi, tries, 1402), y = y0 + (y1 - y0) * h2(wi, tries, 1403);
      if (!inPoly(P, x, y) || !crownAt(x, y)) continue;
      const r = 4 + 7 * h2(wi, tries, 1404);
      M.claim(W, { pts: blob(x, y, r * (1.1 + 0.5 * h2(wi, tries, 1405)), r * 0.8, wi * 100 + tries), noTrees: true }, own); g++;
    }
    // bites out of the rim: every third vertex or so gets a notch, so the edge is ragged
    for (let k = 0; k < P.length; k++) {
      if (h2(wi, k, 1406) > 0.45) continue;
      const A = P[k], B = P[(k + 1) % P.length], t = 0.3 + 0.4 * h2(wi, k, 1407), x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t;
      if (!crownAt(x, y)) continue;
      const r = 4 + 6 * h2(wi, k, 1408);
      M.claim(W, { pts: blob(x, y, r * 1.2, r, wi * 1000 + k, 9), noTrees: true }, own);
    }
    // the ride: a wandering grassy track along the long axis (left to the woods only; nothing walks it)
    const long = x1 - x0 > y1 - y0, n = 14, L2 = [], R2 = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, wob = (vn(t * 3, wi, 1409) - 0.5) * 0.5;
      const x = long ? x0 + (x1 - x0) * t : (x0 + x1) / 2 + (x1 - x0) * wob, y = long ? (y0 + y1) / 2 + (y1 - y0) * wob : y0 + (y1 - y0) * t;
      const hw = 1.1 + 0.6 * h2(wi, k, 1410);
      if (long) { L2.push([x, y - hw]); R2.push([x, y + hw]); } else { L2.push([x - hw, y]); R2.push([x + hw, y]); }
    }
    if (crownAt((x0 + x1) / 2, (y0 + y1) / 2)) M.claim(W, { pts: [...L2, ...R2.reverse()], noTrees: true }, own);
  }
}

// ---------------------------------------------------------------- tones
const RUST = R("#5a2816", "#7c3a1c", "#9c5024", "#b8662c", "#cc8038");          // fallen leaves (style-crown-fix specks)
const BRACK = R("#4a2a1a", "#643a22", "#7e4e2a", "#966434", "#a87840");         // bracken on the high turf
const ROCKC = R("#2c2830", "#443e46", "#5e5658", "#7e746c", "#9e9282", "#b8ac98");
const TURFS = R("#38361e", "#4a4626", "#5e5a2e", "#747038", "#8a8442");         // steep turf on a step face
const GORSE = R("#2a2e18", "#3a4020", "#4c5428", "#5e6830");                     // scrub in the gullies and on banks
const HEDGE = R("#2a1c14", "#3e2a18", "#56381c", "#6e4a22", "#3a4020", "#56602c");// hedge leaf: russet + olive
const WETR = R("#1e1c22", "#2a262c", "#36303a");

// ---------------------------------------------------------------- grid helpers (world.js's 1-unit grid)
const bilG = (W, A, x, y) => {
  const g = W.grid, fx = x - g.x0 - 0.5, fy = y - g.y0 - 0.5;
  let i = Math.floor(fx), j = Math.floor(fy); const tx = fx - i, ty = fy - j;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i > g.w - 2) i = g.w - 2; if (j > g.h - 2) j = g.h - 2;
  const k = j * g.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + g.w] * (1 - tx) + A[k + g.w + 1] * tx) * ty;
};
const put = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const get = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
const CROWN = 0;

// ---------------------------------------------------------------- layer: leaf litter and bracken
function litterLayer(S, W) {
  const { gw, gh, px, sun } = S; if (px < 3) return;
  const Lz = sun.L[2];
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i;
    if (S.region[k] !== CROWN || !S.land[k] || S.kind[k] !== 0 || S.snow[k] || S.glac[k] > 0 || S.shore[k] < 2) continue;
    if (S.road[k] < 2.2 || S.way[k] < 1.6) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    if (W.RV && Math.abs(bilG(W, W.RV, x, y)) < bilG(W, W.RH, x, y) + 7.5) continue;   // the step faces and their fans
    const t = 0.5 + (S.light[k] - Lz) * 1.6 - (S.shade[k] ? 0.2 : 0);
    // bracken: rust patches on the rough high turf, ragged at the edge (broad noise, fine fray)
    const hp = S.h[k] - S.pl[k];
    const br = fbm(x / 22, y / 22, 1301, 3) + (vn(x / 2.5, y / 2.5, 1302) - 0.5) * 0.12 + sstep(3, 9, hp) * 0.18;
    if (br > 0.7 && S.slope[k] > 0.08 && S.dw[k] > 10) { put(S, k, grade(pick(BRACK, t - 0.05, ax, ay), t, sun)); continue; }
    // fallen leaves: single russet pixels, thicker under the woods' lee and along hedges (a slow noise gathers them)
    const dens = 0.006 + 0.03 * sstep(0.55, 0.8, fbm(x / 14, y / 14, 1303, 2));
    if (h2(ax, ay, 1304) < dens) put(S, k, grade(RUST[1 + Math.floor(h2(ax, ay, 1305) * 3.99)], t, sun));
  }
}

// ---------------------------------------------------------------- layer: the step faces
// A riser's character changes ALONG it (a, measured along the face from the field's own gradient): crag, broken rock among
// turf, or a steep turf bank with scrub; gullies notch it. The courses wander (no brick bond) and the lip is ragged.
function charAt(a) {
  const c = fbm(a / 34, 0.5, 1311, 3) + (vn(a / 9, 3.5, 1312) - 0.5) * 0.18;
  return c > 0.56 ? 2 : c > 0.44 ? 1 : 0;           // 2 crag, 1 broken, 0 turf bank
}
function stepsLayer(S, W) {
  if (!W.RV || !(W.opt && W.opt.plateau === "c")) return;
  const { gw, gh, px, sun } = S;
  const fine = px >= 3;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i;
    if (S.region[k] !== CROWN || !S.land[k] || S.kind[k] !== 0 || S.snow[k] || S.shore[k] < 1.2) continue;
    const x = S.xs(i), y = S.ys(j);
    const d = bilG(W, W.RV, x, y); if (d > 6 || d < -9) continue;
    const hw = bilG(W, W.RH, x, y);
    if (d > hw + 1.6 || d < -hw - 0.2) continue;
    if (S.road[k] < 2.4 || S.way[k] < 1.6) continue;
    let gx = bilG(W, W.RV, x + 0.8, y) - bilG(W, W.RV, x - 0.8, y), gy = bilG(W, W.RV, x, y + 0.8) - bilG(W, W.RV, x, y - 0.8);
    const gl = Math.hypot(gx, gy); if (!(gl > 0.3 && gl < 4)) continue;
    gx /= gl; gy /= gl;
    const a = -x * gy + y * gx, ax = S.AX + i - 1, ay = S.AY + j - 1;
    const lit = -(gx * sun.dir[0] + gy * sun.dir[1]);
    const ch = charAt(a);
    // the gully: a V-notch; its depth across the face, bushes in its bed
    const gq = ridged(a / 15, 0.5, 1313, 2), gully = gq > 0.78;
    const u = clamp((d + hw) / (2 * hw));            // 0 foot .. 1 top
    if (d >= hw) {                                    // the lip: ragged turf over the crag, nothing over a bank
      if (ch === 0 || gully) continue;
      const rag = (vn(a / 1.3, 0.5, 1314) - 0.5) * 0.9;
      if (d < hw + 0.45 + rag * 0.5) put(S, k, tint(grade(pick(TURFS, 0.35, ax, ay), 0.35, sun), 0.35, INK));
      else if (d < hw + 0.9 + rag && h2(ax, ay, 1315) < 0.35) put(S, k, grade(pick(TURFS, 0.6, ax, ay), 0.6, sun));
      continue;
    }
    if (d < -hw) continue;
    let c;
    if (gully) {
      // the notch: shade deepening to its axis, scrub and a pale thread of wet stone down the bed
      const ax2 = (gq - 0.78) / 0.22, t = 0.45 - ax2 * 0.35 + lit * 0.12;
      if (ax2 > 0.75 && fine && h2(Math.floor(a * 2), Math.floor(u * 6), 1316) < 0.5) c = grade(pick(ROCKC, 0.75, ax, ay), 0.75, sun);
      else if (h2(ax >> 1, ay >> 1, 1317) < 0.45) c = grade(pick(GORSE, t + 0.1, ax, ay), t, sun);
      else c = grade(pick(ROCKC, t, ax, ay), t, sun);
    } else if (ch === 0) {
      // a steep turf bank: the turf lit by the face's facing, scrub and the odd boulder
      const t = 0.45 + lit * 0.3 + (u - 0.5) * 0.15;
      const sc = fbm(x / 4, y / 4, 1318, 2);
      if (sc > 0.62) c = grade(pick(GORSE, t, ax, ay), t, sun);
      else if (sc < 0.3 && h2(ax >> 1, ay >> 1, 1319) < 0.18) c = grade(pick(ROCKC, t + 0.15, ax, ay), t, sun);
      else c = grade(pick(TURFS, t, ax, ay), t, sun);
    } else {
      // rock: crag (2) or rock among turf (1); the courses follow a slow wander, ledges catch light, a few deep cracks
      let st = lit > 0.3 ? 3 : lit > -0.3 ? 2 : 1;
      const wav = (vn(a / 7, 0.5, 1320) - 0.5) * 1.6 + (vn(a / 2.2, 1.5, 1321) - 0.5) * 0.5;
      const lay = u * (2.4 + vn(a / 23, 2.5, 1322) * 1.6) + wav, lf = lay - Math.floor(lay);
      if (lf > 0.8) st = Math.min(5, st + 1); else if (lf < 0.2) st = Math.max(0, st - 1);
      if (fine && vn(a / 1.6, u * 2, 1323) > 0.82 && lf > 0.25) st = 0;              // a crack, never a lattice
      if (ch === 1 && fbm(x / 3, y / 3, 1324, 2) + u * 0.25 > 0.62) {               // turf and scrub in the broken rock
        const t = 0.45 + lit * 0.25;
        c = grade(pick(h2(ax >> 1, ay >> 1, 1325) < 0.4 ? GORSE : TURFS, t, ax, ay), t, sun);
      } else { const tt = st / 5; c = grade(pick(ROCKC, tt, ax, ay), tt, sun); }
    }
    put(S, k, c);
    S.noTree[k] = ch === 0 && !gully ? 0 : 1;
  }
}

// ---------------------------------------------------------------- layer: the sea cliffs
function cliffLayer(S, W) {
  const { gw, gh, px, sun } = S;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i;
    if (S.region[k] !== CROWN || !S.land[k] || S.ck[k] !== 2) continue;           // COAST.cliff
    const sh = S.shore[k]; if (sh > 2.6) continue;
    if (S.road[k] < 2 || S.way[k] < 1.4) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    const lit = (S.light[k] - sun.L[2]) * 2.4;
    const lipW = 2.2 + (vn(x / 3, y / 3, 1331) - 0.5) * 0.9;
    if (sh > lipW) {                                  // the turf lip: ragged, slumping into the face here and there
      if (sh < lipW + 0.35) put(S, k, tint(get(S, k), 0.3, INK));
      continue;
    }
    const slump = fbm(x / 9, y / 9, 1332, 2) > 0.6 && sh > 0.9;
    let c;
    if (slump) { const t = 0.42 + lit * 0.3; c = grade(pick(h2(ax >> 1, ay >> 1, 1333) < 0.35 ? GORSE : TURFS, t, ax, ay), t, sun); }
    else if (sh < 0.45 + vn(x / 2, y / 2, 1334) * 0.35) { c = pick(WETR, 0.5 + lit * 0.3, ax, ay); }     // the wet foot
    else {
      // strata that wander along the shore, lit tops, a slow change of tone between headlands
      const lay = sh * 1.5 + (vn(x / 6, y / 6, 1335) - 0.5) * 1.4 + (vn(x / 1.7, y / 1.7, 1336) - 0.5) * 0.3, lf = lay - Math.floor(lay);
      let t = 0.45 + lit * 0.35 + (fbm(x / 30, y / 30, 1337, 2) - 0.5) * 0.25;
      if (lf > 0.78) t += 0.18; else if (lf < 0.16) t -= 0.16;
      c = grade(pick(ROCKC, clamp(t), ax, ay), t, sun);
    }
    put(S, k, c);
  }
}

// ---------------------------------------------------------------- layer: hedges (after the fields)
function hedgeLayer(S, W) {
  const { gw, gh, px, sun } = S; if (px < 3 || !W.fieldAt) return;
  const Lz = sun.L[2], e = 1 / px;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i;
    if (S.region[k] !== CROWN || !S.land[k] || S.kind[k] !== 0 || S.snow[k]) continue;
    if (S.road[k] < 2.3 || S.way[k] < 1.9) continue;
    const x = S.xs(i), y = S.ys(j);
    const f = W.fieldAt(x, y); if (!f || !f.farmed) continue;
    const ed = Math.min(f.lane, f.hedge + 0.25);
    if (ed > 2.2 * e + (h2(S.AX + i, S.AY + j, 1341) < 0.35 ? e : 0)) continue;
    const ax = S.AX + i - 1, ay = S.AY + j - 1, t = 0.45 + (S.light[k] - Lz) * 1.6;
    // bushes of 2 x 2 art px, russet or olive by the bush, the top row of each lit
    const bi = ax >> 1, bj = ay >> 1, rus = h2(bi, bj, 1342) < 0.6;
    const top = (ay & 1) === 0 && ed > e * 0.5;
    const v = (top ? 0.75 : 0.35) + (t - 0.5) * 0.4;
    put(S, k, grade(rus ? HEDGE[clamp(Math.round(v * 3), 0, 3)] : HEDGE[4 + (v > 0.55 ? 1 : 0)], v, sun));
  }
}

export default {
  id: "crown", name: "The Crownlands", season: "autumn", ink: INK,
  ground: {
    // round 2 (owner: blend the Crownlands and the meadow; the Crownlands clearly autumn): tawny, not the Greenwood's green
    base: R("#4a3e24", "#64522c", "#7e6a36", "#988442", "#ae9a52"),          // autumn grass, tawny
    alt: R("#4a4628", "#5e5a30", "#76703a", "#8e8644", "#a49c52"),           // the olive-ochre pasture shapes
    wet: R("#2e3220", "#3a3e24", "#444a28", "#50562c", "#5c6232"),           // BANK: damp ground by the water
    reed: R("#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c"),          // (the delta's head: the Greenwood's reed)
    shore: R("#5a564e", "#767064", "#928a7a", "#aca390", "#c2baa4"),         // SHING
    high: R("#3a2c2a", "#544036", "#6c5640", "#84704c", "#9a8858"),          // MOOR
  },
  altK: 0.35, shoreW: 1.0, highFrom: 8,
  rock: R("#2c2830", "#443e46", "#5e5658", "#7e746c", "#9e9282"),
  scree: R("#44403f", "#5e5852", "#7a7268", "#988e7e", "#b0a692"),
  snow: R("#6e7ca0", "#94a2c4", "#bcc8e0", "#dde4f0", "#f4f6fb"),
  snowline: 19, rockSlope: 0.85, rockline: 16, treeline: 15,
  // the farm country's fields (the patch's STUB, PLOU, GREEN, PAST) and the hedge between them
  fields: [R("#6a5530", "#8a7040", "#a88e50", "#c0a662", "#d4bc78"), R("#3e4628", "#525e30", "#687438", "#808a44", "#989e52"),
    R("#432e22", "#5a3e2e", "#72523a", "#88684a", "#9a7a58"), R("#36452a", "#4a5c30", "#5e7238", "#768844", "#8e9e52"),
    R("#3e4628", "#525e30", "#687438", "#808a44", "#989e52"), R("#6a5530", "#8a7040", "#a88e50", "#c0a662", "#d4bc78")],
  hedge: R("#1e2616", "#2a3420", "#36452a"),
  sea: R("#d8e6e2", "#8cbab0", "#5e9894", "#2c6274", "#1a3c56"),             // WATER: the reference water
  river: R("#d8e6e2", "#5e9894", "#3e7a82"),
  lake: R("#d8e6e2", "#3e7a82", "#224e66"),
  // the patch's own water steps (style-crown-fix WATER): the kit's derived river was a lighter teal
  river5: R("#8cbab0", "#5e9894", "#3e7a82", "#2c6274", "#224e66"),
  lake5: R("#8cbab0", "#5e9894", "#3e7a82", "#2c6274", "#1a3c56"),
  road: R("#625a52", "#7c7368", "#988e80", "#b2a796", "#c8bdaa"),            // ROAD: paving
  // the default pass (settle.js DEF.crown): the patches' patchwork fills the farm country, not plots dotted on the turf
  settle: { fields: 1, near: 130, lattice: [24, 32, 16, 22] },
  build: cutWoods,
  layers: [
    { name: "litter", fn: litterLayer, before: "fields" },
    { name: "steps", fn: stepsLayer, before: "fields" },
    { name: "cliff", fn: cliffLayer, before: "fields" },
    { name: "hedges", fn: hedgeLayer, before: "water" },
  ],
};
