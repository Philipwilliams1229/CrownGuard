// The Iron Marches' tree painter for the overhaul build (art/briefs/overhaul-build-ironford.md, builder T).
// COPIED from concept/ovi4-trees.js, the approved look (round-4 colours: the deep wood's broadleaves keep their full
// colour, the owner's pick): the Greenwood's treatment-4 crown / bark / trunk machinery (../treeart.js, imported) and the
// Iron set: Scots pine, spruce, wind-bent thorn, larch (its own airy tree), birch, rowan, oak, aspen, and the ground
// cover (bracken, shrub drifts, leaf litter). Conifers never change colour. Nothing here runs at module load.
import { mat } from "../../pix/pix.js";
import { rng, h2, T4, sunL, crown, bark, trunk, sprite, leafMat, SWAY, fillVar, skelOf, dressMasses, clothe, WOOD, hx2, deep } from "../treeart.js";
export { rng, h2 };
export { standRing } from "../treeart.js";

// the deep wood's broadleaves: value down and a cool mix, so red / orange / gold sit in shadow (conifers keep deep())
const deepLeaf = (c, dk) => { if (!dk) return c; const a = hx2(c), b = [42, 58, 68], v = dk > 1 ? 0.62 : 0.8, t = dk > 1 ? 0.24 : 0.12; return "#" + a.map((x, i) => Math.round(x * v * (1 - t) + b[i] * t).toString(16).padStart(2, "0")).join(""); };

// ====================================================================================================
// IRON MARCHES OVERHAUL, CONCEPT ROUND 1: TREES (2026-11-28; art/briefs/overhaul-iron-round1.md, panel 2)
// The crown(), bark(), trunk() with its root flares, leafMat, fillVar, dressMasses and SWAY are the Greenwood's approved
// treatment 4 (../treeart.js, imported). Below: the Iron set in LATE
// AUTUMN: Scots pine (orange upper bark, a flat cloud-pad crown), spruce (dark tiers), the wind-bent thorn (bare,
// a few rust leaves and red haws), the larch (gold, sparse tiers), and the ground cover (bracken, heather).
// Concept only: nothing in src/ imports this.
// ====================================================================================================
export const IP = {
  barkLo: "#4a3c36", barkHi: "#a9582f", barkMid: "#6e4c40", barkThorn: "#3a302e", barkLarch: "#7a6450",
  spruce: ["#2d4b43", "#264238"], pine: ["#2f4d42", "#294539"],
  larch: ["#dcae3c", "#c8962f", "#b87a2a"], thorn: ["#8a5a38", "#7a4a30", "#9a6a3c"], haw: "#cc3a2c",
};
const SPRUCE_T = { ...T4, gaps: 0.12, sky: 0.05, broken: 0.4 };

