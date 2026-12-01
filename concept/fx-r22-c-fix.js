// Round 22, option C (Fable): the Flak Crew's air burst, "THE CLAP AND ITS SHADOW" (art/briefs/flak-crew.md).
// The idea: everything in the AIR is drawn ROUND (a sphere seen from anywhere is a circle), everything it throws on
// the GROUND is drawn FLAT, SHADOW_DY below: a flash of light under the burst, the concussion's flat twin ring, and
// a small racing shadow under every iron shard. The eye reads the gap between the round thing and its flat echo as
// height. White powder smoke (pale, not A's soot), no sparks (not B's star shell), no fire.
import { BATS, REACH, SHADOW_DY, BURST_MS, SHARD_MS, TAU, H, bay, cl, fifth, dot, ms } from "./fx-r22-kit.js";

export const note = "the clap and its shadow: a white flash and a ROUND pale shock ring in the air (its far half fainter and passing behind the bats, its near half over them), solid white powder smoke that lifts clear above the bat before it thins, 14 dark iron shards with a steel glint, and on the ground beneath a flat flash of light, a flat twin ring and a little shadow racing under every shard, so the height between them reads.";

// ---- dials -------------------------------------------------------------------------------------------------------
const GY = SHADOW_DY;          // the ground line under the burst's heart
const FLAT = 0.3;              // how flat things lie on the ground (the air is 1: round)
const RING_R = 30;             // the shock ring's last radius in the air (art px)
const RING_MS = 280;           // it is gone by then (inside BURST_MS)
const GRING_R = 34;            // the ground twin's last radius
const SMOKE_MS = 600;          // the smoke thins out by here
const LIFT = 20;               // the smoke rises this far over its life
const SH_R = REACH;          // a shard flies 120 art px from the heart (60 world), as the game does
const SQ = 0.8;                // the brief's north-south squash on the shards' flight
const COL = {
  white: "#fffdf0", gold: "#ffe9a0", amber: "#f0c060",
  s1: "#f4f1e8", s2: "#cfcbc6", s3: "#a8a49a", s4: "#807c74",       // powder smoke: lit, mid, shade, underside
  iron: "#23252e", ironM: "#4a4f5e", glint: "#e8eef6",
  shade: "#1e1824", lightG: "#fff4c0",
};
const eo = (p) => 1 - (1 - cl(p)) * (1 - cl(p));
const px = (c, x, y, col, a = 1) => { if (a <= 0) return; c.globalAlpha = fifth(a); c.fillStyle = col; c.fillRect(x, y, 1, 1); c.globalAlpha = 1; };

// a one-pixel ellipse ring, broken up by `keep` (0..1 of its pixels kept, by a fixed pattern so it does not boil)
const ring = (c, cx, cy, rx, ry, col, a, keep = 1, seed = 0, air = false) => {
  if (a <= 0 || rx < 1) return;
  const n = Math.ceil(TAU * Math.max(rx, ry) * 1.4);
  let lx = 1e9, ly = 1e9;
  for (let k = 0; k < n; k++) {
    const t = k / n * TAU, x = Math.round(cx + Math.cos(t) * rx), y = Math.round(cy + Math.sin(t) * ry);
    if (x === lx && y === ly) continue; lx = x; ly = y;
    if (keep < 1 && H(Math.floor(k / n * 40), seed) > keep) continue;
    if (air && Math.sin(t) <= 0) {
      // the FAR half of a ring in the air passes behind the fliers: cut it where a bat's body is, and draw it fainter
      if (BATS.some(([bx, by]) => by < 0 && Math.abs(x - bx) <= 6 && Math.abs(y - by) <= 3)) continue;
      px(c, x, y, col, Math.min(a, 0.6));
    } else px(c, x, y, col, a);
  }
};
// a dithered flat disc of light (density falls from the middle), alpha never soft: it is on or off per pixel
const pool = (c, cx, cy, rx, ry, col, k, a = 1) => {
  if (k <= 0) return;
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
    const d = Math.hypot(x / rx, y / ry); if (d > 1) continue;
    if ((1 - d * d) * k > bay(cx + x, cy + y)) px(c, cx + x, cy + y, col, a);
  }
};

