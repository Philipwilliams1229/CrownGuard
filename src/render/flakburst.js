// The Flak Crew's AIR BURST (Powder Works final rank4 "ab"; owner's pick 2026-11-30: Round 22 B fixed, "the star
// shell", without its iron shards: "we can actually do without the shrapnel grey pieces, just the spark effect is really
// nice"). Ported from concept/fx-r22-b-fix.js (art/briefs/flak-crew.md): a white-gold flash, 18 gold stars flying out
// in a sphere with drooping trails that crackle into white pops, a wisp of smoke, a few stars hanging on, and a faint
// gold light on the ground beneath (SHADOW_DY art px below). Every burst is the same, so its 16 frames (40 ms each,
// 640 ms) are baked once, in art pixels, and stamped (bakeFrame / drawFlakBurst). The engine's shards still fly and
// strike (update.js burstCharge, p.air); fx.js draws nothing for an air shard.
//   g.effects.push({ type: "flakburst", x, y (the flier's body), ttl: FLAK_MS, life: FLAK_MS })
import { cutCanvas } from "./trim.js";
import { PX } from "./paint.js";
import { shared, asked } from "./release.js";

export const FLAK_MS = 640;
const FRAME_MS = 40, NF = FLAK_MS / FRAME_MS, SHADOW_DY = 30;
const H = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const fifth = (a) => Math.ceil(cl(a) * 5 - 1e-6) / 5;
let DB = [0, 0, 0, 0];        // where dot has painted (bakeFrame cuts its canvas to it)
const dot = (c, x, y, col, a = 1) => {
  if (a <= 0) return;
  x = Math.round(x); y = Math.round(y); if (x < DB[0]) DB[0] = x; if (y < DB[1]) DB[1] = y; if (x > DB[2]) DB[2] = x; if (y > DB[3]) DB[3] = y;
  c.globalAlpha = fifth(a); c.fillStyle = col; c.fillRect(x, y, 1, 1); c.globalAlpha = 1;
};

// ---- dials ---- (owner, 2026-12-03: "more pronounced ... more sparks, wider sparks ... keep it in visual size with
// its aoe": the stars now fly out to the shards' own reach, `fragReach` world units, 0.8 as tall as wide like the
// shards (update.js FRAG_SQ), so the sparks show where the burst bites; 40 stars, 2-3 px trails, a bigger flash)
const SPARKS = 40;          // stars in the shell
const SPARK_TAU = 80;       // ms: how fast a star slows (drag)
const GRAV = 0.00016;       // art px / ms^2: the droop
const TRAIL_MS = 95;        // a trail's length in time
const POP_MS = 130;         // a crackle's life
const SQ = 0.8;             // the burst's squash, the shards' FRAG_SQ

// colours: white and gold, never the fire mage's orange or the wizard's purple
const WHITE = "#fffdf2", PALE = "#fff3b8", GOLD = "#f8d24a", DEEP = "#d8a232", DIM = "#9a7a3a";
const SMOKE = "#d6d0c4", SMOKE_D = "#a8a296";

// a sphere of directions (golden spiral), each with its own life and speed; the outer shell reaches the rim
const STARS = Array.from({ length: SPARKS }, (_, k) => {
  const z = 1 - (2 * (k + 0.5)) / SPARKS, rr = Math.sqrt(1 - z * z), a = k * 2.39996 + 0.3;
  const sp = 0.78 + H(k, 1) * 0.25;
  // stars facing the camera flew straight at us: lay them out by the circle, not the sphere, so the rim stays full
  const flat = 0.55 + 0.45 * rr;
  return {
    x: Math.cos(a) * flat * sp, y: Math.sin(a) * flat * sp * SQ, near: z,   // z > 0: toward the camera
    die: 230 + H(k, 2) * 150,                                               // ms: where it burns out
    pops: H(k, 3) < 0.75,                                                    // crackles at its end
  };
});

const pos = (R, s, t) => {
  const d = R * (1 - Math.exp(-t / SPARK_TAU)) / 0.97;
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

const flash = (c, R, t) => {
  // the shell breaks: a white core, a gold bloom round it and a crisp eight-point glint, three frames
  if (t > 120) return;
  const f = t / 120, m = R / 60;
  haze(c, 0, 0, (30 - f * 6) * m, (24 - f * 5) * m, GOLD, 0.45 * (1 - f), 1);
  haze(c, 0, 0, (17 - f * 3) * m, (14 - f * 3) * m, PALE, 0.9 * (1 - f), 1);
  const L = Math.round((f < 0.4 ? 18 : 12) * m), l2 = Math.round((f < 0.4 ? 9 : 6) * m);
  for (let i = 1; i <= L; i++) {
    const col = i <= 3 ? WHITE : i <= L * 0.6 ? PALE : GOLD, a = i <= L - 3 ? 1 : 0.6;
    for (const w of [0, 1]) {
      if (w && i > L * 0.5) break;   // the arms are 2 px thick near the heart
      dot(c, i, w, col, a); dot(c, -i, w, col, a); dot(c, w, i, col, a); dot(c, w, -i, col, a);
    }
  }
  for (let i = 1; i <= l2; i++) {
    const col = i <= 2 ? WHITE : GOLD, a = i < l2 ? 0.9 : 0.5;
    dot(c, i, i, col, a); dot(c, -i, i, col, a); dot(c, i, -i, col, a); dot(c, -i, -i, col, a);
  }
  const r = f < 0.4 ? 4 : 2;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.abs(x) + Math.abs(y) <= r + 0.5) dot(c, x, y, WHITE);
};

