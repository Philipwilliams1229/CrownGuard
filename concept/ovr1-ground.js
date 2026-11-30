// Rimewater overhaul, concept ROUND 1, panel 2: THE GROUND (art/briefs/overhaul-rime-round1.md; notes ovr1-ground.md).
// The snow field, the road, and the blue low-sun shadows, painted into the game's own ground bake through the
// overhaul's `groundMarks` slot (after paintRoad and rimeRoad, before the water), so the real halls, foes,
// trees, castle, water and the hour's grade all lie over it exactly as in the game. Nothing under src/ is edited.
//   A  CALM DRIFTS     the Rime's calm meadow: long soft wind drifts, few marks; trodden-snow road between
//                      ploughed berms, the old flags showing only where feet wore through.
//   B  WIND-SCOURED    the wind has stripped the ground in long patches: dead tundra grass, slate pavement,
//                      frozen pools, snow only in drift tails; a swept flagstone causeway with kerbs, snow
//                      tongues blown across it.
//   C  ICE TERRACES    HEIGHT: the snow lies in broad shelves stepped by scarps whose faces show banded blue
//                      ice; the road is cut through each step on a ramp, sunk a little, a spine of old flags.
// Every option: the long shadows go BLUE-VIOLET at low sun (blueShadows(), the engine change in the notes).
// Option from the page URL (?gopt=A|B|C). Painter set "rimeground" (?ovh=1&ovhset=rimeground): index.js reads
// the set name with [a-z]+, so "rime_ground" would be read as "rime".
import { register, ovhFlags } from "/src/render/overhaul/index.js";
import { PTS, TOTAL_LEN, posAt, angleAt } from "/src/engine/path.js";
import { COAST, seaDepthAt, forestDepthAt, DECOR } from "/src/data/terrain.js";
import { REALM } from "/src/data/maps.js";
import { DAY } from "/src/data/sun.js";
import { W, H, PATH_HALF } from "/src/data/constants.js";

const Q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
export const OPT = (Q.get("gopt") || "A").toUpperCase();
export const SET = "rimeground";

// ---------------------------------------------------------------- kit
const hash = (i, j) => { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y, s) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = hash(i + s * 131, j), b = hash(i + 1 + s * 131, j), c = hash(i + s * 131, j + 1), d = hash(i + 1 + s * 131, j + 1);
  return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
};
const fbm = (x, y, s) => vn(x, y, s) * 0.55 + vn(x * 2.03 + 5.1, y * 2.03 + 1.7, s + 3) * 0.3 + vn(x * 4.1 + 2.3, y * 4.1 + 8.9, s + 7) * 0.15;
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
// the wind (as today's rimeTurf): from the west-north-west, a little down the board as it goes east
const WA = 0.2, WC = Math.cos(WA), WS = Math.sin(WA);
const wU = (x, y) => x * WC + y * WS, wV = (x, y) => -x * WS + y * WC;

// ---------------------------------------------------------------- palettes (index 0 = brightest)
// snow: cold white to a blue-violet core (deep winter, bright: no grey)
const SNOW = ["#f8fbff", "#eaf1fd", "#d9e4f7", "#c4d2f0", "#aab9e5", "#8f9cd6", "#7680c2", "#5f64aa", "#4c4e92"].map(hex);
// trodden snow on the road: a touch greyer and cooler than the field, never grey-brown
const PACK = ["#d2d9ee", "#bcc4e0", "#a8b0d3", "#959dc5", "#828ab6", "#7077a4", "#5f6390"].map(hex);
// the old flags: blue-grey granite
const FLAG = ["#a8b0c8", "#8e97b2", "#78809c", "#636a86", "#4f5470", "#3d4058"].map(hex);
// A's flags: pale granite, lighter than the trodden snow's shade so they read as stone, not holes
const FLAGA = ["#c9cdd9", "#a9aec0", "#9ba0b3", "#7c8198"].map(hex);
// tundra under the snow: dead grass and earth (B)
const GRASS = ["#d2c6a2", "#b8aa84", "#9b8e6c", "#7d7258", "#615847", "#48423a"].map(hex);
// slate pavement (B): solid, few lines
const SLATE = ["#9aa2bc", "#7f87a3", "#68708e", "#545a78", "#424662", "#32344c"].map(hex);
// clear ice (pools, the terraces' faces): milky blue to deep turquoise
const ICE = ["#e4f4fc", "#bfe2f2", "#97cbe6", "#76b0d8", "#5d92c4", "#4a74aa", "#3c5a8e"].map(hex);

