// Round 22, option B: the Flak Crew's air burst as a STAR SHELL (art/briefs/flak-crew.md).
// A crisp white-gold flash, then a sphere of sparks flying out (seen from the camera, so some fly long across the
// screen and some short, toward or away from us), each dragging a short trail that droops with gravity; where a
// spark burns out it crackles in a tiny pop. Little smoke. The 14 iron shards fly out flat and straight through it,
// dark steel, so the harm reads apart from the show. A faint gold light flickers on the ground under the burst.
import { NW, BATS, SHADOW_DY, FRAME_MS, BURST_MS, SHARD_MS, REACH, TAU, H, bay, cl, fifth, dot, ms } from "./fx-r22-kit.js";

export const note = "the star shell: a white-gold flash, then a sphere of gold sparks flying out with short drooping trails that crackle into tiny pops where they burn out, a wisp of smoke, the iron shards streaking flat through it, and a faint gold flicker on the ground beneath.";

// ---- dials ----
const SPARKS = 30;          // stars in the shell
const SPARK_R = 40;         // how far a star flies (art px, before projection)
const SPARK_TAU = 85;       // ms: how fast a star slows (drag)
const GRAV = 0.00011;       // art px / ms^2: the droop
const TRAIL_MS = 70;        // a trail's length in time
const POP_MS = 120;         // a crackle's life
const SHARD_SP = 0.52;      // art px / ms (260 world/s, as burstCharge)

// colours: white and gold, never the fire mage's orange or the wizard's purple
const WHITE = "#fffdf2", PALE = "#fff3b8", GOLD = "#f8d24a", DEEP = "#d8a232", DIM = "#9a7a3a";
const SMOKE = "#d6d0c4", SMOKE_D = "#a8a296";
const IRON_HI = "#d4d8e0", IRON = "#6c707c", IRON_D = "#34363e";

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

const sparks = (c, t) => {
  for (const s of STARS) {
    const end = Math.min(t, s.die), from = Math.max(0, t - TRAIL_MS);
    if (from < end) {
      // the trail: sampled back along the path, gold to a dim amber tail
      const steps = 7;
      let prev = null;
      for (let k = steps; k >= 0; k--) {
        const tt = from + (end - from) * (k / steps), p = pos(s, tt);
        if (prev) {
          const u = k / steps;  // 1 = head
          const col = u > 0.85 ? (t < 140 ? WHITE : PALE) : u > 0.55 ? GOLD : u > 0.25 ? DEEP : DIM;
          const a = (u > 0.25 ? 1 : 0.6) * (s.near < -0.4 ? 0.8 : 1);
          line(c, prev[0], prev[1], p[0], p[1], col, a);
        }
        prev = p;
      }
      if (t <= s.die) {
        // the burning head: a bright pixel, a 1-px halo on the near stars
        const [hx, hy] = pos(s, t);
        dot(c, hx, hy, WHITE);
        if (s.near > 0 && t < 240) { dot(c, hx + 1, hy, PALE, 0.6); dot(c, hx, hy + 1, PALE, 0.6); }
      }
    }
    // the crackle where it burns out
    const pt = t - s.die;
    if (s.pops && pt >= 0 && pt < POP_MS) {
      const [px, py] = pos(s, s.die), q = pt / POP_MS;
      if (q < 0.34) {
        dot(c, px, py, WHITE);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(c, px + dx, py + dy, PALE);
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) dot(c, px + dx, py + dy, GOLD, 0.6);
      } else if (q < 0.67) {
        for (const [dx, dy] of [[2, 2], [-2, 2], [2, -2], [-2, -2]]) dot(c, px + dx, py + dy, GOLD);
        dot(c, px, py, PALE, 0.6);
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
  // 14 iron shards, evenly round the circle (the 0.8 squash), straight and fast: the harm
  for (let i = 0; i < 14; i++) {
    const a = 0.4 + i * (TAU / 14), reach = REACH * (0.9 + ((i * 37) % 10) / 50), sp = SHARD_SP * (0.75 + ((i * 53) % 10) / 20);
    const d = sp * t; if (d > reach || d < 3) continue;
    const ex = Math.cos(a), ey = Math.sin(a) * 0.8, n = Math.hypot(ex, ey), ux = ex / n, uy = ey / n;
    const hx = ex * d, hy = ey * d;
    // a short pale speed streak, then a three-pixel iron chip two wide: lit tip, steel body, dark heel and under-edge
    for (let k = 4; k <= 8; k++) dot(c, hx - ux * k, hy - uy * k, IRON_HI, k < 7 ? 0.6 : 0.4);
    const px = Math.abs(uy) > Math.abs(ux) ? 1 : 0, py = 1 - px;   // the chip's thickness, across its flight
    dot(c, hx - ux * 3, hy - uy * 3, IRON_D);
    dot(c, hx - ux * 2, hy - uy * 2, IRON);
    dot(c, hx - ux * 2 + px, hy - uy * 2 + py, IRON_D);
    dot(c, hx - ux, hy - uy, IRON);
    dot(c, hx - ux + px, hy - uy + py, IRON_D);
    dot(c, hx + px, hy + py, IRON);
    dot(c, hx, hy, IRON_HI);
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
