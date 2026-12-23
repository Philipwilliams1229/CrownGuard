// ============ THE WORLD MAP: the Hollowfen's skin and its own painting (the paint run, 2026-12-14) ============
// Tones from the approved patch, concept/worldmap/style-hollow-r2.js (P.fen, sedge, ochre, rust, downs, reed, mud,
// stone, road, sea, fenW, chan). Early autumn fen: dark olive, ochre and rust in broad patches, black-green water
// with a pale edge line (THE ONE MAP rule 1).
//
// What this file adds over world.js's default fen ground (the area lead's, paint run phase 2):
//   layer "fen" (before "fields"): repaints the fen's open ground from terrain and world-scale noise so it reads from far
//     up as broad gold reed beds, dark sedge mosses, paler wet meadow and heath on the low downs, not one olive tone;
//     reed belts along every water; pools in CLUSTERS of ragged black pools with a pale far edge and a broken reed
//     fringe (never a lone dark ring). Everything from world fields and world noise: seam-safe.
//   build: the delta's fen side (the uncovered stretch west of the Cairn Water): creeks, a decoy pond, a hamlet and its
//     lanes, eel weirs; lanes from the march to the fen's hamlets.
//   sprites: the fen's small life where it is otherwise empty: peat stacks, reed stooks, eel-trap posts, snags, punts.
import { R, INK, clamp, sstep, lerp, h2, vn, fbm, pick, grade, mix, tint, bay } from "../kit/core.js";
import { sprite, sset, cached } from "../kit/stamp.js";

const HR = 2;                 // RID.hollow
const WATER = R("#8e9a84", "#3c4e44", "#2a3a32", "#1e2c27", "#15211e");      // fenW: pale edge, then black-green
const GOLD = R("#4c4a2a", "#625a30", "#786c38", "#8c7e42", "#a0904e", "#b09e58");   // the reed beds (ochre)
const BED = R("#3a3622", "#4e4628", "#625a30", "#786c38");                     // the reed's stems (darker)
const MOSS = R("#242c20", "#2c3624", "#36422a", "#424e30", "#4e5a36");         // dark sedge moss
const MEAD = R("#3e4c30", "#4a5a36", "#58683e", "#667446", "#74804e");         // wet meadow (the lighter green)
const HEATH = R("#3a3428", "#4a4030", "#5c4e38", "#6c5c42", "#7e6c4c");        // the downs' heath (muted rust-brown)
const RUST = R("#4e2e1c", "#643a22", "#7a4828", "#8e5832");
const MUD = R("#2a2420", "#3a3228", "#4a4032", "#5a503e");

const SKIN = {
  id: "hollow", name: "The Hollowfen", season: "autumn", ink: INK,
  ground: {
    base: R("#303d2a", "#3a4830", "#455436", "#52603c", "#606c44"),          // fen
    alt: R("#4c4a2a", "#625a30", "#786c38", "#8c7e42", "#a0904e"),           // ochre
    wet: R("#283024", "#323c2a", "#3e4830", "#4a5436", "#58603e"),           // sedge
    reed: R("#283222", "#36422a", "#4a5432", "#5e663a", "#727842"),          // reedG: the green reed (the ochre reed read as rings)
    shore: R("#3a3228", "#4a4032", "#5a503e", "#6c624c", "#80765c"),         // mud
    high: R("#4a5030", "#5c6036", "#6e7040", "#82804a", "#949054"),          // downs
  },
  flats: R("#4e4a3c", "#686250", "#847c64", "#a0977a", "#b8ae90"),           // the tidal flats: pale buff mud-sand
  altK: 0.36, shoreW: 1.1, highFrom: 3.2,
  rust: R("#4e2e1c", "#643a22", "#7a4828", "#8e5832", "#a06a3e"),
  rock: R("#3a3836", "#52504a", "#6a675e", "#827e72", "#9a9586", "#b0aa98"),
  scree: R("#52504a", "#6a675e", "#827e72", "#9a9586"),
  snow: R("#9a9586", "#b0aa98"),
  snowline: 99, rockSlope: 1.0, rockline: 99, treeline: 99,
  sea: R("#8e9a84", "#5a7a70", "#3a5c5e", "#28444c", "#1a2e36"),
  river: R("#8e9a84", "#34483c", "#22342c"),                                 // chan, with the pale edge
  lake: R("#8e9a84", "#263a31", "#182822"),                                  // fenW
  // the water kit's ramps (water.js waterRamp): black-green fen water with a pale edge, never teal
  river5: R("#8e9a84", "#3a4e42", "#2c3e34", "#22342c", "#1a2a24"),
  lake5: WATER,
  road: R("#3e3a32", "#545044", "#6a6654", "#807a66", "#958e76", "#a8a088"), // cobble
  // settle.js's default pass: few fields (the fen is mostly reed and moss), small hamlets on the humps
  settle: { fields: 0, nearSettle: 0.35, lattice: [24, 32, 8, 10], near: 22, villages: 0.3, hamlets: 0.7, farms: 0.35, farFarm: 30 },
};

