// Round 22, option A: the Flak Crew's air burst, "the black flak puff" (art/briefs/flak-crew.md).
// A hard white-gold flash at the heart for two frames, then a dark, sooty, lumpy smoke ball with an orange core
// glowing through it that grows, hangs in the air (drifting up a little), cools and thins in dithered holes,
// gone by the loop's end. 14 iron shards streak out in the full circle (squash 0.8) as short hot lines with a
// dark iron head, a few hot fragments drop toward the ground, the bats a shard passes flash pale, and the puff
// throws a faint shadow on the ground under it (like the bats' own), which is what says "high up".
import { BATS, SHADOW_DY, BURST_MS, SHARD_MS, REACH, TAU, H, bay, cl, fifth, dot, ms } from "./fx-r22-kit.js";
import { rigFrame } from "/src/render/rigs.js";
import { PX } from "/src/render/paint.js";

export const note = "The black flak puff, after Fable's fix (the bats get a faint one-frame flash and a white hit spark instead of turning white; the puff is smaller and climbs off its mark; five unequal lumps in three soot values; the orange core hard-edged to 240 ms): a white-gold flash, then a dark sooty smoke ball with an orange core glowing through it that hangs, rises a little and thins in dithered holes; 14 hot iron streaks fly out in the full circle, a few embers drop, the bats a shard passes spark, and the puff casts a faint shadow on the ground below.";

// soot ramp, darkest to lit (warm grey-brown: powder smoke, not the wizard's or the fire's colour)
const SOOT = ["#141016", "#221c22", "#322a2e", "#463c3e", "#5e5250", "#776a64"];
const CORE = ["#7a2418", "#b8421e", "#e8762a", "#ffb44a", "#ffe69a", "#fffbe8"];
const LIGHT = [-0.5, -0.62, 0.6];                         // one sun, upper left, a little toward us
const FADE_FROM = BURST_MS, FADE_TO = 600;                // the puff thins after the blast, gone by 600 ms

// the puff's size and drift at time t (ms)
const puff = (t) => {
  const grow = cl(t / 300), ease = 1 - (1 - grow) * (1 - grow);
  const R = 4 + 7 * ease + 1.2 * cl((t - 300) / 300);    // 4 -> 11 by 300 ms, swelling to ~12 as it hangs
  const cy = -7 - t * 0.022;                               // climbs ~14 px over the loop, off the mark's head
  const dens = 1 - cl((t - FADE_FROM) / (FADE_TO - FADE_FROM));
  return { R, cy, dens };
};
// the lumps: a centre ball and seven round it (fixed per burst)
// five unequal lumps round the heart (a cauliflower, not a ball): [angle, centre out (x R), radius (x R)]
const LUMPS = [[-2.3, 0.5, 0.8], [-0.85, 0.68, 0.52], [0.45, 0.6, 0.68], [1.75, 0.7, 0.5], [2.85, 0.65, 0.6]]
  .map(([a, o, r]) => [Math.cos(a) * o, Math.sin(a) * o * 0.9, r]);

