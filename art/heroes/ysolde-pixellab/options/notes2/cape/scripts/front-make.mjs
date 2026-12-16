// Ysolde front walk: today's frames, the teal cape flowing more, the staff top bobbing 1 px.
// usage: node make.mjs   (writes out/frame_00N.png). Her own pixels and colours only.
// LEFT FLAP (the cape left of the staff, screen-left): each target frame takes a source frame's flap (same or
//   neighbouring rise), stretched or squeezed row by row so its free edge moves out by D x t(y) (t: 0 at row 53,
//   1 from row 64 down), the flap's inner end pinned to the staff's left edge, its outer outline pixel kept.
// RIGHT STRIP (the cape between robe and arm, screen-right): stretched outward the same way from the robe.
// STAFF: crystal, holder and upper shaft (above her glove) lifted 1 px on frames 2,3,6,7 (the body's rising frames).
import fs from "node:fs"; import { today, write, hex } from "./lib.mjs";
const OUT = new URL("./out/", import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const T = [0,1,2,3,4,5,6,7].map(today);
const RISEN = new Set([2, 3, 6, 7]), rise = (f) => RISEN.has(f) ? 1 : 0;
// left flap: [source frame, D at full] per target frame
const LEFT = { 0: [0, 0], 1: [1, -1], 2: [2, 0], 3: [6, -1], 4: [4, 0], 5: [5, 3], 6: [5, 2], 7: [6, 1] };
const RIGHT = [1, 2, 2, 1, 0, 0, 0, 1];
const OUTLINE = [0x0a, 0x0a, 0x15, 255];
const staffL = (f, y) => { const yl = y + rise(f); return yl <= 54 ? 29 : yl <= 62 ? 30 : 31; };
const P = (im, x, y) => (y * 96 + x) * 4;
const getpx = (im, x, y) => [...im.px.subarray(P(im, x, y), P(im, x, y) + 4)];
const setpx = (im, x, y, c) => im.px.set(c, P(im, x, y));
const alpha = (im, x, y) => (x < 0 || y < 0 || x > 95 || y > 95) ? 0 : im.px[P(im, x, y) + 3];
const leftmost = (im, y) => { for (let x = 0; x < 96; x++) if (im.px[P(im, x, y) + 3]) return x; return 96; };
const resample = (src, n) => { // src[0] = outer outline, kept; interior stretched / squeezed by nearest
  if (n <= 0) return []; if (n === 1) return [src[0]]; const out = [src[0]], m = src.length - 1;
  for (let i = 1; i < n; i++) out.push(src[m <= 0 ? 0 : 1 + Math.min(m - 1, Math.floor((i - 1) * m / (n - 1)))]);
  return out; };
const STRIP = new Set(["#14314b","#112032","#1a4260","#205477","#2d2c37","#44434d","#4b4b55","#666770","#3b3b45","#21202a","#151322","#34333c","#55555e"]);
const TEAL = new Set(["#14314b","#112032","#1a4260","#205477"]);
const log = [];
for (let f = 0; f < 8; f++) {
  const im = { w: 96, h: 96, px: Buffer.from(T[f].px) }, before = { px: Buffer.from(T[f].px) };
  // ---- left flap
  const [s, D] = LEFT[f]; const src = T[s];
  if (s !== f || D !== 0) for (let y = 54; y <= 72; y++) {
    const ys = y + rise(f) - rise(s); const sl = staffL(f, y), ssl = staffL(s, ys);
    const l0 = leftmost(src, ys); const seg = []; for (let x = l0; x < ssl; x++) seg.push(getpx(src, x, ys));
    const t = Math.max(0, Math.min(1, (y - 53) / 11)); const d = Math.round(D * t);
    const n = seg.length ? seg.length + d : 0;
    for (let x = 0; x < sl; x++) setpx(im, x, y, [0, 0, 0, 0]);       // clear today's flap left of the staff
    const row = resample(seg, n); row.forEach((c, i) => { const x = sl - n + i; if (x >= 0) setpx(im, x, y, c); });
  }
  // ---- right strip
  const dR = RIGHT[f];
  if (dR) for (let y = 52; y <= 66; y++) {
    let R = -1; for (let x = 95; x >= 0; x--) if (alpha(im, x, y)) { R = x; break; } if (R < 50) continue;
    let inner = R; while (inner - 1 > 44 && STRIP.has(hex(im.px, P(im, inner - 1, y)))) inner--;
    if (R - inner < 1) continue;
    let teal = false; for (let x = inner; x <= R; x++) if (TEAL.has(hex(im.px, P(im, x, y)))) teal = true; if (!teal) continue;
    const seg = []; for (let x = R; x >= inner; x--) seg.push(getpx(im, x, y));   // seg[0] = outer outline
    const t = Math.max(0, Math.min(1, (y - 51) / 8)); const d = Math.round(dR * t); if (!d) continue;
    resample(seg, seg.length + d).forEach((c, i) => setpx(im, R + d - i, y, c));
  }
  // ---- mend the outline where the cape's edge moved: a non-dark cape pixel newly touching see-through gets the line
  const fix = []; for (let y = 50; y <= 74; y++) for (let x = 0; x < 96; x++) {
    if (x > 36 && x < 48) continue; if (!alpha(im, x, y)) continue;
    const nb = [[1,0],[-1,0],[0,1],[0,-1]];
    const changed = nb.some(([a, b]) => (alpha(im, x+a, y+b) > 0) !== (alpha(before, x+a, y+b) > 0)) || im.px.compare(before.px, P(im,x,y), P(im,x,y)+4, P(im,x,y), P(im,x,y)+4) !== 0;
    if (!changed) continue;
    const [r, g, b] = getpx(im, x, y); if (r + g + b < 75) continue;
    if (nb.some(([a, b2]) => !alpha(im, x + a, y + b2))) fix.push([x, y]);
  }
  fix.forEach(([x, y]) => setpx(im, x, y, OUTLINE));
  // ---- staff bob
  let lifted = 0;
  if (RISEN.has(f)) {
    const isStaff = (x, y) => { if (y < 0 || y > 42 || !alpha(im, x, y)) return false;
      if (y <= 37) return x >= 22 && x <= 30;
      let h = -1; for (let q = 26; q <= 29; q++) if (hex(im.px, P(im, q, y)) === "#0a0a15") { h = q; break; }
      return h >= 0 && x >= h && x <= h + 2; };
    const mask = []; for (let y = 0; y <= 42; y++) for (let x = 20; x <= 32; x++) if (isStaff(x, y)) mask.push([x, y]);
    const set = new Set(mask.map(([x, y]) => y * 96 + x)), src2 = Buffer.from(im.px);
    for (const [x, y] of mask) { im.px.set(src2.subarray(P(im,x,y), P(im,x,y)+4), P(im, x, y - 1)); lifted++;
      if (y < 42 && !set.has((y + 1) * 96 + x)) setpx(im, x, y, [0, 0, 0, 0]); }
  }
  let n = 0; for (let q = 0; q < im.px.length; q += 4) if (im.px.compare(T[f].px, q, q + 4, q, q + 4)) n++;
  log.push(`f${f}: ${n} px changed (outline mended ${fix.length}, staff px lifted ${lifted})`);
  write(im, `${OUT}frame_00${f}.png`);
}
console.log(log.join("\n"));
