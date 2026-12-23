// ============ THE WORLD MAP: Glacier Foot (the Rimewater's level 8, the mid-chapter boss seat; the paint run, 2026-12-14) ============
// The Rime Jarl's RING-FORT by the glacier's snout: a timber palisade ring on a rock knoll south-west of the Ald Tarn,
// the jarl's great hall inside (smoke, crossed gables, banners), longhouses round a short street from the south gate,
// a tall gate tower, and a stockaded war camp of hide tents to the south-west; the knoll's rock face below the ring,
// a scree skirt, lateral moraines at the glacier's foot, its ice tongue calving into the tarn, floes on the tarn.
// Look and recipes: concept/worldmap/style-rime-r2.js (longhouse, palisade, gatehouse, watchtower, banner, tent,
// boulder, the smoke); never its positions. The ONLY round wall ring in the Rimewater (Jarlshall is a long hall on a
// rock above a fjord; keep this one a ring by the ice).
// Seam safety: every decision is a world function (h2 / vn on world cells and world coordinates); the sprites are
// built once (cached by sun side and px) and emitted whole for every window whose Q holds their foot.
import { R, hx, mix, tint, clamp, h2, vn, bay, pick, dSeg } from "../kit/core.js";
import { sprite, sset, cached, sunLeft, flip } from "../kit/stamp.js";
import * as WM from "../world.js";

// ------------------------------------------------------------ the plan (world units)
const C = { x: 1150, y: 365.2 }, RX = 11.5, RY = 7;          // the ring's centre and radii (the knoll's top)
const GATE_A = Math.PI / 2;                                   // the south gate (a cross-screen stretch)
// the ring is not a plain oval: a slow wobble, a little flattened on the tarn side
const rr = (a) => 1 + 0.065 * Math.sin(2 * a + 0.7) + 0.045 * Math.sin(3 * a + 1.9) - 0.04 * Math.max(0, Math.cos(a + 0.9));
const ringPt = (a, k = 1) => [C.x + Math.cos(a) * RX * rr(a) * k, C.y + Math.sin(a) * RY * rr(a) * k];
// normalised distance from the ring's middle (1 = the palisade line)
function eRing(x, y) {
  const dx = (x - C.x) / RX, dy = (y - C.y) / RY, a = Math.atan2(dy, dx);
  return [Math.hypot(dx, dy) / rr(a), a];
}
// the bailey: a stockade of straight runs off the ring's south-west, a war camp inside
const BAILEY = [ringPt(2.62), [1131.0, 369.6], [1129.4, 376.8], [1136.6, 381.2], [1144.4, 379.6], ringPt(1.98)];
const inPoly = (P, x, y) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };
// the claim: the knoll, the bailey, the tarn and the glacier's last reach
const CLAIM = [[1127, 366], [1131, 358], [1140, 355], [1143, 338], [1144, 318], [1180, 318], [1180, 340], [1176, 355],
  [1167, 358], [1163, 366], [1160, 374], [1154, 384], [1140, 384], [1128, 380]];
const OWNER = "place:rime-glacierfoot";

// ------------------------------------------------------------ palettes (the patch's)
const SN = hx("#f3f7fc"), SNS = hx("#b3c0dc"), RL = hx("#c9d3ea"), RD = hx("#8d97c0"), RDD = hx("#6c7099");
const TIMBER = R("#3a2619", "#553823", "#74503a", "#94704e");
const STAKE = R("#2a1c14", "#4a3020", "#6e4c32", "#8e6a48");
const SAILR = hx("#b8402e"), SAILW = hx("#ece2cc"), GOLD = hx("#d8b060"), DOOR = hx("#2a1a14"), HOLE = hx("#1c1420");
const ROCK = R("#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e", "#b0a4a6");
const GRAV = R("#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4");
const YARD = R("#6c7099", "#7f88a8", "#979fbb", "#a6b1d6", "#bcc6e2");
const MUD = R("#4a3c34", "#5e4c40", "#74604e");
const FLOE = R("#6e8fb2", "#a9c3da", "#d3e3f0", "#eef5fb", "#ffffff");
const ICE = R("#4c6894", "#7898c0", "#a6c6de", "#cfe6f2", "#eef9fd");
const INKR = hx("#20182a");