// ============================================================ the fen's ground
// world-scale character: 0..1 broad zones (wide east-west, the fen's strands), warped so no edge runs straight
function zone(x, y) {
  const wx = x + (fbm(x / 90, y / 90, 711, 2) - 0.5) * 60, wy = y + (fbm(x / 90, y / 90, 713, 2) - 0.5) * 40;
  return fbm(wx / 160, wy / 70, 715, 3);
}
// the mid-scale patches (a reed bed, a moss) with ragged edges
function patch(x, y) {
  const wx = x + (vn(x / 9, y / 9, 721) - 0.5) * 9, wy = y + (vn(x / 9, y / 9, 723) - 0.5) * 7;
  return fbm(wx / 34, wy / 22, 725, 3);
}
// pool clusters: where the fen is wettest, a field of small ragged pools; p > POOL_T is water
const POOL_T = 0.7;
function poolV(x, y, wet) {
  const cl = fbm(x / 70, y / 30, 731, 2) + (wet - 0.6) * 0.5;      // the cluster: a few pool-fields, stretched east-west
  if (cl < 0.58) return 0;
  const wx = x + (vn(x / 4, y / 4, 733) - 0.5) * 4.5, wy = y + (vn(x / 4, y / 4, 735) - 0.5) * 3;
  const n = vn(wx / 3.2, wy / 2.1, 737) * 0.7 + vn(wx / 1.4, wy / 1.1, 739) * 0.3;
  return n * sstep(0.58, 0.72, cl) + (cl - 0.66) * 0.12;
}