// ---------------------------------------------------------------- the road field
// RD: distance from the road's centre line (units), RS: along the road, RO: signed offset (+ = left of travel), RN: the
// road's normal y (to tell north side from south). Art-pixel resolution near the road only (R = PATH_HALF + 16);
// FAR: a one-unit field of the distance out to 80 units (the terraces fade their faces near the road with it).
let FIELD = null;
const roadField = () => {
  if (FIELD && FIELD.key === `${REALM.id}|${PTS.length}`) return FIELD;
  const PW = W * 2, PH = H * 2, N = PW * PH;
  const RD = new Float32Array(N).fill(1e9), NR = new Float32Array(N).fill(1e9), RS = new Float32Array(N), RO = new Float32Array(N);
  const FW = W + 1, FH = H + 1, FAR = new Float32Array(FW * FH).fill(1e9);
  const R = PATH_HALF + 16, RF = 80;
  for (let d = 0; d <= TOTAL_LEN; d += 0.75) {
    const [px, py] = posAt(d), a = angleAt(d), tx = Math.cos(a), ty = Math.sin(a);
    const x0 = Math.max(0, Math.floor((px - R) * 2)), x1 = Math.min(PW - 1, Math.ceil((px + R) * 2));
    const y0 = Math.max(0, Math.floor((py - R) * 2)), y1 = Math.min(PH - 1, Math.ceil((py + R) * 2));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const dx = (i + 0.5) / 2 - px, dy = (j + 0.5) / 2 - py, dq = dx * dx + dy * dy, k = j * PW + i;
      if (dq >= NR[k]) continue;   // the nearest sample wins; along / offset by projection on its tangent
      NR[k] = dq; const along = dx * tx + dy * ty, off = -dx * ty + dy * tx;
      RD[k] = Math.abs(off) + Math.max(0, Math.abs(along) - 0.5); RS[k] = d + along; RO[k] = off;
    }
    if (Math.round(d / 0.75) % 3) continue;
    const fx0 = Math.max(0, Math.floor(px - RF)), fx1 = Math.min(W, Math.ceil(px + RF)), fy0 = Math.max(0, Math.floor(py - RF)), fy1 = Math.min(H, Math.ceil(py + RF));
    for (let j = fy0; j <= fy1; j++) for (let i = fx0; i <= fx1; i++) { const dd = Math.hypot(i - px, j - py), k = j * FW + i; if (dd < FAR[k]) FAR[k] = dd; }
  }
  // fill the gaps the slices leave on the outside of bends from the far field
  FIELD = { key: `${REALM.id}|${PTS.length}`, PW, PH, RD, RS, RO, FAR, FW };
  return FIELD;
};
const farAt = (F, x, y) => { const i = Math.max(0, Math.min(W, Math.round(x))), j = Math.max(0, Math.min(H, Math.round(y))); return F.FAR[j * F.FW + i]; };
// how sharply the road bends at d (no flags laid there)
const bendAt = (d) => { const a0 = angleAt(Math.max(0, d - 14)), a1 = angleAt(Math.min(TOTAL_LEN, d + 14)); let da = Math.abs(a1 - a0); if (da > Math.PI) da = 2 * Math.PI - da; return da; };

// ---------------------------------------------------------------- the sun on a slope
// L points toward the sun in screen space (x right, y down, z up); noon's is used when the hour has none
const sunL = () => { const L = DAY.L || [-0.6, -0.62, 0.5]; const n = Math.hypot(L[0], L[1], L[2]); return [L[0] / n, L[1] / n, L[2] / n]; };

// ---------------------------------------------------------------- height fields per option (units)
const SEED = () => ((REALM.seed | 0) % 9973) + 17;
// A: long, soft drifts along the wind; a few big ones carry a crest
const hA = (x, y, s) => {
  const u = wU(x, y), v = wV(x, y);
  const big = fbm(u / 230 + 3, v / 70, s + 1), mid = vn(u / 95, v / 30, s + 5);
  return big * 9 + mid * 2.2;
};
// B: low, wind-packed snow; the bare patches are where the scour field is high
const scour = (x, y, s) => { const u = wU(x, y), v = wV(x, y); return fbm(u / 210 + 9, v / 46, s + 21) + (vn(u / 60, v / 22, s + 23) - 0.5) * 0.16; };
const hB = (x, y, s) => { const u = wU(x, y), v = wV(x, y); return vn(u / 120, v / 40, s + 31) * 3.5 + vn(u / 40, v / 16, s + 33) * 0.9; };
// C: the shelves (whole levels) and a calm drift on each
const TERR_N = 5;
const terr = (x, y, s) => (vn(x / 420 + 2, y / 150 + 7, s + 41) * 0.75 + vn(x / 150, y / 70, s + 43) * 0.25) * 1.2 + 0.12 - y / H * 0.4;
const hC = (x, y, s) => { const u = wU(x, y), v = wV(x, y); return fbm(u / 200, v / 64, s + 51) * 4.5; };

