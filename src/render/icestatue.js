// ============ FROZEN SOLID: THE ICE STATUE ============ (owner's pick, 2026-12-30: "A is great. This is the one."; art/briefs/ice-look.md)
// A foe caught in the ice has turned to ice himself. The very frame he was caught in is read once, pixel by pixel, and carved again
// in a cool ramp: his light and dark lines keep him himself (with a hint of his own colour deep inside), his OUTLINE becomes the
// bright rim, a new deep-blue line goes round the outside, frost sits on whatever faces up, icicles hang from whatever overhangs, and
// his eyes look out of it in their own colour. Weapon and all, on any figure: nothing is placed by hand.
// The beats: the frost climbs him (g0), he blinks white (g1), the drips run out (g2), he HOLDS with a glint sliding down him now and
// then (s0-s3), he cracks (t0), the pieces part (t1), and they fly off and fall where he stood while he walks on (a0-a4).
// Fliers never freeze (engine/slow.js canFreeze).
// COST: carving a frame is the dear part (a few ms), each beat about 1 ms, so both are made once a frame of a figure, a few ms of
// them in one drawing of the board (BUDGET_MS): when a whole column is caught at once, the ice takes them one after another over a
// few frames, each standing frosted white till his turn comes. That seldom shows: while a Warden's ring gathers (its last SOON_MS),
// whoever stands in its reach is carved ahead, one every third frame (iceSoon / readyIce). Kept to ICE_MB, the longest unasked-for dropped first.
import { DAY, onDay } from "../data/sun.js";
import { isViewSheet } from "./pix/pixrigs.js";
import { drawRig, rigLook } from "./rigs.js";
import { release } from "./release.js";
import { canFreeze } from "../engine/slow.js";
import { getStats } from "../engine/towers.js";