const smoke = (c, t) => {
  const { R, cy, dens } = puff(t);
  if (dens <= 0) return;
  const spread = 1 + 0.12 * cl((t - 250) / 350);           // the lumps part a little as it hangs
  const heat = t < 40 ? 1 : cl(1 - ((t - 40) / 340) ** 1.4);        // the orange core: bright at once, cooled by ~340 ms
  const ext = Math.ceil(R * 1.35);
  for (let y = -ext; y <= ext; y++) for (let x = -ext; x <= ext; x++) {
    const px = x, py = Math.round(cy) + y;
    let best = 0, nx = 0, ny = 0;
    for (const [lx, ly, lr] of LUMPS) {
      const r = lr * R, dx = x - lx * R * spread, dy = y - ly * R * spread;
      const d = Math.hypot(dx, dy), v = 1 - d / r;
      if (v > best) { best = v; nx = dx / r; ny = dy / r; }
    }
    if (best <= 0) continue;
    // thinning: the rim goes first, then holes open through the middle (stepped, dithered)
    // clumpy holes: a 2-px noise mixed with the ordered dither, so it tears into wisps, not a checkerboard
    const nse = 0.55 * H(Math.floor((px + 40) / 2), Math.floor((py + 40) / 2) + 17) + 0.45 * bay(px, py);
    if (dens < 1 && nse >= dens * (1.1 + best * 2.6) - (1 - dens) * 0.25) continue;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const lit = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];   // -1..1
    // three soot values that read at game size: lit cap, body, underside (one step lighter each as it thins)
    let band = lit > 0.62 ? 2 : lit < -0.02 ? 0 : 1;
    if (best < 0.1) band = Math.max(0, band - 1);                 // the tinted one-pixel rim, a band darker
    const set = dens < 0.3 ? [2, 4, 5] : dens < 0.65 ? [1, 3, 5] : [0, 2, 5];
    let col = SOOT[set[band]];
    // the core glows through the soot, lower right of the heart (the lit top stays sooty)
    if (heat > 0) {
      const dc = Math.hypot(x - R * 0.12, y - R * 0.12) / (R * 0.8);
      const h = heat * (1 - dc) * 1.8 + (lit < 0 ? 0.15 : -0.15) * heat;
      if (t < 240 ? h > 0.35 : h > 0 && 0.4 * bay(px + 1, py + 2) + 0.6 * H(Math.floor((px + 41) / 2), Math.floor((py + 41) / 2) + 5) < h) col = CORE[Math.max(0, Math.min(5, Math.floor(h * 4.2 + (t < 80 ? 1.5 : 0))))];
    }
    c.fillStyle = col; c.fillRect(px, py, 1, 1);
  }
};

// the puff's shadow on the ground under it (the bats' shadows are at SHADOW_DY, x + 1)
const shadow = (c, t) => {
  const { R, dens } = puff(t);
  if (t < 40 || dens <= 0) return;
  const rx = R * 0.85, ry = R * 0.26, sx = 2, sy = SHADOW_DY - 1;
  const cover = Math.min(1, dens * dens * 2);              // fades with the smoke: dithered away, not ceil'd up
  c.globalAlpha = 0.2; c.fillStyle = "#1e1824";
  for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
    if ((x / rx) ** 2 + (y / ry) ** 2 > 1 || bay(sx + x, sy + y) >= cover) continue;
    c.fillRect(sx + x, sy + y, 1, 1);
  }
  c.globalAlpha = 1;
};

// the flash at the heart: frame 0 a white disc with gold rays, frame 1 a smaller white-gold heart
const flash = (c, t) => {
  if (t >= 80) return;
  const f = t < 40 ? 0 : 1, r0 = f ? 3.5 : 5.5, r1 = f ? 5 : 7.5, cy = -2;
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) {
    const d = Math.hypot(x, y);
    if (d < r0) { c.fillStyle = CORE[5]; c.fillRect(x, cy + y, 1, 1); }
    else if (d < r1 && bay(x, y) < (f ? 0.5 : 0.85)) { c.fillStyle = CORE[4]; c.fillRect(x, cy + y, 1, 1); }
  }
  // eight short rays, longer on the first frame
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + 0.2, L = (f ? 11 : 14) * (k & 1 ? 0.7 : 1);
    for (let s = r1; s < L; s++) dot(c, Math.cos(a) * s, cy + Math.sin(a) * s * 0.9, k & 1 ? CORE[3] : CORE[4], (f ? 0.6 : 1) * (1 - (s - r1) / (L - r1) * 0.7));
  }
};

// the 14 shards: iron chips trailing a hot streak, flying the full circle out to the reach
const SHARDS = [];
for (let i = 0; i < 14; i++) {
  const a = 0.25 + i * TAU / 14 + (H(i, 7) - 0.5) * 0.3;
  SHARDS.push({ a, reach: REACH * (0.86 + 0.14 * H(i, 8)), sp: (REACH / SHARD_MS) * (0.9 + 0.25 * H(i, 9)) });
}
const shardAt = (s, t) => Math.min(s.reach, 3 + s.sp * t);
const shards = (c, t) => {
  for (const s of SHARDS) {
    const d = 3 + s.sp * t;
    if (d > s.reach + 4 || t > SHARD_MS + 40) continue;
    const ex = Math.cos(s.a), ey = Math.sin(s.a) * 0.8, len = Math.hypot(ex, ey);
    const ux = ex / len, uy = ey / len, head = Math.min(d, s.reach), y0 = -2;
    const hx = ex * head, hy = y0 + ey * head;
    // the hot streak behind the chip: 7 px, white-hot near the chip, cooling to red
    const tail = Math.min(7, head - 2);
    for (let k = 1; k <= tail; k++) {
      const col = k <= 1 ? CORE[5] : k <= 3 ? CORE[4] : k <= 5 ? CORE[3] : CORE[2];
      dot(c, hx - ux * k, hy - uy * k, col, 1 - (k - 1) / 9);
    }
    // the chip itself: two pixels of dark iron with a pale lit glint on its upper-left
    const ix = Math.round(hx + ux * 1.5), iy = Math.round(hy + uy * 1.5);
    dot(c, ix, iy, "#3a3640"); dot(c, ix + 1, iy, "#2a262e"); dot(c, ix, iy + 1, "#2a262e"); dot(c, ix + 1, iy + 1, "#1c181e");
    dot(c, ix, iy, "#b8bcc6");   // the lit corner of the chip, upper left
  }
};