// one species per function; k size, dk wood depth 0..2 (darker), seed, o { lean (art px at the top, + = right), flag, flare, leafy }
// the trunk follows the crown's sway: the same whole-pixel lean at height y that swayMasses gives the masses (top = the highest mass)
const swx = (y, top) => (SWAY.at ? Math.round(SWAY.at(0) * Math.pow(Math.min(1, Math.max(0, -y) / top), 1.3)) : 0);
// the oak, three colour steps toward orange (the owner picks): 0 russet-orange, 1 amber-orange, 2 bright orange-copper
const OAKS = [["#a8622c", "#b8722e", "#98562a"], ["#c4742c", "#d48434", "#b4642a"], ["#d8842c", "#e49a3c", "#c4722a"]];
export const IRON = {
  // Scots pine: a tall bare trunk, dark below, ORANGE above, the crown a few flat cloud pads
  scots(k = 1, dk = 0, seed = 3, o = {}) {
    const T = { ...T4, gaps: 0.3, sky: 0.16, leaf: 2.6 }, V = fillVar(seed), L = (o.lean || 0) * k, side = h2(seed, 8, 4) < 0.5 ? -1 : 1;
    const hgt = (o.tall || 1) * k;
    return sprite(Math.ceil(210 * k + Math.abs(L) * 2 + Math.abs(o.sway || 0) * 2), Math.ceil(196 * hgt), 10, T, (P) => {
      const lo = mat(IP.barkLo), mdb = mat(IP.barkMid), hi = mat(IP.barkHi, { contrast: 1.1 }), lf = leafMat(deep(IP.pine[0], dk), { contrast: 1.12 }), lf2 = leafMat(deep(IP.pine[1], dk), { contrast: 1.12 }), un = mat(IP.pine[1]);
      const bend = (h2(seed, 3, 5) - 0.5) * 9 * k;
      const TP = 154 * hgt, p1 = [bend + L * 0.06 + swx(-44 * hgt, TP), -44 * hgt], p2 = [bend * 0.5 + L * 0.3 + swx(-88 * hgt, TP), -88 * hgt], p3 = [L * 0.62 + swx(-124 * hgt, TP), -124 * hgt];
      P.body(WOOD); trunk(P, [0, 0], 5.2 * k, [p1, p2, p3], [4.2 * k, 3.3 * k, 2.4 * k], lo, 40, seed, o.flare);
      bark(P, [[p1[0], p1[1] + 6 * k], [p2[0], p2[1] + 6 * k]], [3.4 * k, 2.9 * k], mdb, 41, { strokes: false, weld: 0 });
      bark(P, [[p2[0] * 0.95, p2[1] + 4 * k], p2, p3], [2.8 * k, 2.5 * k, 1.8 * k], hi, 42, { strokes: false, weld: 0 });
      const tips = [[-26 * k + L * 0.7, -130 * hgt], [24 * k + L * 0.9, -136 * hgt], [L * 0.75, -148 * hgt]];
      for (const t of tips) bark(P, [[p3[0], p3[1] + 8], [t[0] + swx(t[1], TP), t[1]]], [2.2 * k, 1.2], hi, 41, { strokes: false });
      const lowT = [p2[0] - swx(-88 * hgt, TP) + side * 22 * k, p2[1] - 8 * k];
      bark(P, [[p2[0], p2[1] + 3], [lowT[0] + swx(lowT[1], TP), lowT[1]]], [2.4 * k, 1.1], lo, 41, { strokes: false });
      const lw = (n) => (h2(seed, n, 9) - 0.5);
      const M = [
        { x: tips[0][0] - 4 * k, y: tips[0][1] - 2 * k, rx: 25.5 * k, ry: 13.5 * k, z: 58 }, { x: tips[0][0] + 12 * k, y: tips[0][1] - 9 * k, rx: 19.5 * k, ry: 12.8 * k, z: 63 },
        { x: tips[1][0] + 2 * k, y: tips[1][1] + 1 * k, rx: 27.0 * k, ry: 14.2 * k, z: 60 }, { x: tips[1][0] - 12 * k, y: tips[1][1] - 8 * k, rx: 18.0 * k, ry: 12.0 * k, z: 65 },
        { x: tips[2][0] + lw(1) * 10 * k, y: tips[2][1] - 6 * k, rx: 24.0 * k, ry: 15.0 * k, z: 66 }, { x: tips[2][0] + 14 * k, y: tips[2][1] + 7 * k, rx: 15.0 * k, ry: 10.5 * k, z: 62 },
        { x: lowT[0], y: lowT[1] - 3 * k, rx: 21.0 * k, ry: 11.2 * k, z: 56 }, { x: lowT[0] - side * 14 * k, y: lowT[1] + 5 * k, rx: 13.5 * k, ry: 9.0 * k, z: 54 },
      ].map((m, i) => ({ ...m, m: i % 2 ? lf2 : lf, bias: -Math.min(1, dk), split: 1 }));
      P.body(0); clothe(P, dressMasses(M, V, k), T, V, seed, un);
    });
  },
  // spruce: dark narrow tiers; o.lean leans the whole tree, o.flag skews the tiers to one side (a wind-flagged crown)
  spruce(k = 1, dk = 0, seed = 7, o = {}) {
    const T = SPRUCE_T, L = (o.lean || 0) * k, fg = o.flag || 0, n = o.tiers || 7, tall = (o.tall || 1) * 118 * k;
    return sprite(Math.ceil(92 * k + Math.abs(L) * 2), Math.ceil(tall + 22 * k), 8, T, (P) => {
      const bk = mat(IP.barkLo), lf = leafMat(deep(IP.spruce[0], dk), { contrast: 1.15 }), lf2 = leafMat(deep(IP.spruce[1], dk), { contrast: 1.15 });
      P.body(WOOD); trunk(P, [0, 0], 4 * k, [[L * 0.1, -24 * k]], [3.3 * k], bk, 40, seed, o.flare); P.body(0);
      const hem0 = -9 * k, sw = o.wide || 1;
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1), hem = hem0 - tall * 0.8 * (i / n), hw = (31 - 23 * f) * k * sw * (0.9 + h2(i, seed, 2) * 0.2);
        const top = i === n - 1 ? hem0 - tall : hem - hw * 1.3 - 5 * k;
        const x = L * Math.pow(Math.min(1, (-hem) / tall), 1.4) + (o.sway || 0) * Math.pow(Math.min(1, (-hem) / tall), 1.3) + fg * hw * 0.22 + (h2(i, seed, 5) - 0.5) * 2 * k;
        const M = { tier: 1, x, top, hem, hw, m: i % 2 ? lf2 : lf, z: 40 + i * 6, bias: -Math.min(1, dk) };
        P.part(); crown(P, M, T, seed * 7 + i, sunL());
      }
    });
  },
  // wind-bent thorn: a twisted trunk leaning with the wind, bare boughs, a few rust leaf clumps, red haws
  thorn(k = 1, dk = 0, seed = 5, o = {}) {
    const L = (o.lean ?? 24) * k, leafy = o.leafy ?? 0.32, T = { ...T4, gaps: 0.3, sky: 0.22, leaf: 2.6, split: 1 }, V = fillVar(seed), R = rng(seed * 31 + 7);
    return sprite(Math.ceil(210 * k + Math.abs(L) * 3), Math.ceil(110 * k), 8, T, (P) => {
      const bk = mat(IP.barkThorn), haw = mat(IP.haw, { contrast: 1 }), lm = IP.thorn.map((c) => leafMat(c, { contrast: 1.1 })), un = mat(IP.thorn[1]);
      const TT = 62 * k, f0 = [L * 0.5 + swx(-34 * k, TT), -34 * k], pts = [[-2.5 * k + L * 0.12 + swx(-13 * k, TT), -13 * k], [3 * k + L * 0.3 + swx(-25 * k, TT), -25 * k], f0];
      P.body(WOOD); trunk(P, [0, 0], 4.6 * k, pts, [3.8 * k, 3.1 * k, 2.6 * k], bk, 40, seed, o.flare ?? 1);
      const tips = [], bows = [];
      const spread = [[-16, -56, 0.5], [16, -74, 1], [44, -58, 0.8]];
      spread.forEach(([x, y, w], i) => {
        const tx0 = x * k + L * (0.6 + 0.5 * w), ty = y * k + (R() - 0.5) * 6 * k, tx = tx0 + swx(ty, TT);
        const mid = [(f0[0] + tx) / 2 + (R() - 0.5) * 9 * k, (f0[1] + ty) / 2 + 6 * k];
        bark(P, [[f0[0], f0[1] + 3], mid, [tx, ty]], [3.8 * k, 2.8 * k, 1.5], bk, 41, { strokes: false });
        tips.push([tx0, ty]); bows.push([f0[0], f0[1], tx, ty]);
        for (let q = 0; q < 1; q++) { const a = -0.4 - R() * 2.0 + (x > 0 ? 0.6 : -0.3), l = (9 + R() * 8) * k; bark(P, [[tx, ty], [tx + Math.cos(a) * l * 0.6, ty + Math.sin(a) * l * 0.6 - 1], [tx + Math.cos(a) * l, ty + Math.sin(a) * l]], [1.2, 0.9, 0.7], bk, 41, { strokes: false, weldRoot: 3 }); tips.push([tx + Math.cos(a) * l, ty + Math.sin(a) * l]); }
      });
      P.body(0);
      // sparse rust leaf: many SMALL flat clumps strung along the outer boughs (not balls on the tips), riding the sway
      // ONE flat wind-combed leaf pad of dull rust on the lee side (no beads, no scattered clumps)
      { const lt = tips.reduce((m, t) => (t[0] > m[0] ? t : m), tips[0]), pad = [{ x: lt[0] - 4 * k, y: lt[1] - 3 * k, rx: 14 * k, ry: 4.4 * k, m: lm[0], z: 60, bias: 0, split: 1 }, { x: lt[0] + 6 * k, y: lt[1] - 1 * k, rx: 8 * k, ry: 3 * k, m: lm[2], z: 61, bias: 0, split: 1 }];
        if (leafy > 0.05) clothe(P, dressMasses(pad, V, k), { ...T, gaps: 0.08, sky: 0.06, edge: 2.4 }, V, seed, un); }
    });
  },
  // larch: its OWN tree (not a recoloured conifer): a thin straight trunk you can see, short drooping wispy tufts of gold
  // needle on uneven side branches, a ragged narrow spire with sky and ground showing through
  larch(k = 1, dk = 0, seed = 11, o = {}) {
    const T = T4, L = (o.lean || 0) * k, tall = 118 * k * (o.tall || 1), R = rng(seed * 13 + 5), sw = o.sway || 0;
    return sprite(Math.ceil(76 * k + Math.abs(L) * 2 + Math.abs(sw) * 2), Math.ceil(tall + 18 * k), 6, T, (P) => {
      const bk = mat(IP.barkLarch), lit = mat(deepLeaf("#d4b255", dk), { contrast: 1.1 }), mid = mat(deepLeaf("#bf9b45", dk), { contrast: 1.1 }), gr = mat(deepLeaf("#98984a", dk), { contrast: 1.1 }), gr2 = mat(deepLeaf("#8a9044", dk), { contrast: 1.1 }), rs = mat(deepLeaf("#a87840", dk), { contrast: 1.1 });
      const lx = (y) => L * Math.pow(Math.min(1, -y / tall), 1.3) + sw * Math.pow(Math.min(1, -y / tall), 1.3);
      P.body(WOOD); trunk(P, [0, 0], 1.9 * k, [[lx(-30 * k) * 0.5, -30 * k], [lx(-70 * k), -70 * k], [lx(-tall), -tall]], [1.5 * k, 1.1 * k, 0.6], bk, 40, seed, o.flare ?? 2); P.body(0);
      const mats = [lit, mid, gr, gr2, rs];
      // three or four GAPS (bands with no tufts) so the trunk shows; tufts alternate sides and droop unevenly
      const gaps = [0.2 + R() * 0.08, 0.42 + R() * 0.06, 0.62 + R() * 0.06, 0.8 + R() * 0.05];
      let flip = R() < 0.5 ? 1 : -1;
      for (let y = -26 * k; y > -tall; y -= 2.2 * k + R() * 2 * k) {
        const t = (-y - 26 * k) / (tall - 26 * k);
        if (gaps.some((g) => Math.abs(t - g) < 0.028)) continue;
        const wmax = (4 + 19 * Math.sin(Math.min(1, t * 1.25 + 0.1) * Math.PI * 0.5) * (1 - 0.82 * t * t)) * k;
        flip = -flip;
        for (const side of R() < 0.55 ? [-1, 1] : [flip]) {
          if (R() < 0.08) continue;
          const len = wmax * (0.4 + R() * 0.8), droop = 0.3 + R() * 0.7, x0 = lx(y), n = Math.max(2, Math.round(len));
          for (let q = 1; q <= n; q++) {
            const f = q / n, X = Math.round(x0 + side * q), Y = Math.round(y + q * droop * 0.7);
            if (q > 1 || R() < 0.4) P.dot(X, Y, bk, 41, { n: [side * 0.3, 0.2, 0.9], noLine: true });
            const sn = 2 + ((R() * 3) | 0);
            for (let m = 0; m < sn; m++) { const sx = X + ((R() * 3) | 0) - 1, sl = 1 + ((R() * (3 + 6 * f)) | 0); for (let d = 0; d <= sl; d++) { const lm = mats[(f < 0.5 && R() < 0.6 ? 2 + ((R() * 2) | 0) : (side < 0 ? 0 : 1) + ((R() * 2) | 0) + (R() < 0.15 ? 3 : 0)) % 5]; P.dot(sx, Y + d - 1, lm, 50 + q * 0.01, { n: [side * 0.35, 0.1 + d * 0.15, 0.85], bias: (side < 0 && d === 0 ? 1 : 0) - (d > 1 ? 1 : 0), noLine: true }); } }
          }
        }
      }
      for (let n = 0; n < 4; n++) P.dot(lx(-tall) + ((R() * 3) | 0) - 1, -tall + ((R() * 8) | 0), mats[n % 2], 52, { n: [-0.2, -0.2, 0.9], noLine: true });
    });
  },
  // ---- the broadleaves (late autumn): the only colour in the Iron wood ----
  // silver birch: white stems with dark marks, SMALL thinning pale-gold masses
  birch(k = 1, dk = 0, seed = 5, o = {}) {
    const T = { ...T4, gaps: 0.32, sky: 0.22, leaf: 2.6, split: 1 }, V = fillVar(seed), SK = skelOf(V, k), L = (o.lean || 0) * k;
    return sprite(Math.ceil(120 * k + Math.abs(L) * 2), Math.ceil(168 * k), 10, T, (P) => {
      const bk = mat("#e6e2d4"), mk = mat("#3a3034"), ms = ["#e2c44c", "#d0b048", "#dcc058"].map((c) => leafMat(deepLeaf(c, dk), { contrast: 1.1 })), un = mat("#b89a3a");
      const stems = [[-7, 3, -12, 112, -3], [6, 0, 9, 126, 3], [14, 4, 20, 98, 4]];
      P.body(WOOD);
      stems.forEach(([x0, y0, x1, h, bend], n) => {
        const top = SK(x1 * k + L, (y0 - h) * k, n + 1, Math.abs(x1) / 34), mid = SK((x0 + bend) * k + L * 0.4, (y0 - h * 0.5) * k, 0, 0.5);
        trunk(P, [x0 * k, y0 * k], 2.8 * k, [mid, top], [2.3 * k, 1.1], bk, 40 + y0, seed * 3 + n, 2);
        for (let t = 0.06; t < 0.85; t += 0.09 + h2(n, t * 100, seed) * 0.08) { const y = y0 * k + (top[1] - y0 * k) * t, x = x0 * k + (top[0] - x0 * k) * t + bend * k * Math.sin(t * Math.PI) * 0.5; P.line(x - 2, y, x + (h2(n, t * 99, 3) > 0.5 ? 1 : 0), y, mk, 41 + y0, { wrap: true }); }
      });
      const M = [[-20, -104, 12, 9], [-12, -86, 13, 9], [8, -122, 13, 10], [14, -100, 14, 9.5], [-4, -70, 11, 7], [28, -90, 11, 8], [-26, -76, 9, 6.5]];
      const MM = dressMasses(M.map(([mx, my, rx, ry], i) => ({ x: mx * k + L * 0.8, y: my * k, rx: rx * k, ry: ry * k, m: ms[i % 3], z: 60 + i * 4, bias: -Math.min(1, dk), split: 1, noUnder: true })), V, k);
      P.body(0); clothe(P, MM, T, V, seed, un);
    });
  },
  // rowan: a slim grey trunk, rust-orange masses, berries as 2-3 pixel clusters (never balls)
  rowan(k = 1, dk = 0, seed = 6, o = {}) {
    const T = { ...T4, gaps: 0.2, sky: 0.12, leaf: 2.8, split: 1 }, V = fillVar(seed), SK = skelOf(V, k), L = (o.lean || 0) * k, R = rng(seed * 17 + 3);
    return sprite(Math.ceil(110 * k + Math.abs(L) * 2 + Math.abs(o.sway || 0) * 2), Math.ceil(120 * k), 8, T, (P) => {
      const bk = mat("#6c5c52"), ms = ["#a8442a", "#963a26", "#b85a2c"].map((c) => leafMat(deepLeaf(c, dk), { contrast: 1.1 })), un = mat("#8a3c26"), brr = mat("#c83a2c", { contrast: 1 });
      const TR0 = 88 * k, shf = (pt) => [pt[0] + swx(pt[1], TR0), pt[1]], FK = shf(SK(L * 0.5, -40 * k)), BL = shf(SK(-16 * k + L * 0.7, -62 * k, 1, 0.7)), BR = shf(SK(16 * k + L * 0.9, -66 * k, 2, 0.8)), BT = shf(SK(L * 0.8, -76 * k, 3, 0.3));
      P.body(WOOD); trunk(P, [0, 0], 4 * k, [shf(SK(-1 * k + L * 0.2, -22 * k)), FK], [3.3 * k, 2.8 * k], bk, 40, seed, o.flare ?? 3);
      for (const t of [BL, BR, BT]) bark(P, [FK, t], [2.2 * k, 1.1], bk, 41, { strokes: false });
      const M = [[-18, -72, 15, 11], [18, -74, 15, 11], [0, -88, 16, 11], [-4, -62, 13, 8]].map(([x, y, rx, ry], i) => ({ x: x * k + L * 0.85, y: y * k, rx: rx * k, ry: ry * k, m: ms[i % 3], z: 60 + i * 4, bias: -Math.min(1, dk), split: 1 }));
      P.body(0); const DM = dressMasses(M, V, k); clothe(P, DM, T, V, seed, un);
      for (let n = 0; n < 5; n++) { const m = DM[n % DM.length], a = -2.6 + R() * 2.2, x = Math.round(m.x + (m._dx || 0) + Math.cos(a) * m.rx * 0.7), y = Math.round(m.y + Math.sin(a) * m.ry * 0.5 + 2); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]].slice(0, 2 + (n & 1))) P.dot(x + dx, y + dy, brr, 95, { n: [-0.3, -0.4, 0.8], noLine: true }); }
    });
  },
  // oak: a stout trunk and big russet-brown crowns held late (dense, ragged)
  oak(k = 1, dk = 0, seed = 8, o = {}) {
    const T = { ...T4, gaps: 0.1, sky: 0.06, leaf: 3, split: 2 }, V = fillVar(seed), SK = skelOf(V, k), L = (o.lean || 0) * k;
    return sprite(Math.ceil(170 * k + Math.abs(L) * 2), Math.ceil(140 * k), 10, T, (P) => {
      const bk = mat("#54463a"), ms = (OAKS[o.step ?? 1]).map((c) => leafMat(deepLeaf(c, dk), { contrast: 1.12 })), un = mat("#6a3a1e");
      const FK = SK(L * 0.4, -44 * k);
      P.body(WOOD); trunk(P, [0, 0], 7 * k, [SK(-1 * k, -24 * k), FK], [6 * k, 5.2 * k], bk, 40, seed, o.flare ?? 0);
      [[-30, -66], [28, -64], [0, -80]].forEach(([x, y], i) => bark(P, [FK, SK(x * 0.5 * k + L * 0.5, (y + 14) * k, 0, 0.4), SK(x * k + L * 0.8, y * k, i + 1, 0.5)], [4 * k, 2.8 * k, 1.5], bk, 41, { strokes: false, weldRoot: 8 * k }));
      const M = [[-32, -78, 26, 20], [30, -76, 26, 20], [0, -98, 30, 21], [-2, -66, 22, 13], [-52, -62, 14, 10], [50, -60, 14, 10]].map(([x, y, rx, ry], i) => ({ x: x * k + L * 0.8, y: y * k, rx: rx * k, ry: ry * k, m: ms[i % 3], z: 58 + i * 3, bias: -Math.min(1, dk) }));
      P.body(0); clothe(P, dressMasses(M, V, k), T, V, seed, un);
    });
  },
  // aspen: tall, slim, a greenish-white stem and a narrow column of BRIGHT yellow masses (it trembles in the wind loop)
  aspen(k = 1, dk = 0, seed = 9, o = {}) {
    const T = { ...T4, gaps: 0.2, sky: 0.16, leaf: 2.6, split: 1 }, V = fillVar(seed), L = (o.lean || 0) * k;
    return sprite(Math.ceil(90 * k + Math.abs(L) * 2 + Math.abs(o.sway || 0) * 2), Math.ceil(168 * k), 8, T, (P) => {
      const bk = mat("#b4b8a0"), mk = mat("#4a4a40"), ms = ["#d8b840", "#c8a638", "#e0c85a"].map((c) => leafMat(deepLeaf(c, dk), { contrast: 1.08 })), un = mat("#b89a2c");
      P.body(WOOD); const TA = 142 * k; trunk(P, [0, 0], 3.2 * k, [[L * 0.2 + swx(-46 * k, TA), -46 * k], [L * 0.55 + swx(-92 * k, TA), -92 * k], [L * 0.9 + swx(-128 * k, TA), -128 * k]], [2.6 * k, 2 * k, 1.2], bk, 40, seed, o.flare ?? 1);
      for (let t = 0.1; t < 0.6; t += 0.11 + h2(seed, t * 100, 3) * 0.06) { const sxm = swx(-128 * k * t, TA); P.line(-2 + L * 0.6 * t + sxm, -128 * k * t, 1 + L * 0.6 * t + sxm, -128 * k * t, mk, 41, { wrap: true }); }
      const M = [[-4, -64, 15, 8], [6, -82, 15, 8.5], [-6, -100, 14, 8.5], [4, -118, 13, 8], [0, -134, 10, 6], [-14, -88, 9, 6], [16, -106, 9, 6]].map(([x, y, rx, ry], i) => ({ x: x * k + L * (0.5 + 0.5 * (-y / 140)), y: y * k, rx: rx * k, ry: ry * k, m: ms[i % 3], z: 60 + i * 3, bias: -Math.min(1, dk), split: 1, noUnder: true }));
      P.body(0); clothe(P, dressMasses(M, V, k), T, V, seed, un);
    });
  },
};
export const IREACH = { scots: [74, 26], spruce: [54, 22], thorn: [30, 30], birch: [52, 24], rowan: [40, 22], oak: [44, 34], aspen: [60, 18], larch: [54, 16] };

