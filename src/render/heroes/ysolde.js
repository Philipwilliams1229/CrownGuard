// ysolde's effects on the board (see ./index.js for the hooks). Her ordinary bolt is the house chain lightning
// (fx.js drawChain, an effect "bolt" with `pts`), her Frost Aura bursts out as the house frost nova (rings.js
// "frostnova"), and the foes in it wear the cold mist (fx.js drawStatus). Here is what only she throws: the FROST GROUND
// that goes with her while the aura lasts (u.frost), and SUNFALL (g.sunfalls,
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

// ---- the cold round her ----------------------------------------------------------------------------------------------
// One sprite a reach: a rim of hoarfrost with ice standing up off it, its dust thinning toward her; the nova's own
// angle (rings.js SQ 0.55), since it is what the nova leaves behind. Snow falls in it, live.
const ICE = [[244, 252, 255], [200, 236, 250], [140, 200, 232], [86, 144, 196]], SQ = 0.55, FADE = 1200;
const FROST = new Map();
export const frostGround = (r) => {
  let s = FROST.get(r); if (s) return s;
  const R = Math.round(r * PX), Ry = Math.round(R * SQ), w = R * 2 + 12, h = Ry * 2 + 24, cx = w >> 1, cy = (h >> 1) + 5, d = new Uint8ClampedArray(w * h * 4);
  const put = (x, y, c, a) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = a; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - cy) / Ry, q = Math.hypot(dx, dy); if (q > 1) continue;
    const t = Math.atan2(dy, dx) / TAU + 0.5, crust = 0.022 + 0.06 * vn(t * 46, 1, 46, 21) * (0.4 + 0.6 * vn(t * 11, 2, 11, 22));
    if (q > 1 - crust) { put(x, y, q > 0.985 || q < 1 - crust + 0.007 ? ICE[2] : bay(x, y) < 0.35 - 0.3 * (dx + dy) ? ICE[0] : ICE[1], 215); continue; }
    const drift = vn(x / 15, y / 8, 999, 23), dens = 0.05 + 0.5 * Math.pow(q, 5) + Math.max(0, drift - 0.6) * 0.9 * q;
    if (bay(x, y) < dens) put(x, y, drift > 0.66 ? ICE[0] : ICE[1], 130);
  }
  // splinters of ice standing on the rim, lit from the upper left
  for (let i = 0; i < 30; i++) {
    const a = ((i + hash(i, 31) * 0.7) / 30) * TAU, X = Math.round(cx + Math.cos(a) * (R - 3)), Y = Math.round(cy + Math.sin(a) * (Ry - 2)), H = 4 + Math.floor(hash(i, 32) * 6), W = H > 6 ? 2 : 1;
    for (let j = 0; j <= H; j++) { const n = Math.round(W * (1 - j / H)); for (let k = -n - 1; k <= n + 1; k++) put(X + k, Y - j, Math.abs(k) > n ? ICE[3] : k < 0 || j === H ? ICE[0] : ICE[1], Math.abs(k) > n ? 200 : 245); }
  }
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  cv.getContext("2d").putImageData(new ImageData(d, w, h), 0, 0);
  FROST.set(r, (s = { cv, cx, cy }));
  return s;
};
// how strongly it lies there now: in behind the nova's sweep, and melting over its last moments
const frostK = (f, tms) => Math.ceil(clamp01(Math.min((tms - f.t0 - 250) / 450, (f.until - tms) / FADE)) * 8) / 8;
const chilled = (g, fn) => { for (const b of g.bands || []) if (b.hero === "ysolde") for (const u of b.units) if (u.frost && u.state !== "dead") { const k = frostK(u.frost, g.time * 1000); if (k > 0) fn(u, k); } };

export default {
  // the staff goes up (the Thunderclap's clip) and stays up while the ball grows, dropping as she hurls it; for the cold
  // it is up for a blink. (`clip` / `p`: the new-style figure's own cast; the old figure plays the "sky" sheet.)
  pose(b, u, time) {
    const c = u.cast;
    if (!c) return null;
    const tms = time * 1000;
    if (tms >= c.until || tms < c.t0) return null;
    const p = (tms - c.t0) / (c.until - c.t0);
    if (c.kind === "frost") return { sheet: "sky", frame: Math.min(3, Math.floor(p * 4)), clip: "thunder", p: 0.22 + p * 0.5 };
    // fourteen frames: 0-2 the lift (160 ms), 3-11 held high, 12-13 the throw (the last 260 ms, engine `until`)
    const ms = tms - c.t0, left = c.until - tms;
    const f = ms < 160 ? Math.floor(ms / 54) : left < 260 ? (left > 130 ? 12 : 13) : 3 + (Math.floor((ms - 160) / 110) % 9);
    return { sheet: "sky", frame: ms < 160 ? 0 : left < 260 ? 3 : 1 + (Math.floor(ms / 200) % 2), clip: "thunder", p: (f + 0.5) / 14 };
  },

  // on the ground: the ring it will strike (while it grows and flies), and the ball's own shadow as it comes in
  under(ctx, g) {
    chilled(g, (u, k) => {
      const s = frostGround(u.frost.r), a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * k * 0.9;
      ctx.drawImage(s.cv, Math.round(u.x * PX - s.cx) / PX, Math.round((u.y + 6) * PX - s.cy) / PX, s.cv.width / PX, s.cv.height / PX);
      ctx.globalAlpha = a0;
    });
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
    // snow in the cold air round her, each flake falling to its own spot and starting again somewhere else
    chilled(g, (u, k) => {
      const t = g.time, r = u.frost.r, a0 = ctx.globalAlpha;
      for (let i = 0; i < 26; i++) {
        const v = t * (0.55 + 0.3 * hash(i, 41)) + hash(i, 42), n = Math.floor(v), q = v - n, a = hash(i + n * 0.37, 43) * TAU, d = Math.sqrt(hash(i + n * 0.53, 44)) * r * 0.94;
        const x = u.x + Math.cos(a) * d + Math.sin(t * 1.7 + i) * 2.5, y = u.y + 6 + Math.sin(a) * d * SQ - (1 - q) * 30, z = i % 4 ? 0.5 : 1;
        ctx.globalAlpha = a0 * k * (q > 0.85 || q < 0.12 ? 0.45 : 0.9);
        ctx.fillStyle = i % 3 ? "#f4fcff" : "#b8e0f4";
        ctx.fillRect(Math.round(x * PX) / PX, Math.round(y * PX) / PX, z, z);
      }
      ctx.globalAlpha = a0;
    });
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
