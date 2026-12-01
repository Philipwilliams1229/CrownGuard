// Effects concepts, Round 22 (2026-11-30): the FLAK CREW's air burst (the Powder Works final that replaced Dragon's
// Breath). A charge thrown at a flier bursts IN THE AIR among a flight of bats; its shards strike only fliers.
// Shared cell kit (pure canvas, no game imports). See art/briefs/flak-crew.md.
//
// The cell is in ART PIXELS (the game draws 2 art px a world unit). (0, 0) is the burst's heart: the body of the
// flier the charge was thrown at. The bats are drawn by the row (concept/fx-r22.js) BEFORE your paint, each at
// BATS[k] (its body), with its shadow on the ground SHADOW_DY below; your paint goes on top.
export const NW = { cw: 132, ch: 108, ax: 66, ay: 46, N: 16, zoom: 1 };
export const FRAME_MS = 40;                 // 16 frames x 40 ms = a 640 ms loop
export const BURST_MS = 320;                // the game's charge blast lives 320 ms
export const SHARD_MS = 230;                // its shards fly out ~230 ms (reach 60 world = 120 art px across)
export const REACH = 60 * 2;                // the shard reach, art px RADIUS (fragReach 60 world, 2 art px a world unit)
export const SHADOW_DY = 30;                // a flier hovers ~7 world (14 art px) over its shadow, plus its body
// the flight: [x, y] of each bat's body, art px from the burst's heart; bat 0 is the mark
export const BATS = [[0, 0], [-30, -8], [28, -14], [-12, 18], [38, 12], [-42, 16]];
export const TAU = Math.PI * 2;
export const H = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const fifth = (a) => Math.ceil(cl(a) * 5 - 1e-6) / 5;
// one art pixel, alpha stepped to fifths (the game's effects never use soft alpha on single pixels)
export const dot = (c, x, y, col, a = 1) => { if (a <= 0) return; c.globalAlpha = fifth(a); c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); c.globalAlpha = 1; };
export const ms = (e) => e.i * FRAME_MS;