function fenLayer(S, W) {
  const { gw, gh, px, sun } = S, Lz = sun.L[2], dy1 = 1 / px;
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j);
    for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (S.region[k] !== HR || !S.land[k] || S.kind[k] !== 0 || S.glac[k] > 0 || S.vmat[k]) continue;
      if (S.shore[k] < 3.2 || S.lshore[k] || S.pl[k] > 0.3) continue;   // coast, lake rims, the steps: world.js's
      const x = S.xs(i), ax = S.AX + i - 1, ay = S.AY + j - 1;
      const h = S.h[k], dw = S.dw[k], wet = S.wet[k];
      const sunward = S.light[k] - Lz;
      let t = 0.5 + sunward * 2.2 + (fbm(x / 26, y / 26, 21, 3) - 0.5) * 0.35;
      if (S.shade[k]) t -= S.light[k] > 0.1 ? 0.32 : 0.08;
      // ragged, clumpy edges between the kinds (a clustered threshold, never a smooth contour), and a slow tone drift
      const eg = (vn(x / 1.7, y / 1.3, 791) - 0.5) * 0.14 + (vn(x / 4.5, y / 3.5, 793) - 0.5) * 0.1;
      const z = zone(x, y) + eg * 0.6, p = patch(x, y) + eg, n1 = vn(x / 5, y / 5, 23) - 0.5;
      t += (fbm(x / 12, y / 9, 795, 2) - 0.5) * 0.45;
      let ramp, col = null, noTree = 0;
      // the turbary by the delta hamlet: peat cut in rectangles, the older cuttings flooded (world rects, see build)
      const cut = W._hlTurf ? turfAt(W._hlTurf, x, y) : 0;
      if (cut) {
        const c2 = cut === 2 ? (px >= 3 && turfAt(W._hlTurf, x, y - 1.2 / px) !== 2 ? WATER[0] : WATER[3]) : pick(MUD, 0.25 + (vn(x * 2, y, 811) - 0.5) * 0.4 + (turfAt(W._hlTurf, x, y - 1 / px) ? 0 : 0.5), ax, ay);
        S.rgb[k * 3] = c2[0]; S.rgb[k * 3 + 1] = c2[1]; S.rgb[k * 3 + 2] = c2[2]; S.noTree[k] = 1; continue;
      }
      // the low downs (the Barrow Downs, the dry rises): heath, bracken going over, sheep-cropped turf
      // (phase 3, Fable) toward the Greenwood the fen arrives through its palest tone: no pools, downs or moss there
      const gwW = S.r2[k] === 3 ? S.w2[k] : 0, meadOnly = gwW > 0.2;
      const downs = !meadOnly && h > 2.4 + n1 * 0.8 && wet < 0.62;
      // pools first: clusters of ragged black pools on the wettest ground, away from rivers and the march
      let pv = !downs && !meadOnly && dw > 28 && h < 1.4 && S.road[k] > 3.5 ? poolV(x, y, wet) : 0;
      if (pv > POOL_T - 0.07 && W.fieldAt && W.fieldAt(x, y).farmed) pv = 0;          // no pool in a drained strip
      if (pv > POOL_T) {
        // the far (north) edge catches the light, the near (south) edge is a dark peat lip
        const pn = poolV(x, y - dy1 * 1.2, wet), ps = poolV(x, y + dy1 * 1.2, wet);
        col = px >= 3 && pn <= POOL_T ? WATER[0] : px >= 3 && ps <= POOL_T ? MUD[0] : pv > POOL_T + 0.08 ? WATER[3] : WATER[2];
        if (px < 3 && pn <= POOL_T) col = WATER[1];
        noTree = 1;
      } else if (pv > POOL_T - 0.07 && vn(x / 2.5, y / 2.5, 741) > 0.42) {
        ramp = GOLD; t = 0.42 + (vn(x * 1.6, y * 0.6, 743) - 0.5) * 0.5;         // a broken reed fringe, never a ring
      } else if (downs) {
        const hb = fbm(x / 14, y / 11, 751, 3);
        ramp = hb < 0.42 ? HEATH : hb > 0.7 && h2(ax >> 1, ay >> 1, 753) < 0.5 ? RUST : SKIN.ground.high;
        t += (h - 2.4) * 0.04;
        if (ramp === RUST) t = 0.15 + t * 0.3;                                    // bracken going over: small, dark, muted
      } else {
        // bands off the water (the river network shows from far up): reed along every water, the paler wet meadow
        // beyond it and along the causeways, dark moss mires in the middle of each block between the rivers
        // (phase 3, Fable) the distance to water leads, the noise only roughens the edges: always reed -> pale
        // meadow -> moss, reed never touching moss (the old reed islands with no water read as camouflage)
        const b = dw + (p - 0.5) * 8 + eg * 8 + (fbm(x / 20, y / 12, 797, 2) - 0.5) * 5, rw = 6 + (z - 0.5) * 6;
        const mw = 10 + (fbm(x / 30, y / 18, 799, 2) - 0.5) * 8;
        if (meadOnly ? dw < 4 : (b < rw || S.shore[k] < 7 + n1 * 4 + (p - 0.5) * 4)) {
          ramp = GOLD; t = t * 0.75 + 0.18 + (z - 0.5) * 0.3;
          if (px >= 3) { const st = vn(x * 2.2, y * 0.55, 765); if (st > 0.66) ramp = BED; t += (st - 0.5) * 0.35; }
        } else if (meadOnly || gwW > 0.08 || b < rw + mw || S.road[k] < 6 + n1 * 6) {
          ramp = MEAD; t += 0.05;
        } else {
          ramp = MOSS; t = t * 0.8 + 0.18 - sstep(18, 50, dw) * 0.10;
        }
      }
      // the odd tussock: a lit and a shaded pixel pair, so close up the fen is never a flat wash
      if (!col && px >= 3 && h2(ax, ay, 781) < 0.035) t += 0.28; else if (!col && px >= 3 && h2(ax, ay - 1, 781) < 0.035) t -= 0.22;
      const c = col || grade(pick(ramp, clamp(t), ax, ay), t, sun);
      S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
      S.noTree[k] = noTree;
    }
  }
}