// ------------------------------------------------------------ build: the way in, the claim
let PLAN = null, GI = -1, ALD = null;
// which glacier is the Ald's (its line ends in the tarn by (1165, 346))
function aldGlacier(W) {
  if (GI >= 0 && W.glaciers && W.glaciers[GI]) return GI;
  (W.glaciers || []).forEach((g, i) => { const e = g.line[g.line.length - 1]; if (Math.hypot(e[0] - 1165, e[1] - 346) < 8) GI = i; });
  if (GI >= 0) {                                                  // the snout: its end and the flow's heading over the last 8 units
    const L = W.glaciers[GI].line, e = L[L.length - 1]; let b = L[0];
    for (let n = L.length - 1; n >= 0; n--) if (Math.hypot(L[n][0] - e[0], L[n][1] - e[1]) > 8) { b = L[n]; break; }
    const l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1;
    ALD = { ex: e[0], ey: e[1], ux: (e[0] - b[0]) / l, uy: (e[1] - b[1]) / l, hw: W.glaciers[GI].w / 2 };
  }
  return GI;
}
function build(W, M) {
  GI = -1; aldGlacier(W);
  M.claim(W, { pts: CLAIM, noTrees: true }, OWNER);
  // the way from the march up to the gate and a step inside (the street ends short of the hall)
  const q = W.roadIx.near(1153, 381, 12);
  const end = q ? [q.s.ax + (q.s.bx - q.s.ax) * q.t, q.s.ay + (q.s.by - q.s.ay) * q.t] : [1155.5, 383.5];
  const [gx, gy] = ringPt(GATE_A);
  const main = [[C.x + 0.2, C.y + 3.6], [gx + 0.2, gy], [gx + 0.9, gy + 3.2], [(gx + end[0]) / 2 + 0.6, (gy + end[1]) / 2 + 1.6], end];
  M.addWay(W, { pts: main, kind: "track", hw: 0.8, owner: OWNER });
  // the camp's track: out of the bailey's south gate onto the way
  M.addWay(W, { pts: [[1139.4, 377.2], [1140.4, 380.4], [1144.0, 381.8], [main[3][0] - 0.2, main[3][1] + 0.2]], kind: "track", hw: 0.6, owner: OWNER });
  PLAN = { main, end };
}

