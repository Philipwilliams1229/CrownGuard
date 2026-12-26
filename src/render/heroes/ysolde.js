// ysolde's effects on the board (see ./index.js for the hooks). Her ordinary bolt is the house chain lightning
// (fx.js drawChain, an effect "bolt" with `pts`), her Freeze Blast the house frost nova (rings.js "frostnova", with the
// ice shells fx.js drawStatus puts on whoever is frozen). Here is what only she throws: SUNFALL (g.sunfalls,
// engine/heroes/ysolde.js), the ball of fire that grows over her raised staff and flies to the spot; its blast is the
// fire wizard's ("fireboom") and its pool the Hellburner's lava. Plus her pose while she casts.
// The ball is baked: per size step (R_STEP art px) and churn frame, in Dragonbreath's colours (flightfire.js FIRE),
// alpha in hard steps, a one-pixel tinted dark-red rim. One set of sizes serves every cast.
import { PX, hash } from "../paint.js";
import { ringPx } from "../fx.js";
import { addLight } from "../pix/pixrigs.js";
import { prefs } from "../../data/prefs.js";

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const FIRE = [[255, 251, 224], [255, 226, 122], [255, 176, 48], [242, 106, 28], [192, 48, 32]], INK = [138, 32, 40];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

// ---- the ball ------------------------------------------------------------------------------------------------------
const FULL = 34, R_STEP = 2, CHURN = 8;          // art px across the radius when it is grown; frames of churn
const CACHE = new Map();
// smooth value noise that wraps round the ball's turning (x) every `per` cells
const vn = (x, y, per, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const h = (a, b) => hash(s + (((a % per) + per) % per) * 7.3, b * 3.1 + 11);
  return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v;
};
const ball = (R, f) => {
  const key = R * 100 + f; let s = CACHE.get(key); if (s) return s;
  const lick = 5 + R * 0.4, n = Math.ceil(2 * (R + lick + 3)), c = n >> 1, d = new Uint8ClampedArray(n * n * 4), on = new Uint8Array(n * n);
  // its edge: a round body with licks of flame leaning up off its crown
  const rim = (a) => {
    const up = Math.max(0, -Math.sin(a)), t = a / TAU;
    const k = vn(t * 14 + f * 0.25, f * 0.5, 14, 5), k2 = vn(t * 26, f / CHURN * 8, 26, 9);
    return R * (0.95 + 0.06 * k2) + lick * up * Math.max(0, k * 1.5 - 0.45) + 1.6 * Math.max(0, k2 - 0.6);
  };
  const put = (x, y, col, a) => { const i = (y * n + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = a; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x + 0.5 - c, dy = y + 0.5 - c; if (Math.hypot(dx, dy) <= rim(Math.atan2(dy, dx))) on[y * n + x] = 1; }
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, r = Math.hypot(dx, dy);
    if (!on[y * n + x]) { if (r > R * 0.8 && r < R + 6 && bay(x, y) < 0.3 * (1 - (r - R) / 6)) put(x, y, FIRE[2], 100); continue; }
    if (!on[y * n + x - 1] || !on[y * n + x + 1] || !on[(y - 1) * n + x] || !on[(y + 1) * n + x]) { put(x, y, bay(x, y) < 0.75 ? INK : FIRE[4], 235); continue; }
    // the churn runs over a ROUND body: the noise is read off a turning sphere, its cells narrowing toward the rim
    const q = Math.min(0.999, r / (R * 1.02)), z = Math.sqrt(1 - q * q), lon = Math.atan2(dx / R, z + 0.05), lat = dy / R;
    const m = vn(lon * 3.2 + f * 8 / CHURN, lat * 4.2, 8, 3) * 0.62 + vn(lon * 6.4 + f * 16 / CHURN, lat * 8 + 3, 16, 4) * 0.38;
    // hottest a little up and to the left of the middle, as the game's sun has it
    const core = 1 - Math.hypot(dx + R * 0.16, dy + R * 0.2) / (R * 1.15), heat = core * 0.95 + (m - 0.5) * 0.85 + (bay(x, y) - 0.5) * 0.08;
    put(x, y, heat > 0.8 ? FIRE[0] : heat > 0.56 ? FIRE[1] : heat > 0.31 ? FIRE[2] : heat > 0.06 ? FIRE[3] : FIRE[4], 255);
  }
  const cv = document.createElement("canvas"); cv.width = cv.height = n;
  cv.getContext("2d").putImageData(new ImageData(d, n, n), 0, 0);
  CACHE.set(key, (s = { cv, c }));
  return s;
};
const stampBall = (ctx, x, y, R, tms) => {
  const s = ball(Math.max(4, Math.round(R / R_STEP) * R_STEP), Math.floor(tms / 70) % CHURN), X = Math.round(x * PX) / PX, Y = Math.round(y * PX) / PX;
  ctx.drawImage(s.cv, X - s.c / PX, Y - s.c / PX, s.cv.width / PX, s.cv.height / PX);
};
// where the ball is and how big (art px): it swells over the crystal, then flies to the spot on a low arc
const at = (sf, tms) => {
  if (tms < sf.loose) {
    const p = clamp01((tms - sf.t0) / (sf.loose - sf.t0)), R = 4 + (FULL - 4) * Math.pow(p, 0.8) + (p > 0.9 ? Math.sin(tms / 28) : 0);
    return { p, R, x: sf.sx, y: sf.sy - 3 - R / PX };
  }
  const q = clamp01((tms - sf.loose) / (sf.land - sf.loose)), y0 = sf.sy - 3 - FULL / PX, e = q * q * 0.5 + q * 0.5;
  return { q, R: FULL, x: sf.sx + (sf.x - sf.sx) * e, y: y0 + (sf.y - FULL / PX * 0.5 - y0) * e - Math.sin(q * Math.PI) * 10 };
};