// ============================================================ the delta's fen side (the stretch no patch covered)
// Between the Fenwater and the Cairn Water the fen had nothing: an old drain (the Fen Lode) now runs across it from the
// Cairn Water to the Fenwater, blind creeks wander off it into the reed, a peat-cutters' hamlet stands on the Fenwater's
// east bank with its turbary (flooded old cuttings) and a lane east to the Cairnfields, a broken tower stands on a hump,
// and the drowned shore by the delta shows old posts and a half-sunk roof in the silt.
const LODE = [[688, 1304], [664, 1299], [636, 1304], [610, 1307], [584, 1300], [556, 1303], [530, 1301], [506, 1296], [482, 1294], [463, 1295]];
const CREEKS = [
  [[611, 1306], [606, 1288], [612, 1268], [602, 1250], [606, 1234]],
  [[531, 1301], [540, 1284], [534, 1264], [544, 1246]],
  [[584, 1300], [590, 1316], [583, 1326]],
  [[506, 1178], [528, 1176], [550, 1186], [572, 1180], [590, 1188]],
  [[662, 1299], [650, 1280], [654, 1262], [642, 1244]],
  [[473, 1274], [483, 1269], [494, 1276], [503, 1270]],          // off the Fenwater into the delta's east reed
];
const HAMLET = { x: 516, y: 1228 };
const TOWER = { x: 588, y: 1212 };
// the turbary: rects [x0, y0, x1, y1] (units), kind 1 a fresh cut, 2 an old flooded one
function turfRects() {
  const out = [];
  for (let n = 0; n < 9; n++) {
    const i = n % 3, j = Math.floor(n / 3), x = 532 + i * 7 + (h2(n, 1, 821) - 0.5) * 2.4, y = 1226 + j * 5 + (h2(n, 2, 821) - 0.5) * 1.6;
    const w = 4 + 2 * h2(n, 3, 821), d = 2.2 + 0.8 * h2(n, 4, 821);
    out.push([x, y, x + w, y + d, h2(n, 5, 821) < 0.45 ? 2 : 1]);
  }
  return out;
}
function turfAt(T, x, y) {
  if (x < 528 || x > 560 || y < 1222 || y > 1245) return 0;
  for (const r of T) if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]) return r[4];
  return 0;
}