// ------------------------------------------------------------ the layer: knoll, rock face, yard, bailey, moraines, ice
function knollLayer(S, W) {
  if (S.px < 1.5) return;
  const { px, gw, gh } = S;
  const xL = S.xs(0), xR = S.xs(gw - 1), yT = S.ys(0), yB = S.ys(gh - 1);
  if (xR < 1125 || xL > 1180 || yB < 315 || yT > 386) return;
  const L2 = S.sun.L[2], lwest = S.sun.L[0] <= 0;
  const gl = W.glacIx;
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j); if (y < 315 || y > 386) continue;
    const ay = S.AY + j - 1;
    for (let i = 0; i < gw; i++) {
      const x = S.xs(i); if (x < 1125 || x > 1180) continue;
      const k = j * gw + i, ax = S.AX + i - 1;
      if (!inPoly(CLAIM, x, y)) continue;
      const lt = S.light[k] - L2, li = S.shade[k] || lt < -0.08 ? -1 : lt > 0.06 ? 1 : 0;
      let c = null;
      const kind = S.kind[k];
      if (kind === 2) c = tarn(S, W, k, x, y, ax, ay, gl);                       // the tarn: ice tongue, calving face, floes
      else if (kind === 0) {
        const [e, a] = eRing(x, y), sn = Math.sin(a);
        if (e < 1) {                                                               // the yard: trampled snow, mud by the street
          const n = vn(x * 0.8, y * 0.8, 611);
          c = n > 0.7 ? MUD[1 + (li > 0 ? 1 : 0)] : pick(YARD, 0.55 + li * 0.15 + (n - 0.5) * 0.35, ax, ay);
        } else {
          // the knoll's rock collar: a face on the camera side (deep), a lip of broken rock round the north
          const wob = (vn(a * 3.1 + 7, 0.5, 613) - 0.5) * 0.12;
          const wFace = 0.15 + 0.5 * clamp(sn * 1.2) + wob, ex = e - 1;
          if (ex < wFace) {
            const u = ex / wFace;                                                  // 0 at the lip .. 1 at the foot
            const ca = Math.cos(a), sideLit = Math.abs(ca) < 0.2 ? 0.5 : (ca < 0) === lwest ? 1 : 0;
            const col = Math.floor((ax + 64) / 3), row = Math.floor((ay + (h2(col, 0, 617) * 4 | 0)) / 4);
            const blk = h2(col, row, 619);                                         // blocky strata: columns of rock, broken in courses
            let t = 0.34 + 0.34 * sideLit + (blk - 0.5) * 0.24;
            if ((ax + 64) % 3 === 2 && blk > 0.45) t -= 0.16;                                    // the joints between columns
            if (u < 0.1) t = 0.82;                                                 // the lit lip
            if (u > 0.88) t = 0.04;                                                // the dark foot line
            c = pick(ROCK, t, ax, ay);
            if (u < 0.05 && sn > 0) c = SN;                                       // snow along the lip
            if (u > 0.15 && u < 0.85 && blk < 0.16 && (ay & 3) === 0) c = sideLit ? SN : SNS;   // snow lying on a ledge
            if (sn < 0.15) c = u < 0.45 || vn(x * 1.4, y * 1.4, 625) > 0.55 ? (sideLit ? SN : SNS) : pick(ROCK, 0.3 + 0.3 * sideLit, ax, ay);   // the north lip: drift over rock
          } else if (sn > 0.05 && x < 1163 && ex < wFace + 0.34 + wob) {                                    // the scree skirt
            const v = (ex - wFace) / 0.34, r = h2(ax >> 1, ay >> 1, 627);
            if (r < 0.3 * (1 - v)) c = pick(GRAV, 0.3 + li * 0.18 + h2(ax, ay, 629) * 0.3, ax, ay);
          }
          if (!c && inPoly(BAILEY, x, y)) {                                        // the bailey's trampled yard
            const n = vn(x * 0.7, y * 0.7, 631);
            c = n > 0.66 ? MUD[li > 0 ? 2 : 1] : pick(YARD, 0.5 + li * 0.15 + (n - 0.5) * 0.4, ax, ay);
          }
          if (!c && gl) c = iceLand(S, W, k, x, y, ax, ay);
          if (!c && gl) c = moraine(S, W, k, x, y, ax, ay, gl, li);
        }
      }
      if (c) { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; S.noTree[k] = 1; }
    }
  }
}
// the glacier runs on over the tarn's north shore into its tongue (no shore line across the ice)
function iceLand(S, W, k, x, y, ax, ay) {
  if ((S.glac[k] > 0 && !S.lshore[k]) || aldGlacier(W) < 0) return null;
  const G = ALD, dx = x - G.ex, dy = y - G.ey, v = dx * G.ux + dy * G.uy, lat = Math.abs(-dx * G.uy + dy * G.ux);
  if (v < -7 || v > 3 || lat > G.hw * (0.76 + 0.26 * vn(x / 4, y / 4, 37))) return null;
  let t = 0.64 + (S.light[k] - S.sun.L[2]) * 1.2;
  const cr = (((v * 0.75 + lat * lat * 0.04 + vn(x / 2, y / 2, 655) * 0.7) % 1.4) + 1.4) % 1.4;
  if (cr < 0.2) t -= 0.36;
  return pick(ICE, t, ax, ay);
}
// lateral moraines: gravel ridges just outside the ice on the glacier's last 30 units, boulders on them
function moraine(S, W, k, x, y, ax, ay, gl, li) {
  if (S.glac[k] > 0) return null;
  const g = gl.near(x, y, 18); if (!g || g.s.gi !== aldGlacier(W)) return null;
  const along = g.s.along + g.t * Math.hypot(g.s.bx - g.s.ax, g.s.by - g.s.ay), toEnd = g.s.tot - along;
  if (toEnd > 27 || toEnd < -1) return null;
  const edge = g.s.hw * (0.82 + 0.36 * vn(x / 4, y / 4, 37)), out = g.d - edge;
  const wid = (2.6 + 1.2 * vn(x / 5, y / 5, 641)) * clamp((27 - toEnd) / 9);   // tapering out up the valley
  if (out < 0 || out > wid || wid < 0.3) return null;
  const crest = 1 - Math.abs(out / wid - 0.45) * 2;                              // a ridge: lit crest, darker flanks
  if (crest < 0.35 && h2(ax >> 1, ay >> 1, 643) > 0.3 + crest * 1.4) return null;   // solid on the crest, broken on the flanks
  let t = 0.4 + crest * 0.42 + li * 0.15 + (h2(ax, ay, 645) - 0.5) * 0.22;
  if (h2(ax, ay, 647) < 0.08) t = 0.05;                                           // a boulder's dark side
  return pick(GRAV, t, ax, ay);
}
// the tarn by the snout: the glacier's tongue runs on into the water, ends in a calving face; floes drift off it
function tarn(S, W, k, x, y, ax, ay, gl) {
  const G = aldGlacier(W) >= 0 ? ALD : null; if (!G) return null;
  const dx = x - G.ex, dy = y - G.ey, v = dx * G.ux + dy * G.uy, lat = Math.abs(-dx * G.uy + dy * G.ux);
  const hw = G.hw * (0.76 + 0.26 * vn(x / 4, y / 4, 37));
  const front = 2.4 - 1.4 * vn(x * 0.7, 3.3, 651) - (lat / hw) * (lat / hw) * 2.2;   // a ragged front, bowed back at the sides
  if (lat < hw && v < front && v > -12) {
    const lt = S.light[k] - S.sun.L[2];
    if (v > front - 0.85) return v > front - 0.25 ? ICE[0] : h2(ax, 0, 653) < 0.4 ? ICE[1] : ICE[2];   // the calving face: blue, streaked
    if (v > front - 1.1) return ICE[4];                                            // its lit lip
    let t = 0.64 + lt * 1.2;
    const cr = (((v * 0.75 + lat * lat * 0.04 + vn(x / 2, y / 2, 655) * 0.7) % 1.4) + 1.4) % 1.4;
    if (cr < 0.2) t -= 0.36;                                                       // crevasses across the flow
    return pick(ICE, t, ax, ay);
  }
  // floes: plates calved off the face, thick by it and thinning out across the tarn
  const out = v - front, dens = out < 0 ? 0 : 0.72 * clamp(1 - (out - 1) / 5) + 0.06;
  if (lat > hw + 4 && out < 0) return null;
  if (dens <= 0) return null;
  const CS = 2.1, ci = Math.floor(x / CS), cj = Math.floor(y / CS);
  let best = null;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const a = ci + di, b = cj + dj;
    if (h2(a, b, 661) > dens) continue;
    const cx = (a + 0.2 + h2(a, b, 663) * 0.6) * CS, cy = (b + 0.2 + h2(a, b, 665) * 0.6) * CS;
    const r = 0.42 + h2(a, b, 667) * 0.5, th = h2(a, b, 669) * Math.PI;
    const dx = x - cx, dy = y - cy, p = dx * Math.cos(th) + dy * Math.sin(th), q = -dx * Math.sin(th) + dy * Math.cos(th);
    const f = Math.max(Math.abs(p) / r, Math.abs(q) / (r * 0.7)) + (Math.abs(p) + Math.abs(q)) * 0.25 / r;   // a chunky plate
    if (f < 1.55 && (!best || f < best.f)) best = { f, dx, dy };
  }
  if (!best) return null;
  if (best.f > 1.32) return best.dy > 0 ? hx("#3d6a96") : null;                  // the wet waterline below the plate
  if (best.f > 1.05) return best.dy < 0 || best.dx < 0 ? FLOE[4] : FLOE[1];      // lit upper-left rim, shaded lower-right
  return FLOE[3];
}

