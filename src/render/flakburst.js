// The Flak Crew's AIR BURST (Powder Works final rank4 "ab"; owner's pick 2026-11-30: Round 22 B fixed, "the star
// shell", without its iron shards: "we can actually do without the shrapnel grey pieces, just the spark effect is really
// nice"). Ported from concept/fx-r22-b-fix.js (art/briefs/flak-crew.md): a white-gold flash, 18 gold stars flying out
// in a sphere with drooping trails that crackle into white pops, a wisp of smoke, a few stars hanging on, and a faint
// gold light on the ground beneath (SHADOW_DY art px below). Every burst is the same, so its 16 frames (40 ms each,
// 640 ms) are baked once, in art pixels, and stamped (bakeFrame / drawFlakBurst). The engine's shards still fly and
// strike (update.js burstCharge, p.air); fx.js draws nothing for an air shard.
//   g.effects.push({ type: "flakburst", x, y (the flier's body), ttl: FLAK_MS, life: FLAK_MS })
import { PX } from "./paint.js";

export const FLAK_MS = 640;
const FRAME_MS = 40, NF = FLAK_MS / FRAME_MS, SHADOW_DY = 30;
const H = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const fifth = (a) => Math.ceil(cl(a) * 5 - 1e-6) / 5;
const dot = (c, x, y, col, a = 1) => { if (a <= 0) return; c.globalAlpha = fifth(a); c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); c.globalAlpha = 1; };

// ---- dials ----
const SPARKS = 18;          // stars in the shell
const SPARK_R = 46;         // how far a star flies (art px, before projection)
const SPARK_TAU = 85;       // ms: how fast a star slows (drag)
const GRAV = 0.00011;       // art px / ms^2: the droop
const TRAIL_MS = 70;        // a trail's length in time
const POP_MS = 120;         // a crackle's life

// colours: white and gold, never the fire mage's orange or the wizard's purple
const WHITE = "#fffdf2", PALE = "#fff3b8", GOLD = "#f8d24a", DEEP = "#d8a232", DIM = "#9a7a3a";
const SMOKE = "#d6d0c4", SMOKE_D = "#a8a296";

// a sphere of directions (golden spiral), each with its own life and speed
const STARS = Array.from({ length: SPARKS }, (_, k) => {
  const z = 1 - (2 * (k + 0.5)) / SPARKS, rr = Math.sqrt(1 - z * z), a = k * 2.39996 + 0.3;
  const sp = 0.82 + H(k, 1) * 0.3;
  return {
    x: Math.cos(a) * rr * sp, y: Math.sin(a) * rr * sp * 0.85, near: z,   // z > 0: toward the camera
    die: 190 + H(k, 2) * 140,                                            // ms: where it burns out
    pops: H(k, 3) < 0.6,                                                  // crackles at its end
  };
});

const pos = (s, t) => {
  const d = SPARK_R * (1 - Math.exp(-t / SPARK_TAU));
  return [s.x * d, s.y * d + GRAV * t * t];
};

const line = (c, x0, y0, x1, y1, col, a) => {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) dot(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col, a);
};

// a disc / ellipse in stepped alpha (fifths), its outer step screened by Bayer so the edge breaks up
const haze = (c, cx, cy, rx, ry, col, a, feather = 0.5, screen = true) => {
  if (a <= 0) return;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d > 1) continue;
      const k = fifth(a * cl((1 - d) / feather));
      if (screen && k <= 0.2 && bay(x, y) > 0.5) continue;
      dot(c, x, y, col, k);
    }
};

const flash = (c, t) => {
  // the shell breaks: a white core and a crisp eight-point glint, two frames
  if (t > 90) return;
  const f = t / 90;
  haze(c, 0, 0, 12 - f * 2, 10 - f * 2, PALE, 0.8 * (1 - f), 1);
  const L = f < 0.5 ? 9 : 6, l2 = f < 0.5 ? 5 : 3;
  for (let i = 1; i <= L; i++) {
    const col = i <= 2 ? WHITE : i <= 5 ? PALE : GOLD, a = i <= L - 2 ? 1 : 0.6;
    dot(c, i, 0, col, a); dot(c, -i, 0, col, a); dot(c, 0, i, col, a); dot(c, 0, -i, col, a);
  }
  for (let i = 1; i <= l2; i++) {
    const col = i <= 1 ? WHITE : GOLD, a = i < l2 ? 0.9 : 0.5;
    dot(c, i, i, col, a); dot(c, -i, i, col, a); dot(c, i, -i, col, a); dot(c, -i, -i, col, a);
  }
  const r = f < 0.5 ? 2 : 1;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) <= r + 0.5) dot(c, x, y, WHITE);
};

// a 2x2 block at (x, y)
const blk = (c, x, y, col, a = 1) => { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(c, x + dx, y + dy, col, a); };

