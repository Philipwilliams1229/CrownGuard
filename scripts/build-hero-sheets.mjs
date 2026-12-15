// The new-style heroes' (and, since 2026-12-14, their followers') frames, carried from the approved concept rigs into the game (2026-12-14).
//   node scripts/build-hero-sheets.mjs
// Imports concept/hero-rig-<hero>.js (LEGEND, CLIPS, FX; concept/hero-rig.js BAKED for each clip's anchor) and writes
// GENERATED data modules src/render/pix/newheroes/<hero>.js, read by src/render/pix/sheetfig.js. Nothing in src/
// imports from concept/: rerun this after a concept rig changes. Each clip is cropped to the pixels its frames use;
// a frame is one run-length string over a palette alphabet (index char + optional decimal count; "." = empty).
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const { BAKED } = await import(ROOT + "/concept/hero-rig.js");
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ";   // (the Latin-1 letters since 2026-12-14: the tinted lines need more colours)
const HEROES = ["aldric", "wren", "osric", "hale", "ysolde"];
// the heroes' followers (owner, 2026-12-14: signed off, "Yes, wire them in"); SKIP: clips that only repeat another
// under a second name for the checker (the archer's `attack` = `shoot`)
const FOLLOWERS = ["squire", "archer", "templar", "watchman", "apprentice"];
// the tower crews (art/briefs/crews-handoff.md): a crew may also export LOOKS ({ <look>: LEGEND with colours swapped },
// written as one palette a look in the same letter order) and MARKS ({ <clip>: [{ <mark>: [x, y] } a frame] }, art px from
// the feet facing right, read by src/render/pix/crews.js markOf and the engine's shot points)
const CREWS = ["bowman", "mage", "priest", "smith", "bomber", "musketeer", "mistress", "stander", "drummer", "herald", "builder", "engineer"];
const SKIP = { archer: ["attack"], bowman: ["shoot", "shootLong"], musketeer: ["shot", "shotSharp", "shotGrape"], engineer: ["bow", "bowIdle", "idle"] };   // a crew's plain names that only repeat an @0 clip (or another clip) for the checker
// THE TINTED LINE (scripts/lib/tint-line.mjs; owner, 2026-12-14 / 15): every figure in TINT has its navy line redrawn
// as a dark line in the hue of the part it borders (art/CHARACTER-DESIGN.md rule 2). The crews joined 2026-12-15 ("go
// ahead and update the design doc and then apply this to the tower crew").
const { tintModule, tintFrame } = await import(ROOT + "/scripts/lib/tint-line.mjs");
const TINT = new Set([...HEROES, ...FOLLOWERS, ...CREWS]);
let total = 0;
for (const h of [...HEROES, ...FOLLOWERS, ...CREWS]) {
  const n0 = BAKED.length, M = await import(`${ROOT}/concept/hero-rig-${h}.js`), baked = BAKED.slice(n0);
  const fxSet = new Set(M.FX || "");
  let LEG = M.LEGEND, CL = M.CLIPS, LOOKS = M.LOOKS;
  if (TINT.has(h)) ({ LEGEND: LEG, CLIPS: CL, LOOKS } = tintModule(M));
  const letters = Object.keys(LEG);
  if (letters.length > ALPHA.length) throw new Error(h + ": too many colours");
  const idx = Object.fromEntries(letters.map((l, i) => [l, ALPHA[i]]));
  const clips = {}, crew = CREWS.includes(h);
  // a crew's clips (dozens of aims that share most frames) are cropped to ONE box and each distinct frame is stored once:
  // `uf` the frames, a clip's `fi` its frames' indices into it (sheetfig.js reads either shape)
  const uf = [], ufAt = new Map();
  let U = null;
  if (crew) for (const [name, c] of Object.entries(CL)) {
    if ((SKIP[h] || []).includes(name)) continue;
    const b = [...baked].reverse().find((x) => x.name === name), W = c.frames[0][0].length, H = c.frames[0].length;
    U = U || { x0: W, x1: -1, y0: H, y1: -1, ox: b.ox, ground: b.ground };
    if (b.ox !== U.ox || b.ground !== U.ground) throw new Error(`${h} ${name}: a crew's clips must share one anchor`);
    for (const fr of c.frames) fr.forEach((row, y) => { for (let x = 0; x < W; x++) if (LEG[row[x]]) { if (x < U.x0) U.x0 = x; if (x > U.x1) U.x1 = x; if (y < U.y0) U.y0 = y; if (y > U.y1) U.y1 = y; } });
  }
  for (const [name, c] of Object.entries(CL)) {
    if ((SKIP[h] || []).includes(name)) continue;
    const b = [...baked].reverse().find((x) => x.name === name);
    if (!b) throw new Error(`${h} ${name}: no anchor (concept/hero-rig.js BAKED)`);
    const W = c.frames[0][0].length, H = c.frames[0].length;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    if (U) ({ x0, x1, y0, y1 } = U);
    else for (const fr of c.frames) fr.forEach((row, y) => { for (let x = 0; x < W; x++) if (LEG[row[x]]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
    y1 = Math.max(y1, Math.ceil(b.ground) - 1);   // keep the ground row inside the crop
    const w = x1 - x0 + 1, hh = y1 - y0 + 1;
    const frames = c.frames.map((fr) => {
      let s = ""; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const ch = fr[y][x]; s += LEG[ch] ? idx[ch] : "."; }
      return s.replace(/(.)\1+/g, (m, ch) => ch + m.length);
    });
    // the anchor in the cropped canvas: the feet's centre column (rig x 0 lies at grid index ox, a pixel's left edge + 0.5) and the ground line
    clips[name] = { ms: c.ms, w, h: hh, ox: b.ox + 0.5 - x0, oy: b.ground - y0, frames };
    if (crew) { clips[name].fi = frames.map((f) => { if (!ufAt.has(f)) { ufAt.set(f, uf.length); uf.push(f); } return ufAt.get(f); }); delete clips[name].frames; }
  }
  const data = { name: h, pal: letters.map((l) => LEG[l]), fx: [...fxSet].filter((l) => idx[l]).map((l) => idx[l]).join(""), clips };
  if (crew) data.uf = uf;
  if (LOOKS) data.looks = Object.fromEntries(Object.entries(LOOKS).map(([k, L]) => [k, letters.map((l) => L[l] || LEG[l])]));
  // a crew's loose prop drawn by the hall itself (the build crew's flying block: BLOCK_ROWS, the same stone the men hold),
  // tinted as the frames are and written in the same palette letters
  if (M.BLOCK_ROWS) {
    const rows = TINT.has(h) ? tintFrame(M.BLOCK_ROWS.map((r) => [...r]), M.LEGEND, fxSet) : M.BLOCK_ROWS.map((r) => [...r]);
    data.block = { w: rows[0].length, h: rows.length, rows: rows.map((r) => r.map((ch) => { if (!LEG[ch]) return "."; if (!idx[ch]) throw new Error(`${h} BLOCK_ROWS: ${ch} not in the palette`); return idx[ch]; }).join("")) };
  }
  if (M.MARKS) data.marks = Object.fromEntries(Object.entries(M.MARKS).filter(([k]) => clips[k]));
  const out = `// GENERATED by scripts/build-hero-sheets.mjs from concept/hero-rig-${h}.js: do not edit by hand.\nexport default ${JSON.stringify(data)};\n`;
  fs.writeFileSync(`${ROOT}/src/render/pix/newheroes/${h}.js`, out);
  total += out.length;
  console.log(h, (out.length / 1024).toFixed(0) + " KB", Object.entries(clips).map(([k, c]) => `${k} ${(c.frames || c.fi).length}f ${c.w}x${c.h} @${c.ox},${c.oy}`).join("; "));
}
console.log("total", (total / 1024).toFixed(0), "KB");