// ---------------------------------------------------------------- the painter
// One pass over every turf pixel of the ground layer (the sea, the beach and the water are left as the game paints them).
export function paintGround(ctx) {
  if (typeof document === "undefined" || PTS.length < 2) return;
  const t0 = performance.now();
  const cv = ctx.canvas, PW = cv.width, PH = cv.height;
  if (PW !== W * 2) return;   // the board's ground layer only (RES 2)
  const F = roadField(), s = SEED(), [Lx, Ly, Lz] = sunL();
  const img = ctx.getImageData(0, 0, PW, PH), D = img.data;
  const sand = COAST ? (COAST.sand ?? 22) : 0;
  const MINE = new Uint8Array(PW * PH);
  const put = (k, c) => { MINE[k] = 1; const o = k << 2; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = 255; };
  const tone = (ramp, t, b) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(t + b)))];
  const hf = OPT === "B" ? hB : OPT === "C" ? hC : hA;
  // the height field on a one-unit grid (cheap to sample, slopes by differences)
  const GW = W + 3, GH = H + 3, HG = new Float32Array(GW * GH), BG = new Float32Array(GW * GH), LV = OPT === "C" ? new Int8Array(GW * GH) : null, SC = OPT === "B" ? new Float32Array(GW * GH) : null;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i - 1, y = j - 1, k = j * GW + i;
    let h = hf(x, y, s);
    // the ploughed berm: snow thrown up along both edges of the road
    const fd = farAt(F, x, y);
    BG[k] = OPT === "B" ? Math.exp(-(((fd - PATH_HALF - 3) / 2.6) ** 2)) * 0.6 : Math.exp(-(((fd - PATH_HALF - 4.5) / 4.2) ** 2)) * (OPT === "C" ? 1.2 : 1.6);
    HG[k] = h;
    if (LV) LV[k] = Math.max(0, Math.min(TERR_N - 1, Math.floor(terr(x, y, s) * TERR_N)));
    if (SC) SC[k] = scour(x, y, s);
  }
  const gAt = (A, x, y) => { const gx = x + 1, gy = y + 1, i = Math.max(0, Math.min(GW - 2, Math.floor(gx))), j = Math.max(0, Math.min(GH - 2, Math.floor(gy))), u = Math.min(1, Math.max(0, gx - i)), v = Math.min(1, Math.max(0, gy - j)), k = j * GW + i;
    return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + GW] * (1 - u) + A[k + GW + 1] * u) * v; };
  const lvAt = (x, y) => LV[Math.max(0, Math.min(GH - 1, Math.round(y) + 1)) * GW + Math.max(0, Math.min(GW - 1, Math.round(x) + 1))];
  // light on the snow: lambert on the slope, the flat ground at the ramp's middle
  const shadeAt = (x, y, kz, A = HG) => {
    const gx = (gAt(A, x + 0.75, y) - gAt(A, x - 0.75, y)) / 1.5, gy = (gAt(A, x, y + 0.75) - gAt(A, x, y - 0.75)) / 1.5;
    const nx = -gx * kz, ny = -gy * kz, n = Math.hypot(nx, ny, 1);
    return (nx * Lx + ny * Ly + Lz) / n - Lz;   // 0 on the flat, + toward the sun, - away
  };
  // B: frozen pools, placed once on the bare ground away from the road and from scenery
  const pools = [];
  if (OPT === "B") {
    for (let t = 0, n = 0; t < 400 && n < 6; t++) {
      const x = 40 + hash(t, s + 61) * (W - 150), y = 30 + hash(t, s + 62) * (H - 60);
      if (farAt(F, x, y) < PATH_HALF + 22 || forestDepthAt(x, y) > -14 || (COAST && seaDepthAt(x, y) > -sand - 24)) continue;
      if (scour(x, y, s) < 0.56) continue;
      if (DECOR.some((d) => Math.hypot(d.x - x, d.y - y) < 26)) continue;
      if (pools.some((p) => Math.hypot(p.x - x, p.y - y) < 90)) continue;
      pools.push({ x, y, rx: 13 + hash(t, s + 63) * 12, ry: 6 + hash(t, s + 64) * 4, a: (hash(t, s + 65) - 0.5) * 0.5, sd: t }); n++;
    }
  }
  LVq = LV ? lvAt : null;
  const FACE = 16;   // C: a scarp's face, art px tall at full height
  for (let py = 0; py < PH; py++) {
    const y = (py + 0.5) / 2;
    for (let px = 0; px < PW; px++) {
      const x = (px + 0.5) / 2, k = py * PW + px, b = BAYER[(py & 3) * 4 + (px & 3)];
      if (COAST) { const sd = seaDepthAt(x, y); if (sd > -sand - 2 - (b + 0.5) * 4) continue; }
      const rd = F.RD[k] < 1e8 ? F.RD[k] : farAt(F, x, y);
      const edge = PATH_HALF - 1 + (vn(x / 4, y / 4, s + 71) - 0.5) * (OPT === "B" ? 1.5 : 4.5);
      const wood = forestDepthAt(x, y);
      // ---------------- the road
      if (rd < edge && F.RD[k] < 1e8) { roadPixel(k, x, y, F.RS[k], F.RO[k], rd, edge, b, put, tone, s); continue; }
      // ---------------- the field
      let t = 2.4;   // the ramp's middle on the flat
      const sh = shadeAt(x, y, OPT === "C" ? 2.2 : OPT === "B" ? 1.6 : 2.5), shb = shadeAt(x, y, 1, BG);
      t -= sh * (OPT === "B" ? 7 : 9) + Math.max(-1.5, Math.min(1.1, shb * 6));
      // a little cooler toward the bottom right, far from the sun's edge (one sun, a big field)
      t += (vn(x / 160, y / 140, s + 81) - 0.5) * 0.6;
      // the wood's floor: in the spruces' cold shade, needles on it
      if (wood > -10) { t += sst(-10, 8, wood) * 2.6; if (wood > -2 && hash(px, py + s) < 0.05) { put(k, hex("#3e4868")); continue; } }
      if (OPT === "A") {
        // a crest on the biggest drifts: a lit lip, the blue lee just downwind
        const hh = gAt(HG, x, y), up = gAt(HG, x - WC * 1.5, y - WS * 1.5);
        if (hh > 7.2 && up - hh > 0.5 && up - hh < 0.85 && rd > PATH_HALF + 8) { put(k, SNOW[0]); continue; }
        if (hh > 6.8 && up - hh > 0.85 && rd > PATH_HALF + 8) t += 1.6;
        // sparkle: a very few frost glints on the sunlit slopes
        if (sh > 0.03 && hash(px * 3, py + s) < 0.0025) { put(k, [255, 255, 255]); continue; }
        put(k, tone(SNOW, t, b * 0.9));
        continue;
      }
      if (OPT === "B") {
        const sc = gAt(SC, x, y), th = 0.64 + (rd < PATH_HALF + 14 ? 0.2 : 0);
        // the pools
        let inPool = false;
        for (const p of pools) {
          const ca = Math.cos(p.a), sa = Math.sin(p.a), dx = x - p.x, dy = y - p.y, u = (dx * ca + dy * sa) / p.rx, v = (-dx * sa + dy * ca) / p.ry, q = u * u + v * v;
          if (q > 1.25) continue;
          inPool = true;
          if (q > 1) { put(k, v < 0 ? tone(SLATE, 3.2, b) : tone(SNOW, 1, b)); break; }   // the sunk rim: dark north lip, a bright south bank
          if (q > 0.84 && v < -0.1) { put(k, ICE[5]); break; }                                    // the north rim's shade on the ice
          const cr = Math.abs(vn(u * 3 + p.sd, v * 3, s + 91) - 0.5) < 0.025 || Math.abs(vn(u * 5, v * 5 + p.sd, s + 93) - 0.5) < 0.02;
          if (cr) { put(k, ICE[4]); break; }
          const dust = vn(u * 2.2 + p.sd, v * 4, s + 95);
          put(k, dust > 0.62 ? tone(SNOW, 1.4, b) : tone(ICE, 2.4 - v * 0.9 + (dust - 0.5) * 2, b * 0.6));
          break;
        }
        if (inPool) continue;
        if (sc > th && wood < -6) {
          // bare ground: slate pavement where the scour is deepest, dead grass round it
          const deep = sc - th;
          const slab = vn(x / 17, y / 10, s + 97);
          if (deep > 0.13 && slab > 0.62) {
            // a slab: one solid tone, a lit top edge toward the sun, a dark foot, no lines on the face
            const top = vn((x - Lx * 1.2) / 17, (y - Ly * 1.2) / 10, s + 97) < 0.6, foot = vn((x + Lx * 1.4) / 17, (y + Ly * 1.4) / 10, s + 97) < 0.6;
            put(k, SLATE[top ? 1 : foot ? 4 : 2 + (vn(x / 30, y / 20, s + 99) > 0.6 ? 1 : 0)]);
            continue;
          }
          const g = vn(x / 3, y / 1.6, s + 101) * 0.6 + vn(x / 14, y / 9, s + 103) * 0.4;
          // wind-combed grass: streaks along the wind, a light in the sun
          const comb = vn(wU(x, y) / 4, wV(x, y) / 0.9, s + 105);
          if (deep < 0.03 && hash(px, py * 3 + s) < (0.03 - deep) * 30) { put(k, tone(SNOW, 1.8, b)); continue; }   // the snow's ragged edge
          const tuft = hash(Math.floor(px / 3), Math.floor(py / 2) + s) < 0.12 && (px % 3) === 1;
          put(k, tuft ? GRASS[(py & 1) ? 0 : 1] : tone(GRASS, 2.8 - g * 2 - (comb - 0.5) * 3 - sh * 6, b));
          continue;
        }
        // the lee: snow piled in a tail downwind of each bare patch (brighter crest, blue under it)
        const scUp = gAt(SC, x - WC * 9, y - WS * 9);
        if (scUp > th && sc < th) t -= 1.2 + (sc < th - 0.03 ? 0 : -1.8);
        put(k, tone(SNOW, t + 0.3, b * 0.9));
        continue;
      }
      // ---------------- C: the shelves and their faces
      const lv = lvAt(x, y), fade = sst(PATH_HALF + 6, PATH_HALF + 30, rd), fh = Math.round(FACE * fade * (0.8 + 0.4 * vn(x / 18, 3, s + 111)));
      // a face: a higher shelf lies just north of this pixel (the camera looks north, so its face shows)
      let face = -1;
      for (let q = 1; q <= fh; q++) if (lvAt(x, y - q / 2) > lv) { face = q; break; }
      if (face > 0) {
        // the cornice: a lit, lumpy lip, then the face: shaded wind-packed snow with blue-ice strata, darker at the foot
        const lip = 2 + (hash(px >> 1, s + 113) > 0.6 ? 1 : 0);
        if (face <= lip) { put(k, SNOW[face === 1 ? 0 : 1]); continue; }
        const fr = (face - lip) / Math.max(1, fh - lip);
        const strata = (face + Math.round(vn(x / 14, 0, s + 115) * 3)) % 5 === 0;
        if (strata && fr < 0.85) { put(k, tone(ICE, 2.6 + fr * 1.5, b * 0.5)); continue; }
        put(k, tone(SNOW, 3.6 + fr * 2.6 - sh * 3, b * 0.7));
        continue;
      }
      // just under a face: icicle drips, then its shadow lying on the lower shelf (blue-violet, fading)
      let under = -1;
      for (let q = 1; q <= fh + 10; q++) if (lvAt(x, y - q / 2) > lv) { under = q; break; }
      if (under > 0 && fh > 3) {
        const below = under - fh;
        if (below <= 2 && hash(px, s + 117) < 0.25 && below <= 1 + (hash(px, s + 119) * 3 | 0)) { put(k, ICE[1]); continue; }   // icicles
        t += Math.max(0, 10 - below) * 0.3;
      }
      // the far side of a step (the higher shelf to the SOUTH): its rim lit, a thin dark line under it
      if (fade > 0.3) {
        if (lvAt(x, y - 0.5) < lv && lvAt(x, y) === lv) t -= 1.6;
        else if (lvAt(x, y + 0.5) > lv) t += 2.4;
      }
      // the berm (and the sunk road's north bank) are part of the height field; the shelves get a gentle tone each
      t -= lv * 0.35;
      put(k, tone(SNOW, t, b * 0.9));
    }
  }
  // golden / sunrise: the lit snow takes the low sun's peach, the shade keeps its blue (so the grade can be eased)
  if (DAY.on && DAY.warm > 0) {
    const wt = DAY.side < 0 ? [1, 0.9, 0.76] : [1, 0.9, 0.86];
    for (let py = 0; py < PH; py++) for (let px = 0; px < PW; px++) {
      const o = (py * PW + px) << 2;
      if (!MINE[py * PW + px]) continue;
      const lum = D[o] * 0.3 + D[o + 1] * 0.55 + D[o + 2] * 0.15, u = DAY.side < 0 ? px / PW : 1 - px / PW;
      const w = DAY.warm * sst(196, 236, lum) * (0.4 + 0.6 * (1 - u)) * 0.85;
      if (w <= 0) continue;
      for (let c = 0; c < 3; c++) D[o + c] = Math.round(D[o + c] * (1 - w + w * wt[c]));
    }
  }
  ctx.putImageData(img, 0, 0);
  PAINT_MS.last = performance.now() - t0;
}
export const PAINT_MS = { last: 0 };
let LVq = null;   // C: the shelf level lookup, handed to the road painter

