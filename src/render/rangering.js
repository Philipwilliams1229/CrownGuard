// ============ RANGE RINGS IN THE PIXEL STYLE ============
// A hall's reach on the board is the engine's ground OVAL (2026-11-30, engine/ground.js):
// half-width r * RX_K, half-height r * RY_K, the one squash every ground ring shares. Drawn as a hard art-pixel ring:
// a one-pixel line of the ring's own colour, lit on the upper left and shaded on
// the lower right (one sun), a soft edge pixel outside and a highlight inside, and
// a Bayer-dithered band fading inward from the line so the middle stays clear.
// Never anti-aliased. Bakes once per (radius in art pixels, colour, fill) and
// blits; only the marching dashes (a few dozen pixels) are placed each frame,
// which is the ring's gentle live motion. The build ghost's footprint is a
// stepped, rounded pixel plate with a tinted rim (`drawPlate`).
// Art pixel = 0.5 world unit (paint.js PX = 2).
//
// Memory (2026-11-18, the owner's phone froze and crashed on placing a Log Roller):
// a whole-map hall (range 900 / 999: the Log Roller, Kingsight...) asked for a ring
// ~4000 pixels across, ~64 MB a bake plus as much again while it was painted, and
// every new size or colour (the fog thinning, green / red ghost, selected gold, the
// slate clear-weather ring) baked another. A ring that lies wholly off the board is
// now skipped, and the baked rings are held to RING_BUDGET bytes.
import { W, H } from "../data/constants.js";
import { RX_K, RY_K } from "../engine/ground.js";
const RING_BUDGET = 24 * 1024 * 1024;
let ringBytes = 0;
const WHOLE_MAP = 500;

const AP = 2;                                   // art pixels per world unit
const INK_RGB = [43, 42, 51];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;

const KINDS = new Map();
const kindOf = (color) => {
  let k = KINDS.get(color);
  if (k) return k;
  const m = color.match(/[\d.]+/g).map(Number);
  const base = [m[0], m[1], m[2]];
  k = {
    base, lite: mix(base, [255, 244, 200], 0.28), dark: mix(base, INK_RGB, 0.58),
    rim: mix(base, INK_RGB, 0.85),
    liteCss: css(mix(base, [255, 250, 215], 0.45)),
  };
  KINDS.set(color, k);
  return k;
};

const CACHE = new Map();
const bake = (rx, ry, color, fill) => {
  const key = rx + "x" + ry + "|" + color + "|" + fill;
  let hit = CACHE.get(key);
  if (hit) return hit;
  const k = kindOf(color);
  const pad = 3, w = rx * 2 + pad * 2 + 1, h = ry * 2 + pad * 2 + 1, cx0 = rx + pad, cy0 = ry + pad;
  // oldest bakes go first once the rings hold more than the budget
  for (const [key0, h0] of CACHE) {
    if (ringBytes + w * h * 4 <= RING_BUDGET || !CACHE.size) break;
    ringBytes -= h0.cv.width * h0.cv.height * 4; CACHE.delete(key0);
  }
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(w, h), d = img.data;
  const bw = Math.max(6, Math.min(22, Math.round(ry * 0.22)));
  const put = (x, y, rgb, a) => {
    const i = (y * w + x) * 4;
    d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = a;
  };
  const line = [];
  // only the band round the line is ever painted: walk each row's two spans of it, not the whole rectangle
  const oX = rx + 2, oY = ry + 2, iX = rx - (fill > 0 ? bw : 0) - 2, iY = ry - (fill > 0 ? bw : 0) - 2;
  for (let y = 0; y < h; y++) {
    const dy0 = y - cy0;
    if (Math.abs(dy0) > oY) continue;
    const xo = Math.floor(oX * Math.sqrt(Math.max(0, 1 - (dy0 / oY) ** 2)));
    const xi = iY > Math.abs(dy0) && iX > 0 ? Math.max(0, Math.ceil(iX * Math.sqrt(1 - (dy0 / iY) ** 2)) - 1) : -1;
    for (let x = Math.max(0, cx0 - xo); x <= Math.min(w - 1, cx0 + xo); x++) {
    if (xi >= 0 && Math.abs(x - cx0) < xi) { x = cx0 + xi - 1; continue; }
    const dx = x - cx0, dy = dy0, dist = Math.sqrt(dx * dx + dy * dy);
    const e = Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2);
    // pixel distance from the oval's line along the ray from the centre
    const dd = e > 0 ? dist * (1 - 1 / e) : -ry;
    const nx = dx / (rx * rx), ny = dy / (ry * ry), nl = Math.hypot(nx, ny);
    const lit = nl > 0 ? -(nx + ny) / (nl * 1.4142) : 0;         // +1 upper left
    if (Math.abs(dd) <= 0.5) {
      put(x, y, lit > 0.35 ? k.lite : lit < -0.35 ? k.dark : k.base, 255);
      line.push([x, y, Math.atan2(dy / ry, dx / rx), dx, dy]);
    } else if (dd > 0.5 && dd <= 1.5) {
      put(x, y, k.rim, lit < -0.2 ? 235 : 150);                    // the tinted shade line, heavier lower right
    } else if (dd < -0.5 && dd >= -1.5) {
      if (lit > 0.45) put(x, y, k.lite, 130);                     // the lit edge, upper left
      else put(x, y, k.base, 70);
    } else if (fill > 0 && dd < -1.5 && -dd <= bw) {
      const f = 1 - (-dd - 1.5) / bw;                             // 1 at the line, 0 inward
      if (f * f * 0.85 * fill > (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16) put(x, y, k.base, 150);
    }
    }
  }
  cx.putImageData(img, 0, 0);
  line.sort((a, b) => a[2] - b[2]);
  hit = { cv, cx0, cy0, line, n: line.length, rx, ry };
  CACHE.set(key, hit);
  ringBytes += w * h * 4;
  return hit;
};