export default {
  // the staff goes up (the Thunderclap's clip) and stays up while the ball grows, dropping as she hurls it; for the ice
  // it is up for a blink. (`clip` / `p`: the new-style figure's own cast; the old figure plays the "sky" sheet.)
  pose(b, u, time) {
    const c = u.cast;
    if (!c) return null;
    const tms = time * 1000;
    if (tms >= c.until || tms < c.t0) return null;
    const p = (tms - c.t0) / (c.until - c.t0);
    if (c.kind === "freeze") return { sheet: "sky", frame: Math.min(3, Math.floor(p * 4)), clip: "thunder", p: 0.22 + p * 0.5 };
    // fourteen frames: 0-2 the lift (160 ms), 3-11 held high, 12-13 the throw (the last 260 ms, engine `until`)
    const ms = tms - c.t0, left = c.until - tms;
    const f = ms < 160 ? Math.floor(ms / 54) : left < 260 ? (left > 130 ? 12 : 13) : 3 + (Math.floor((ms - 160) / 110) % 9);
    return { sheet: "sky", frame: ms < 160 ? 0 : left < 260 ? 3 : 1 + (Math.floor(ms / 200) % 2), clip: "thunder", p: (f + 0.5) / 14 };
  },

  // on the ground: the ring it will strike (while it grows and flies), and the ball's own shadow as it comes in
  under(ctx, g) {
    if (!g.sunfalls?.length) return;
    const tms = g.time * 1000, a0 = ctx.globalAlpha;
    for (const sf of g.sunfalls) {
      if (sf.hit) continue;
      const q = clamp01((tms - sf.loose) / (sf.land - sf.loose));
      ctx.globalAlpha = a0 * (tms < sf.loose ? 0.45 : 0.75);
      ringPx(ctx, sf.x, sf.y, sf.r, sf.r * 0.7, 1, "#f26a1c");
      if (q > 0.3) { ctx.globalAlpha = a0 * (q > 0.65 ? 0.4 : 0.22); ctx.fillStyle = "#3a1418"; ctx.beginPath(); ctx.ellipse(sf.x, sf.y, 9 + 8 * q, 5 + 4.5 * q, 0, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = a0;
    }
  },

  fx(ctx, g) {
    if (!g.sunfalls?.length) return;
    const tms = g.time * 1000, a0 = ctx.globalAlpha;
    for (const sf of g.sunfalls) {
      if (sf.hit || sf.done) continue;
      const s = at(sf, tms), c = sf.t0 % 97;
      if (s.q == null) {
        // sparks drawn in to it from all round, on a slow curl
        for (let i = 0; i < 14; i++) {
          const k = (tms / 620 + hash(c, i)) % 1, n = Math.floor(tms / 620 + hash(c, i)), a = hash(c + n, i * 3 + 1) * TAU + k * 1.3, d = s.R / PX + (1 - k) * 26;
          ctx.fillStyle = k > 0.65 ? "#fffbe0" : k > 0.3 ? "#ffe27a" : "#ffb030";
          const z = k > 0.5 ? 1 : 0.5;
          ctx.fillRect(Math.round((s.x + Math.cos(a) * d) * PX) / PX, Math.round((s.y + Math.sin(a) * d) * PX) / PX, z, z);
        }
      } else {
        // smaller balls of itself strung out behind it, going out
        for (let i = 3; i >= 1; i--) {
          const back = tms - i * 34; if (back < sf.loose) continue;
          const o = at(sf, back); ctx.globalAlpha = a0 * [0, 0.75, 0.5, 0.25][i];
          stampBall(ctx, o.x, o.y, FULL * [0, 0.8, 0.6, 0.4][i], back);
        }
        ctx.globalAlpha = a0;
      }
      stampBall(ctx, s.x, s.y, s.R, tms);
    }
  },

  // its light on whoever stands near (draw.js, with the frame's other lights; "Lighting effects" on)
  lights(g) {
    if (prefs.spellLight === false || !g.sunfalls?.length) return;
    const tms = g.time * 1000;
    for (const sf of g.sunfalls) if (!sf.hit && !sf.done) { const s = at(sf, tms); addLight(s.x, s.y + 14, 26 + s.R * 1.6, "#ffb040", 0.35 + (0.6 * s.R) / FULL); }
  },
};