// ---------------------------------------------------------------- the road, per pixel
function roadPixel(k, x, y, sAlong, off, rd, edge, b, put, tone, s) {
  const [Lx, Ly] = sunL();
  const nearEdge = edge - rd;   // units in from the road's edge
  const bend = bendAt(sAlong) > 0.07;
  if (OPT === "A") {
    // trodden snow: a soft packed tone, feet's dimples, a cool trough just inside the berm
    let t = 2.4 + (vn(x / 24, y / 24, s + 201) - 0.5) * 1.0;
    if (nearEdge < 2.5) t += 1.2 - nearEdge * 0.35;
    if (hash(Math.round(x * 2), Math.round(y * 2) * 7 + s) < 0.035) t += 1.3;   // a footprint
    // the old flags, only where the wear went through: a few windows near the middle, never on a bend
    const wear = vn(sAlong / 34, 0.5, s + 211) * 0.7 + vn(sAlong / 9, off / 7, s + 213) * 0.3;
    if (!bend && Math.abs(off) < PATH_HALF - 4) {
      const c = flagAt(sAlong, off, s, 12, 9);
      // whole flags show where feet wore the snow through: decided per flag (its middle's wear), never per pixel
      const wc = vn(c.sc / 34, 0.5, s + 211) * 0.75 + vn(c.sc / 9, c.oc / 7, s + 213) * 0.25;
      const show = wc > 0.56 && Math.abs(c.oc) < PATH_HALF - 8 && hash(c.id, s + 215) < (wc - 0.56) * 5 + 0.15 - Math.abs(c.oc) / PATH_HALF * 0.5;
      if (show) {
        // a ragged snow lip only at the flag's corners
        if (c.corner && hash(Math.round(x * 2), Math.round(y * 2) + s) < 0.6) { put(k, SNOW[2]); return; }
        put(k, c.joint ? SNOW[3] : FLAGA[c.lit ? 0 : c.dark ? 3 : 1 + (hash(c.id, s + 217) > 0.6 ? 1 : 0)]); return;
      }
    }
    put(k, tone(PACK, t, b * 0.5));
    return;
  }
  if (OPT === "B") {
    // the swept causeway: flags edge to edge, kerbstones along both sides, snow in the joints and in tongues
    const kerb = rd > PATH_HALF - 4.5;
    const c = kerb ? flagAt(sAlong + (off > 0 ? 3 : 0), off > 0 ? PATH_HALF : -PATH_HALF, s + 7, 7, 4.5, true) : flagIrr(sAlong, off, s);
    // a snow tongue across the road along the wind: fbm in wind space, high = covered
    const tg = vn(wU(x, y) / 46, wV(x, y) / 9, s + 221) * 0.75 + vn(wU(x, y) / 12, wV(x, y) / 4, s + 223) * 0.25;
    if (tg > 0.62) { put(k, tone(SNOW, tg > 0.7 ? 1 : 2.2, b)); return; }
    if (c.joint) { put(k, tone(SNOW, tg > 0.5 ? 1.6 : 2.8, b * 0.4)); return; }
    if (tg > 0.56 && hash(Math.round(x * 2), Math.round(y * 2) + s) < (tg - 0.56) * 12) { put(k, SNOW[2]); return; }   // dusting at the tongue's edge
    const base = kerb ? 2.3 : 1.9 + (hash(c.id, s + 225) - 0.5) * 2.2 + (vn(x / 30, y / 30, s + 227) - 0.5) * 1.2;
    put(k, FLAG[Math.max(0, Math.min(5, Math.round(c.lit ? base - 1.6 : c.dark ? base + 1.5 : base + b * 0.5)))]);
    return;
  }
  // C: the road sunk a little: packed snow, a cool shadow under its north bank, a spine of worn flags
  let t = 2.3 + (vn(x / 26, y / 26, s + 231) - 0.5) * 0.9;
  const north = (y - posAt(sAlong)[1]) < 0;   // this pixel lies on the north half of the road
  if (nearEdge < 3.5 && north) t += 2.2 - nearEdge * 0.5;   // the bank's shadow
  else if (nearEdge < 2) t -= 0.6;                          // the south lip catches the light
  if (hash(Math.round(x * 2), Math.round(y * 2) * 7 + s) < 0.03) t += 1.2;
  // where the road climbs a step it runs on a paved ramp: flags edge to edge for the length of the cut
  const ramp = LVq && (LVq(x, y - 7) !== LVq(x, y + 7) || LVq(x - 7, y) !== LVq(x + 7, y) || LVq(x, y - 13) !== LVq(x, y));
  if (ramp && Math.abs(off) < PATH_HALF - 2) {
    const c = flagAt(sAlong, off, s, 7, 10);
    put(k, c.joint ? SNOW[3] : FLAG[c.lit ? 0 : c.dark ? 3 : 1 + (hash(c.id, s + 237) > 0.55 ? 1 : 0)]); return;
  }
  if (false) {
    const c = flagAt(sAlong, off + 8.5, s, 9, 8.5);
    const gone = vn(c.sc / 14, c.row, s + 233) > 0.66 || hash(c.id, s + 235) < 0.14;   // a flag drifted over
    if (!gone) { put(k, c.joint ? SNOW[3] : FLAG[c.lit ? 0 : c.dark ? 3 : 1 + (hash(c.id, s + 237) > 0.55 ? 1 : 0)]); return; }
  }
  put(k, tone(PACK, t, b * 0.5));
}

