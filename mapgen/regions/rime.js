// ============ THE WORLD MAP: the Rimewater (skin + the area's own layers; the paint run, 2026-12-14) ============
// Tones from the approved patch, concept/worldmap/style-rime-r2.js (SNOW, ROCK, GRAV, SEA, SEAB, MILK, ROAD, INK).
// Winter: snow in flat tones, rock by the rock rule, a navy sea with a white waterline, milky glacial rivers.
//
// The area's own layers (the Rimewater lead, paint run phase 2). world.js's ground layer decides snow / rock / face by
// terrain; these repaint the COLD country (the same cold test the ground uses, >= 0.5) inside the Rimewater's own
// samples only, so the warm fringe and every other region keep the ground's colours:
//   rime:snow   (before "water")  the snow given small-scale relief: wind drifts lit and in lee, crisp lee shapes,
//               sastrugi flecks; rock by the rock rule (lit face, mid, shade, cracks, crag courses, snow on ledges and
//               tops) and small outcrops in the snowfields; the coast faces as snow-plastered cliffs with rock ribs and
//               a shingle strand at the waterline (not one dark rim); the thawed valley floors as tundra under broken
//               snow patches (not bands along the river); the Greywall's corner at the bay as separate peaks
//               (snow-capped summits over rock, scree and fell).
//   rime:ice    (before "banks")  the lakes frozen (small ones whole, big ones with an ice rim and open water), drifted
//               snow and cracks on the ice; pack ice and floes along the cold north and east coasts.
// Everything is read from world values (seam-safe).
import { R, hx, clamp, lerp, sstep, vn, fbm, ridged, h2, grade, tint, mix, coldWander } from "../kit/core.js";
import { COAST_BY_K } from "../kit/relief.js";

const SNOW = R("#5c6497", "#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd");
const ROCK = R("#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e");
const GRAV = R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4");
const TUND = R("#4a4c3c", "#5e5e48", "#767254", "#8c8662", "#a29a70");
const FELL = R("#3a3432", "#4c4540", "#605850", "#776d62", "#8c8174");
const ICE = R("#4c6894", "#7898c0", "#a6c6de", "#cfe6f2", "#eef9fd");
const FLOE = R("#3e6688", "#7fa2c0", "#b9d2e4", "#dde9f2", "#f2f7fb");
const RID_RIME = 1, LAND = 0, SEA = 1, LAKE = 2;
const ALD_TARN = [1166, 350];                 // the glacier's lake: open water and floes (Glacier Foot paints it)

const coldOf = (S, k, x, y) => coldWander(S.cold[k], x, y);   // the same formula as world.js (kit/core.js)
const set = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const step = (ramp, t) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(t * (ramp.length - 1))))];

// the wind drifts: long ridges across the wind (from the north-west), a few units apart; d in 0..1
const WA = Math.cos(0.5), WB = Math.sin(0.5);
function drift(x, y) {
  const u = x * WA + y * WB, v = -x * WB + y * WA;
  return fbm(u / 9, v / 3.2, 611, 3) * 0.75 + vn(u / 3, v / 1.4, 613) * 0.25;
}
// the Greywall's corner by the bay (world.js's round-4 corner, mark 1)
const cornerK = (x, y) => sstep(985, 1010, x) * sstep(1215, 1190, x) * sstep(785, 810, y) * sstep(965, 945, y);