// ---- the smoke: a clump of white powder puffs, lit from the upper left, thinning by dither -------------------------
const PUFFS = Array.from({ length: 8 }, (_, k) => {
  const a = k === 0 ? 0 : (k / 7) * TAU + H(k, 3) * 0.7, d = k === 0 ? 0 : 4 + H(k, 5) * 3.5;
  return { ax: Math.cos(a) * d, ay: Math.sin(a) * d * 0.9, r: k === 0 ? 6.5 : 3.6 + H(k, 7) * 2.2, lag: H(k, 9) * 0.25, up: 0.6 + H(k, 11) * 0.8 };
});
const smoke = (c, t) => {
  if (t < 40 || t > SMOKE_MS + 20) return;
  const p = cl((t - 40) / (SMOKE_MS - 40)), grow = eo(p * 2.4), fade = t < 320 ? 1 : 1 - (t - 320) / (SMOKE_MS - 320);
  const lumps = PUFFS.map((q) => {
    const g = eo(cl(p * 2.4 - q.lag)), sp = 0.6 + 1.0 * grow;
    return { x: q.ax * sp + p * 2.5, y: q.ay * sp - 5 - LIFT * p * q.up, r: q.r * (0.5 + 0.6 * g) * (1 - 0.25 * p) };
  });
  const R = 24;
  for (let y = -R - 5 - LIFT * 1.5; y <= R; y++) for (let x = -R; x <= R; x++) {
    let best = 0, bl = null;
    for (const l of lumps) { const v = 1 - Math.hypot(x - l.x, y - l.y) / l.r; if (v > best) { best = v; bl = l; } }
    if (!bl) continue;
    // thin from the rims inward as it fades: a pixel survives while its depth beats the dither
    const dens = Math.min(1, best * 2.2) * (0.25 + fade * 1.1);
    if (t < 320) { /* solid: no dither while the clump is whole, so no bat shows through it */ }
    else if (fade < 0.35) { if ((x + y) & 1 || best * (0.4 + fade * 2.4) < 0.22 + H(x * 0.37, y * 0.61) * 0.25) continue; }   // the last wisps: a plain checker, no stripes
    else if (dens < bay(x, y) * (fade < 1 ? 1.15 : 0.2) + (1 - fade) * 0.25) continue;
    // one sun, upper left: the side of each puff facing it is lit, its lower right in shade
    const n = ((x - bl.x) + (y - bl.y) * 1.2) / bl.r;
    let col = n < -0.1 ? COL.s1 : n < 0.75 ? COL.s2 : COL.s3;
    if (best < 0.14 && n > 0.45) col = COL.s4;                       // a tinted edge on the shaded rim only
    // the heart still glows gold through the powder for the first beats
    if (t < 150 && Math.hypot(x, y) < 5.5 - t / 40) col = t < 100 ? COL.white : COL.gold;
    px(c, x, y, col, 1);
  }
};

// ---- the shards: 14 pieces of iron, the full circle; each with a shadow on the ground --------------------------------
const SHARDS = Array.from({ length: 14 }, (_, k) => ({
  a: 0.25 + k * (TAU / 14) + (H(k, 21) - 0.5) * 0.22, reach: SH_R * (0.86 + H(k, 23) * 0.14), sp: 0.85 + H(k, 25) * 0.3, drop: k % 4 === 1,
}));
const shardAt = (s, t) => { const d = s.reach * eo(cl(t / (SHARD_MS / s.sp)) * 0.92 + 0.08 * cl(t / SHARD_MS)); return [Math.cos(s.a) * d, Math.sin(s.a) * d * SQ, d]; };
const shards = (c, t, under) => {
  for (const [k, s] of SHARDS.entries()) {
    const life = SHARD_MS / s.sp + 20;
    if (t <= life) {
      const [x, y, d] = shardAt(s, t), ux = Math.cos(s.a), uy = Math.sin(s.a) * SQ, len = t < 60 ? 9 : t < 140 ? 8 : 6;
      if (under) {
        if (t < 40) continue;                                   // the flash's pool is clean for its first frame
        // its shadow, flat on the ground beneath it: this is the height cue
        const gx = Math.round(x), gy = Math.round(GY + y * FLAT), a = t < 60 ? 0.4 : 0.6;
        c.globalAlpha = a; c.fillStyle = COL.shade; c.fillRect(gx - 2, gy, 4, 1); c.fillRect(gx - 1, gy + 1, 2, 1); c.globalAlpha = 1;
        continue;
      }
      for (let j = len; j >= 0; j--) {
        const qx = Math.round(x - ux * j), qy = Math.round(y - uy * j);
        if (j === 0) { c.fillStyle = COL.iron; c.fillRect(qx - 1, qy - 1, 3, 3); px(c, qx - 1, qy - 1, COL.glint); px(c, qx, qy - 1, COL.ironM); }   // a 3 px lump of iron, the sun on its corner
        else if (j <= 2) px(c, qx, qy, COL.iron);
        else if (j === 3) px(c, qx, qy, COL.ironM);
        else px(c, qx, qy, t < 120 ? COL.white : COL.s1, j > 6 ? 0.6 : 0.8);          // the hot wake, then a powder thread
      }
    } else if (s.drop && !under) {
      // a few spent pieces tumble out of the sky to the ground: more time in the air = more height
      const [x0, y0] = shardAt(s, life), u = (t - life) / 1000, vx = Math.cos(s.a) * 34, gy = GY + y0 * FLAT;
      const x = x0 + vx * u, y = y0 + 40 * u + 420 * u * u;
      if (y < gy) { px(c, Math.round(x), Math.round(y), COL.iron); px(c, Math.round(x), Math.round(y) - 1, (Math.floor(t / 40) + k) & 1 ? COL.glint : COL.ironM); px(c, Math.round(x - vx * 0.012), Math.round(y) - 3, COL.s3, 0.4); }
      else { const lt = (y - gy); if (lt < 26) { const gx = Math.round(x0 + vx * u); px(c, gx, Math.round(gy), COL.iron); px(c, gx - 1, Math.round(gy) - 1, COL.s2, 0.6); px(c, gx + 1, Math.round(gy) - (lt < 12 ? 2 : 1), COL.s2, 0.4); } }
    } else if (s.drop && under) {
      const [x0, y0] = shardAt(s, life), u = (t - life) / 1000, gy = GY + y0 * FLAT, x = x0 + Math.cos(s.a) * 34 * u;
      if (y0 + 40 * u + 420 * u * u < gy) px(c, Math.round(x), Math.round(gy), COL.shade, 0.4);
    }
  }
};

