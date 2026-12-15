// The hero style round (art/briefs/hero-style.md): renders one option (a hand-pixelled grid module) with no browser.
//   node scripts/hero-style-render.mjs mod=concept/hero-r1-aldric-a.js tag=aldric_a [zoom=6] [tint=1] [look=<crew look>]
//   node scripts/hero-style-render.mjs fig=knight tag=aldric_today [clips=idle,walk,attack]   (TODAY: the game's figure)
// A module exports LEGEND ({ char: "#rrggbb" }) and CLIPS ({ idle: { ms, frames: [grid, ...] } }); see concept/hero-r1-kit.js.
// Writes to .shots/:
//   hs_<tag>_<clip>.png   frame strip, 1 art px a pixel, transparent (the page plays these)
//   hs_<tag>_meta.json    { clips: { <clip>: { w, h, n, ms } }, tall, wide }
//   hs_<tag>_sheet.png    review sheet: every frame at `zoom` on the reference's dark grey, then the frames at
//                         2x and 1x on the board's grass (1x is about game size on a phone)
// It also CHECKS the grids (equal row lengths, every character in the legend, feet on the last row) and prints the
// figure's height and width in art px. A failed check exits 1.
import zlib from "node:zlib";
import fs from "node:fs";
const ROOT = new URL("..", import.meta.url).pathname.replace(/\/$/, "");
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const tag = q.tag || "tmp", Z = Number(q.zoom) || 6;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const clips = {};   // name -> { ms, frames: [{ w, h, data }] }
let bad = 0;
if (q.fig) {
  const { Pix } = await import(ROOT + "/src/render/pix/pix.js");
  const { frameAt } = await import(ROOT + "/src/render/pix/rig.js");
  const fig = await import(`${ROOT}/src/render/pix/fig-${q.fig}.js`);
  // clips=idle,walk,attack (default idle): any of the game figure's side clips
  for (const cn of (q.clips || "idle").split(",")) {
  const clip = fig.CLIPS[cn], raw = [];
  if (!clip) { console.log(`no clip ${cn}`); continue; }
  for (let f = 0; f < clip.n; f++) {
    const F = frameAt(clip, f, fig.BONES), px = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy);
    const info = fig.draw(px, F, { variant: q.variant || "" }) || {};
    raw.push(px.resolve({ lights: (info.lights || (info.light ? [info.light] : [])).filter((l) => l && l.k > 0.02) }));
  }
  // crop every frame to the clip's shared bounds
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (const f of raw) for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.data[(y * f.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 -= 2; x1 += 2; y0 -= 2; const w = x1 - x0 + 1, h = y1 - y0 + 1;
  clips[cn] = { ms: clip.ms, frames: raw.map((f) => { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = x + x0, sy = y + y0; if (sx < 0 || sy < 0 || sx >= f.w || sy >= f.h) continue; for (let c = 0; c < 4; c++) d[(y * w + x) * 4 + c] = f.data[(sy * f.w + sx) * 4 + c]; } return { w, h, data: d }; }) };
  }
} else {
  let M = await import(`${ROOT}/${q.mod}?${Date.now()}`);
  // tint=1: the game's tinted line (scripts/lib/tint-line.mjs), exactly as build-hero-sheets.mjs makes it; look=<name> a crew's look
  if (q.tint) M = { ...M, ...(await import(ROOT + "/scripts/lib/tint-line.mjs")).tintModule(M) };
  if (q.look && M.LOOKS && M.LOOKS[q.look]) M = { ...M, LEGEND: { ...M.LEGEND, ...M.LOOKS[q.look] } };
  for (const [name, clip] of Object.entries(M.CLIPS)) {
    const W = clip.frames[0][0].length, H = clip.frames[0].length, frames = [];
    clip.frames.forEach((g, fi) => {
      if (g.length !== H) { console.log(`CHECK FAIL ${name} frame ${fi}: ${g.length} rows, frame 0 has ${H}`); bad++; }
      const d = new Uint8ClampedArray(W * H * 4);
      g.forEach((row, y) => {
        if (row.length !== W) { console.log(`CHECK FAIL ${name} frame ${fi} row ${y}: ${row.length} wide, expected ${W}`); bad++; }
        [...row].forEach((ch, x) => {
          if (ch === "." || ch === " " || x >= W || y >= H) return;
          const col = M.LEGEND[ch];
          if (!col) { console.log(`CHECK FAIL ${name} frame ${fi} row ${y} col ${x}: "${ch}" is not in LEGEND`); bad++; return; }
          const [r, gg, b] = hex(col), k = (y * W + x) * 4; d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255;
        });
      });
      if (/^(idle|stand)$/.test(name) && g[H - 1] && !/[^. ]/.test(g[H - 1])) { /* only a standing clip: a walk toward or away from us lifts both feet off the last row at times */ console.log(`CHECK FAIL ${name} frame ${fi}: the last row is empty (the feet stand on the last row)`); bad++; }
      frames.push({ w: W, h: H, data: d });
    });
    clips[name] = { ms: clip.ms || 1600, frames };
  }
}
const png = (W, H, buf) => {
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, crc]); };
  const raw = Buffer.alloc((W * 4 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
};
fs.mkdirSync(`${ROOT}/.shots`, { recursive: true });
const meta = { tag, clips: {} };
for (const [name, c] of Object.entries(clips)) {
  const w = c.frames[0].w, h = c.frames[0].h, W = w * c.frames.length, buf = Buffer.alloc(W * h * 4);
  c.frames.forEach((f, i) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (y * w + x) * 4, d = (y * W + i * w + x) * 4; for (let k = 0; k < 4; k++) buf[d + k] = f.data[s + k]; } });
  fs.writeFileSync(`${ROOT}/.shots/hs_${tag}_${name}.png`, png(W, h, buf));
  meta.clips[name] = { w, h, n: c.frames.length, ms: c.ms };
}
// the figure's own size (frame 0 of idle)
const lead = clips.idle || clips.stand || Object.values(clips)[0];   // a walk-only file has no idle
{ const f = lead.frames[0]; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.data[(y * f.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } meta.tall = y1 - y0 + 1; meta.wide = x1 - x0 + 1; }
fs.writeFileSync(`${ROOT}/.shots/hs_${tag}_meta.json`, JSON.stringify(meta));
// the review sheet
const rows = [];   // { frames, zoom, bg }
for (const c of Object.values(clips)) rows.push({ frames: c.frames, zoom: Z, bg: [0x2e, 0x2e, 0x30] });
for (const c of Object.values(clips)) rows.push({ frames: c.frames, zoom: 2, bg: [0x82, 0xb2, 0x56] }, { frames: c.frames, zoom: 1, bg: [0x82, 0xb2, 0x56] });
const W = Math.max(...rows.map((r) => r.frames.length * r.frames[0].w * r.zoom)), H = rows.reduce((a, r) => a + r.frames[0].h * r.zoom, 0), buf = Buffer.alloc(W * H * 4);
let oy = 0;
for (const r of rows) {
  const h = r.frames[0].h * r.zoom, w = r.frames[0].w * r.zoom;
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const i = Math.floor(x / w), f = r.frames[i], d = ((oy + y) * W + x) * 4; let c = r.bg;
    if (f) { const k = (Math.floor(y / r.zoom) * f.w + Math.floor((x - i * w) / r.zoom)) * 4; if (f.data[k + 3]) c = [f.data[k], f.data[k + 1], f.data[k + 2]]; }
    buf[d] = c[0]; buf[d + 1] = c[1]; buf[d + 2] = c[2]; buf[d + 3] = 255;
  }
  oy += h;
}
fs.writeFileSync(`${ROOT}/.shots/hs_${tag}_sheet.png`, png(W, H, buf));
console.log(`${ROOT}/.shots/hs_${tag}_sheet.png ${W}x${H}`, JSON.stringify(meta), bad ? `CHECKS FAILED: ${bad}` : "checks ok");
if (bad) process.exit(1);
