// Ysolde side walk: today's frames, only the teal cape swings back more (pixels only, no new colours).
// node cape.mjs  -> out/frame_00N.png
import { read, write } from "./lib.mjs";
import fs from "node:fs";
const SRC = "/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-ysolde-22a32c/art/heroes/ysolde-pixellab/options/notes2/clean/frames/walk/";
const OUT = new URL("./out/", import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
// how far (px) the hem trails past today's, per frame (negative = further back, to the left)
export const DX = JSON.parse(process.env.DX || "[-3,-1,-2,-4,-3,-1,-2,-3]");
const TEAL = new Set(["205477","1a4260","288cbd","14314b","2075a3","1d6791","112032"]);
const FILL = new Set(["205477","1a4260","14314b","2075a3","1d6791","288cbd"]); // interior cape tones a stretch may repeat
const GOLD = new Set(["dc9637","efab3c","c38234","ac7331","8e5b2d","9f632e"]);
const LINE = new Set(["0a0a15","151322"]);
const STAFF = new Set(["3b3b45","21202a"]);
const hexAt = (im, x, y) => { const q = (y * im.w + x) * 4; return im.px[q + 3] < 128 ? null : [0, 1, 2].map(i => im.px[q + i].toString(16).padStart(2, "0")).join(""); };
const isCape = h => h && (TEAL.has(h) || GOLD.has(h) || LINE.has(h));
const stats = [];
for (let f = 0; f < 8; f++) {
  const im = read(`${SRC}frame_00${f}.png`); const W = im.w;
  const out = { w: im.w, h: im.h, px: new Uint8Array(im.px) };
  // the cape's rows: from teal top to its lowest teal / gold pixel left of the staff
  let top = 99, hem = 0;
  for (let y = 0; y < im.h; y++) for (let x = 0; x < 38; x++) { const h = hexAt(im, x, y); if (h && TEAL.has(h)) { top = Math.min(top, y); hem = Math.max(hem, y); } }
  const yA = top + 5; let changed = 0;
  // the staff: the column of its mid grey (3b3b45) at x 36..44 seen in most rows; its left line is one to the left
  const votes = {}; for (let y = top + 8; y <= hem; y++) for (let x = 36; x < 45; x++) if (hexAt(im, x, y) === "3b3b45") votes[x] = (votes[x] || 0) + 1;
  const sCol = +Object.entries(votes).sort((p, q) => q[1] - p[1])[0][0];
  const staffX = (y) => { // the staff's left line in row y: walk left from the grey column over staff greys, then the line
    let x = sCol; while (x > 30 && STAFF.has(hexAt(im, x - 1, y))) x--; return x - 1; };
  // the inner panel's last row: lowest row with teal right of the tip (x >= 34)
  let yIn = 0; for (let y = yA; y <= hem; y++) for (let x = 34; x < staffX(y); x++) if (TEAL.has(hexAt(im, x, y))) yIn = Math.max(yIn, y);
  // the cape mask: every opaque pixel left of the staff line from yA down; below the inner panel only the tip (x <= 33)
  const MASK = new Uint8Array(W * im.h);
  for (let y = yA; y <= hem; y++) { const e = staffX(y); for (let x = 0; x < e; x++) { if (!hexAt(im, x, y)) continue; if (y > yIn && x > 33) continue; MASK[y * W + x] = 1; } }
  // hem: the tip's lowest row
  { const h0 = hem; for (let y = h0 + 1; y < h0 + 6; y++) for (let x = 0; x <= 33; x++) if (hexAt(im, x, y)) hem = y; }
  for (let y = yA; y <= hem; y++) for (let x = 0; x <= 33; x++) if (hexAt(im, x, y) && x < staffX(y)) MASK[y * W + x] = 1;
  for (let y = yA + 1; y <= hem; y++) {
    const t = Math.min(1, (y - yA) / (hem - yA));
    const s = Math.round(-DX[f] * Math.pow(t, 1.4)); if (!s) continue;
    // staff's left outline in this row: the first staff grey at x 36..44, minus 1
    const edge = staffX(y); // the staff's line stays
    const row = []; for (let x = 0; x < edge; x++) row.push(hexAt(im, x, y));
    const keep = new Array(edge).fill(false); for (let x = 0; x < edge; x++) keep[x] = !!MASK[y * W + x];
    const cols = []; for (let x = 0; x < edge; x++) if (keep[x]) cols.push(x);
    if (!cols.length) continue;
    // does the cape touch the staff line in this row? then stretch its rightmost interior run, else shift rigidly
    const touches = keep[edge - 1];
    let ins = -1;
    if (touches) { for (let x = edge - 1; x >= 0 && keep[x]; x--) if (FILL.has(hexAt(im, x, y))) { ins = x; break; } if (ins < 0) ins = edge - 1; }
    // new row: pixels at or right of ins stay; pixels left of ins move left by s; ins repeated s times
    const nrow = new Array(W).fill(undefined); // undefined = untouched
    for (const x of cols) nrow[x] = null; // clear old cape
    for (const x of cols) {
      if (touches && ins >= 0 && x >= ins) { nrow[x] = row[x]; if (x === ins) for (let k = 1; k <= s; k++) nrow[x - k] = row[x]; }
      else { const nx = x - s; if (nx >= 0) nrow[nx] = row[x]; }
    }
    for (let x = 0; x < W; x++) {
      if (nrow[x] === undefined) continue;
      const q = (y * W + x) * 4; const orig = hexAt(im, x, y);
      if (orig && !keep[x]) continue; // something else (hair, staff, robe) stands in front: keep it
      if (nrow[x] === null) { if (im.px[q + 3]) { out.px[q + 3] = 0; changed++; } continue; }
      const c = nrow[x]; const rgb = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16));
      if (orig !== c) changed++;
      out.px.set([...rgb, 255], q);
    }
  }
  write(`${OUT}frame_00${f}.png`, out); stats.push({ f, top, hem, yA, yIn, sCol, dx: DX[f], changed });
}
console.log(stats.map(s => JSON.stringify(s)).join("\n"));