export const paint = (c, e) => {
  const t = ms(e);
  // ===== ON THE GROUND (flat, under everything in the air) =====
  // the flash's light falls straight down: a hard pale pool for two frames, then the flat twin of the shock ring
  if (t < 120) pool(c, 0, GY, t < 40 ? 20 : t < 80 ? 26 : 22, t < 40 ? 6 : t < 80 ? 8 : 7, COL.lightG, t < 40 ? 1.5 : t < 80 ? 0.95 : 0.4, t < 80 ? 0.6 : 0.4);
  if (t >= 40 && t < RING_MS + 40) {
    const p = (t - 40) / RING_MS, r = 8 + (GRING_R - 8) * eo(p);
    ring(c, 0, GY, r, r * FLAT, COL.lightG, p < 0.45 ? 0.8 : p < 0.75 ? 0.6 : 0.4, p < 0.5 ? 1 : 1.5 - p, 2);
    ring(c, 0, GY + 1, r, r * FLAT, COL.shade, p < 0.6 ? 0.2 : 0, 1, 2);          // a hair of shade behind the light line
  }
  // the smoke's own shadow, small and soft, right under it: it stays while the smoke hangs
  if (t >= 80 && t < 440) pool(c, 2, GY, 11, 3, COL.shade, t < 320 ? 0.55 : 0.3, 0.4);
  shards(c, t, true);

  // ===== IN THE AIR (round) =====
  // the shock ring: a true circle, because a sphere in the air is round from anywhere
  if (t >= 40 && t < RING_MS) {
    const p = (t - 40) / (RING_MS - 40), r = 9 + (RING_R - 9) * eo(p);
    ring(c, 0, 0, r, r, COL.white, p < 0.35 ? 1 : p < 0.7 ? 0.8 : 0.6, p < 0.4 ? 1 : 1.35 - p, 1, true);
    if (p < 0.5) ring(c, 0, 0, r - 1, r - 1, COL.gold, 0.6, 0.7 - p, 4, true);
  }
  smoke(c, t);
  shards(c, t, false);
  // the clap itself: a hard white heart with a gold corona, two frames
  if (t < 80) {
    const r = t < 40 ? 6 : 8;
    pool(c, 0, 0, r + 6, r + 6, COL.gold, t < 40 ? 1.1 : 0.55, 0.8);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r - (t < 40 ? 0 : 3)) px(c, x, y, COL.white); else if (d <= r && t >= 40) px(c, x, y, COL.gold); }
    // four short rays: a camera-flash cross, so the first frame is unmistakably a CLAP and not a puff
    if (t < 40) for (let j = r + 1; j < r + 7; j++) { const a = j < r + 4 ? 1 : 0.6; px(c, j, 0, COL.white, a); px(c, -j, 0, COL.white, a); px(c, 0, j, COL.white, a); px(c, 0, -j, COL.white, a); }
  }
  // the bats it catches flash pale as the iron reaches them (each at its own distance from the heart)
  for (const [k, [bx, by]] of BATS.entries()) {
    const d = Math.hypot(bx, by / SQ), hit = k === 0 ? 0 : SHARD_MS * (1 - Math.sqrt(1 - cl(d / SH_R))), dt = t - hit;
    if (k === 0 || dt < 0 || dt >= 80) continue;
    const a = dt < 40 ? 1 : 0.6;
    c.globalAlpha = a; c.fillStyle = COL.white; c.fillRect(bx - 1, by - 1, 3, 3); c.fillRect(bx - 4, by, 9, 1); c.fillRect(bx, by - 4, 1, 9); c.globalAlpha = 1;
    if (dt < 40) { px(c, bx - 3, by - 3, COL.gold, 0.8); px(c, bx + 3, by - 3, COL.gold, 0.8); px(c, bx - 3, by + 3, COL.gold, 0.8); px(c, bx + 3, by + 3, COL.gold, 0.8); }
  }
};