// A ring at (cx, cy) world, radius in world units. `spin` is the old radians-style
// turning phase (positive and negative turn opposite ways); `fill` scales the
// dithered inner band (0 = none).
export const drawRangeRing = (ctx, cx, cy, radius, color, spin, fill = 1) => {
  const rx = Math.round(radius * RX_K * AP), ry = Math.round(radius * RY_K * AP), rp = ry;
  if (ry < 3) return;
  // the board's farthest corner from the centre: a ring past it never shows
  if (radius * RX_K > Math.max(cx, W - cx) + 2 && radius * RY_K > Math.max(cy, H - cy) + 2) return;
  // whole-map halls (900 / 999, even cut by fog) have no ring to show; real reaches end near 320
  if (radius > WHOLE_MAP) return;
  const b = bake(rx, ry, color, Math.round(fill * 100) / 100);
  const ox = Math.round(cx * AP), oy = Math.round(cy * AP);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(b.cv, (ox - b.cx0) / AP, (oy - b.cy0) / AP, b.cv.width / AP, b.cv.height / AP);
  // marching dashes: five pixels lit of every fourteen, drifting round the line
  const period = 14, on = 5, ph = Math.floor(spin * (rx + ry) * 0.075);
  const k = kindOf(color);
  ctx.fillStyle = k.liteCss;
  const u = 1 / AP;
  ctx.beginPath();
  for (let i = 0; i < b.n; i++) {
    if ((((i + ph) % period) + period) % period >= on) continue;
    const p = b.line[i];
    ctx.rect((ox + p[3]) / AP, (oy + p[4]) / AP, u, u);
    const ix = Math.round(p[3] * (rx - 1) / rx), iy = Math.round(p[4] * (ry - 1) / ry);
    ctx.rect((ox + ix) / AP, (oy + iy) / AP, u, u);
  }
  ctx.fill();
  ctx.restore();
};

// ---- the build ghost's footprint: a stepped rounded plate with a tinted rim ----
const PLATES = new Map();
const plate = (ok) => {
  let hit = PLATES.get(ok);
  if (hit) return hit;
  const color = ok ? "rgba(150,232,150,1)" : "rgba(232,120,110,1)";
  const k = kindOf(color), N = 80, cut = 5;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const cx = cv.getContext("2d");
  const img = cx.createImageData(N, N), d = img.data;
  const inside = (x, y, inset) => {
    // a rounded square, corners cut in steps
    const lo = inset, hi = N - 1 - inset;
    if (x < lo || x > hi || y < lo || y > hi) return false;
    const ex = Math.min(x - lo, hi - x), ey = Math.min(y - lo, hi - y);
    return ex + ey >= cut - inset * 0 && (ex >= cut || ey >= cut || ex + ey >= cut);
  };
  const put = (i, rgb, a) => { d[i] = rgb[0]; d[i + 1] = rgb[1]; d[i + 2] = rgb[2]; d[i + 3] = a; };
  const stud = (x, y) => { const m = (v) => Math.min(v, N - 1 - v); return m(x) >= 6 && m(x) <= 7 && m(y) >= 6 && m(y) <= 7; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    if (!inside(x, y, 0)) continue;
    const litSide = x + y < N - 1;
    if (!inside(x, y, 1)) put(i, k.rim, 245);                          // the tinted outline
    else if (!inside(x, y, 3)) put(i, litSide ? k.lite : k.dark, 245); // a two-pixel bevel: lit top / left, shaded bottom / right
    else if (!inside(x, y, 4)) put(i, k.rim, 170);                     // the groove under the bevel
    else if (stud(x, y)) put(i, k.lite, 235);                          // corner studs
    else put(i, k.base, (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 < 0.5 ? 120 : 70);
  }
  cx.putImageData(img, 0, 0);
  hit = cv;
  PLATES.set(ok, hit);
  return hit;
};

// the plate under the ghost: 40 world units square, centred on (cx, cy)
export const drawPlate = (ctx, cx, cy, ok) => {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(plate(ok), cx - 20, cy - 20, 40, 40);
  ctx.restore();
};