function build(W, M) {
  const Wt = W.kit.water, St = W.kit.settle, Rd = W.kit.roads;
  if (Wt) {
    Wt.addChannel(W, { pts: LODE, hw: 1.1, hw1: 1.0, kind: "channel", rank: 2, name: "The Fen Lode", join: true });
    CREEKS.forEach((pts, i) => Wt.addChannel(W, { pts, hw: 0.55, kind: "creek", rank: 3, name: "fen creek", join: true }));
    Wt.addOxbow(W, { x: 497, y: 1252, r: 4.5, ang: 2.6, hw: 0.8 });                // a cut-off loop of the old Fenwater
  }
  W._hlTurf = turfRects();
  M.claim(W, { rect: [526, 1220, 562, 1247], noTrees: true }, "hollow:turbary");
  M.claim(W, { x: TOWER.x, y: TOWER.y, r: 6, noTrees: true }, "hollow:tower");
  // the hamlet along its lane on the Fenwater's east bank, and the lane on to the Cairnfields
  let lane = null;
  try { lane = Rd && Rd.route ? Rd.route(W, [HAMLET.x + 6, HAMLET.y + 2], [674, 1254], { margin: 30 }) : null; } catch (e) { lane = null; }
  if (!lane) lane = [[HAMLET.x + 6, HAMLET.y + 2], [560, 1252], [604, 1262], [640, 1258], [674, 1254]];
  M.addWay(W, { pts: lane, kind: "lane", hw: 0.8, owner: "hollow:delta" });
  if (St) St.hamlet(W, M, { x: HAMLET.x, y: HAMLET.y, ang: 1.45, len: 22, n: 6, style: "hollow", seed: 4711 });
  // the drowned shore: old posts and a half-sunk roof just off the beach between the Fenwater and the lode's end
  const drown = [];
  for (let n = 0; n < 7; n++) {
    const x = 500 + n * 13 + (h2(n, 1, 831) - 0.5) * 6;
    let y = 1300; while (y < 1380 && W.landAt(x, y)) y += 1;
    if (y < 1380) drown.push({ x, y: y + 1.5 + 2 * h2(n, 2, 831), k: n === 3 ? "roof" : n === 5 ? "roof" : "posts", seed: n });
  }
  W._hlDrown = drown;
}