// a flag at road coordinates: courses `cl` units long along the road, stones `sw` units across, joints staggered; lit
// on the edge toward the sun, dark on the far edge (worked in road coordinates, turned by the road's own angle)
function flagAt(sAlong, off, s, cl, sw, kerb = false) {
  const ci = Math.floor(sAlong / cl), fu = sAlong / cl - ci;
  const w = sw * (kerb ? 1 : 0.85 + hash(ci, s + 241) * 0.35), sh = hash(ci, s + 243) * w;
  const si = Math.floor((off + 40 + sh) / w), fo = (off + 40 + sh) / w - si;
  const ju = fu * cl, jo = fo * w;
  const joint = ju < 0.6 || jo < 0.6;
  // which road-space edges face the sun: the sun's direction turned into the road's frame
  const a = angleAt(sAlong), [Lx, Ly] = sunL(), la = Lx * Math.cos(a) + Ly * Math.sin(a), lo = -Lx * Math.sin(a) + Ly * Math.cos(a);
  const nu = la < 0 ? ju : cl - ju, no = lo < 0 ? jo : w - jo;   // distance to the sunward edges
  const fu2 = la < 0 ? cl - ju : ju, fo2 = lo < 0 ? w - jo : jo;
  const lit = !joint && (nu < 1.4 || no < 1.4), dark = !joint && !lit && (fu2 < 1.3 || fo2 < 1.3);
  const corner = !joint && Math.min(ju, cl - ju) < 2 && Math.min(jo, w - jo) < 2;
  return { id: ci * 97 + si, joint, lit, dark, row: si, corner, sc: (ci + 0.5) * cl, oc: (si + 0.5) * w - 40 - sh };
}

