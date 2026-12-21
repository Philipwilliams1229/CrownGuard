// Today's figure, one walk frame, transparent, trimmed, true size.
//   node art/hordes/hollow/scripts/today.mjs fig=risen [exp=WIGHT] [frame=0] out=art/hordes/hollow/today/skeleton.png
import zlib from "node:zlib"; import fs from "node:fs";
const ROOT = new URL("../../../..", import.meta.url).pathname.replace(/\/$/, "");
const q = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const { Pix } = await import(ROOT + "/src/render/pix/pix.js");
const { frameAt } = await import(ROOT + "/src/render/pix/rig.js");
let fig = await import(`${ROOT}/src/render/pix/fig-${q.fig}.js`);
if (q.exp) fig = { ...fig[q.exp] };
const clip = fig.CLIPS[q.clip || "walk"], f = Number(q.frame || 0);
const F = frameAt(clip, f, fig.BONES);
const px = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy);
const info = fig.draw(px, F, { variant: q.variant || "" }) || {};
const img = px.resolve({ lights: [] });
if (fig.fx) { const fxp = new Pix(fig.BOX.w, fig.BOX.h, fig.BOX.ox, fig.BOX.oy); fig.fx(fxp, F, info, q.clip || "walk"); const o = fxp.resolve({ line: "tint" });
  for (let k = 0; k < o.w * o.h; k++) if (o.data[k * 4 + 3]) for (let c = 0; c < 4; c++) img.data[k * 4 + c] = o.data[k * 4 + c]; }
let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
for (let j = 0; j < img.h; j++) for (let i = 0; i < img.w; i++) if (img.data[(j * img.w + i) * 4 + 3]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
const W = x1 - x0 + 1, H = y1 - y0 + 1, raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((y + y0) * img.w + x + x0) * 4, d = y * (W * 4 + 1) + 1 + x * 4; for (let c = 0; c < 4; c++) raw[d + c] = img.data[s + c]; if (raw[d + 3]) raw[d + 3] = 255; }
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([l, td, c]); };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
fs.writeFileSync(q.out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ih), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
console.log(q.out, W + "x" + H);
