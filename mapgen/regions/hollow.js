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
  const cl = fbm(x / 46, y / 38, 731, 2) + (wet - 0.6) * 0.5;      // the cluster
  if (cl < 0.5) return 0;
  const wx = x + (vn(x / 4, y / 4, 733) - 0.5) * 4.5, wy = y + (vn(x / 4, y / 4, 735) - 0.5) * 3;
  const n = vn(wx / 3.2, wy / 2.1, 737) * 0.7 + vn(wx / 1.4, wy / 1.1, 739) * 0.3;
  return n * sstep(0.5, 0.66, cl) + (cl - 0.6) * 0.12;
}

function fenLayer(S, W) {
  const { gw, gh, px, sun } = S, Lz = sun.L[2], dy1 = 1 / px;
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j);
    for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (S.region[k] !== HR || !S.land[k] || S.kind[k] !== 0 || S.glac[k] > 0 || S.vmat[k]) continue;
      if (S.shore[k] < 3.2 || S.lshore[k] || S.pl[k] > 0.3 || S.slope[k] > 0.3) continue;   // coast, lake rims, the steps: world.js's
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
      // the low downs (the Barrow Downs, the dry rises): heath, bracken going over, sheep-cropped turf
      const downs = h > 2.4 + n1 * 0.8 && wet < 0.62;
      // pools first: clusters of ragged black pools on the wettest ground, away from rivers and the march
      const pv = !downs && wet > 0.5 && dw > 3 && S.road[k] > 3.5 ? poolV(x, y, wet) : 0;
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
        ramp = hb < 0.4 ? HEATH : hb > 0.66 && h2(ax >> 1, ay >> 1, 753) < 0.6 ? RUST : SKIN.ground.high;
        t += (h - 2.4) * 0.05;
        if (ramp === RUST) t = 0.35 + t * 0.3;                                    // bracken: small, muted
      } else if (dw < 2.5 + (vn(x / 7, y / 7, 761) - 0.3) * 6 || p > 0.62 - (z - 0.5) * 0.5) {
        // the reed beds: ochre along every water and in broad gold beds where the zone runs reedy
        ramp = GOLD; t = t * 0.75 + 0.18 + (z - 0.5) * 0.4;
        if (px >= 3) { const st = vn(x * 2.2, y * 0.55, 765); if (st > 0.66) ramp = BED; t += (st - 0.5) * 0.35; }
      } else if (p < 0.38 + (0.5 - z) * 0.25 || wet > 0.82 + n1 * 0.2) {
        ramp = MOSS; t = t * 0.8 + 0.1;                                            // dark sedge moss in the hollows
      } else if (z < 0.44 && wet < 0.7) {
        ramp = MEAD; t += 0.05;                                                    // the paler wet meadow
        if (fbm(x / 11, y / 11, 771, 2) > 0.68 && h > 1.2) { ramp = RUST; t = 0.3 + t * 0.35; }   // a rust patch on a rise
      } else {
        ramp = (fbm(x / 60, y / 18, 563, 3) + n1 * 0.12) > 0.52 ? SKIN.ground.wet : SKIN.ground.base;
      }
      // the odd tussock: a lit and a shaded pixel pair, so close up the fen is never a flat wash
      if (!col && px >= 3 && h2(ax, ay, 781) < 0.035) t += 0.28; else if (!col && px >= 3 && h2(ax, ay - 1, 781) < 0.035) t -= 0.22;
      const c = col || grade(pick(ramp, clamp(t), ax, ay), t, sun);
      S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2];
      S.noTree[k] = noTree;
    }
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
  layers: [{ name: "fen", before: "fields", fn: (S, W) => { fenLayer(S, W); snapLayer(S); } }, { name: "grain", before: "water", fn: grainLayer }],
};