// B's flags laid by hand: courses 8-15 units long, stones 6-14 wide, every joint staggered; one lit edge toward the
// sun, one dark edge away from it (no bevel all round: that read as tiles)
const COURSES = {};
function flagIrr(sAlong, off, s) {
  let C = COURSES[s];
  if (!C) { C = COURSES[s] = [0]; for (let k = 0; C[C.length - 1] < TOTAL_LEN + 20; k++) C.push(C[C.length - 1] + 8 + hash(k, s + 251) * 7); }
  let lo = 0, hi = C.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (C[m] <= sAlong) lo = m; else hi = m; }
  const ci = lo, cl = C[ci + 1] - C[ci], ju = sAlong - C[ci];
  let acc = -40 - hash(ci, s + 253) * 8, si = 0, w = 0;
  while (acc <= off) { w = 6 + hash(ci * 13 + si, s + 255) * 8; acc += w; si++; }
  const jo = off - (acc - w);
  const joint = ju < 0.6 || jo < 0.6;
  const a = angleAt(sAlong), [Lx, Ly] = sunL(), la = Lx * Math.cos(a) + Ly * Math.sin(a), lo2 = -Lx * Math.sin(a) + Ly * Math.cos(a);
  const toSun = Math.abs(la) > Math.abs(lo2) ? (la < 0 ? ju : cl - ju) : (lo2 < 0 ? jo : w - jo);
  const away = Math.abs(la) > Math.abs(lo2) ? (la < 0 ? cl - ju : ju) : (lo2 < 0 ? w - jo : jo);
  return { id: ci * 97 + si, joint, lit: !joint && toSun < 1.3, dark: !joint && away < 1.2 };
}