function snowLayer(S, W) {
  const { gw, gh, sun, px } = S, Lz = sun.L[2], sd = sun.dir, e = 0.35;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i;
    if (!S.land[k] || S.kind[k] !== LAND || S.region[k] !== RID_RIME || S.glac[k] > 0) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    const cold = coldOf(S, k, x, y); if (cold < 0.5) continue;
    const h = S.h[k] - (W.opt.plateau ? S.pl[k] : 0), sl = S.slope[k], nx = S.nx[k], ny = S.ny[k];
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), sunward = S.light[k] - Lz, north = Math.max(0, -ny);
    const C = COAST_BY_K[S.ck[k]], n1 = vn(x / 5, y / 5, 23) - 0.5, sh = S.shore[k] + n1 * 1.4;
    const facing = (nx * sd[0] + ny * sd[1]) / Math.max(0.08, Math.hypot(nx, ny));   // + toward the sun
    const crn = cornerK(x, y);
    let c = null, t = 0.5, snowy = 0, noTree = 0;

    // ---- the coast's face: snow-plastered cliff with rock ribs, a shingle strand at the waterline
    if (C && C.face > 0 && sh < C.face && h > 0.4) {
      noTree = 1;
      const rib = vn(x / 5, y / 14, 621) + (vn(x / 7, y / 7, 623) - 0.5) * 0.3;
      if (sh < 0.45 + vn(x / 3, y / 3, 625) * 0.5) { t = 0.45 + facing * 0.2 + n1 * 0.3; c = step(GRAV, t); }
      else if (rib > 0.7 && facing < 0.1) { t = 0.45 + facing * 0.35 + (h2(ax, ay >> 1, 627) - 0.5) * 0.2; c = step(ROCK, t); if (rib > 0.8 && facing < 0) c = ROCK[0]; }
      else { t = 0.62 + facing * 0.25 + (sh / C.face) * 0.15; c = step(SNOW, t); snowy = 1; }
      t = clamp(t);
    } else {
      // ---- rock: steep ground, high crests, and small outcrops in the snowfields
      const crest = ridged(x / 6, y / 6, 571, 2), knob = ridged(x / 7, y / 7, 631, 2), n14 = (fbm(x / 14, y / 14, 571, 2) - 0.5) * 0.3;
      const cornerRock = crn > 0.3 && (sl > 0.42 + n1 * 0.2 || (h > 30 && crest > 0.6));
      const rock = sl > 0.6 + n14 || (h > 13 && crest > 0.74) || (sl > 0.22 && knob > 0.9 - 0.1 * sstep(0.2, 0.5, sl)) || cornerRock;
      // ---- the snow: the ground's own decision, broken into patches where it thawed
      let isSnow = S.snow[k] === 1;
      const patch = fbm(x / 8, y / 8, 641, 3) + north * 0.35 - Math.max(0, sunward) * 1.5;
      // the thaw shows as snow worn thin (tussocks and stones through it), bare ground only on the warm fringe
      let thin = false;
      if (!isSnow) { isSnow = patch > 0.62 - 0.6 * sstep(0.55, 0.85, cold) || crn < 0.2 && S.dw[k] > 1.2; thin = isSnow; }
      else if (cold < 0.8 && patch < 0.3 && h < 10 && sl < 0.3) isSnow = false;   // a bare patch blown clear
      // snow lying on the rock: blotches on its flatter parts and its north side (the patches' white tops), never
      // contour stripes
      const sPatch = fbm(x / 7, y / 7, 633, 2) + (nz - 0.8) * 1.6 + north * 0.5 + (isSnow ? 0.12 : -0.1);
      const lit = sd[0] ? nx * Math.sign(sd[0]) : -nx;
      if (crn > 0.3 && h > 12 + (fbm(x / 20, y / 20, 655, 2) - 0.5) * 3) {
        // the Greywall's corner (Fable's rule): snow is the ground; rock only on the stood-up, camera-facing faces,
        // split lit / south / shaded; white summit caps, cols and couloirs separate the peaks
        const H = S.h[k], hr = W.heightAt;
        const ringOf = (r) => (hr(x + r, y) + hr(x - r, y) + hr(x, y + r) + hr(x, y - r) + hr(x + r * 0.7, y + r * 0.7) + hr(x - r * 0.7, y - r * 0.7) + hr(x + r * 0.7, y - r * 0.7) + hr(x - r * 0.7, y + r * 0.7)) / 8;
        const big = H - ringOf(18), fine = H - ringOf(5);
        const capC = big > 3.5 && h > 22, saddle = big < -2.5, gully = fine < -0.55 && sl > 0.3;
        const faceC = sl > 0.34 && ny > 0.18 && !capC && !saddle && !gully;
        noTree = 1;
        if (faceC) {
          t = lit > 0.2 ? 0.75 : lit < -0.2 ? 0.25 : 0.5;
          if (S.shade[k]) t = 0;
          if (px >= 4 && vn(x / 3.5, y / 1.2, 635) > 0.78) t += 0.25;
          c = step(ROCK, clamp(t));
        } else {
          snowy = 1;
          t = capC ? (lit > -0.1 ? 1 : 0.6) : (lit > 0 && !S.shade[k] ? 0.8 : 0.5);
          if (gully || saddle) t = Math.min(t, 0.6);
          c = step(SNOW, t);
        }
      } else if (rock && sPatch < 0.66) {
        noTree = 1;
        // the rock rule: lit face, mid south face, shaded east shoulder; broken ledges and a few cracks
        t = 0.6 + facing * 0.32 * sstep(0.03, 0.2, Math.hypot(nx, ny)) + (nz - 0.75) * 0.3 - (S.shade[k] ? 0.16 : 0);
        if (px >= 4) {
          const led = vn(x / 3.5, y / 1.2, 635);
          if (led > 0.72) t += 0.16; else if (led < 0.22) t -= 0.14;
          const cr = x / 1.7 + 1.6 * vn(x / 2, y / 3, 637);
          if (cr - Math.floor(cr) < 0.05 && led > 0.3 && facing < 0.3) t = 0.04;
        }
        if (sPatch > 0.58) t = Math.max(t, 0.55);          // the lit rim round a snow patch
        c = step(ROCK, clamp(t));
      } else if (rock) {
        noTree = 1; snowy = 1; t = 0.7 + facing * 0.22 + (S.shade[k] ? -0.25 : 0);
        c = step(SNOW, clamp(t, 0.3, 1));
      } else if (isSnow) {
        snowy = 1; noTree = h > 9 + n1 * 3 ? 1 : 0;
        // two flat tones with one crisp edge, from the basin-scale aspect (Fable): lit, or in lee; the drifts one step
        const hr = W.heightAt, gx = hr(x + 10, y) - hr(x - 10, y), gy = hr(x, y + 10) - hr(x, y - 10);
        const lee = (gx * sd[0] + gy * sd[1]) < -2.4 + (fbm(x / 16, y / 16, 645, 2) - 0.5) * 1.2;
        const t0 = 0.96 + sunward * 1.6;                                  // the slope's own light, kept inside each tone
        t = lee || S.shade[k] ? Math.min(0.6, Math.max(0.42, t0 - 0.36)) : Math.max(0.78, Math.min(1, t0));
        if (S.shade[k] && sl > 0.3) t = 0.4;
        if (px >= 2) {
          const dX = drift(x + e, y) - drift(x - e, y), dY = drift(x, y + e) - drift(x, y - e);
          const dl = -(dX * sd[0] + dY * sd[1]) / (2 * e) * 2.2;
          if (dl < -0.5) t -= 0.2;
        }
        // sastrugi flecks on the open snow, and scattered dark specks (stones, a shrub) on the thawing edge
        if (px >= 2 && t > 0.75 && h2(ax, ay, 647) < 0.012) t -= 0.25;
        t = clamp(t, 0.05, 1);
        c = step(SNOW, t);
        if (px >= 2 && h2(ax, ay, 649) < (thin ? 0.035 : 0) + 0.05 * sstep(0.62, 0.5, cold)) c = step(h2(ax, ay, 653) < 0.5 ? TUND : FELL, 0.3);
      } else {
        // the thawed country: tundra on the floors, fell on the slopes, gravel at the water; in mottled patches
        const g = fbm(x / 11, y / 11, 651, 3);
        if (C && sh < Math.max(C.sand || 0, 0.7) && h < 3) { c = step(GRAV, 0.55 + n1 * 0.4 + sunward); t = 0.55; noTree = 1; }
        else if (crn > 0.2) { const g2 = fbm(x / 22, y / 22, 657, 2); c = step(sl > 0.3 ? (g2 > 0.55 ? GRAV : FELL) : g2 > 0.5 ? TUND : FELL, 0.5 + lit * 0.25); t = 0.5; noTree = sl > 0.3 ? 1 : 0; }
        else {
          const rp = sl > 0.32 ? FELL : TUND;
          t = 0.5 + sunward * 2 + (g - 0.5) * 0.5 + n1 * 0.2;
          if (S.shade[k]) t -= 0.25;
          c = step(rp, clamp(t));
          if (S.dw[k] < 0.8 + n1 * 0.8) { c = step(GRAV, 0.6 + n1 * 0.3); noTree = 1; }   // a gravel margin by the water
        }
      }
    }
    if (!c) continue;
    set(S, k, grade(c, t, sun));
    S.snow[k] = snowy; if (noTree) S.noTree[k] = 1;
  }
}