// ---------- sprites: the broken tower, the drowned shore, posts and punts on the lode, peat stacks
const DARK = R("#1e1a18", "#2c2622", "#3c342c", "#4c4236", "#5c5242");
const STONE_H = R("#262426", "#34302e", "#443e38", "#544c44", "#625a50");
function posts(n, seed) {
  return cached(`hl:posts:${n}:${seed}`, () => {
    const s = sprite(2 * n + 1, 6, n, 5);
    for (let i = 0; i < n; i++) { const h = 2 + ((seed * 7 + i * 3) % 3); for (let j = 0; j < h; j++) sset(s, 2 * i, 5 - j, DARK[1 + (j === h - 1 ? 2 : 0)], j === h - 1 ? 0.8 : 0.4); }
    return s;
  });
}
function sunkRoof(seed, lw) {
  return cached(`hl:sunk:${seed}:${lw}`, () => {
    const s = sprite(11, 6, 5, 5), TH = R("#2e2618", "#423620", "#584a2a", "#6e5c34");
    for (let j = 0; j < 4; j++) for (let i = j; i < 10 - j; i++) sset(s, i, 4 - j, TH[(i < 5) === lw ? 3 - (j > 2 ? 1 : 0) : 1], (i < 5) === lw ? 0.8 : 0.35);
    sset(s, 2, 5, DARK[1], 0.3); sset(s, 8, 5, DARK[1], 0.3);
    for (let i = 1; i < 10; i++) if ((i + seed) % 3) sset(s, i, 5, WATER[0], 0.7);           // a ripple at the waterline
    s.raw = false; return s;
  });
}
function peatStack(lw) {
  return cached(`hl:peat:${lw}`, () => {
    const s = sprite(5, 4, 2, 3);
    for (let j = 0; j < 3; j++) for (let i = j > 1 ? 1 : 0; i < (j > 1 ? 4 : 5); i++) sset(s, i, 3 - j, MUD[(i < 2) === lw ? 3 : 1], (i < 2) === lw ? 0.8 : 0.35);
    return s;
  });
}
// the kit's hollow stone reads pale: a rotted copy, darker and greener toward its foot, moss in the joints
function dirty(s0, key) {
  return cached("hl:dirty:" + key, () => {
    const s = sprite(s0.w, s0.h, s0.ox, s0.oy), MOSSC = [52, 62, 40];
    for (let j = 0; j < s0.h; j++) for (let i = 0; i < s0.w; i++) {
      const c = s0.c[j * s0.w + i]; if (!c) continue;
      const low = j / s0.h, m = h2(i, j, 851) < 0.12 + 0.35 * low * low ? 0.55 : 0;
      let d = [c[0] * 0.62, c[1] * 0.6, c[2] * 0.58];
      if (m) d = mix(d, MOSSC, m);
      sset(s, i, j, d, s0.lk[j * s0.w + i]);
    }
    for (const k of ["noInk", "raw", "ink"]) if (s0[k] !== undefined) s[k] = s0[k];
    return s;
  });
}
function sprites(Q, W) {
  const SI = W.kit.sites; if (!SI || Q.px < 2) return;
  const items = [], lw = Q.sun.L[0] <= 0 ? 1 : 0;
  if (TOWER.x > Q.x0 - 10 && TOWER.x < Q.x1 + 10) {
    const lwk = Q.sun.L[0] <= 0 ? 1 : 0, t = dirty(SI.tower("hollow", { r: 3, h: 17, top: "broken", sun: Q.sun }), "tower" + lwk);
    items.push({ x: TOWER.x, y: TOWER.y, s: t, foot: 1.6, id: "hollow:delta:tower" });
    items.push({ x: TOWER.x + 3.2, y: TOWER.y + 1.4, s: SI.prop("rubble", "hollow", { seed: 3, sun: Q.sun }), foot: 0.6, id: "hollow:delta:rubble" });
  }
  if (Q.px >= 3) {
    for (const d of W._hlDrown || []) items.push({ x: d.x, y: d.y, s: d.k === "roof" ? sunkRoof(d.seed, lw) : posts(3 + (d.seed % 3), d.seed), foot: 0.5, shadow: 0.4, id: "hollow:delta:drowned" });
    // eel-trap posts along the lode, a punt at its Fenwater end; peat stacks by the turbary
    for (const [n, i] of [[0, 2], [1, 4], [2, 6]]) { const p = LODE[i]; items.push({ x: p[0], y: p[1] + 0.2, s: posts(2, n), foot: 0.4, shadow: 0.3, id: "hollow:lode:trap" }); }
    items.push({ x: LODE[7][0], y: LODE[7][1] + 0.1, s: SI.prop("boat", "hollow", { seed: 2, dir: [1, 0], sun: Q.sun }), foot: 0.6, shadow: 0.3, id: "hollow:lode:punt" });
    for (const [x, y] of [[528, 1236], [544, 1238], [561, 1240]]) items.push({ x, y, s: peatStack(lw), foot: 0.5, id: "hollow:turbary:stack" });
  }
  SI.emit(Q, items.filter((it) => !(SI.hidesStop && SI.hidesStop(W, it.x, it.y, 10, 10))));
}