// ---------------------------------------------------------------- the blue low-sun shadows
// Today at golden / late / sunrise the cast shadows go BROWN on the snow: the shade (sun.js DAY.shade, a dark violet at
// 0.38-0.42) is then laid over by daygrade's amber soft-light (0.52) and a warm multiply that snow boards take 2.1x
// (GRADE.snowWarm). Soft-light pushes mid tones hardest, which is exactly the shadows. The engine change proposed: on a
// snow chapter, a bluer, stronger shade, and less warm grade (the lit snow still goes peach-gold). The lab calls this
// for A / B / C, never for TODAY.
export function blueShadows(GRADE) {
  if (!DAY.on || !(DAY.len > 0)) return;
  const low = DAY.warm || 0;   // 0 at morning / afternoon, 0.5 early / late, 1 at sunrise / golden
  DAY.shade = [44 - low * 4, 56 - low * 4, 150 + low * 14, 0.4 + low * 0.08];
  if (GRADE) { GRADE.snowWarm = 1.2; GRADE.soft = 0.36; GRADE.cool = 0.75; }
}

// ---------------------------------------------------------------- spindrift (a loop: FRAME cost in the game)
// Thin trails of snow grains blowing off the drifts along the wind, low over the ground. Seamless over phase 0..1:
// each wisp runs its own length once per loop and fades in and out in whole steps.
export function spindrift(c, phase, box, n = 150) {
  const s = SEED(), [bx, by, bw, bh] = box;
  for (let i = 0; i < n; i++) {
    const off = hash(i, s + 301), run = 40 + hash(i, s + 303) * 36, f = (phase + off) % 1;
    // wisps run in loose streams: each belongs to one of a few lanes across the wind
    const lane = Math.floor(hash(i, s + 313) * 9), lv = (lane + 0.5) / 9 + (hash(i, s + 315) - 0.5) * 0.05;
    const sx = bx - 40 + hash(i, s + 305) * (bw + 40), sy = by + lv * bh + (sx - bx) * WS / WC * 0;
    const x = sx + WC * run * f, y = sy + WS * run * f + Math.sin((f * 2 + off) * Math.PI * 2) * 0.6;
    const a = Math.sin(Math.PI * f), step = a > 0.7 ? 1 : a > 0.4 ? 0.66 : a > 0.15 ? 0.33 : 0;
    if (!step) continue;
    const L = 8 + Math.round(hash(i, s + 309) * 12);
    for (let q = 0; q < L; q++) {
      const fx = Math.round((x - WC * q * 0.5) * 2), fy = Math.round((y - WS * q * 0.5) * 2) - (q % 6 === 0 && q ? 1 : 0);
      const head = q < 3;
      // a faint blue shadow under the grains, then the grains
      c.globalAlpha = step * 0.28; c.fillStyle = "#7680c2"; c.fillRect(fx + 1, fy + 2, 1, 1);
      c.globalAlpha = step * (head ? 1 : 0.85 - (q / L) * 0.6);
      c.fillStyle = head ? "#ffffff" : "#eef3ff";
      c.fillRect(fx, fy, head ? 2 : 1, 1);
      if (q > 2 && hash(i * 31 + q, s + 311) < 0.3) c.fillRect(fx, fy - 1, 1, 1);
    }
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- wiring
register("groundMarks", (ctx) => paintGround(ctx), SET);
register("key", () => `rg${OPT}`, SET);
// today's other pieces (the wood's hem, the bridges' cast) stay as the game draws them for this set
const fl = ovhFlags(SET); fl.hem = true; fl.butterflies = true; fl.bridgeCast = true;