// ---- ice on the lakes and the sea
// a world grid's value at (x, y), bilinear (the grids are 1 unit a cell, W.grid's origin)
function bilR(W, A, x, y) {
  const G = W.grid, fx = x - G.x0 - 0.5, fy = y - G.y0 - 0.5;
  let i = Math.floor(fx), j = Math.floor(fy); const tx = fx - i, ty = fy - j;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i > G.w - 2) i = G.w - 2; if (j > G.h - 2) j = G.h - 2;
  const k = j * G.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + G.w] * (1 - tx) + A[k + G.w + 1] * tx) * ty;
}
function fCell(x, y, sc, seed) {       // jittered cells: distance to the nearest centre, to the second, and the cell's hash
  const cx = Math.floor(x / sc), cy = Math.floor(y / sc);
  let d1 = 1e9, d2 = 1e9, id = 0;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const ci = cx + a, cj = cy + b, px = (ci + 0.15 + 0.7 * h2(ci, cj, seed)) * sc, py = (cj + 0.15 + 0.7 * h2(ci, cj, seed + 1)) * sc;
    const d = Math.hypot(x - px, y - py);
    if (d < d1) { d2 = d1; d1 = d; id = h2(ci, cj, seed + 2); } else if (d < d2) d2 = d;
  }
  return [d1, d2, id];
}
function iceLayer(S, W) {
  const { gw, gh, sun, px } = S;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, kind = S.kind[k];
    if (kind !== LAKE && kind !== SEA) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    if (kind === LAKE) {
      if (S.region[k] !== RID_RIME || coldOf(S, k, x, y) < 0.55 || S.mouthF[k] > 0) continue;
      if (Math.hypot(x - ALD_TARN[0], y - ALD_TARN[1]) < 26) continue;
      const d = S.depth[k], wid = S.wid[k] || 8;
      // small lakes frozen whole; a big one keeps open dark water in its middle behind a broken ice edge
      const rim = 5 + (vn(x / 4, y / 4, 661) - 0.5) * 3;
      if (wid > 12 && d > rim) continue;
      const [d1, d2] = fCell(x, y, 3.4, 663);
      let t = 0.72 + (vn(x / 6, y / 6, 665) - 0.5) * 0.25;
      if (d < 0.5 / Math.max(1, px / 4)) t = 0.98;                       // the snow lip on the shore
      else if (vn(x / 3, y / 2, 667) > 0.68) t = 0.98;                  // drifted snow on the ice
      if (px >= 2 && d2 - d1 < 0.22 && d > 0.8) t = 0.3;                 // cracks
      if (wid > 12 && d > rim - 0.7) t = 0.98;                           // the broken white edge to the open water
      set(S, k, grade(step(ICE, t), t, sun));
    } else {
      // pack ice: a cracked sheet hugging the north and east shores, breaking into floes farther out
      const cold = S.cold[k]; if (cold < 0.8 || y > 560) continue;
      // (phase 3, Fable) long open stretches all along the coast (no northward bias), the ice gathered in the bays and
      // never ringing a headland, big floes broken among smaller ones and brash, with warped (not straight) edges
      if (fbm(x / 60, y / 60, 691, 2) < 0.5) continue;                                // long open stretches
      const off = -S.shore[k]; if (off < 0.6 || off > 40) continue;
      if (S.way[k] < 7 && W.ways[S.wayI[k]]?.kind === "quay") continue;             // the harbours kept open
      if (W.quays && W.quays.some((q) => Math.hypot(x - q.tip[0], y - q.tip[1]) < 12)) continue;
      const enc = bilR(W, W.regW[RID_RIME], x, y);                                 // how much land wraps round: a bay
      const sheet = off < 4.5 + (vn(x / 9, y / 9, 677) - 0.5) * 5;
      const wx = x + (vn(x / 3, y / 3, 701) - 0.5) * 1.6, wy = y + (vn(x / 3, y / 3, 703) - 0.5) * 1.6;
      let cover = sstep(22, 3, off + (vn(x / 20, y / 20, 673) - 0.5) * 10) * sstep(0.8, 0.95, cold) * 0.85 * sstep(0.12, 0.32, enc);
      let cell;
      if (sheet) cell = fCell(wx, wy, 3.2, 671);
      else {
        cell = fCell(wx, wy, 11, 687);                                              // a big floe, kept now and then
        if (cell[2] >= 0.3) { if (off > 16) { cell = fCell(wx, wy, 2.2, 689); cover *= 0.5; } else cell = fCell(wx, wy, 4.2, 683); }
      }
      if (sheet && cover <= 0.02) continue;
      const [d1, d2, id] = cell;
      if (!sheet && id > cover) continue;
      const edge = d2 - d1, gap = sheet ? 0.18 : 0.4 + id * 1.2;
      let t = 0.95 + (vn(x / 2.5, y / 2.5, 675) - 0.5) * 0.12;
      if (sheet) {
        if (vn(x / 4, y / 1.5, 679) > 0.72) t = 0.7;                     // pressure ridges and blue ice on the sheet
        if (px >= 2 && edge < gap && vn(x / 5, y / 5, 685) > 0.55) t = 0.35;   // a few cracks
        if (off > 0.6 && -S.shore[k] < 0.6 + 0.5 / Math.max(1, px / 4)) t = 0.98;
      } else {
        if (edge < gap) continue;                                         // open water between the floes
        if (id > 0.6) t = 0.75;
        if (edge < gap + 0.5 / Math.max(1, px / 4)) t = 0.45;            // the floe's rim, in its own shade
      }
      const c = step(FLOE, t);
      set(S, k, grade(c, t, sun));
    }
  }
}