// ------------------------------------------------------------ sprite recipes (4 px a unit; lit from the west, flipped for an east sun)
const put = (s, x, y, c, lk = 0.6) => sset(s, x, y, c, lk);
function longhouse(W0, H0, hall) {                             // a bowed ridge, snow on the lit slope, timber walls, a door
  const s = sprite(W0, H0, Math.floor(W0 / 2), H0 - 1), k = H0 / 16;
  const eave = Math.round(9 * k), base = H0 - 1;
  for (let x = 0; x < W0; x++) {
    const u = (x - (W0 - 1) / 2) / ((W0 - 1) / 2), ridge = Math.round(1 + 2.2 * k * u * u);
    for (let y = ridge; y <= eave; y++) {
      if ((x === 0 || x === W0 - 1) && y < ridge + 2) continue;
      const lit = x < W0 * 0.5, upper = y < (ridge + eave) / 2;
      let c = lit ? (upper ? SN : RL) : (upper ? RL : RD), lk = lit ? 0.85 : 0.45;
      if (x > W0 - 6) { c = RD; lk = 0.35; } if (x > W0 - 3) { c = RDD; lk = 0.3; }
      if (y === ridge) { c = x < W0 - 6 ? hx("#ffffff") : RL; lk = 0.9; }
      if (y === eave) { c = RDD; lk = 0.3; }
      put(s, x, y, c, lk);
    }
  }
  for (let y = eave + 1; y < base; y++) for (let x = 1; x < W0 - 1; x++) put(s, x, y, x > W0 - 8 ? TIMBER[1] : x % 4 === 0 ? TIMBER[1] : TIMBER[2], x > W0 - 8 ? 0.35 : 0.7);
  const dx = Math.round(W0 / 2) - 1;
  for (let y = eave + 2; y < base; y++) { put(s, dx, y, DOOR, 0.2); if (hall) put(s, dx + 1, y, DOOR, 0.2); }
  if (hall) for (const wx of [Math.round(W0 * 0.2), Math.round(W0 * 0.75)]) put(s, wx, eave + 2, TIMBER[0], 0.3);
  for (let x = 1; x < W0 - 1; x++) put(s, x, base, TIMBER[0], 0.3);
  put(s, 0, 1, TIMBER[3], 0.8); put(s, 1, 0, TIMBER[3], 0.8); put(s, W0 - 1, 1, TIMBER[2], 0.5); put(s, W0 - 2, 0, TIMBER[2], 0.5);   // crossed gable boards
  if (hall) { put(s, Math.round(W0 * 0.64), 2, hx("#3a3044"), 0.3); put(s, Math.round(W0 * 0.64) + 1, 2, hx("#3a3044"), 0.3); put(s, 0, 0, GOLD, 0.9); put(s, W0 - 1, 0, GOLD, 0.7); }
  s.ink = INKR; return s;
}
function watchtower() {                                        // the gate tower: four legs, a roofed platform, a red banner
  const s = sprite(11, 30, 5, 29);
  for (let y = 11; y < 30; y++) { put(s, 2, y, TIMBER[2], 0.75); put(s, 8, y, TIMBER[1], 0.35); if (y % 6 === 2) for (let x = 3; x < 8; x++) put(s, x, y + ((x + y) % 2), TIMBER[0], 0.3); }
  for (let y = 7; y < 11; y++) for (let x = 1; x < 10; x++) put(s, x, y, y === 7 ? TIMBER[3] : x < 5 ? TIMBER[2] : TIMBER[1], x < 5 ? 0.75 : 0.35);
  for (let y = 4; y < 7; y++) for (let x = 0; x < 11; x++) { if (y === 4 && (x < 2 || x > 8)) continue; put(s, x, y, y < 6 ? SN : x < 5 ? RL : RD, x < 5 ? 0.85 : 0.4); }
  for (let y = 0; y < 4; y++) put(s, 5, y, TIMBER[1], 0.5);
  for (let y = 0; y < 2; y++) for (let x = 6; x < 9; x++) put(s, x, y, SAILR, 0.7);
  s.ink = INKR; return s;
}
function banner(kk) {                                          // a pole and a red-and-white swallowtail
  const s = sprite(6, 13, 0, 12);
  for (let y = 0; y < 13; y++) put(s, 0, y, TIMBER[y < 1 ? 3 : 1], 0.5);
  for (let y = 1; y < 5; y++) for (let x = 1; x < 6; x++) {
    if (y === 4 && x === 3 + (kk % 2)) continue; if (x === 5 && (y === 2 || y === 3)) continue;
    put(s, x, y, (y === 2 || y === 3) && x > 1 && x < 4 ? SAILW : SAILR, 0.75);
  }
  s.ink = INKR; return s;
}
function tent(kk) {                                            // a hide tent: lit west flank, dark east, snow on the ridge
  const s = sprite(11, 8, 5, 7), L = hx(kk % 2 ? "#b89c74" : "#a88a64"), D = hx("#7a5e42");
  for (let y = 1; y < 8; y++) { const hw = Math.round(y * 0.75); for (let x = 5 - hw; x <= 5 + hw; x++) put(s, x, y, y === 1 ? SN : x < 5 ? L : x === 5 ? hx("#5a4430") : D, x < 5 ? 0.8 : 0.35); }
  put(s, 5, 0, TIMBER[1]); put(s, 4, 0, TIMBER[2]); put(s, 6, 0, TIMBER[2]);
  for (let y = 5; y < 8; y++) for (let x = 4; x < 6; x++) put(s, x, y, hx("#241a14"), 0.2);
  s.ink = INKR; return s;
}
function cookfire() { const s = sprite(5, 3, 2, 2); for (let x = 0; x < 5; x++) put(s, x, 2, x % 2 ? hx("#5a5664") : hx("#3a3644"), 0.4); put(s, 2, 1, hx("#ff9a3c")); put(s, 2, 0, hx("#ffc864")); put(s, 1, 1, hx("#ffc864")); s.ink = INKR; return s; }
function boulder(seed) {
  const w = 5 + (seed % 3), s = sprite(w, 5, Math.floor(w / 2), 4);
  for (let y = 0; y < 5; y++) for (let x = 0; x < w; x++) {
    if ((y === 0 && (x < 1 || x > w - 3)) || (y === 1 && (x === 0 || x === w - 1))) continue;
    put(s, x, y, y === 0 ? SN : y < 2 && x < w / 2 ? ROCK[4] : x < w * 0.45 ? ROCK[3] : x < w * 0.75 ? ROCK[2] : ROCK[1], x < w / 2 ? 0.75 : 0.35);
  }
  s.ink = INKR; return s;
}
function woodpile() { const s = sprite(7, 4, 3, 3); for (let y = 1; y < 4; y++) for (let x = 0; x < 7; x++) put(s, x, y, (x + y) % 3 ? TIMBER[2] : TIMBER[3], x < 3 ? 0.7 : 0.4); for (let x = 1; x < 6; x++) put(s, x, 0, SN, 0.8); s.ink = INKR; return s; }
function smoke() {                                             // the hall's smoke: puffs rising and drifting east (static)
  const s = sprite(28, 30, 3, 40);
  for (let n = 0; n < 6; n++) {
    const p = n / 6, r = 2.1 + p * 2.8, cx = 3 + p * 11 + Math.sin(p * 6) * 1.2, cy = 27 - p * 25;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
      if (i * i + j * j > r * r) continue;
      const X = Math.round(cx + i), Y = Math.round(cy + j);
      if (p > 0.5 && bay(X, Y) > 1.25 - p * 0.75) continue;
      const rim = i * i + j * j > (r - 1) * (r - 1);
      sset(s, X, Y, j < -r * 0.25 && i < 1 ? hx("#eef0f6") : j > r * 0.3 || (rim && i > 0) ? hx("#5e607c") : hx("#8a8ca8"), 0.75);
    }
  }
  s.noInk = true; return s;
}
const sideOf = (s, lw) => (lw ? s : flip(s));
const SPR = (name, lw, make) => cached(`gf:${name}:${lw ? 1 : 0}`, () => sideOf(make(), lw));

