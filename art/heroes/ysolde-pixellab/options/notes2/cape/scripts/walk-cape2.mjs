// Ysolde side walk, round 2: today's frames; the cape's outer flap is redrawn each frame by swinging it back about the
// shoulder (rotation + widening, so the hem lifts and the trailing edge sweeps), re-outlined, and the lining between the
// flap and the staff re-laid from today's own lining pixels. Legs, body, hair, staff stay today's.
// node cape2.mjs  -> out/frame_00N.png      (THETA / K env: JSON arrays of 8 to try other swings)
import { read, write } from "./lib.mjs";
import fs from "node:fs";
const SRC = "/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/hero-ysolde-22a32c/art/heroes/ysolde-pixellab/options/notes2/clean/frames/walk/";
const OUT = new URL("./out/", import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const THETA = JSON.parse(process.env.THETA || "[2,14,24,13,3,15,26,12]"); // degrees the flap swings back
const K = JSON.parse(process.env.K || "[1.0,1.08,1.22,1.08,1.0,1.1,1.24,1.08]"); // how much wider it opens
const TEAL = new Set(["205477","1a4260","288cbd","14314b","2075a3","1d6791","112032"]);
const LINE = new Set(["0a0a15","151322"]);
const FOLD = new Set(["0a0a15","151322","112032","2d2c37","21202a"]);
const STAFF = new Set(["3b3b45","21202a"]);
const hexAt = (im, x, y) => { if (x < 0 || y < 0 || x >= im.w || y >= im.h) return null; const q = (y * im.w + x) * 4; return im.px[q + 3] < 128 ? null : [0, 1, 2].map(i => im.px[q + i].toString(16).padStart(2, "0")).join(""); };
const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
const stats = [];
for (let f = 0; f < 8; f++) {
  const im = read(`${SRC}frame_00${f}.png`); const W = im.w, H = im.h;
  const out = { w: W, h: H, px: new Uint8Array(im.px) };
  let top = 99, hem = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < 38; x++) { const h = hexAt(im, x, y); if (h && TEAL.has(h)) { top = Math.min(top, y); hem = Math.max(hem, y); } }
  const yA = top + 5;
  const votes = {}; for (let y = top + 8; y <= hem; y++) for (let x = 36; x < 45; x++) if (hexAt(im, x, y) === "3b3b45") votes[x] = (votes[x] || 0) + 1;
  const sCol = +Object.entries(votes).sort((p, q) => q[1] - p[1])[0][0];
  const E = (y) => { let x = sCol; while (x > 30 && STAFF.has(hexAt(im, x - 1, y))) x--; return x - 1; };
  let yIn = 0; for (let y = yA; y <= hem; y++) for (let x = 34; x < E(y); x++) if (TEAL.has(hexAt(im, x, y))) yIn = Math.max(yIn, y);
  { const h0 = hem; for (let y = h0 + 1; y < h0 + 6; y++) for (let x = 0; x <= 33; x++) if (hexAt(im, x, y)) hem = y; }
  const HAIR = new Set(["c5c3c6","dbdadd","898890","96969d","a6a5ab","7c7d84","666770","d0cfd1","b3b2b7","f9f9f9","e8e9ed"]);
  const GREY = new Set(["2d2c37","3b3b45","44434d","4b4b55","55555e"]);
  const GOLD = new Set(["dc9637","efab3c","c38234","ac7331","8e5b2d","9f632e"]);
  const nearCloth = (x, y) => [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].some(([i, j]) => { const h = hexAt(im, x + i, y + j); return h && (TEAL.has(h) || GOLD.has(h)); });
  const M = (x, y) => { if (!(y >= yA && y <= hem && x >= 0 && x < E(y))) return false; const h = hexAt(im, x, y); if (!h || (y > yIn && x > 33)) return false;
    if (HAIR.has(h) && !nearCloth(x, y)) return false; if (GREY.has(h) && !nearCloth(x, y)) return false; return true; };
  // per row: the flap (left part, up to and with its fold line) and the lining (from the fold to the staff)
  const fold = {}, lin = {};
  for (let y = yA; y <= hem; y++) {
    const e = E(y); let fl = -1; for (let x = 0; x < e; x++) if (M(x, y)) { fl = x; break; } if (fl < 0) continue;
    let seen = false, fd = -1;
    for (let x = fl + 1; x < e - 1; x++) { const h = M(x, y) ? hexAt(im, x, y) : null; if (!h) { if (seen) { fd = x - 1; break; } continue; } if (!FOLD.has(h)) seen = true; else if (seen) { fd = x; break; } }
    let ls = -1; if (M(e - 1, y)) { ls = e - 1; while (ls - 1 >= 0 && M(ls - 1, y)) ls--; }
    if (fd < 0) fd = ls >= 0 ? -2 : e; // -2: decide from neighbours (a row that runs to the staff has a lining)
    fold[y] = fd; lin[y] = ls;
  }
  for (let y = yA; y <= hem; y++) if (fold[y] === -2) { let a = y - 1; while (a >= yA && !(fold[a] >= 0)) a--; fold[y] = a >= yA ? fold[a] : (lin[y] > 0 ? lin[y] - 1 : E(y)); }
  for (let y = yA; y <= hem; y++) if (lin[y] >= 0 && lin[y] <= fold[y]) lin[y] = fold[y] + 1; // lining starts right of the fold
  // the flap starts where it has some width; the shoulder pivot sits above its fold there
  // the flap proper starts at its first light-teal row; above that the cape is a narrow strip under the hair (kept)
  let fTop = -1; for (let y = yA; y <= hem && fTop < 0; y++) for (let x = 0; x < (fold[y] ?? 0); x++) if (M(x, y) && hexAt(im, x, y) === "288cbd") { fTop = y; break; }
  const PX = E(fTop) - 3, PY = fTop - 2;
  // flap interior (no outline pixels) -> swung and widened
  const FI = new Map(); for (let y = fTop; y <= hem; y++) for (let x = 0; x < W; x++) if (M(x, y) && x < fold[y] && !LINE.has(hexAt(im, x, y))) FI.set(y * W + x, hexAt(im, x, y));
  const th = THETA[f] * Math.PI / 180, k = K[f];
  const NF = new Map();
  for (let y = yA; y < H; y++) for (let x = 0; x < W; x++) {
    // the swing grows down the cape: the shoulder stays put, the hem swings and lifts the most
    const t = Math.max(0, Math.min(1, (y - fTop) / (hem - fTop))); const te = Math.pow(t, 0.9);
    const a = th * 1.5 * te, ca = Math.cos(a), sa = Math.sin(a), kk = 1 + (k - 1) * te;
    const dx = x - PX, dy = y - PY; let ux = dx * ca + dy * sa, uy = -dx * sa + dy * ca; ux /= kk;
    const sx = Math.round(PX + ux), sy = Math.round(PY + uy); const v = FI.get(sy * W + sx);
    if (v && sy >= fTop && x < E(y)) NF.set(y * W + x, v);
  }
  // keep the flap joined at its top: rows fTop..fTop+1 also keep today's flap interior
  for (const [key, v] of FI) { const y = Math.floor(key / W); if (y <= fTop + 1 && !NF.has(key)) NF.set(key, v); }
  // drop interior pixels that ended up alone (no 4-neighbour in the flap)
  for (const key of [...NF.keys()]) { const n = [key - 1, key + 1, key - W, key + W].filter(q => NF.has(q)).length; if (!n) NF.delete(key); }
  // keep only the flap's main body (largest 4-connected piece)
  { const seen = new Set(); let best = null;
    for (const k0 of NF.keys()) { if (seen.has(k0)) continue; const comp = [k0]; seen.add(k0);
      for (let i = 0; i < comp.length; i++) for (const q of [comp[i] - 1, comp[i] + 1, comp[i] - W, comp[i] + W]) if (NF.has(q) && !seen.has(q)) { seen.add(q); comp.push(q); }
      if (!best || comp.length > best.length) best = comp; }
    const keepSet = new Set(best); for (const k of [...NF.keys()]) if (!keepSet.has(k)) NF.delete(k); }
  // outline ring round the new flap: H = left / right of a flap pixel in its row, V = above / below
  const ring = new Set(), ringV = new Set();
  for (const key of NF.keys()) { const x = key % W, y = Math.floor(key / W);
    for (const q of [key - 1, key + 1]) if (!NF.has(q) && q % W < E(y)) ring.add(q);
    for (const q of [key - W, key + W]) { const yy = Math.floor(q / W); if (!NF.has(q) && yy >= fTop && x < E(yy)) ringV.add(q); } }
  // lining: from right of the new flap (and its ring) to the staff, resampled from today's lining in that row
  const LIN = new Map(), KEEP = new Set();
  for (let y = fTop; y <= yIn; y++) {
    const e = E(y); if (!(lin[y] >= 0)) continue;
    let r = -1; for (let x = 0; x < e; x++) if (NF.has(y * W + x) || ring.has(y * W + x)) r = x;
    let st = r + 1; if (r < 0) { st = lin[y]; ring.add(y * W + st - 1); }
    // today's lining pixels stay where they are; newly shown lining takes the colour of the row's first plain lining pixel
    let fill = null; for (let x = lin[y]; x < e; x++) { const h = hexAt(im, x, y); if (h && TEAL.has(h) && h !== "112032") { fill = h; break; } }
    for (let x = st; x < e; x++) { const h = x >= lin[y] ? hexAt(im, x, y) : null; if (h && !TEAL.has(h) && x >= e - 2 && x >= lin[y]) { KEEP.add(y * W + x); continue; } // the lining's own dark edge against the staff stays
      LIN.set(y * W + x, h && TEAL.has(h) ? h : (fill || "205477")); }
  }
  // a bottom line under the lining where the flap no longer covers it
  // write: clear today's cape from fTop down, lay lining, ring, flap; never over hair / staff / legs (non-cape pixels)
  let changed = 0; const before = new Uint8Array(out.px);
  for (let y = fTop; y <= hem; y++) for (let x = 0; x < W; x++) if (M(x, y)) out.px[(y * W + x) * 4 + 3] = 0;
  const put = (key, h) => { const y = Math.floor(key / W), x = key % W; if (x < 0 || y < 0 || y >= H) return; if (hexAt(im, x, y) && !M(x, y)) return; if (y < fTop) return; out.px.set([...rgb(h), 255], key * 4); };
  for (const key of KEEP) out.px.set(im.px.slice(key * 4, key * 4 + 4), key * 4);
  for (const [key, h] of LIN) put(key, h);
  for (const key of ring) if (!KEEP.has(key)) put(key, "0a0a15");
  for (const key of ringV) if (!LIN.has(key) && !ring.has(key) && !KEEP.has(key)) put(key, "0a0a15");
  for (const [key, h] of NF) put(key, h);
  // the opened lining gets a line under its lower edge where nothing is below it
  for (const key of LIN.keys()) { const b = key + W; if (b < W * H && out.px[b * 4 + 3] === 0 && !LIN.has(b)) out.px.set([...rgb("0a0a15"), 255], b * 4); }
  for (let i = 0; i < W * H; i++) { const q = i * 4; if (before[q + 3] !== out.px[q + 3] || (out.px[q + 3] && (before[q] !== out.px[q] || before[q + 1] !== out.px[q + 1] || before[q + 2] !== out.px[q + 2]))) changed++; }
  write(`${OUT}frame_00${f}.png`, out); stats.push({ f, top, fTop, pivot: [PX, PY], hem, yIn, th: THETA[f], k, changed });
}
console.log(stats.map(s => JSON.stringify(s)).join("\n"));