// a 2x2 block at (x, y)
const blk = (c, x, y, col, a = 1) => { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(c, x + dx, y + dy, col, a); };

const sparks = (c, R, t) => {
  const floor = t < 280 ? 0.6 : 0.2;   // never fainter than 0.6 while the shell is young
  for (const s of STARS) {
    const end = Math.min(t, s.die), from = Math.max(0, t - TRAIL_MS), back = s.near < -0.4 ? 0.8 : 1;
    if (from < end) {
      // the trail, walked back from the head pixel by pixel: the 5 px nearest the head 3 px wide (pale, gold edges),
      // the rest 2 px wide in gold fading to deep gold
      const steps = 14, pts = [];
      for (let k = steps; k >= 0; k--) pts.push(pos(R, s, from + (end - from) * (k / steps)));   // pts[0] = head
      let walked = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        const dx = x1 - x0, dy = y1 - y0, wide = Math.abs(dx) > Math.abs(dy) ? [0, 1] : [1, 0];
        for (let j = 0; j < n; j++, walked++) {
          const x = x0 + dx * j / n, y = y0 + dy * j / n, tail = i / (pts.length - 1);
          if (walked < 5) {
            dot(c, x, y, PALE, back); dot(c, x + wide[0], y + wide[1], GOLD, back); dot(c, x - wide[0], y - wide[1], GOLD, back);
          } else {
            const a = Math.max(floor, tail > 0.6 ? 0.6 : 1) * back;
            dot(c, x, y, tail > 0.5 ? DEEP : GOLD, a); dot(c, x + wide[0], y + wide[1], DEEP, a * 0.8);
          }
        }
      }
      if (t <= s.die) {
        // the burning head: a 3x3 star, white while young, then pale
        const [hx, hy] = pos(R, s, t), x = Math.round(hx), y = Math.round(hy), young = t < 200;
        blk(c, x - 1, y - 1, young ? WHITE : PALE); blk(c, x, y, young ? WHITE : PALE);
        dot(c, x + 1, y - 1, GOLD); dot(c, x - 1, y + 1, GOLD);
      }
    }
    // the crackle where it burns out: a frame of a white block with a long cross, then a gold ring of specks
    const pt = t - s.die;
    if (s.pops && pt >= 0 && pt < POP_MS) {
      const [p0, p1] = pos(R, s, s.die), px = Math.round(p0), py = Math.round(p1), q = pt / POP_MS;
      if (pt < FRAME_MS) {
        for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) dot(c, px + x, py + y, WHITE);
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 3], [0, -3]]) dot(c, px + dx, py + dy, PALE);
        for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [2, 2], [-2, 2], [2, -2], [-2, -2]]) dot(c, px + dx, py + dy, GOLD, 0.8);
      } else if (q < 0.67) {
        for (const [dx, dy] of [[3, 3], [-3, 3], [3, -3], [-3, -3], [4, 0], [-4, 0], [0, 4], [0, -4]]) dot(c, px + dx, py + dy, GOLD);
        dot(c, px, py, PALE, 0.8);
      } else {
        for (const [dx, dy] of [[4, 3], [-4, 4], [3, -4], [-3, -3]]) dot(c, px + dx, py + dy, DEEP, 0.6);
      }
    }
  }
};

// glitter: single sparks twinkling all through the burst's reach once the stars are out
const glitter = (c, R, t) => {
  if (t < 140 || t > 560) return;
  for (let k = 0; k < 34; k++) {
    const born = 140 + H(k, 11) * 260, life = 90 + H(k, 12) * 80;
    if (t < born || t > born + life) continue;
    const a = H(k, 13) * Math.PI * 2, d = R * (0.35 + 0.65 * Math.sqrt(H(k, 14)));
    const x = Math.cos(a) * d, y = Math.sin(a) * d * SQ + (t - born) * 0.03;
    const on = (Math.floor(t / FRAME_MS) + k) % 2 === 0;
    dot(c, x, y, on ? WHITE : GOLD); if (on) { dot(c, x + 1, y, GOLD, 0.6); dot(c, x - 1, y, GOLD, 0.6); dot(c, x, y + 1, GOLD, 0.6); dot(c, x, y - 1, GOLD, 0.6); }
  }
};