// ---- dials ----
const RAMP = [[26, 66, 122], [36, 100, 170], [58, 146, 214], [112, 196, 240], [182, 233, 252], [252, 255, 255]];   // line, deep, mid, light, pale, white
const HINT = [0, 0.34, 0.3, 0.2, 0.06, 0];   // how much of his own colour is left in each tone
const PAD = 26;                              // room round him for icicles and flying ice
const hash = (a, b = 0) => { let n = (a * 374761393 + b * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const lumOf = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b;

// ---- reading him ----
// his frame as the carver reads it (px from his feet), turned so that the sun stands in the upper LEFT of it: a figure whose picture
// is mirrored on the board, or a level whose sun is in the east, is carved the other way round and laid back
const silOf = (look, turned) => {
  const w = look.cv.width, h = look.cv.height, cv = mk(w, h), c = cv.getContext("2d", { willReadFrequently: true });
  if (turned) { c.translate(w, 0); c.scale(-1, 1); }
  c.drawImage(look.cv, 0, 0);
  const d = c.getImageData(0, 0, w, h).data, ax = Math.round(turned ? w - look.ox : look.ox), ay = Math.round(look.oy); release(cv);
  const has = (x, y) => { const X = x + ax, Y = y + ay; return X >= 0 && Y >= 0 && X < w && Y < h && d[(Y * w + X) * 4 + 3] > 60; };
  const rgb = (x, y) => { const i = ((y + ay) * w + x + ax) * 4; return [d[i], d[i + 1], d[i + 2]]; };
  let xl = 1e9, xr = -1e9, top = 1e9, bot = -1e9;
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) if (d[(Y * w + X) * 4 + 3] > 60) { xl = Math.min(xl, X - ax); xr = Math.max(xr, X - ax); top = Math.min(top, Y - ay); bot = Math.max(bot, Y - ay); }
  return bot < top ? null : { w, h, ax, ay, has, rgb, xl, xr, top, bot };
};
const carve = (sil) => {
  const W = sil.w + PAD * 2, H = sil.h + PAD * 2, ox = sil.ax + PAD, oy = sil.ay + PAD, N = W * H;   // his feet stand at (ox, oy)
  const m = new Uint8Array(N), own = new Array(N), lum = new Float32Array(N);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (sil.has(x - ox, y - oy)) { const i = y * W + x; m[i] = 1; own[i] = sil.rgb(x - ox, y - oy); lum[i] = lumOf(...own[i]); }
  // the glaze fills the one-pixel nicks of his outline
  const nicks = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!m[i] && m[i - 1] + m[i + 1] + m[i - W] + m[i + W] >= 3) nicks.push(i); }
  for (const i of nicks) { m[i] = 1; own[i] = [90, 120, 150]; lum[i] = 110; }
  const solid = (i) => i >= 0 && i < N && m[i] === 1;
  // how deep each pixel lies (two-pass chamfer), smoothed: a rounded body for the sun to fall on
  const D = new Float32Array(N);
  for (let i = 0; i < N; i++) D[i] = m[i] ? 99 : 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (m[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - W] + 1, D[i - W - 1] + 1.4, D[i - W + 1] + 1.4); }
  for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--) { const i = y * W + x; if (m[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + W] + 1, D[i + W + 1] + 1.4, D[i + W - 1] + 1.4); }
  let S = Float32Array.from(D);
  for (let k = 0; k < 2; k++) { const T = new Float32Array(N); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += S[i + a * W + b]; T[i] = s / 9; } S = T; }
  // his own lights and darks, spread over the whole ramp
  const inner = []; for (let i = 0; i < N; i++) if (m[i] && D[i] > 1) inner.push(lum[i]); inner.sort((a, b) => a - b);
  const rank = (v) => { let lo = 0, hi = inner.length; while (lo < hi) { const c = (lo + hi) >> 1; if (inner[c] < v) lo = c + 1; else hi = c; } return lo / Math.max(1, inner.length); };
  const cache = new Map(), rk = (v) => { let r = cache.get(v); if (r === undefined) cache.set(v, r = rank(v)); return r; };
  const T = sil.bot - sil.top + 1, tone = new Int8Array(N).fill(-1);
  // (what stands out from its surroundings: eyes, teeth, straps, the line between arm and chest)
  const IW = W + 1, sumL = new Float64Array(IW * (H + 1)), sumN = new Int32Array(IW * (H + 1)), q = Math.max(2, Math.min(4, Math.round(T / 22)));
  for (let y = 0; y < H; y++) { let a = 0, n = 0; for (let x = 0; x < W; x++) { const i = y * W + x; if (m[i] && D[i] > 1) { a += Math.min(165, lum[i]); n++; } const k = (y + 1) * IW + x + 1; sumL[k] = sumL[k - IW] + a; sumN[k] = sumN[k - IW] + n; } }
  const near = (i) => { const x = i % W, y = (i / W) | 0, a = (y - q) * IW + x - q, b = (y + q + 1) * IW + x - q, w = 2 * q + 1, n = sumN[b + w] - sumN[b] - sumN[a + w] + sumN[a]; return n ? Math.min(165, lum[i]) - (sumL[b + w] - sumL[b] - sumL[a + w] + sumL[a]) / n : 0; };      // (capped: skin beside white fur is not hatched dark)
  const i0 = (x, y) => y * W + x;
  // his eyes still look out of the ice: the one or two smallest, hottest dots of colour in the upper half of him
  const hot = (i) => { const o = own[i]; return m[i] && o && D[i] > 1 && o[0] > 165 && o[0] - o[2] > 100 && o[0] >= o[1]; }, seen = new Uint8Array(N), dots = [];
  for (let i = 0; i < N; i++) { if (seen[i] || !hot(i) || ((i / W) | 0) > oy + sil.top + T * 0.5) continue; const q = [i]; seen[i] = 1; for (let k = 0; k < q.length; k++) for (const j of [q[k] - 1, q[k] + 1, q[k] - W, q[k] + W, q[k] - W - 1, q[k] - W + 1, q[k] + W - 1, q[k] + W + 1]) if (!seen[j] && hot(j)) { seen[j] = 1; q.push(j); } if (q.length <= 7) dots.push({ q, c: Math.max(...q.map((j) => own[j][0] - own[j][2])) + Math.min(D[q[0]], T * 0.1) * 12 }); }
  dots.sort((a, b) => b.c - a.c); const eyes = new Set(); for (const d of dots.slice(0, 2)) if (d.c > dots[0].c - 60 && Math.abs((d.q[0] % W) - (dots[0].q[0] % W)) < T * 0.2 && Math.abs(d.q[0] - dots[0].q[0]) < W * Math.max(3, T * 0.07)) for (const j of d.q) eyes.add(j);
  // round them a quiet face: one light over all of it, no streaks, no drips (no eyes found, no face: never a guess)
  const quiet = new Uint8Array(N); let faceSun = 0;
  if (eyes.size) {
    let ex = 0, ey = 0; for (const e of eyes) { ex += e % W; ey += (e / W) | 0; } ex /= eyes.size; ey /= eyes.size;
    const rx = Math.max(4, T * 0.13), ry = rx * 1.2; ey += ry * 0.3; let n = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!m[i] || Math.hypot((x - ex) / rx, (y - ey) / ry) > 1) continue; quiet[i] = 1; faceSun += (S[i + 1] - S[i - 1]) * 0.55 + (S[i + W] - S[i - W]) * 0.45; n++; }
    faceSun = Math.max(-1, Math.min(1, faceSun / Math.max(1, n) / 0.9));
  }
  // what is white on him: small bits in the face (tusks, teeth) stay whole and white, big ones (fur, a pale belly) go flat and quiet
  const pale = (i) => { const o = own[i]; return m[i] && o && lum[i] > 185 && Math.max(...o) - Math.min(...o) < 45; }, white = new Uint8Array(N);
  for (let i = 0; i < N; i++) { if (white[i] || !pale(i)) continue; const q = [i]; white[i] = 3; for (let k = 0; k < q.length; k++) for (const j of [q[k] - 1, q[k] + 1, q[k] - W, q[k] + W]) if (!white[j] && pale(j)) { white[j] = 3; q.push(j); } const w = q.length <= Math.max(6, T * 0.12) && q.some((j) => quiet[j]) ? 1 : 2; for (const j of q) white[j] = w; }
  // the sun on the round of him, cut into flat planes (one light a plane) so the ice looks carved
  const cell = Math.max(5, Math.round(T / 9)), planes = new Map(), planeOf = new Int32Array(N), CW = Math.ceil(W / cell) + 3, seedX = [], seedY = [];
  for (let cy = -1; cy <= Math.ceil(H / cell) + 1; cy++) for (let cx = -1; cx < CW - 1; cx++) { seedX.push((cx + hash(cx, cy)) * cell); seedY.push((cy + hash(cy, cx + 77)) * cell); }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!m[i]) continue;
    const cx = Math.floor(x / cell), cy = Math.floor(y / cell); let best = 1e9, id = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const c = (cy + b + 1) * CW + cx + a + 1, px = seedX[c], py = seedY[c], d = Math.abs(x - px) + Math.abs(y - py) * 0.8; if (d < best) { best = d; id = (cy + b) * 512 + cx + a; } }
    planeOf[i] = id;
    const p = planes.get(id) || [0, 0]; p[0] += (S[i + 1] - S[i - 1]) * 0.55 + (S[i + W] - S[i - W]) * 0.45; p[1]++; planes.set(id, p);
  }
  for (let i = 0; i < N; i++) {
    if (!m[i]) continue;
    const p = planes.get(planeOf[i]), sun = Math.max(-1, Math.min(1, p[0] / p[1] / 0.9)), r = rk(lum[i]);
    const loc = Math.max(-1, Math.min(1, near(i) / 45));
    if (white[i]) { tone[i] = white[i] === 1 ? 5 : sun < -0.3 ? 3 : 4; continue; }
    if (quiet[i]) { const v = 0.6 * r + 0.26 * (0.5 + faceSun * 0.5) + 0.14 * loc; tone[i] = loc < -0.6 || lum[i] < 58 ? 1 : v < 0.52 ? 2 : v < 0.84 ? 3 : 4; continue; }          // (a step deeper than the frost and fur round it, so the face is a shape)
    const v = 0.4 * r + 0.46 * (0.5 + sun * 0.5) + 0.14 * loc;
    tone[i] = loc < -0.9 || (lum[i] < 40 && loc < -0.5) ? 0 : lum[i] < 34 ? 1 : loc < -0.6 || v < 0.27 ? 1 : v < 0.48 ? 2 : v < 0.67 ? 3 : v < 0.86 || lum[i] < 150 ? 4 : 5;
    // thickness: the ice is deepest just inside the edge that turns from the sun
    if (D[i] <= 2.5 && (!m[i + 2] || !m[i + 2 * W]) && tone[i] > 1) tone[i]--;
  }
  // lone pixels join their neighbours (glass has no grain)
  for (let k = 0; k < 2; k++) { const old = Int8Array.from(tone); for (let i = W; i < N - W; i++) { if (old[i] < 0 || D[i] <= 1 || white[i] === 1) continue; const o = old[i]; if ((old[i - 1] === o) + (old[i + 1] === o) + (old[i - W] === o) + (old[i + W] === o) >= (k || o < 2 ? 1 : 2)) continue; const n = [old[i - 1], old[i + 1], old[i - W], old[i + W]].filter((t) => t >= 0); n.sort((a, b) => a - b); tone[i] = n[n.length >> 1]; } }
  // his outline is the rim: white to the sun, pale beneath, a cool light coming back through the far side
  for (let i = W; i < N - W; i++) {
    if (!m[i] || D[i] > 1) continue;
    const l = !solid(i - 1), u = !solid(i - W), r = !solid(i + 1), b = !solid(i + W);
    tone[i] = (l || u) && !(r && !u) ? 5 : r || b ? 3 : 4;
  }
  // frost on what faces up
  const frost = [];
  for (let y = 2; y < H - 2; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!m[i] || m[i - W]) continue;
    let run = 1; for (let k = 1; k < 5 && m[i - k] && !m[i - k - W]; k++) run++; let rr = 0; for (let k = 1; k < 5 && m[i + k] && !m[i + k - W]; k++) rr++;
    tone[i] = 5; if (m[i + W] && D[i + W] > 1) tone[i + W] = hash(x, y) < 0.6 ? 5 : 4;
    if (run > 1 && rr > 0 && run + rr >= 4) frost.push(i - W);
  }
  for (const i of frost) { m[i] = 1; tone[i] = 5; own[i] = [220, 240, 250]; }
  // two hard streaks of glass on his biggest mass
  let big = 0; for (let i = 0; i < N; i++) if (m[i] && S[i] > S[big] && ((i / W) | 0) > oy + sil.top + T * 0.55) big = i;
  const bx = big % W, by = (big / W) | 0, R = Math.max(2, Math.min(8, Math.round(S[big] * 0.75)));
  if (T > 45) for (let k = -R; k <= R; k++) for (const [o, w, cut] of [[-Math.round(R * 0.4), R > 4 ? 2 : 1, 0], [Math.round(R * 0.4) + 1, 1, 0.4]]) {
    if (Math.abs(k) > R * (1 - cut)) continue;
    for (let j = 0; j < w; j++) { const x = bx + o - Math.round(k * 0.6) + j, i = (by + k - 1) * W + x; if (m[i] && D[i] > 1 && !quiet[i]) tone[i] = 5; }
  }
  // (a dark line over and under each eye)
  for (const j of eyes) for (const k of [j + W, j - W]) if (!eyes.has(k) && D[k] > 1 && tone[k] > 1) tone[k] = 1;
  // icicles: under whatever hangs clear of what is below it
  const drops = [], foot = oy + sil.bot, maxL = Math.max(4, Math.round(T * 0.2));
  for (let x = 2; x < W - 2; x++) for (let y = 2; y < H - 3; y++) {
    const i = y * W + x; if (!m[i] || m[i + W]) continue;
    let room = 0; while (room < maxL + 4 && y + 1 + room < H - 1 && !m[i + W * (1 + room)]) room++;
    if (y > foot - Math.max(4, T * 0.07)) continue;
    room = Math.min(room, foot - y - 1);
    if (room < (y > foot - T * 0.2 ? 3 : 5)) continue;
    drops.push([x, y, Math.min(room - 2, maxL)]);
  }
  drops.sort((a, b) => hash(a[0], a[1]) - hash(b[0], b[1]));
  const ici = [], gap = Math.max(4, Math.round(T / 16));
  for (const [x, y, room] of drops) {
    if (ici.some((c) => Math.abs(c[0] - x) < gap * (0.8 + 0.9 * hash(c[0], x >> 3)) && Math.abs(c[1] - y) < 14)) continue;
    ici.push([x, y, Math.max(3, Math.round(room * (0.5 + 0.5 * hash(x, y + 5))))]);
  }
  // and short ones off the ledges within him (chin, collar, belt): white over the dark beneath
  const lips = []; if (T > 45) for (let y = 3; y < H - 8; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; if (D[i] < 3 || D[i + 4 * W] < 2.5 || quiet[i] || quiet[i + 5 * W] || y > foot - T * 0.25) continue; let k = 0; for (let j = -2; j <= 2; j++) if (lum[i + j] - (lum[i + j + W] + lum[i + j + 2 * W]) / 2 > 28) k++; if (k >= 4) lips.push([x, y]); }
  lips.sort((a, b) => hash(a[0], a[1] + 3) - hash(b[0], b[1] + 3)); let left = Math.round(T / 18); const hung = [];
  for (const [x, y] of lips) { if (!left) break; if (hung.some((c) => Math.abs(c[0] - x) < 9 && Math.abs(c[1] - y) < 12)) continue; const L = Math.round((T * 0.075) * (0.7 + 0.6 * hash(x, y))); if ([...eyes].some((e) => Math.hypot((e % W) - x, ((e / W) | 0) - y) < T * 0.13)) continue; hung.push([x, y]); left--; for (let k = 0; k <= L; k++) { const i = i0(x, y + k); if (D[i] < 2) break; tone[i] = 5; if (k < L * 0.55 && D[i + 1] > 1) tone[i + 1] = 4; if (D[i + 2] > 1 && k < L * 0.55) tone[i + 2] = Math.min(tone[i + 2], 1); else if (D[i + 1] > 1 && k >= L * 0.55) tone[i + 1] = Math.min(tone[i + 1], 1); } }
  // the pieces he will break into: struck glass, jagged spokes out of his chest and a ring or two across them
  const bit = new Int32Array(N).fill(-1), bits = new Map(), ix = ox + (sil.xl + sil.xr) / 2, iy = oy + sil.top + T * 0.42, spokes = T > 60 ? 7 : 5;
  const cuts = []; for (let k = 0; k < spokes; k++) cuts.push(((k + 0.15 + 0.7 * hash(k, T)) / spokes) * Math.PI * 2);
  const ring = T * 0.27;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!m[i]) continue;
    const d = Math.hypot(x - ix, y - iy), leg = Math.floor(d / 6), f6 = d / 6 - leg;
    const a = Math.atan2(y - iy, x - ix) + Math.PI; let sec = 0;
    for (let k = 0; k < spokes; k++) { const j0 = hash(k, leg) - 0.5, j1 = hash(k, leg + 1) - 0.5; if (a > cuts[k] + ((j0 + (j1 - j0) * f6) * 4) / Math.max(5, d)) sec = k + 1; }
    sec %= spokes;
    const u = ring * (0.75 + 0.5 * hash(sec, 7)) + Math.abs((a * 3) % 1 - 0.5) * 5, id = (d < u ? 0 : d < u + ring * 1.1 ? 1 : 2) * 32 + sec;
    bit[i] = id;
  }
  // (each pixel goes with most of its neighbours, so no piece has a ragged edge or a crumb)
  for (let k = 0; k < 3; k++) { const old = Int32Array.from(bit); for (let i = W + 1; i < N - W - 1; i++) { const o = old[i]; if (o < 0) continue; if ((old[i - 1] === o) + (old[i + 1] === o) + (old[i - W] === o) + (old[i + W] === o) + (old[i - W - 1] === o) + (old[i - W + 1] === o) + (old[i + W - 1] === o) + (old[i + W + 1] === o) >= 4) continue; const n = new Map(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const j = old[i + a * W + b]; if (j >= 0) n.set(j, (n.get(j) || 0) + 1); } let top = n.get(old[i]); for (const [j, v] of n) if (v > top) { top = v; bit[i] = j; } } }
  for (let i = 0; i < N; i++) if (bit[i] >= 0) { const id = bit[i], p = bits.get(id) || { x: 0, y: 0, n: 0, px: [] }; p.x += i % W; p.y += (i / W) | 0; p.n++; p.px.push(i); bits.set(id, p); }
  for (const [id, p] of bits) if (p.n < 14) bits.delete(id);
  for (const p of bits.values()) { p.x /= p.n; p.y /= p.n; }
  // (kept small: this is held as long as the picture is, for the beats still to come)
  const rgb = new Uint8Array(N * 3), full = new Uint8Array(N); for (let i = 0; i < N; i++) if (own[i]) { full[i] = 1; rgb.set(own[i], i * 3); }
  return { W, H, N, ox, oy, full, rgb, tone, D, ici, bit, bits, T, foot, bx, by, sil, eyes, quiet, patch: patchOf(sil), steps: new Map(), mb: (N * 17) / 1048576 };
};
const ownAt = (B, i) => [B.rgb[i * 3], B.rgb[i * 3 + 1], B.rgb[i * 3 + 2]];