export default {
  id: "rime", name: "The Rimewater", season: "winter", ink: hx("#1a1626"),
  ground: {
    base: R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),          // SNOW
    alt: R("#5c6497", "#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3"),           // the blue-violet lee
    wet: R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),
    reed: R("#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),
    shore: R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4"),         // GRAV: shingle at the waterline
    high: null,
  },
  altK: 0.22, shoreW: 0.9, highFrom: 99, allSnow: true,
  rock: R("#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e"),
  scree: R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4"),
  snow: R("#5c6497", "#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"),
  // where the cold country is NOT under snow (fix round 1): tundra on the floors, fell on the slopes
  tundra: R("#4a4c3c", "#5e5e48", "#767254", "#8c8662", "#a29a70"),
  fell: R("#3a3432", "#4c4540", "#605850", "#776d62", "#8c8174"),
  ice: R("#4c6894", "#7898c0", "#a6c6de", "#cfe6f2", "#eef9fd"),                // glacier ice: blue in the crevasses
  snowline: 0, rockSlope: 0.65, rockline: 99, treeline: 9,
  sea: R("#eef5fb", "#5690a8", "#24506f", "#1b3a58", "#142a43"),             // the waterline, then SEAB
  river: R("#a8d4cc", "#5aa0a4", "#2f6c79"),                                 // MILK
  lake: R("#a8d4cc", "#356c88", "#1b3a58"),
  road: R("#6d6f90", "#8587a6", "#9ea1bc", "#b8bbd0", "#d0d3e2"),            // packed snow
  layers: [
    { name: "snow", before: "water", fn: snowLayer },
    { name: "ice", before: "banks", fn: iceLayer },
  ],
};
