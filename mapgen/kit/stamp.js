// ============ THE WORLD MAP: sprites (the lead's file; the paint run, 2026-12-13) ============
// What STANDS UP on the map (houses, walls, towers, keeps, boats, cranes, fences, ruins) is a SPRITE: a small
// picture in art px, drawn after the projection with its foot on a world point (world.js registerSprites).
// The patches' sprite kit (concept/worldmap/style-greenwood-fix.js `sprite` / `sset` / `stamp`), shared:
//
//   const s = sprite(w, h, ox, oy)      a blank sprite; (ox, oy) is its FOOT pixel (where it meets the ground)
//   sset(s, i, j, rgb, lk = 0.6)        one pixel; lk = how lit it is (0 in shade .. 1 full sun), read by the hour's grade
//   rect(s, i0, j0, i1, j1, rgb, lk)    a filled block (inclusive)
//   cached(key, make)                   one sprite per key for the whole bake (make() runs once)
//   sunLeft(sun)                        true when the light comes from the west (every sun the map ships: noon, morning
//                                       is east!) -> which wall is lit, which slope of a roof
//   litK(sun, faceDir)                  0..1 how lit a face pointing faceDir ("w"|"e"|"s"|"n"|"up") is
//   flip(s)                             the sprite mirrored (a building facing the other way)
// stamp options on the emitted item (world.js): dz, shadow, ink; on the sprite: s.noInk (no house outline, e.g.
// a flag or smoke), s.raw (no hour grade: a lit window, a fire), s.ink (another ink colour).
// Keep sprites SMALL: at 4 px a unit a cottage is ~7-10 px wide, a keep ~20-30, the Citadel ~60-90 (the map at
// 4 px is 6080 x 5720; a level's marker is ~15 px). Sizes come from the approved patches at the same 4 px a unit.
export function sprite(w, h, ox, oy) { return { w, h, ox, oy, c: new Array(w * h).fill(null), lk: new Float32Array(w * h) }; }
export function sset(s, i, j, c, lk = 0.6) {
  if (i < 0 || j < 0 || i >= s.w || j >= s.h || !c) return;
  s.c[j * s.w + i] = c; s.lk[j * s.w + i] = lk;
}
export function rect(s, i0, j0, i1, j1, c, lk = 0.6) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) sset(s, i, j, c, lk); }
export function flip(s) {
  const o = sprite(s.w, s.h, s.w - 1 - s.ox, s.oy);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { o.c[j * s.w + (s.w - 1 - i)] = s.c[j * s.w + i]; o.lk[j * s.w + (s.w - 1 - i)] = s.lk[j * s.w + i]; }
  for (const k of ["noInk", "raw", "ink"]) if (s[k] !== undefined) o[k] = s[k];
  return o;
}
const CACHE = new Map();
export function cached(key, make) { let s = CACHE.get(key); if (!s) { s = make(); CACHE.set(key, s); } return s; }
export const clearSprites = () => CACHE.clear();
export const sunLeft = (sun) => sun.L[0] <= 0;
export function litK(sun, face) {
  const L = sun.L, n = { w: [-1, 0, 0], e: [1, 0, 0], s: [0, 1, 0.2], n: [0, -1, 0.2], up: [0, 0, 1] }[face] || [0, 0, 1];
  const d = n[0] * L[0] + n[1] * L[1] + n[2] * L[2], l = Math.hypot(n[0], n[1], n[2]);
  return Math.max(0, Math.min(1, 0.35 + 0.65 * d / l));
}