// ---- laying it down ----
const colour = (B, i, t) => {
  const c = RAMP[t]; if (!B.full[i]) return c; const o = ownAt(B, i); if (B.eyes.has(i)) return o; if (!HINT[t]) return c;
  const h = HINT[t] * (o[0] > o[1] + 12 ? 0.35 : !B.quiet[i] ? 1 : lumOf(...o) < 58 ? 0 : 1.5);          // (brown under blue goes grey: only a trace of it)
  const k = lumOf(...c) / Math.max(24, lumOf(...o)); return c.map((v, j) => Math.round(v + (Math.min(255, o[j] * k) - v) * h));
};
// (cut to what is drawn: { cv, x, y } from his feet)
const canvasOf = (B, put) => {
  const { W } = B, im = new ImageData(W, B.H), d = im.data; let l = W, r = -1, t = B.H, b = -1;
  put((i, c) => { if (i < 0 || i >= B.N) return; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; const x = i % W, y = (i / W) | 0; if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; });
  if (r < 0) { l = t = 0; r = b = 0; }
  const cv = mk(r - l + 1, b - t + 1); cv.getContext("2d").putImageData(im, -l, -t, l, t, r - l + 1, b - t + 1);
  return { cv, x: l - B.ox, y: t - B.oy };
};
// the statue as tones: icicles at `len` of their length, then the deep line round all of it
const statue = (B, len) => {
  const { W, N } = B, t = Int8Array.from(B.tone);
  for (const [x, y, L0] of B.ici) {
    const L = Math.round(L0 * len); if (L < 2) continue; const wide = L >= 9 ? 2 : 1;
    for (let k = 1; k <= L; k++) { const i = (y + k) * W + x, w = k < L * 0.45 ? wide : k < L * 0.72 && wide > 1 ? 1 : 0; for (let j = 0; j <= w; j++) if (t[i + j] < 0) t[i + j] = j === 0 ? 5 : j === w ? 2 : 4; }
  }
  const line = []; for (let i = W; i < N - W; i++) if (t[i] < 0 && (t[i - 1] > 0 || t[i + 1] > 0 || t[i - W] > 0 || t[i + W] > 0)) line.push(i);
  for (const i of line) t[i] = 0;
  return t;
};
const star = (B, put, x, y, r) => { for (let k = -r; k <= r; k++) { const c = RAMP[Math.abs(k) === r && r > 1 ? 4 : 5]; put(y * B.W + x + k, c); put((y + k) * B.W + x, c); } };
const STEPS = {
  // the frost climbs him from the ground, teeth first
  g0: (B) => canvasOf(B, (put) => {
    const t = statue(B, 0), { W, N } = B, front = (x) => B.foot - B.T * 0.5 - [0, 4, 1, 7, 2, 5][Math.floor(x / 2) % 6] * (0.5 + B.T / 90);
    for (let i = 0; i < N; i++) {
      const y = (i / W) | 0, x = i % W, d = y - front(x);
      if (d < 0) { if (B.full[i] && B.D[i] > 0) put(i, B.D[i] <= 1 && t[i] === 5 ? RAMP[4] : ownAt(B, i).map((v, j) => Math.round(v * 0.72 + RAMP[3][j] * 0.28))); }
      else if (t[i] >= 0) put(i, d < 3 ? RAMP[5] : colour(B, i, t[i] && Math.min(5, t[i] + 1)));
    }
  }),
  // and shuts: one white blink of the whole of him
  g1: (B) => canvasOf(B, (put) => {
    const t = statue(B, 0); for (let i = 0; i < B.N; i++) if (t[i] >= 0) put(i, RAMP[t[i] === 0 ? 2 : t[i] === 1 ? 3 : t[i] === 2 ? 4 : 5]);
    for (let k = 0; k < 10; k++) { const a = -0.2 - k * 0.3, r = B.T * (0.42 + 0.14 * hash(k, B.T)), x = Math.round(B.ox + Math.cos(a) * r), y = Math.round(B.foot - B.T * 0.5 + Math.sin(a) * r * 1.1), i = y * B.W + x; if (t[i] >= 0) continue; put(i, RAMP[5]); put(i + 1, RAMP[4]); if (k & 1) put(i + B.W, RAMP[3]); }
  }),
  // the drips run out into icicles
  g2: (B) => canvasOf(B, (put) => { const t = statue(B, 0.5); for (let i = 0; i < B.N; i++) if (t[i] >= 0) put(i, colour(B, i, t[i])); const s = spark(B); star(B, put, s[0], s[1], B.T > 60 ? 4 : 3); }),
  hold: (B) => canvasOf(B, (put) => { const t = statue(B, 1); for (let i = 0; i < B.N; i++) if (t[i] >= 0) put(i, colour(B, i, t[i])); }),
};
// a glint slides down him, upper left to lower right, in four steps, and winks out at his edge
for (let k = 0; k < 4; k++) STEPS["s" + k] = (B) => canvasOf(B, (put) => {
  const t = statue(B, 1), { W } = B, s = B.sil, a = B.ox + s.xl + B.oy + s.top, b = B.ox + s.xr + B.foot, at = a + (b - a) * [0.26, 0.44, 0.62, 0.8][k], w = Math.max(3, B.T / 14);
  for (let i = 0; i < B.N; i++) if (t[i] >= 0) { const d = (i % W) + ((i / W) | 0) - at; put(i, colour(B, i, t[i] > 0 && ((d > -w && d < w) || (d > w + 2 && d < w + 5)) ? Math.min(5, t[i] + 2) : t[i])); }
});
const spark = (B) => { const s = B.sil; let best = 1e9, at = [B.bx, B.by]; for (let i = 0; i < B.N; i++) if (B.full[i]) { const x = i % B.W, y = (i / B.W) | 0, v = x * 0.7 + y; if (v < best) { best = v; at = [x, y]; } } return at; };
// ---- the break ----
const away = (B, p) => { const dx = p.x - B.ox, dy = p.y - (B.foot - B.T * 0.45), d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
// the splinters: small hard bits thrown clear of him, falling
const chips = (B, put, s) => { const q = 0.6 + B.T / 110, n = 8 + Math.round(B.T / 6), { W } = B;
  for (let k = 0; k < n; k++) { if (hash(k, 40) < 0.13 * (s - 1)) continue; const a = -Math.PI * (hash(k, 21) * 1.24 - 0.12), v = (3.6 + 4 * hash(k, 22)) * q, r0 = B.T * 0.28, x = Math.round(B.ox + Math.cos(a) * (r0 + v * (s + 0.6))), y = Math.min(B.foot + 1, Math.round(B.foot - B.T * 0.48 + Math.sin(a) * (r0 * 1.2 + v * (s + 0.6)) + 0.75 * q * s * s)), i = y * W + x;
    if (x < 2 || x > W - 3 || y < 2 || y > B.H - 3) continue; const big = hash(k, 23) > 0.5 && s < 5; put(i, RAMP[5]); put(i + 1, RAMP[big ? 4 : 2]); put(i + W, RAMP[big ? 3 : 0]); if (big) { put(i + W + 1, RAMP[2]); put(i + 2, RAMP[0]); put(i + 2 * W, RAMP[1]); } } };
STEPS.t0 = (B) => canvasOf(B, (put) => {          // cracked right through, every piece a pixel loose
  const t = statue(B, 0.6), { W } = B;
  chips(B, put, 0);
  for (let i = 0; i < B.N; i++) if (t[i] >= 0) {
    const b = B.bit[i], e = b >= 0 && ((B.bit[i + 1] >= 0 && B.bit[i + 1] !== b) || (B.bit[i + W] >= 0 && B.bit[i + W] !== b)), l = b >= 0 && ((B.bit[i - 1] >= 0 && B.bit[i - 1] !== b) || (B.bit[i - W] >= 0 && B.bit[i - W] !== b));
    put(i, e ? RAMP[0] : l && hash(b, i % W >> 2) < 0.55 ? RAMP[5] : colour(B, i, t[i] > 0 ? Math.min(5, t[i] + 1) : 0));
  }
});
// a piece of ice, `eat` pixels eaten off its edge, set down at (dx, dy): lit left and above, dark right and below
const piece = (B, put, p, dx, dy, eat, floor) => {
  const { W } = B; let set = new Set(p.px);
  for (let k = 0; k < eat; k++) { const n = new Set(); for (const i of set) if (set.has(i - 1) && set.has(i + 1) && set.has(i - W) && set.has(i + W)) n.add(i); set = n; }
  if (!set.size) return;
  if (floor !== undefined) { let low = 0; for (const i of set) low = Math.max(low, (i / W) | 0); dy = Math.min(dy, floor - low); }
  for (const i of set) { const x = (i % W) + dx, y = ((i / W) | 0) + dy; if (x < 0 || x >= W || y < 0 || y >= B.H) continue;
    const l = !set.has(i - 1) || !set.has(i - W), r = !set.has(i + 1) || !set.has(i + W);
    put(y * W + x, r && !(l && !set.has(i - W)) ? RAMP[0] : l ? RAMP[5] : B.eyes.has(i) ? RAMP[3] : colour(B, i, B.tone[i])); }
};
STEPS.t1 = (B) => canvasOf(B, (put) => {          // the pieces part and he shows between them
  for (let i = 0; i < B.N; i++) if (B.full[i] && B.sil.has((i % B.W) - B.ox, ((i / B.W) | 0) - B.oy)) put(i, ownAt(B, i));
  const r = 2 + B.T / 30; for (const [id, p] of B.bits) { const [ax, ay] = away(B, p); piece(B, put, p, Math.round(ax * r), Math.round(ay * r - 1), hash(id, 3) < 0.4 ? 1 : 0); }
  chips(B, put, 1);
});
for (let k = 0; k < 5; k++) STEPS["a" + k] = (B) => canvasOf(B, (put) => {
  const s = k + 1, q = 0.6 + B.T / 110;
  for (const [id, p] of B.bits) {
    const [ax, ay] = away(B, p), h = hash(id, 11), v = (3.4 + h * 2.6) * q; if (hash(id, 5) < 0.16 * k) continue;
    piece(B, put, p, Math.round(ax * (2 + v * 1.35 * s)), Math.round(ay * 2 * q + (-3 + ay * 2) * q * s + 1.1 * q * s * s), 1 + k + (h < 0.4 ? 1 : 0), B.foot + 2);
  }
  chips(B, put, s + 1);
});

// ---- frost under his feet, no wider than he stands ----
const patchOf = (sil) => {
  let l = 1e9, r = -1e9, sx = 0, n = 0; for (let y = sil.bot - 5; y <= sil.bot; y++) for (let x = sil.xl; x <= sil.xr; x++) if (sil.has(x, y)) { l = Math.min(l, x); r = Math.max(r, x); sx += x; n++; }
  const rx = Math.min((r - l) / 2 + 4, (sil.bot - sil.top) * 0.36 + 2); if ((r - l) / 2 + 4 > rx) { l = r = sx / n; }
  const ry = Math.max(3, Math.round(rx * 0.26)), cv = mk(Math.ceil(rx * 2) + 6, ry * 2 + 4), c = cv.getContext("2d"), mx = cv.width / 2, my = cv.height / 2;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) { const u = (x + 0.5 - mx) / rx, v = (y + 0.5 - my) / ry, d = Math.hypot(u, v) + (hash(x >> 1, y) - 0.5) * 0.3; if (d > 1) continue; c.fillStyle = d > 0.8 ? "#8fb0bd" : d > 0.5 || hash(x >> 2, y + 9) < 0.3 ? "#a9c9d4" : "#c6dfe6"; c.fillRect(x, y, 1, 1); }
  return { cv, x: Math.round((l + r) / 2 - mx), y: Math.round(sil.bot - 1 - my) };
};