// ------------------------------------------------------------ the items (world feet), built once per sun side and px
const ITEMS = new Map();
function itemsFor(W, px, sun) {
  const lw = sunLeft(sun), key = `${px}:${lw ? 1 : 0}`;
  let got = ITEMS.get(key); if (got) return got;
  const K = W.kit && W.kit.sites; if (!K) return [];
  const out = [];
  const add = (x, y, s, o = {}) => out.push({ x, y, s, foot: 0.6, ...o, id: "gf:" + (o.id || "x") });
  // the ring: a timber palisade on the knoll's lip, timber towers on it, the gate where the way goes through
  const pts = []; for (let n = 0; n < 40; n++) pts.push(ringPt((n / 40) * Math.PI * 2 + 0.03));
  out.push(...K.wallRun(pts, "rime", { W, px, sun, kind: "palisade", h: 7, thick: 0.45, closed: true, towerEvery: 12.5, towerR: 2, id: "gf:ring", key: "gf:ring" }));
  // the bailey: straight runs, its own gate on the south run
  out.push(...K.wallRun(BAILEY, "rime", { W, px, sun, kind: "palisade", h: 6, thick: 0.4, towers: false, id: "gf:bailey", key: "gf:bailey" }));
  // inside the ring
  add(C.x, C.y - 0.2, SPR("hall", lw, () => longhouse(30, 15, true)), { foot: 1.6, id: "hall" });
  add(C.x + (lw ? 0.9 : -0.9), C.y - 0.19, cached("gf:smoke", smoke), { foot: 0.1, shadow: 0, ink: 0, id: "smoke" });
  add(1143.0, 362.5, SPR("lh15", lw, () => longhouse(15, 9, false)), { foot: 1, id: "longhouse" });
  add(1157.0, 362.3, SPR("lh14", lw, () => longhouse(14, 9, false)), { foot: 1, id: "longhouse" });
  add(1144.2, 368.7, SPR("lh13", lw, () => longhouse(13, 8, false)), { foot: 1, id: "longhouse" });
  add(1156.2, 368.2, SPR("lh10", lw, () => longhouse(10, 8, false)), { foot: 0.9, id: "longhouse" });
  { const [tx, ty] = ringPt(1.88); add(tx, ty + 0.15, SPR("tower", lw, watchtower), { foot: 0.8, id: "gatetower" }); }   // the gate tower, standing in the ring west of the gate
  add(1144.7, 365.4, SPR("ban0", lw, () => banner(0)), { foot: 0.2, shadow: 0.5, id: "banner" });
  add(1154.0, 365.6, SPR("ban1", lw, () => banner(1)), { foot: 0.2, shadow: 0.5, id: "banner" });
  add(1147.2, 366.6, SPR("wood", lw, woodpile), { foot: 0.6, id: "woodpile" });
  // outside the gate, the jarl's colours
  add(1148.2, 374.4, SPR("ban1", lw, () => banner(1)), { foot: 0.2, shadow: 0.5, id: "banner" });
  add(1153.0, 374.3, SPR("ban0", lw, () => banner(0)), { foot: 0.2, shadow: 0.5, id: "banner" });
  // the war camp in the bailey
  [[1133.8, 371.6, 0], [1136.6, 371.2, 1], [1139.6, 371.6, 0], [1133.0, 374.8, 1], [1142.6, 375.4, 0], [1134.6, 377.8, 0], [1137.8, 378.9, 1], [1142.2, 378.0, 1]]
    .forEach(([x, y, kk]) => add(x, y, SPR("tent" + kk, lw, () => tent(kk)), { foot: 0.9, id: "tent" }));
  add(1137.4, 374.6, SPR("fire", lw, cookfire), { foot: 0.4, shadow: 0, id: "fire" });
  add(1131.0, 370.6, SPR("ban0", lw, () => banner(0)), { foot: 0.2, shadow: 0.5, id: "banner" });
  add(1145.0, 380.0, SPR("ban1", lw, () => banner(1)), { foot: 0.2, shadow: 0.5, id: "banner" });
  // boulders on the scree skirt and the moraines
  for (const [x, y, sd] of [[1139.0, 360.4, 1], [1160.8, 371.4, 2], [1163.6, 367.4, 0], [1141.4, 357.8, 2], [1150.0, 357.3, 1],
    [1150.6, 339.4, 0], [1149.4, 331.0, 2], [1172.6, 336.0, 1], [1173.6, 328.6, 0], [1151.6, 344.6, 1]])
    add(x, y, SPR("bould" + sd, lw, () => boulder(sd)), { foot: 0.6, shadow: 0.7, id: "boulder" });
  // keep everything off the ways and clear of any stop's marker
  const kept = out.filter((it) => {
    if (it.native) {                                               // a palisade piece: its anchor may fall in a gate's gap
      if (onAnyWay(W, it.x, it.y, it.foot || 0.4)) { it.onRoad = true; it.id += ":jamb"; }   // the post beside the gate arch
      return true;
    }
    if (it.id && it.id.includes(":tower") && onAnyWay(W, it.x, it.y, it.foot || 0.6)) return false;   // a ring tower the way now runs under (the heights moved the road)
    if (it.onRoad || (it.id && (it.id.startsWith("gf:ring") || it.id.startsWith("gf:bailey")))) return true;
    if (!it.s) return false;
    if (W.waterAt(it.x, it.y)) return false;
    if (K.hidesStop(W, it.x, it.y, it.s.h, it.s.w)) return false;
    return !onAnyWay(W, it.x, it.y, it.foot);
  });
  ITEMS.set(key, kept); return kept;
}
function onAnyWay(W, x, y, pad) { return WM.onWay(W, x, y, pad); }

function sprites(Q, W) {
  if (Q.x1 < 1110 || Q.x0 > 1190 || Q.y1 < 300 || Q.y0 > 400) return;
  W.kit.sites.emit(Q, itemsFor(W, Q.px, Q.sun));
}

export default {
  id: "rime-glacierfoot", region: "rime",
  build,
  layers: [{ name: "glacierfoot", before: "roads", fn: knollLayer }],
  sprites,
};