// ---- ground cover, painted straight onto the canvas in ART px (the caller scales 0.5) ----
// bracken: rust fronds (short strokes fanned out), lit from the upper left, three tones; wind > 0 combs them right
const BR = [["#8a4a22", "#a85a2a", "#c87a36"], ["#7c3e22", "#9a4e28", "#b8683a"]];
export function bracken(ctx, px, py, rx, seed, wind = 0, dense = 1) {
  const r = rng(seed), ry = Math.max(3, rx * 0.5), N = Math.round(rx * 1.7 * dense);
  for (let n = 0; n < N; n++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.95, x = Math.round(px + Math.cos(a) * d * rx), y = Math.round(py + Math.sin(a) * d * ry);
    const T = BR[(r() * 2) | 0], len = 3 + ((r() * 3) | 0), lean = Math.round(wind + (r() - 0.5) * 1.6);
    ctx.fillStyle = "rgba(40,24,18,0.35)"; ctx.fillRect(x - 1, y + 1, len + 1, 1);                  // the contact shade
    for (let q = 0; q < len; q++) { ctx.fillStyle = T[q < 1 ? 0 : q < len - 1 ? 1 : 2]; ctx.fillRect(x + Math.round(lean * q * 0.4), y - q, 1, 1); if (q > 0 && q < len - 1) { ctx.fillStyle = T[(q + (x & 1)) % 3]; ctx.fillRect(x + Math.round(lean * q * 0.4) - 1 + 2 * ((q + n) & 1), y - q, 1, 1); } }
  }
}
// heather: low dithered mounds, purple-brown with a pale lit lip and a few dry gold stems
const HE = ["#4e3a52", "#5f4864", "#735a76", "#8c7490"];
export function heather(ctx, px, py, rx, seed, dense = 1) {
  const r = rng(seed), ry = Math.max(2, rx * 0.46), N = Math.max(2, Math.round(rx / 5 * dense));
  for (let n = 0; n < N; n++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.85, cx = px + Math.cos(a) * d * rx, cy = py + Math.sin(a) * d * ry, mr = 3 + ((r() * 4) | 0), mh = Math.max(2, Math.round(mr * 0.5));
    for (let j = -mh; j <= 0; j++) for (let i = -mr; i <= mr; i++) {
      const u = i / mr, v = j / mh, dd = u * u + v * v;
      if (dd > 1) continue;
      const tl = (-u * 0.5 - v * 0.9) * 0.6 + r() * 0.5 - 0.1;       // light from the upper left
      ctx.fillStyle = HE[tl > 0.62 ? 3 : tl > 0.4 ? 2 : tl > 0.15 ? 1 : 0];
      if (dd > 0.55 && ((i + j) & 1) && r() < 0.6) continue;
      ctx.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1);
    }
    ctx.fillStyle = "rgba(30,20,34,0.3)"; ctx.fillRect(Math.round(cx - mr + 1), Math.round(cy + 1), mr * 2, 1);
    if (r() < 0.4) { ctx.fillStyle = "#b09a4a"; ctx.fillRect(Math.round(cx + (r() - 0.5) * mr), Math.round(cy - mh - 1), 1, 1); }
  }
}
// fallen leaves lying under a broadleaf
export function leafLitter(ctx, px, py, rx, seed, cols) {
  const r = rng(seed), ry = rx * 0.5;
  for (let n = 0; n < rx * rx * 0.2; n++) { const a = r() * 6.283, d = Math.pow(r(), 0.7), x = Math.round(px + Math.cos(a) * d * rx), y = Math.round(py + Math.sin(a) * d * ry); ctx.fillStyle = cols[(r() * cols.length) | 0]; ctx.fillRect(x, y, r() < 0.3 ? 2 : 1, 1); }
}

