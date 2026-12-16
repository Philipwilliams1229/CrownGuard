// Remove the small gold emblems from Ysolde's robe skirt in PixelLab frames (pass 2).
//   node deemblem.mjs <input frames dir> <output frames dir> [--debug]   (reads frame_NNN.png, writes same names)
// FRONT / SIDE: a connected cluster (8-neighbour) of gold / brown-gold pixels is an EMBLEM when it is small, lies in the
//   robe below the belt line, most of the pixels round it are purple cloth, and it is NOT a thin straight stroke (the
//   opening's edges and the centre line are 1-px strokes; trim also touches the dark outline or runs long).
// BACK (the big bright-blue cape covers her): in the purple skirt below the cape every gold pixel that touches the
//   purple goes, except the bottom row that sits on the dark outline (the hem band).
// Muddy rose "dim" pixels (emblems faded into shading) next to purple or a removed pixel go too.
// Refill: grows in from the surrounding purple, nearest first, each pixel snapped to a purple already in the frame.
// Per-frame hand exceptions in EXC (keyed "<parent>/<clip>/frame_NNN").
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const [inDir, outDir, flag] = process.argv.slice(2);
if (!inDir || !outDir) { console.error("usage: node deemblem.mjs <in> <out> [--debug]"); process.exit(2); }
const DEBUG = flag === "--debug";
const P = { maxN: 24, maxW: 7, maxH: 10, minPurple: 0.35, tinyPurple: 0.4, maxDark: 0.42, beltY: 0.52, lineLen: 5, lineFill: 1.7, beltReach: 6, lineDark: 0.18, soloFill: 1.2, edgeDepth: 3, backCyan: 145, backSolid: 45 };
// hand exceptions: keep = pixels never touched, kill = pixels always removed (x,y in frame coordinates)
const EXC = {
  // the centre emblem stack here is joined onto the panel's centre line and pointed tip (one 24-28 px cluster), so the rule
  // skips it as too big: the glyph's pixels are listed; the line below it (to the hem) stays
  "clothA/frames/front/frame_001": { kill: [[42, 57], [40, 58], [41, 58], [42, 58], [43, 58], [44, 58], [42, 59], [42, 60], [41, 61], [43, 61], [41, 62], [42, 62], [43, 62]] },
  "clothA/frames/front/frame_002": { kill: [[43, 58], [41, 59], [42, 59], [43, 59], [44, 59], [45, 59], [43, 60], [43, 61], [44, 61], [42, 62], [43, 62], [44, 62], [42, 63], [43, 63], [44, 63]] },
  // the hem band's shaded left end (dark brown, cut off from the bright band by a mauve pixel): hem, kept
  "notes2/raw/frontA/frame_002": { keep: [[36, 70], [37, 70], [36, 71], [37, 71], [38, 71], [38, 72]] },
  "notes2/raw/frontA/frame_003": { keep: [[36, 70]] },
  "notes2/raw/frontA/frame_004": { keep: [[37, 70]] },
  // the centre line where it bends along the fold (tan / gold, broken into short runs), and the left panel's pointed gold tip
  // (rows 62-64, as frame 2 keeps it), are trim: kept (frontB is the same drawing)
  "clothB/frames/front/frame_001": { keep: [[43, 58], [43, 59], [44, 60], [45, 62], [45, 63], [36, 62], [39, 62], [36, 63], [37, 63], [38, 63], [39, 63], [35, 64], [37, 64], [38, 64]] },
  "clothB/frames/front/frame_003": { keep: [[41, 51], [41, 52], [41, 53], [43, 63], [43, 64], [36, 62], [39, 62], [36, 63], [37, 63], [38, 63], [39, 63], [37, 64], [38, 64]] },
  "notes2/raw/frontB/frame_001": { keep: [[43, 58], [43, 59], [44, 60], [45, 62], [45, 63], [36, 62], [39, 62], [36, 63], [37, 63], [38, 63], [39, 63], [35, 64], [37, 64], [38, 64]] },
  "notes2/raw/frontB/frame_003": { keep: [[41, 51], [41, 52], [41, 53], [43, 63], [43, 64], [36, 62], [39, 62], [36, 63], [37, 63], [38, 63], [39, 63], [37, 64], [38, 64]] },
};
const read = (f) => { const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", f]).toString().split(" ").map(Number); return { w, h, px: Buffer.from(execFileSync("magick", [f, "-depth", "8", "rgba:-"], { maxBuffer: 1 << 28 })) }; };
const write = (im, f) => execFileSync("magick", ["-size", `${im.w}x${im.h}`, "-depth", "8", "rgba:-", f], { input: im.px });
const isGold = (r, g, b, a) => a > 0 && r >= 70 && r - b >= 28 && r > g && g > b && r - g <= 100;
const isDim = (r, g, b, a) => a > 0 && r >= 70 && r - g >= 20 && b - g >= 10 && b < r * 0.9 && r - b < 55;
const isPurple = (r, g, b, a) => a > 0 && b >= r * 0.9 && r > g + 8 && b > g + 10 && r < 140 && b < 150;
const isDark = (r, g, b, a) => a === 0 || (r < 40 && g < 40 && b < 50);
const isLow = (r, g, b, a) => a === 0 || r + g + b < 120; // outline or deep shadow
const isCape = (r, g, b, a) => a > 0 && b > 120 && b > r + 60 && g > 60; // the back view's bright blue cape
fs.mkdirSync(outDir, { recursive: true });
const clipKey = inDir.replace(/\/+$/, "").split("/").slice(-3).join("/"); // e.g. "clothA/frames/front"
const files = fs.readdirSync(inDir).filter((f) => /^frame_\d+\.png$/.test(f)).sort();
let total = 0;
const N8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
for (const name of files) {
  const im = read(`${inDir}/${name}`), { w, h, px } = im;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? [0, 0, 0, 0] : [px[(y * w + x) * 4], px[(y * w + x) * 4 + 1], px[(y * w + x) * 4 + 2], px[(y * w + x) * 4 + 3]]);
  let y0 = h, y1 = 0, cape = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y); if (p[3] > 0) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (isCape(...p)) cape++; }
  let solid = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { if (!isCape(...at(x, y))) continue; let k = 0; for (const [dx, dy] of N8) if (isCape(...at(x + dx, y + dy))) k++; if (k >= 6) solid++; }
  // back view: a big solid cape (side / front views show ~50-126 cape pixels, sparks included; back views 150+)
  const back = cape >= P.backCyan && solid >= P.backSolid;
  const belt = y0 + (y1 - y0) * P.beltY;
  const kill = new Uint8Array(w * h), stroke = new Uint8Array(w * h);
  const ex = EXC[`${clipKey}/${name.replace(".png", "")}`] || {};
  const keep = new Set((ex.keep || []).map(([x, y]) => y * w + x));
  if (back) {
    // per column: below the lowest cape pixel, skip the cape's own gold edge, then the skirt zone begins
    const zone = new Uint8Array(w * h);
    for (let x = 0; x < w; x++) {
      let yc = -1; for (let y = 0; y < h; y++) if (isCape(...at(x, y))) yc = y;
      if (yc < 0) continue;
      let y = yc + 1; while (y < h && isGold(...at(x, y))) y++;
      for (; y < h; y++) zone[y * w + x] = 1;
    }
    const seen = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!zone[y * w + x] || seen[y * w + x] || !isGold(...at(x, y))) continue;
      const st = [[x, y]], c = []; seen[y * w + x] = 1;
      while (st.length) { const [a, b] = st.pop(); c.push([a, b]); for (const [dx, dy] of N8) { const X = a + dx, Y = b + dy; if (X < 0 || Y < 0 || X >= w || Y >= h || seen[Y * w + X] || !zone[Y * w + X] || !isGold(...at(X, Y))) continue; seen[Y * w + X] = 1; st.push([X, Y]); } }
      let pn = 0; for (const [a, b] of c) for (const [dx, dy] of N8) { const p = at(a + dx, b + dy); if (isPurple(...p) || isDim(...p)) pn++; }
      if (DEBUG) console.log(name, "back cluster", c.length, "purple nb", pn, c.slice(0, 3).join(" "));
      if (!pn) continue; // the staff's bands, never on the cloth
      // keep the hem: per column the cluster's lowest pixel, if it is in the cluster's bottom two rows and sits on the dark outline
      const maxY = Math.max(...c.map((p) => p[1])), low = new Map();
      for (const [a, b] of c) low.set(a, Math.max(low.get(a) ?? -1, b));
      for (const [a, b] of c) { const hem = b === low.get(a) && b >= maxY - 1 && isLow(...at(a, b + 1)) && !isGold(...at(a, b + 1)); if (!hem) kill[b * w + a] = 1; }
    }
  } else {
    const gold = new Uint8Array(w * h), seen = new Uint8Array(w * h), seen2 = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) gold[y * w + x] = isGold(...at(x, y)) ? 1 : 0;
    // strokes: group gold + dim with a reach of 2 (a dotted 1-px edge line drawn in brown-gold and mauve joins up); a long
    // thin group that starts at the belt is the front opening's edge (trim), all of it kept, its mauve too
    const gd = new Uint8Array(w * h); for (let y = Math.floor(belt); y < h; y++) for (let x = 0; x < w; x++) gd[y * w + x] = gold[y * w + x] || isDim(...at(x, y)) ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!gd[y * w + x] || seen2[y * w + x]) continue;
      const st = [[x, y]], c = []; seen2[y * w + x] = 1;
      while (st.length) { const [a, b] = st.pop(); c.push([a, b]); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = a + dx, Y = b + dy; if (X < 0 || Y < 0 || X >= w || Y >= h || !gd[Y * w + X] || seen2[Y * w + X]) continue; seen2[Y * w + X] = 1; st.push([X, Y]); } }
      const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
      const len = Math.max(Math.max(...xs) - Math.min(...xs) + 1, Math.max(...ys) - Math.min(...ys) + 1);
      if (Math.min(...ys) < belt + P.beltReach && len >= P.lineLen && c.length <= P.lineFill * len) for (const [a, b] of c) stroke[b * w + a] = 1;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!gold[y * w + x] || seen[y * w + x]) continue;
      const st = [[x, y]], c = []; seen[y * w + x] = 1;
      while (st.length) { const [a, b] = st.pop(); c.push([a, b]); for (const [dx, dy] of N8) { const X = a + dx, Y = b + dy; if (X < 0 || Y < 0 || X >= w || Y >= h || !gold[Y * w + X] || seen[Y * w + X]) continue; seen[Y * w + X] = 1; st.push([X, Y]); } }
      const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]);
      const bw = Math.max(...xs) - Math.min(...xs) + 1, bh = Math.max(...ys) - Math.min(...ys) + 1, len = Math.max(bw, bh);
      if (c.length > P.maxN || bw > P.maxW || bh > P.maxH || Math.min(...ys) < belt) { if (DEBUG && Math.max(...ys) >= belt) console.log(name, "skip", `n=${c.length} ${bw}x${bh} at ${Math.min(...xs)},${Math.min(...ys)} belt=${belt.toFixed(1)}`); continue; }
      const set = new Set(c.map(([a, b]) => a + "," + b)), ring = new Set(); let pn = 0, dn = 0;
      for (const [a, b] of c) for (const [dx, dy] of N8) { const k = (a + dx) + "," + (b + dy); if (set.has(k) || ring.has(k)) continue; ring.add(k); const p = at(a + dx, b + dy); if (isPurple(...p) || isDim(...p)) pn++; else if (isDark(...p)) dn++; }
      // hem guard: a piece of the hem band has no purple cloth below it (in at least half its columns); an emblem always has
      const lowC = new Map(); for (const [a, b] of c) lowC.set(a, Math.max(lowC.get(a) ?? -1, b));
      let atBottom = 0; for (const [a, b] of lowC) { let any = false; for (let y = b + 1; y < h && !any; y++) any = isPurple(...at(a, y)); if (!any) atBottom++; }
      const hem = atBottom >= lowC.size * 0.5;
      const tiny = c.length <= 4;
      const line = (c.some(([a, b]) => stroke[b * w + a]) && (c.length <= 2 || dn / ring.size >= P.lineDark)) || (len >= P.lineLen && c.length <= P.soloFill * len && dn / ring.size >= P.lineDark); // a stroke runs along a dark fold line (its 1-2 px dots need not) // a thin stroke: the opening's edge or the centre line
      const ok = !line && !hem && pn / ring.size >= (tiny ? P.tinyPurple : P.minPurple) && dn / ring.size <= (tiny ? P.maxDark + 0.2 : P.maxDark);
      if (DEBUG) console.log(name, ok ? "KILL" : "keep", `n=${c.length} ${bw}x${bh} at ${Math.min(...xs)},${Math.min(...ys)} purple=${(pn / ring.size).toFixed(2)} dark=${(dn / ring.size).toFixed(2)}${line ? " LINE" : ""}${hem ? " HEM" : ""}`);
      if (ok) for (const [a, b] of c) kill[b * w + a] = 1;
      // an emblem joined onto a panel's pointed hem (it would go but for the hem guard): the glyph goes, the edge stays.
      // A pixel is edge when the gold under it runs into the dark outline within P.edgeDepth pixels.
      const split = !ok && !line && hem && pn / ring.size >= P.minPurple && dn / ring.size <= P.maxDark;
      if (split) for (const [a, b] of c) { let y = b + 1; while (y < h && isGold(...at(a, y))) y++; if (!(isLow(...at(a, y)) && y - b <= P.edgeDepth)) kill[b * w + a] = 1; }
      if (DEBUG && split) console.log(name, "  SPLIT (glyph off a pointed hem)");
    }
  }
  // dim rose-gold blots in the skirt are emblem remnants: any with 2+ purple neighbours goes, or touches a killed pixel
  for (let pass = 0; pass < 2; pass++) for (let y = Math.ceil(belt); y < h; y++) for (let x = 0; x < w; x++) {
    if (kill[y * w + x] || stroke[y * w + x] || !isDim(...at(x, y))) continue;
    let np = 0, nk = 0; for (const [dx, dy] of N8) { const X = x + dx, Y = y + dy; if (isPurple(...at(X, Y))) np++; if (X >= 0 && Y >= 0 && X < w && Y < h && kill[Y * w + X]) nk++; }
    if (np >= 2 || nk) kill[y * w + x] = 1;
  }
  for (const [x, y] of ex.kill || []) kill[y * w + x] = 1;
  for (const i of keep) kill[i] = 0;
  // refill: grow in from the surrounding purple, nearest first
  const out = Buffer.from(px), done = new Uint8Array(w * h);
  const purples = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y); if (!kill[y * w + x] && isPurple(...p)) purples.set(p.slice(0, 3).join(","), p.slice(0, 3)); if (!kill[y * w + x]) done[y * w + x] = 1; }
  for (;;) {
    const fill = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (done[y * w + x]) continue;
      const ns = []; for (const [dx, dy] of N8) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && done[Y * w + X]) { const i = (Y * w + X) * 4, p = [out[i], out[i + 1], out[i + 2], out[i + 3]]; if (isPurple(...p)) ns.push(p); } }
      if (!ns.length) continue;
      const m = [0, 1, 2].map((i) => ns.reduce((s, p) => s + p[i], 0) / ns.length);
      let best = null, bd = 1e9; for (const q of purples.values()) { const d = (q[0] - m[0]) ** 2 + (q[1] - m[1]) ** 2 + (q[2] - m[2]) ** 2; if (d < bd) { bd = d; best = q; } }
      fill.push([x, y, best]);
    }
    if (!fill.length) break; // nothing purple left to grow from: the rest stays as it was
    for (const [x, y, q] of fill) { const i = (y * w + x) * 4; out[i] = q[0]; out[i + 1] = q[1]; out[i + 2] = q[2]; out[i + 3] = 255; done[y * w + x] = 1; }
  }
  let changed = 0; for (let i = 0; i < w * h * 4; i += 4) if (out[i] !== px[i] || out[i + 1] !== px[i + 1] || out[i + 2] !== px[i + 2]) changed++;
  write({ w, h, px: out }, `${outDir}/${name}`); total += changed;
  console.log(name, back ? "back" : "", "changed", changed);
}
console.log("total", total);
