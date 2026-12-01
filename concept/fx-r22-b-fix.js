// Round 22, option B: the Flak Crew's air burst as a STAR SHELL (art/briefs/flak-crew.md).
// A crisp white-gold flash, then a sphere of sparks flying out (seen from the camera, so some fly long across the
// screen and some short, toward or away from us), each dragging a short trail that droops with gravity; where a
// spark burns out it crackles in a tiny pop. Little smoke. The 14 iron shards fly out flat and straight through it,
// dark steel, so the harm reads apart from the show. A faint gold light flickers on the ground under the burst.
import { NW, BATS, SHADOW_DY, FRAME_MS, BURST_MS, SHARD_MS, REACH, TAU, H, bay, cl, fifth, dot, ms } from "./fx-r22-kit.js";

export const note = "the star shell (after Fable's fix): a white-gold flash, then 18 bold gold stars with white heads flying out in a sphere, their gold trails drooping with gravity and crackling into white pops where they burn out, a wisp of smoke, dark iron shards with white wakes streaking flat through it, and a faint gold flicker on the ground beneath.";

// ---- dials ----
const SPARKS = 18;          // stars in the shell
const SPARK_R = 46;         // how far a star flies (art px, before projection)
const SPARK_TAU = 85;       // ms: how fast a star slows (drag)
const GRAV = 0.00011;       // art px / ms^2: the droop
const TRAIL_MS = 70;        // a trail's length in time
const POP_MS = 120;         // a crackle's life
const SHARD_SP = 0.52;      // art px / ms (260 world/s, as burstCharge)

// colours: white and gold, never the fire mage's orange or the wizard's purple
const WHITE = "#fffdf2", PALE = "#fff3b8", GOLD = "#f8d24a", DEEP = "#d8a232", DIM = "#9a7a3a";
const SMOKE = "#d6d0c4", SMOKE_D = "#a8a296";
const IRON = "#23252e", IRON_M = "#4a4f5e", GLINT = "#e8eef6";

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

const shards = (c, t) => {
  // 14 iron shards, evenly round the circle (the 0.8 squash), straight and fast: the harm. Option C's look: a 3x3 dark
  // iron lump with the sun on one corner, 2 px of dark tail, then a white wake (dark iron reads on green; grey does not)
  for (let i = 0; i < 14; i++) {
    const a = 0.4 + i * (TAU / 14), reach = REACH * (0.9 + ((i * 37) % 10) / 50), sp = SHARD_SP * (0.75 + ((i * 53) % 10) / 20);
    const d = sp * t; if (d > reach || d < 4) continue;
    const ux = Math.cos(a), uy = Math.sin(a) * 0.8, x = ux * d, y = uy * d, len = t < 60 ? 9 : t < 140 ? 8 : 6;
    for (let j = len; j >= 0; j--) {
      const qx = Math.round(x - ux * j), qy = Math.round(y - uy * j);
      if (j === 0) {
        for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) dot(c, qx + xx, qy + yy, IRON);
        dot(c, qx - 1, qy - 1, GLINT); dot(c, qx, qy - 1, IRON_M);
      } else if (j <= 2) dot(c, qx, qy, IRON);
      else if (j === 3) dot(c, qx, qy, IRON_M);
      else dot(c, qx, qy, t < 120 ? WHITE : PALE, j > 6 ? 0.6 : 0.8);
    }
  }
};

const groundLight = (c, t) => {
  // the shell lights the ground beneath it for a moment: shows how high it is
  if (t > 160) return;
  const q = t / 160;
  haze(c, 0, SHADOW_DY, 13 + q * 5, 4 + q * 1.5, PALE, 0.5 * (1 - q), 1);
};

export const paint = (c, e) => {
  const t = ms(e);
  groundLight(c, t);
  smoke(c, t);
  hangers(c, t);
  sparks(c, t);
  shards(c, t);
  flash(c, t);
};