// the soft crown | fen border inside the fen's own polygon: where the dither picks the Crownlands, its bright reed banks
// and teal river / lake water would run a Greenwood-green strip down the Sallow; inside the fen's border they take the
// fen's own (the same step of the ramp), the dry ground keeps its dither (pasture into reed). Exact colour match: noon.
let REMAP = null;
function remapOf(W) {
  if (REMAP) return REMAP;
  const M2 = new Map(), C = W.kit.water && W.kit.water.waterRamp, key = (c) => (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]);
  const add = (a, b) => { if (!a || !b) return; a.forEach((c, i) => M2.set(key(c), b[Math.min(b.length - 1, Math.round(i * (b.length - 1) / Math.max(1, a.length - 1)))])); };
  if (C) { add(C(0, "river5"), C(HR, "river5")); add(C(0, "lake5"), C(HR, "lake5")); add(C(0, "reed"), GOLD.slice(0, 5)); add(C(0, "bar"), C(HR, "bar")); }
  // water: any crown water colour (bands, flow marks, blends) by its nearest step on the crown's ramps
  const WP = [];
  if (C) for (const kk of ["river5", "lake5"]) { const a = C(0, kk), b = C(HR, kk); a.forEach((c, i) => WP.push([c, b[i]])); }
  REMAP = { M: M2, key, WP }; return REMAP;
}
function unifyLayer(S, W) {
  const { gw, gh } = S, RM = remapOf(W);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (S.region[k] !== 0 || !(S.w2[k] > 0) || S.r2[k] !== HR) continue;
    const q = k * 3, wat = S.kind[k] !== 0 && S.land[k];
    let c = RM.M.get((S.rgb[q] << 16) | (S.rgb[q + 1] << 8) | S.rgb[q + 2]);
    if (!c && wat) {
      let bd = 1e9; const r = S.rgb[q], g = S.rgb[q + 1], b = S.rgb[q + 2];
      for (const [a, h] of RM.WP) { const d = (a[0] - r) ** 2 + (a[1] - g) ** 2 + (a[2] - b) ** 2; if (d < bd) { bd = d; c = h; } }
      if (c) c = [clamp(c[0] + (r - (c[0])) * 0, 0, 255), c[1], c[2]];
    }
    if (!c) continue;
    if (W.regionAt(S.xs(i), S.ys(j)) !== HR) continue;
    S.rgb[q] = c[0]; S.rgb[q + 1] = c[1]; S.rgb[q + 2] = c[2];
  }
}

// settle's fen strips and crofts come out as flat tones: once settle has painted (the next layer), every hollow pixel it
// changed gets the fen's own grain (clumpy light and dark, a faint stripe along the strips), the dyke lines left alone
function grainLayer(S, W) {
  const B = S._fenBefore; if (!B || S.px < 2) return;
  const { gw, gh, px } = S;
  for (let k = 0; k < gw * gh; k++) {
    if (!B.m[k]) continue;
    const q = k * 3, r = S.rgb[q], g = S.rgb[q + 1], b = S.rgb[q + 2];
    if (r === B.c[q] && g === B.c[q + 1] && b === B.c[q + 2]) continue;
    if (r + g + b < 150) continue;                                   // a dyke / a dark edge: keep its line
    const i = k % gw, j = (k / gw) | 0, x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    let f = (vn(x / 1.6, y / 1.1, 801) - 0.5) * 0.22 + (vn(x / 5, y / 4, 803) - 0.5) * 0.14;
    if (px >= 3 && h2(ax, ay, 805) < 0.05) f += 0.16;
    // blend a little toward the fen beneath so a strip sits IN the fen, not pasted on it
    const m = 0.22;
    S.rgb[q] = clamp((r * (1 - m) + B.c[q] * m) * (1 + f), 0, 255);
    S.rgb[q + 1] = clamp((g * (1 - m) + B.c[q + 1] * m) * (1 + f), 0, 255);
    S.rgb[q + 2] = clamp((b * (1 - m) + B.c[q + 2] * m) * (1 + f), 0, 255);
  }
  S._fenBefore = null;
}
function snapLayer(S) {
  const n = S.gw * S.gh, m = new Uint8Array(n);
  for (let k = 0; k < n; k++) if (S.region[k] === HR && S.land[k] && S.kind[k] === 0) m[k] = 1;
  S._fenBefore = { m, c: S.rgb.slice() };
}

export default {
  ...SKIN,
  build, sprites,
  layers: [{ name: "fen", before: "fields", fn: (S, W) => { fenLayer(S, W); snapLayer(S); } }, { name: "grain", before: "water", fn: grainLayer }, { name: "unify", before: "woods", fn: unifyLayer }],
};