const smoke = (c, R, t) => {
  // a wisp, not a cloud: three small pale puffs that swell a little, drift up and are gone by ~520 ms
  if (t < 100 || t > 520) return;
  const q = (t - 100) / 420, a = 0.4 * (1 - q);
  const m = R / 60, puffs = [[-5, -1, 5], [5, -3, 4.5], [0, 2, 4], [-2, -5, 3.5]];
  for (const [x, y, r] of puffs) {
    const rr = (r + q * 4) * m;
    haze(c, x * m * (1 + q), (y - q * 9) * m, rr, rr * 0.85, SMOKE, a, 1, false);
  }
};

// a few stars burn on after the shell has gone: dim gold, drifting down slowly, twinkling, out by ~600 ms
const HANG = [[-0.55, -0.35], [0.6, -0.2], [-0.2, 0.5], [0.35, 0.45], [0.05, -0.7], [-0.8, 0.1], [0.82, 0.25], [-0.35, -0.75], [0.45, -0.6], [0.1, 0.8]];
const hangers = (c, R, t) => {
  if (t < 200) return;
  for (const [k, [dx, dy]] of HANG.entries()) {
    const end = 520 + H(k, 9) * 80; if (t > end) continue;
    const tt = t - 200, x = dx * R * 0.95 + Math.sin(tt / 90 + k) * 1.5, y = dy * R * SQ * 0.95 + tt * 0.04;
    const tw = (Math.floor(t / 40) + k) % 3 === 0 ? 0.6 : 1;   // a twinkle
    const fade = cl((end - t) / 120);
    blk(c, x, y, PALE, tw * fade); dot(c, x, y - 1, DEEP, 0.6 * fade); dot(c, x + 1, y - 1, DEEP, 0.6 * fade); dot(c, x, y - 2, DIM, 0.4 * fade);
  }
};

const groundLight = (c, R, t) => {
  // the shell lights the ground beneath it for a moment: shows how high it is
  if (t > 200) return;
  const q = t / 200, m = R / 60;
  haze(c, 0, SHADOW_DY, (20 + q * 10) * m, (6 + q * 3) * m, PALE, 0.55 * (1 - q), 1);
};


// the baked frames, per reach (art px), the burst's heart at (ox, oy); the stars fly to R and droop ~25 px,
// the ground light lies SHADOW_DY below
const BAKES = shared(new Map());
const bakeFrame = (R, i) => {
  const cw = 2 * R + 40, ox = cw >> 1, oy = Math.round(R * SQ) + 24, ch = oy + Math.round(R * SQ) + 56;
  const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
  const c = cv.getContext("2d"); c.translate(ox, oy);
  const t = i * FRAME_MS;
  DB = [1e9, 1e9, -1e9, -1e9];
  groundLight(c, R, t); smoke(c, R, t); hangers(c, R, t); glitter(c, R, t); sparks(c, R, t); flash(c, R, t);
  const s = cutCanvas(cv, [DB[0] + ox, DB[1] + oy, DB[2] + ox, DB[3] + oy]);
  s.cv.ox = ox - s.x; s.cv.oy = oy - s.y;
  return s.cv;
};
// the whole shell for shards that reach `r`, frame by frame, as jobs (warm.js: painted while the Flak Crew's hall is being raised)
export const flakJobs = (r) => Array.from({ length: NF }, (_, i) => () => {
  const R = Math.max(20, Math.round((r * PX) / 4) * 4);
  let set = BAKES.get(R);
  if (!set) { set = []; BAKES.set(R, set); }
  if (!set[i]) set[i] = bakeFrame(R, i);
});
// drawn in the world's units at (fx.x, fx.y): the frame its age has reached, one art px = 1 / PX world; the stars
// reach `fx.r` world units (the shards' fragReach; 60 if the push carries none)
export const drawFlakBurst = (ctx, fx) => {
  const t = (fx.life || FLAK_MS) - fx.ttl, i = Math.floor(t / FRAME_MS);
  if (i < 0 || i >= NF) return;
  const R = Math.max(20, Math.round(((fx.r || 60) * PX) / 4) * 4);
  let set = BAKES.get(R);
  if (!set) { set = []; BAKES.set(R, set); if (BAKES.size > 6) BAKES.delete(BAKES.keys().next().value); }
  asked(set);
  const cv = set[i] || (set[i] = bakeFrame(R, i));
  const x = Math.round(fx.x * PX) / PX, y = Math.round(fx.y * PX) / PX;
  ctx.drawImage(cv, x - cv.ox / PX, y - cv.oy / PX, cv.width / PX, cv.height / PX);
};