// a few hot fragments thrown out slowly and dropping toward the ground, cooling as they fall
const EMBERS = [];
for (let i = 0; i < 6; i++) EMBERS.push({ vx: (H(i, 11) < 0.5 ? -1 : 1) * (0.05 + 0.05 * H(i, 14)), vy: -0.03 - 0.03 * H(i, 12), born: 40 + 20 * (i % 3), life: 380 + 140 * H(i, 13) });
const embers = (c, t) => {
  for (const m of EMBERS) {
    const u = t - m.born;
    if (u < 0 || u > m.life) continue;
    const x = m.vx * u * 1.0, y = -2 + m.vy * u + 0.00011 * u * u;   // gravity: ~25 px down by ~500 ms
    const k = u / m.life, col = k < 0.3 ? CORE[4] : k < 0.6 ? CORE[3] : k < 0.85 ? CORE[2] : CORE[1];
    dot(c, x, y, col); dot(c, x + 1, y, col, 0.8);
    dot(c, x, y - 1, CORE[1], 0.6 * (1 - k));                         // a short glowing trail above it
  }
};

// a bat a shard passes flashes pale for a frame (bright), then half (the mark flashes with the blast)
const PALE = "#f6efdc";
let scratch = null;
const paleBat = (c, e, k, a) => {
  const [x, y] = BATS[k], s = rigFrame("bat", "walk", (e.i + k * 3) % 8);
  if (!scratch) scratch = document.createElement("canvas");
  scratch.width = s.cv.width; scratch.height = s.cv.height;
  const g = scratch.getContext("2d");
  g.clearRect(0, 0, scratch.width, scratch.height);
  g.drawImage(s.cv, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = PALE;
  g.fillRect(0, 0, scratch.width, scratch.height); g.globalCompositeOperation = "source-over";
  c.globalAlpha = fifth(a);
  c.drawImage(scratch, Math.round(x - s.ax * PX), Math.round(y + 6 - s.ay * PX));
  c.globalAlpha = 1;
};
// the hit spark at a bat's body: a 3x3 white heart with a 9-px cross
const spark = (c, x, y, a) => {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) dot(c, x + dx, y + dy, CORE[5], a);
  for (let s = 2; s <= 4; s++) { const g = a * (1 - (s - 2) * 0.3), col = s < 4 ? CORE[4] : CORE[3];
    dot(c, x + s, y, col, g); dot(c, x - s, y, col, g); dot(c, x, y + s, col, g); dot(c, x, y - s, col, g); }
};
const flashBats = (c, e, t) => {
  const sp = REACH / SHARD_MS;
  for (let k = 0; k < BATS.length; k++) {
    const [x, y] = BATS[k];
    const hitAt = k === 0 ? 0 : Math.max(0, (Math.hypot(x, y * 1.1) - 3) / sp);
    const u = t - hitAt;
    if (k === 0 || u < 0 || u >= 80) continue;                    // the mark is inside the flash: no flash of its own
    if (u < 40) paleBat(c, e, k, 0.4);                              // one frame, never the whole bat at full
    spark(c, x, y, u < 40 ? 1 : 0.6);
  }
};

export const paint = (c, e) => {
  const t = ms(e);
  shadow(c, t);
  flashBats(c, e, t);
  smoke(c, t);
  embers(c, t);
  shards(c, t);
  flash(c, t);
};