const sparks = (c, t) => {
  const floor = t < 240 ? 0.6 : 0.2;   // never fainter than 0.6 while the shell is young
  for (const s of STARS) {
    const end = Math.min(t, s.die), from = Math.max(0, t - TRAIL_MS);
    if (from < end) {
      // the trail, walked back from the head pixel by pixel: the 3 px nearest the head 2 px wide in gold, the rest 1 px deep gold
      const steps = 10, pts = [];
      for (let k = steps; k >= 0; k--) pts.push(pos(s, from + (end - from) * (k / steps)));   // pts[0] = head
      let walked = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const dx = x1 - x0, dy = y1 - y0, wide = Math.abs(dx) > Math.abs(dy) ? [0, 1] : [1, 0];
        for (let j = 0; j < n; j++, walked++) {
          const x = x0 + dx * j / n, y = y0 + dy * j / n, tail = i / (pts.length - 1);
          if (walked < 3) { dot(c, x, y, GOLD); dot(c, x + wide[0], y + wide[1], GOLD); }
          else dot(c, x, y, DEEP, Math.max(floor, tail > 0.6 ? 0.6 : 1) * (s.near < -0.4 ? 0.9 : 1));
        }
      }
      if (t <= s.die) {
        // the burning head: a 2x2 block, white while young, then pale
        const [hx, hy] = pos(s, t);
        blk(c, Math.round(hx), Math.round(hy), t < 160 ? WHITE : PALE);
      }
    }
    // the crackle where it burns out: one frame of a white block with a cross, then gold specks
    const pt = t - s.die;
    if (s.pops && pt >= 0 && pt < POP_MS) {
      const [p0, p1] = pos(s, s.die), px = Math.round(p0), py = Math.round(p1), q = pt / POP_MS;
      if (pt < FRAME_MS) {
        for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) dot(c, px + x, py + y, WHITE);
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) dot(c, px + dx, py + dy, PALE);
        for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) dot(c, px + dx, py + dy, GOLD, 0.8);
      } else if (q < 0.67) {
        for (const [dx, dy] of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) dot(c, px + dx, py + dy, GOLD);
        dot(c, px, py, GOLD, 0.8);
      } else {
        dot(c, px + 3, py + 2, DEEP, 0.6); dot(c, px - 3, py + 3, DEEP, 0.6);
      }
    }
  }
};

const smoke = (c, t) => {
  // a wisp, not a cloud: three small pale puffs that swell a little, drift up and are gone by ~520 ms
  if (t < 100 || t > 520) return;
  const q = (t - 100) / 420, a = 0.4 * (1 - q);
  const puffs = [[-3, -1, 3.5], [3, -2, 3], [0, 1, 2.5]];
  for (const [x, y, r] of puffs) {
    const R = r + q * 3;
    haze(c, x * (1 + q), y - q * 7, R, R * 0.85, SMOKE, a, 1, false);
  }
};

// a few stars burn on after the shell has gone: dim gold, drifting down slowly, twinkling, out by ~600 ms
const HANG = [[-0.55, -0.35], [0.6, -0.2], [-0.2, 0.5], [0.35, 0.45], [0.05, -0.7]];
const hangers = (c, t) => {
  if (t < 160) return;
  for (const [k, [dx, dy]] of HANG.entries()) {
    const end = 520 + H(k, 9) * 80; if (t > end) continue;
    const tt = t - 160, x = dx * SPARK_R * 0.95 + Math.sin(tt / 90 + k) * 1.2, y = dy * SPARK_R * 0.8 + tt * 0.035;
    const tw = (Math.floor(t / 40) + k) % 3 === 0 ? 0.6 : 1;   // a twinkle
    const fade = cl((end - t) / 120);
    dot(c, x, y, PALE, tw * fade); dot(c, x, y - 1, DEEP, 0.6 * fade); dot(c, x, y - 2, DIM, 0.4 * fade);
  }
};

const groundLight = (c, t) => {
  // the shell lights the ground beneath it for a moment: shows how high it is
  if (t > 160) return;
  const q = t / 160;
  haze(c, 0, SHADOW_DY, 13 + q * 5, 4 + q * 1.5, PALE, 0.5 * (1 - q), 1);
};


// the baked frames: a canvas in art px, the burst's heart at (OX, OY)
const OX = 64, OY = 64, CW = 128, CH = 128;   // (stars fly ~52 px and droop ~12; the ground light lies 30 below)
const FRAMES = [];
const bakeFrame = (i) => {
  const cv = document.createElement("canvas"); cv.width = CW; cv.height = CH;
  const c = cv.getContext("2d"); c.translate(OX, OY);
  const t = i * FRAME_MS;
  groundLight(c, t); smoke(c, t); hangers(c, t); sparks(c, t); flash(c, t);
  return cv;
};
// drawn in the world's units at (fx.x, fx.y): the frame its age has reached, one art px = 1 / PX world
export const drawFlakBurst = (ctx, fx) => {
  const t = (fx.life || FLAK_MS) - fx.ttl, i = Math.floor(t / FRAME_MS);
  if (i < 0 || i >= NF) return;
  const cv = FRAMES[i] || (FRAMES[i] = bakeFrame(i));
  const x = Math.round(fx.x * PX) / PX, y = Math.round(fx.y * PX) / PX;
  ctx.drawImage(cv, x - OX / PX, y - OY / PX, CW / PX, CH / PX);
};