// the crimson / rust shrub carpet (huckleberry) with olive between: low mottled clumps, lit from the upper left
const SH = [["#46282e", "#622c36", "#84343e", "#a04c4a"], ["#583a2c", "#744a2c", "#98602e", "#b27a42"]];
export function shrub(ctx, px, py, rx, seed, dense = 1) {
  const r = rng(seed), ry = Math.max(3, rx * 0.5), N = Math.round(rx * 2.2 * dense);
  for (let n = 0; n < N; n++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.95, cx = px + Math.cos(a) * d * rx, cy = py + Math.sin(a) * d * ry, T = SH[r() < 0.6 ? 0 : 1], mr = 2 + ((r() * 3) | 0);
    if (r() < 0.25) { ctx.fillStyle = r() < 0.5 ? "#6a7438" : "#58642f"; ctx.fillRect(Math.round(cx - 2), Math.round(cy), 4 + ((r() * 3) | 0), 1); }
    for (let j = -1; j <= 1; j++) for (let i = -mr; i <= mr; i++) {
      const u = i / mr, v = j / 1.5; if (u * u + v * v > 1 || r() < 0.18) continue;
      const tl = (-u * 0.5 - v * 0.7) * 0.6 + r() * 0.45;
      ctx.fillStyle = T[tl > 0.55 ? 3 : tl > 0.3 ? 2 : tl > 0.05 ? 1 : 0]; ctx.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1);
    }
  }
}
// a pale granite boulder: stacked loaves, lit top, mid south face, shaded east shoulder
export function boulder(ctx, px, py, w, seed) {
  const r = rng(seed), h = Math.max(3, Math.round(w * 0.5));
  const loaf = (cx, cy, rw, rh) => {
    for (let j = -rh; j <= 0; j++) for (let i = -rw; i <= rw; i++) {
      const u = i / rw, v = j / rh, dd = u * u + v * v; if (dd > 1) continue;
      const l = -u * 0.55 - v * 0.8 + (r() - 0.5) * 0.18, edge = dd > 0.8 && (j > -rh * 0.3 || i > 0);
      ctx.fillStyle = edge ? "#5c5a62" : l > 0.62 ? "#f0eee6" : l > 0.3 ? "#d4d2ca" : l > -0.1 ? "#aeacaa" : "#86848a"; ctx.fillRect(Math.round(cx + i), Math.round(cy + j), 1, 1);
    }
    ctx.fillStyle = "rgba(40,30,40,0.35)"; ctx.fillRect(Math.round(cx - rw + 1), Math.round(cy + 1), rw * 2, 1);
  };
  loaf(px, py, w, h); if (w > 6) loaf(px + (r() < 0.5 ? -w * 0.5 : w * 0.45), py + 1, Math.round(w * 0.55), Math.round(h * 0.7));
}