// ---- the ice on the board ----
const GROW_MS = 90, DRIP_MS = 160, THAW_MS = 180, SHED_MS = 90, BUDGET_MS = 5, ICE_MB = 24, SOON_MS = 1800;
const KEPT = new Map(); let mb = 0;                                   // the frame's look -> its carving, the last asked for last
const mbOf = (cv) => (cv.width * cv.height * 4) / 1048576;
const drop = (k, B) => { KEPT.delete(k); mb -= B.mb; B.gone = true; release(B.patch.cv); for (const s of B.steps.values()) release(s.cv); };
export const dropIce = () => { for (const [k, B] of [...KEPT]) drop(k, B); mb = 0; };
export const iceStats = () => ({ n: KEPT.size, mb, ...SPENT });
onDay(dropIce);
// what one drawing of the board may still spend on carving (the first piece of work always goes through)
const SPENT = { frame: 0, ms: 0, worst: 0 };
const mayWork = (late) => SPENT.ms < (late ? 3 : 1) * BUDGET_MS;
const worked = (t0) => { const d = performance.now() - t0; SPENT.ms += d; SPENT.worst = Math.max(SPENT.worst, d); };
// (draw.js, once a frame: `g` names the rings about to go off)
const SOON = [];
export const iceFrame = (g) => {
  SPENT.ms = 0; SPENT.frame++; SOON.length = 0;
  if (g && !g.paused && g.phase === "combat") for (const t of g.towers) if (t.kind === "support" && t.novaCd < SOON_MS) { const st = getStats(t); SOON.push(t.x, t.y, (st.novaR || st.range) + 12); }
};
export const iceSoon = (e) => {
  if (!SOON.length || SPENT.ms > 0 || SPENT.frame % 3 || !canFreeze(e, 1e15)) return false;
  for (let i = 0; i < SOON.length; i += 3) if (Math.hypot(e.x - SOON[i], e.y - SOON[i + 1]) < SOON[i + 2]) return true;
  return false;
};
const carved = (look, turned, late = false) => {
  const slot = turned ? "iceT" : "iceF", key = look.of[slot] || (look.of[slot] = {});
  let B = KEPT.get(key);
  if (B) { KEPT.delete(key); KEPT.set(key, B); B.asked = SPENT.frame; return B; }
  if (!mayWork(late)) return null;
  const t0 = performance.now(), sil = silOf(look, turned);
  if (!sil) return null;
  B = carve(sil); B.asked = SPENT.frame; KEPT.set(key, B); mb += B.mb; worked(t0);
  for (const [k, o] of KEPT) { if (mb <= ICE_MB || o.asked >= SPENT.frame - 1) break; drop(k, o); }   // (never one still on the board)
  return B;
};
// a beat's picture; when there is no time left to make it, the last one he wore
const beat = (B, k) => {
  let s = B.steps.get(k);
  if (!s) {
    if (B.last && !mayWork()) return B.last;
    const t0 = performance.now(); B.steps.set(k, s = STEPS[k](B)); const n = mbOf(s.cv); B.mb += n; mb += n; worked(t0);
  }
  return (B.last = s);
};
const lay = (ctx, s, x, y, back) => {
  const w = s.cv.width / 2, h = s.cv.height / 2;
  if (!back) return ctx.drawImage(s.cv, x + s.x / 2, y + s.y / 2, w, h);
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(s.cv, s.x / 2, s.y / 2, w, h); ctx.restore();
};
const beatAt = (since, left, id) => {
  if (left < THAW_MS) return left > THAW_MS / 2 ? "t0" : "t1";
  if (since < GROW_MS) return "g0";
  if (since < 2 * GROW_MS) return "g1";
  if (since < 2 * GROW_MS + DRIP_MS) return "g2";
  const s = Math.floor(((since - 550 - (id % 4) * 90) % 1260 + 1260) % 1260 / 90);      // a glint every second and a quarter
  return since > 500 && s < 4 ? "s" + s : "hold";
};
// Few poses: a crowd caught in mid stride shares four of a walk's frames and seven of a blow's.
export const icePose = (ps, pf) => (typeof pf !== "number" ? pf : ps.startsWith("walk") ? Math.floor(pf) : ps === "atk" ? Math.min(0.999, Math.round(pf * 6) / 6) : pf);
// The carving a foe would need if the ice took him as he stands, made ahead of time.
export const readyIce = (skin, dir, ps, pf, variant, aim) => {
  const left = dir < 0 && !isViewSheet(ps), B = carved(rigLook(skin, ps, icePose(ps, pf), left, variant, aim), left !== (DAY.on && DAY.side > 0));
  if (B && !B.last) beat(B, "g0");
};
// The foe in the ice, in place of his own picture. `held` = what enemies.js keeps of the frame he was caught in (e._ice): the ice
// notes on it when it closed and where it stands, for the break.
export const drawIced = (ctx, e, held, skin, x, feet, dir, ps, pf, variant, aim, tms) => {
  const left = dir < 0 && !isViewSheet(ps), east = DAY.on && DAY.side > 0;
  const look = rigLook(skin, ps, pf, left, variant, aim), B = carved(look, left !== east, tms - (held.from ??= tms) > 150);   // (kept waiting: more is spent on him)
  if (!B) {          // his turn to be carved has not come: white with frost where he stands
    drawRig(ctx, skin, x, feet, dir, ps, pf, variant, 1, aim); drawRig(ctx, skin, x, feet, dir, ps, pf, "white", 0.55, aim);
    return;
  }
  if (held.at === undefined || held.at > tms) held.at = tms;
  held.B = B; held.x = x; held.y = feet; held.east = east;
  const k = beatAt(tms - held.at, e.frozenUntil - tms, e.id | 0), s = beat(B, k);
  if (k !== "g0" && !e.swimming) lay(ctx, B.patch, x, feet, east);
  lay(ctx, s, x, feet, east);
};
// The pieces, `ms` after it burst, where he stood. False once they have all fallen.
export const drawIceBreak = (ctx, held, ms) => {
  const k = Math.floor(ms / SHED_MS), B = held?.B;
  if (!B || B.gone || k < 0 || k > 4) return false;
  lay(ctx, beat(B, "a" + k), held.x, held.y, held.east);
  return true;
};
